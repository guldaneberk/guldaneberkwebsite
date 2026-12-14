// Çerezsiz sayım: sayfa görüntüleme ve e-posta adresine tıklama.
// Ziyaretçiye ait hiçbir kimlik, çerez, IP adresi veya tarayıcı bilgisi saklanmaz.
// Kaydedilenler yalnızca: olayın türü, sayfanın yolu, gelinen sitenin adı (varsa) ve zaman.
(function () {
  var A = window.GB_AYAR || {};
  if (!A.supabaseUrl || !A.supabaseAnahtar) return;
  if (navigator.doNotTrack === "1" || window.doNotTrack === "1") return;
  if (/^(localhost|127\.)/.test(location.hostname)) return;

  function kaynak() {
    if (new URLSearchParams(location.search).get("b") === "1") return "baglantilar";
    try {
      var r = document.referrer ? new URL(document.referrer).hostname : "";
      return r && r !== location.hostname ? r.replace(/^www\./, "").slice(0, 80) : "";
    } catch (e) { return ""; }
  }

  function gonder(tur, ek) {
    var veri = { tur: tur, sayfa: location.pathname.slice(0, 200), kaynak: kaynak(), ek: (ek || "").slice(0, 120) };
    try {
      fetch(A.supabaseUrl + "/rest/v1/olaylar", {
        method: "POST",
        keepalive: true,
        headers: { "apikey": A.supabaseAnahtar, "Authorization": "Bearer " + A.supabaseAnahtar, "Content-Type": "application/json", "Prefer": "return=minimal" },
        body: JSON.stringify(veri)
      }).catch(function () {});
    } catch (e) {}
  }
  window.GB_OLAY = gonder;

  gonder("sayfa");
  document.addEventListener("click", function (e) {
    var a = e.target.closest && e.target.closest('a[href^="mailto:"]');
    if (a) gonder("eposta_tiklama", a.closest("footer") ? "alt bilgi" : (a.closest("section") && a.closest("section").id) || "");
    var w = e.target.closest && e.target.closest('a[href^="https://wa.me/"]');
    if (w) gonder("whatsapp_tiklama", (w.querySelector("strong") || w).textContent.trim());
  });
})();
