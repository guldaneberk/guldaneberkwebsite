# guldaneberk.com

Güldane Berk · Hikâyelerle Koçluk web sitesi. Statik HTML, GitHub Pages ile yayınlanır.

© 2026 Güldane Berk. Tüm hakları saklıdır. Metinler, görseller ve logo izinsiz kullanılamaz.
Yazı tipleri (Poppins, Caveat, Nunito) SIL Open Font License ile kullanılır; lisanslar `assets/fonts/` içinde.

## Yapı

| Yol | İçerik |
| --- | --- |
| `index.html` | Ana sayfa: Giriş, Hakkımda, Hizmetler, Kitap, İletişim |
| `atolyeler/index.html` | Atölyeler ve Etkinlikler listesi (kartlar) |
| `atolyeler/<etkinlik-adi>/index.html` | Her etkinliğin kendi sayfası |
| `blog/index.html` | Blog Yazıları: üç başlık (Hikâyeler; Okul, Öğrenci, Ebeveyn; Gayrimenkul Koçluğu) |
| `blog/<yazi-adi>/index.html` | Her yazının kendi sayfası |
| `assets/css/site.css` | Renkler (Sıcak Düzen), yazı tipleri, düzen |
| `assets/fonts/` | Siteye gömülü yazı tipleri (Google'a istek gitmez) |
| `assets/img/` | Logo (SVG), fil ikonu, monogram, favicon |
| `assets/js/ayarlar.js` | Supabase adresi ve anon anahtarı (form, sayım, panel bunları kullanır) |
| `assets/js/olcum.js` | Çerezsiz sayım: sayfa görüntüleme, e-posta ve WhatsApp tıklaması |
| `kvkk/index.html` | Aydınlatma metni (her sayfanın alt bilgisinden bağlantılı) |
| `yonetim/index.html` | Yönetim paneli: mesajlar ve sayımlar (arama motorlarına kapalı) |
| `supabase/kurulum.sql` | Veritabanı tabloları ve erişim kuralları |
| `.github/workflows/canli-tut.yml` | Supabase ücretsiz projesini üç günde bir uyandırır |

Bütün bağlantılar göreli; site hem `guldaneberk.github.io/guldaneberkwebsite/` altında hem de `guldaneberk.com` üzerinde çalışır.

## Yeni etkinlik eklemek

1. `_sablonlar/etkinlik-sayfasi/` klasörünü `atolyeler/` içine kopyalayın, yeni adla (küçük harf, Türkçe karakter yok, tire ile) adlandırın. (`_` ile başlayan klasörler GitHub Pages'te yayınlanmaz; şablon sitede görünmez.)
2. Sayfadaki başlık, kimler için, kazanımlar, tarih/saat/süre, biçim, kontenjan, tekrar izleme ve kayıt bağlantısını değiştirin. Tarih ve saat sade metin olarak yazılır.
3. Etkinlik kesinleşince `<meta name="robots" content="noindex">` satırını ve üstteki "Örnek etkinlik sayfası" şeridini silin.
4. `atolyeler/index.html` içinde bir kart (`<a class="kart">`) ekleyin; bağlantısı yeni klasörü göstersin.

Logoların asılları Google Drive'da: `Koc_Sistemi/Marka`.

Kural: hiçbir değişiklik Güldane önizlemeyi görüp onaylamadan `main` dalına gitmez. Repoya koçluk alan kişilerle ilgili bilgi, ücret taslağı veya kişisel veri konmaz.

## Yeni blog yazısı eklemek

1. Var olan bir yazının klasörünü (`blog/<yazi-adi>/`) yeni adla kopyalayın; sayfa başlığı, açıklama, etiket ve metni değiştirin.
2. Alttaki davet, yazının başlığıyla ilgili çalışma alanına gitsin; "Diğer yazılar" listesini güncelleyin.
3. `blog/index.html` içinde ilgili başlığa bir kart ekleyin. Başlığın ilk yazısıysa "yakında" cümlesini silin.

## İletişim formu ve yönetim paneli

Form mesajları ve sayımlar Supabase'te (ücretsiz plan) tutulur; Güldane bunları guldaneberk.com/yonetim/ adresinden görür.
Supabase ayarlanana kadar form eskisi gibi ziyaretçinin e-posta uygulamasını açar ve sayım yapılmaz.

1. supabase.com'da Güldane'nin e-postasıyla hesap ve yeni proje açın. Bölge: **Central EU (Frankfurt)**. Veritabanı şifresini güvenli bir yerde saklayın.
2. SQL Editor → `supabase/kurulum.sql` dosyasının tamamını yapıştırıp çalıştırın. Levent de paneli görecekse dosyadaki yorumlu satırı kendi e-postasıyla çalıştırın.
3. Authentication → Sign In / Providers: **Allow new users to sign up** kapalı olsun (panelde kimse kendi hesabını açamasın).
4. Authentication → Users → Add user: `guldaneberk@gmail.com`, güçlü bir şifre, "Auto confirm" işaretli. Şifreyi Güldane'ye ayrıca iletin.
5. **Project URL** ve **Publishable key** (`sb_publishable_…` ile başlar) değerlerini `assets/js/ayarlar.js` içine yazın. **Secret key** (`sb_secret_…`) veya eski `service_role` anahtarı asla siteye yazılmaz.
6. Önizlemede formu deneyin, /yonetim/ sayfasına giriş yapın, mesajın göründüğünü kontrol edin.

Notlar:
- Ücretsiz Supabase projesi bir hafta hareketsiz kalırsa duraklatılır. `.github/workflows/canli-tut.yml` bunu önler; GitHub → Actions sekmesinde açık olduğunu kontrol edin.
- Yeni mesaj gelince e-posta bildirimi yok; Güldane paneli kontrol eder. Bildirim istenirse ayrıca kurulur.
- E-posta adresine tıklayanlar yalnızca sayılır; kim oldukları bilinemez. Kim olduğunu öğrenmenin yolu formdur.
- Saklama süreleri (`kvkk/` ile aynı): sayım 13 ay, mesajlar en fazla 2 yıl. pg_cron ile otomatik silme için `kurulum.sql`'in son satırlarına bakın.

## Yayından önce yapılacaklar

- [ ] Kitap satış bağlantısı (`index.html`, Kitap bölümündeki yorum satırı)
- [ ] Gerçek atölye listesi
- [ ] KVKK aydınlatma metni `kvkk/` sayfasında taslak olarak hazır: hukukçu kontrolü (özellikle yurt dışına aktarım, KVKK m. 9). Site çerez kullanmadığı için çerez bandı gerekmez.
- [ ] Settings → Pages: kaynak `main` / root. Alan adı en son: Custom domain `guldaneberk.com`, Enforce HTTPS.
