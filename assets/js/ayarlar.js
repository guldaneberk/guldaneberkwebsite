// Site ayarları. Supabase projesi kurulunca iki değeri buraya yazın (README → "İletişim formu ve yönetim paneli").
// Anon anahtar herkese açık olacak şekilde tasarlanmıştır; veriyi koruyan şey veritabanındaki erişim kurallarıdır (supabase/kurulum.sql).
// Değerler boş kaldığı sürece form ziyaretçinin e-posta uygulamasını açar ve sayım yapılmaz.
window.GB_AYAR = {
  supabaseUrl: "",      // örnek: "https://abcdefgh.supabase.co"
  supabaseAnahtar: ""   // Project Settings → API → anon public key
};
