// İletişim formu.
// Supabase ayarlıysa mesaj güvenli biçimde kaydedilir ve /yonetim/ panelinde görünür.
// Ayarlı değilse (veya kayıt başarısız olursa) ziyaretçinin e-posta uygulaması, bilgiler yazılı olarak açılır.
(function () {
  var form = document.getElementById("iletisim-formu");
  var konu = document.getElementById("konu");
  if (!form || !konu) return;
  var A = window.GB_AYAR || {};
  var durum = document.getElementById("form-durum");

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

  var v = function (ad) { return ((form.elements[ad] && form.elements[ad].value) || "").trim(); };
  var yaz = function (metin) { if (durum) durum.textContent = metin; };

  function epostaIleAc() {
    var govde = "Ad soyad: " + v("ad") + "\n" +
      (v("kurum") ? "Kurum: " + v("kurum") + "\n" : "") +
      "E-posta: " + v("eposta") + "\n" +
      (v("telefon") ? "Telefon: " + v("telefon") + "\n" : "") +
      "Konu: " + v("konu") + "\n\n" + v("mesaj");
    window.location.href = "mailto:guldaneberk@gmail.com" +
      "?subject=" + encodeURIComponent("Konu: " + v("konu") + " · " + v("ad")) +
      "&body=" + encodeURIComponent(govde);
  }

  form.addEventListener("submit", function (e) {
    e.preventDefault();
    if (v("web")) return; // botlar için gizli alan
    if (!form.elements["kvkk"].checked) { yaz("Göndermeden önce aydınlatma metnini okuduğunuzu onaylayın."); return; }
    if (!A.supabaseUrl || !A.supabaseAnahtar) { epostaIleAc(); return; }

    var dugme = form.querySelector("button[type=submit]");
    dugme.disabled = true; yaz("Gönderiliyor…");
    fetch(A.supabaseUrl + "/rest/v1/mesajlar", {
      method: "POST",
      headers: { "apikey": A.supabaseAnahtar, "Authorization": "Bearer " + A.supabaseAnahtar, "Content-Type": "application/json", "Prefer": "return=minimal" },
      body: JSON.stringify({
        ad: v("ad").slice(0, 120), kurum: v("kurum").slice(0, 160), eposta: v("eposta").slice(0, 200),
        telefon: v("telefon").slice(0, 40), konu: v("konu").slice(0, 120), mesaj: v("mesaj").slice(0, 4000),
        sayfa: location.pathname.slice(0, 200), aydinlatma_onay: true
      })
    }).then(function (r) {
      if (!r.ok) throw new Error(r.status);
      if (window.GB_OLAY) window.GB_OLAY("form_gonderim", v("konu"));
      form.reset(); if (parametre) sec(parametre);
      yaz("Teşekkürler, mesajınız ulaştı. En kısa sürede size dönüş yapacağım.");
    }).catch(function () {
      yaz("Mesaj şu an kaydedilemedi. E-posta uygulamanız açılıyor; oradan gönderebilirsiniz.");
      epostaIleAc();
    }).then(function () { dugme.disabled = false; });
  });
})();
