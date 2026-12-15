-- guldaneberk.com · İletişim formu, sayım ve yönetim paneli
-- Supabase → SQL Editor'a bir kez yapıştırıp çalıştırın. Tekrar çalıştırmak güvenlidir.

-- 1) Yöneticiler: panele yalnızca bu listedeki e-postalarla giriş yapan kişiler erişir.
create table if not exists public.yoneticiler (
  eposta text primary key
);
alter table public.yoneticiler enable row level security; -- kural yok: siteden kimse okuyamaz
insert into public.yoneticiler (eposta) values ('guldaneberk@gmail.com') on conflict do nothing;
-- Levent de görecekse: insert into public.yoneticiler (eposta) values ('LEVENT_EPOSTA') on conflict do nothing;

create or replace function public.yonetici_mi() returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.yoneticiler where eposta = lower(auth.jwt() ->> 'email'));
$$;

-- 2) Formdan gelen mesajlar
create table if not exists public.mesajlar (
  id bigint generated always as identity primary key,
  olusturma timestamptz not null default now(),
  ad text not null check (char_length(ad) between 1 and 120),
  kurum text check (char_length(kurum) <= 160),
  eposta text not null check (char_length(eposta) <= 200 and eposta ~* '^[^@\s]+@[^@\s]+\.[^@\s]+$'),
  telefon text check (char_length(telefon) <= 40),
  konu text check (char_length(konu) <= 120),
  mesaj text check (char_length(mesaj) <= 4000),
  sayfa text check (char_length(sayfa) <= 200),
  aydinlatma_onay boolean not null check (aydinlatma_onay),
  durum text not null default 'yeni' check (durum in ('yeni', 'okundu', 'arsiv'))
);
alter table public.mesajlar enable row level security;
drop policy if exists "ziyaretci ekler" on public.mesajlar;
create policy "ziyaretci ekler" on public.mesajlar for insert to anon, authenticated with check (durum = 'yeni');
drop policy if exists "yonetici okur" on public.mesajlar;
create policy "yonetici okur" on public.mesajlar for select to authenticated using (public.yonetici_mi());
drop policy if exists "yonetici gunceller" on public.mesajlar;
create policy "yonetici gunceller" on public.mesajlar for update to authenticated using (public.yonetici_mi()) with check (public.yonetici_mi());
drop policy if exists "yonetici siler" on public.mesajlar;
create policy "yonetici siler" on public.mesajlar for delete to authenticated using (public.yonetici_mi());

-- 3) Çerezsiz sayım: kimlik, IP, tarayıcı bilgisi tutulmaz.
create table if not exists public.olaylar (
  id bigint generated always as identity primary key,
  olusturma timestamptz not null default now(),
  tur text not null check (tur in ('sayfa', 'eposta_tiklama', 'whatsapp_tiklama', 'form_gonderim')),
  sayfa text check (char_length(sayfa) <= 200),
  kaynak text check (char_length(kaynak) <= 80),
  ek text check (char_length(ek) <= 120)
);
create index if not exists olaylar_zaman on public.olaylar (olusturma desc);
alter table public.olaylar enable row level security;
drop policy if exists "ziyaretci ekler" on public.olaylar;
create policy "ziyaretci ekler" on public.olaylar for insert to anon, authenticated with check (true);
drop policy if exists "yonetici okur" on public.olaylar;
create policy "yonetici okur" on public.olaylar for select to authenticated using (public.yonetici_mi());

-- Ziyaretçi tabloları okuyamaz, yalnızca ekleyebilir.
revoke select, update, delete on public.mesajlar, public.olaylar from anon;
grant insert on public.mesajlar, public.olaylar to anon;
grant select, insert, update, delete on public.mesajlar to authenticated;
grant select, insert on public.olaylar to authenticated;
revoke all on public.yoneticiler from anon, authenticated;

-- 4) Panel özeti: son N günün sayıları
create or replace function public.ozet(gun int default 30)
returns table (tur text, sayfa text, kaynak text, adet bigint)
language sql stable security definer set search_path = public as $$
  select o.tur, o.sayfa, coalesce(nullif(o.kaynak, ''), '(doğrudan)'), count(*)
  from public.olaylar o
  where public.yonetici_mi() and o.olusturma > now() - make_interval(days => greatest(1, least(gun, 400)))
  group by 1, 2, 3 order by 4 desc;
$$;
revoke execute on function public.ozet(int) from public, anon;
grant execute on function public.ozet(int) to authenticated;

-- 5) Projeyi uyanık tutmak için (GitHub'daki zamanlanmış görev çağırır). Veri döndürmez.
create or replace function public.ping() returns int language sql stable as $$ select 1; $$;
grant execute on function public.ping() to anon;

-- 6) Saklama süreleri (aydınlatma metniyle aynı): sayım 13 ay, arşivlenmiş mesaj 2 yıl.
-- Supabase → Database → Extensions'tan pg_cron açıksa aşağıdaki satırlar her gece temizler:
-- select cron.schedule('olay-temizligi', '15 3 * * *', $$ delete from public.olaylar where olusturma < now() - interval '13 months' $$);
-- select cron.schedule('mesaj-temizligi', '20 3 * * *', $$ delete from public.mesajlar where olusturma < now() - interval '2 years' $$);
