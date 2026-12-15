// Site ayarları. Supabase projesi kurulunca iki değeri buraya yazın (README → "İletişim formu ve yönetim paneli").
// Publishable anahtar (sb_publishable_…) herkese açık olacak şekilde tasarlanmıştır; veriyi koruyan şey veritabanındaki erişim kurallarıdır (supabase/kurulum.sql).
// Değerler boş kaldığı sürece form ziyaretçinin e-posta uygulamasını açar ve sayım yapılmaz.
window.GB_AYAR = {
  supabaseUrl: "https://vzdcdgptskirsatbkila.supabase.co",      // örnek: "https://abcdefgh.supabase.co"
  supabaseAnahtar: "sb_publishable_S3EiGYNaqDHs1MKKAOrMGg_5fjO8hCj"   // Project Settings → API Keys → Publishable key (sb_publishable_…). Secret key asla buraya yazılmaz.
};
