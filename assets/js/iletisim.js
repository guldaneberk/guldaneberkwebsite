// İletişim formu: bilgileri ziyaretçinin e-posta uygulamasında hazır bir e-posta olarak açar.
// Hiçbir veri sitede saklanmaz, başka bir hizmete gönderilmez.
(function () {
  var form = document.getElementById("iletisim-formu");
  var konu = document.getElementById("konu");
  if (!form || !konu) return;
  var sec = function (deger) {
    for (var i = 0; i < konu.options.length; i++) {
      if (konu.options[i].text === deger) { konu.selectedIndex = i; return; }
    }
  };
  var parametre = new URLSearchParams(window.location.search).get("konu");
  if (parametre) sec(parametre);
  document.querySelectorAll("[data-konu]").forEach(function (a) {
    a.addEventListener("click", function () { sec(a.getAttribute("data-konu")); });
  });
  form.addEventListener("submit", function (e) {
    e.preventDefault();
    var v = function (ad) { return (form.elements[ad].value || "").trim(); };
    var govde = "Ad soyad: " + v("ad") + "\n" +
      (v("kurum") ? "Kurum: " + v("kurum") + "\n" : "") +
      "E-posta: " + v("eposta") + "\n" +
      "Konu: " + v("konu") + "\n\n" + v("mesaj");
    window.location.href = "mailto:guldaneberk@gmail.com" +
      "?subject=" + encodeURIComponent("Konu: " + v("konu") + " · " + v("ad")) +
      "&body=" + encodeURIComponent(govde);
  });
})();
