// Yönetim paneli: Supabase'e e-posta + şifre ile giriş, mesajlar ve sayımlar.
// Erişim kuralları veritabanında: yalnızca "yoneticiler" tablosundaki e-postalar veri görebilir.
(function () {
  var A = window.GB_AYAR || {};
  var $ = function (id) { return document.getElementById(id); };
  if (!A.supabaseUrl || !A.supabaseAnahtar) { $("ayar-yok").hidden = false; return; }

  var oturum = null;
  try { oturum = JSON.parse(sessionStorage.getItem("gb_oturum") || "null"); } catch (e) {}
  if (oturum && oturum.bitis < Date.now()) oturum = null;

  function istek(yol, secenek) {
    secenek = secenek || {};
    var h = { "apikey": A.supabaseAnahtar, "Content-Type": "application/json" };
    if (oturum) h["Authorization"] = "Bearer " + oturum.token;
    for (var k in (secenek.headers || {})) h[k] = secenek.headers[k];
    return fetch(A.supabaseUrl + yol, { method: secenek.method || "GET", headers: h, body: secenek.body }).then(function (r) {
      if (r.status === 401) { cikis(); throw new Error("Oturum süresi doldu, yeniden giriş yapın."); }
      if (!r.ok) return r.text().then(function (t) { throw new Error(t || r.status); });
      return r.status === 204 ? null : r.json();
    });
  }

  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function tarih(s) { return new Date(s).toLocaleString("tr-TR", { day: "2-digit", month: "long", year: "numeric", hour: "2-digit", minute: "2-digit" }); }

  function goster() {
    $("giris-bolumu").hidden = !!oturum; $("panel").hidden = !oturum; $("cikis").hidden = !oturum;
    if (oturum) yukle();
  }
  function cikis() { oturum = null; try { sessionStorage.removeItem("gb_oturum"); } catch (e) {} goster(); }

  $("giris-formu").addEventListener("submit", function (e) {
    e.preventDefault();
    var f = e.target; $("giris-durum").textContent = "Giriş yapılıyor…";
    fetch(A.supabaseUrl + "/auth/v1/token?grant_type=password", {
      method: "POST", headers: { "apikey": A.supabaseAnahtar, "Content-Type": "application/json" },
      body: JSON.stringify({ email: f.eposta.value.trim(), password: f.sifre.value })
    }).then(function (r) { return r.json().then(function (j) { if (!r.ok) throw new Error("E-posta veya şifre hatalı."); return j; }); })
      .then(function (j) {
        oturum = { token: j.access_token, bitis: Date.now() + (j.expires_in - 60) * 1000 };
        try { sessionStorage.setItem("gb_oturum", JSON.stringify(oturum)); } catch (e) {}
        $("giris-durum").textContent = ""; f.reset(); goster();
      }).catch(function (err) { $("giris-durum").textContent = err.message; });
  });
  $("cikis").addEventListener("click", cikis);
  $("yenile").addEventListener("click", yukle);
  $("gun").addEventListener("change", yukle);
  $("filtre").addEventListener("change", mesajlar);

  var ADLAR = { sayfa: "Sayfa görüntüleme", eposta_tiklama: "E-posta adresine tıklama", whatsapp_tiklama: "WhatsApp'a tıklama", form_gonderim: "Formdan gelen mesaj" };

  function yukle() {
    istek("/rest/v1/rpc/ozet", { method: "POST", body: JSON.stringify({ gun: +$("gun").value }) }).then(function (satirlar) {
      var top = {}, sayfa = {}, kaynak = {};
      satirlar.forEach(function (s) {
        top[s.tur] = (top[s.tur] || 0) + s.adet;
        if (s.tur === "sayfa") { sayfa[s.sayfa] = (sayfa[s.sayfa] || 0) + s.adet; kaynak[s.kaynak] = (kaynak[s.kaynak] || 0) + s.adet; }
      });
      $("sayilar").innerHTML = Object.keys(ADLAR).map(function (k) {
        return '<div class="yn-sayi"><strong>' + (top[k] || 0) + "</strong><span>" + ADLAR[k] + "</span></div>";
      }).join("");
      var tablo = function (o, adBasligi) {
        var l = Object.keys(o).sort(function (a, b) { return o[b] - o[a]; }).slice(0, 12);
        if (!l.length) return "<tr><td>Henüz kayıt yok.</td></tr>";
        return "<tr><th>" + adBasligi + "</th><th>Adet</th></tr>" + l.map(function (k) { return "<tr><td>" + esc(k === "baglantilar" ? "Instagram (bağlantılar sayfası)" : k === "/" ? "Ana sayfa" : k) + "</td><td>" + o[k] + "</td></tr>"; }).join("");
      };
      $("sayfalar").innerHTML = tablo(sayfa, "Sayfa");
      $("kaynaklar").innerHTML = tablo(kaynak, "Kaynak");
    }).catch(function (e) { $("sayilar").textContent = e.message; });
    mesajlar();
  }

  function mesajlar() {
    var d = $("filtre").value;
    istek("/rest/v1/mesajlar?select=*&durum=in.(" + d + ")&order=olusturma.desc&limit=200").then(function (l) {
      if (!l.length) { $("mesajlar").innerHTML = '<p class="yn-not">Bu listede mesaj yok.</p>'; return; }
      $("mesajlar").innerHTML = l.map(function (m) {
        return '<article class="yn-mesaj ' + m.durum + '">' +
          '<header><strong>' + esc(m.ad) + "</strong>" + (m.kurum ? " · " + esc(m.kurum) : "") +
          '<span class="yn-tarih">' + tarih(m.olusturma) + "</span></header>" +
          '<p class="yn-konu">' + esc(m.konu) + "</p>" +
          (m.mesaj ? '<p class="yn-metin">' + esc(m.mesaj) + "</p>" : "") +
          '<p class="yn-iletisim"><a href="mailto:' + esc(m.eposta) + "?subject=" + encodeURIComponent("Re: " + (m.konu || "")) + '">' + esc(m.eposta) + "</a>" + (m.telefon ? " · " + esc(m.telefon) : "") + "</p>" +
          '<div class="dugmeler">' +
          (m.durum !== "okundu" ? '<button class="dugme ikincil" data-id="' + m.id + '" data-durum="okundu">Okundu</button>' : "") +
          (m.durum !== "arsiv" ? '<button class="dugme ikincil" data-id="' + m.id + '" data-durum="arsiv">Arşivle</button>' : '<button class="dugme ikincil" data-id="' + m.id + '" data-durum="yeni">Geri al</button>') +
          "</div></article>";
      }).join("");
    }).catch(function (e) { $("mesajlar").textContent = e.message; });
  }

  $("mesajlar").addEventListener("click", function (e) {
    var b = e.target.closest("button[data-id]"); if (!b) return;
    b.disabled = true;
    istek("/rest/v1/mesajlar?id=eq." + b.dataset.id, { method: "PATCH", headers: { "Prefer": "return=minimal" }, body: JSON.stringify({ durum: b.dataset.durum }) })
      .then(mesajlar).catch(function (err) { b.disabled = false; b.textContent = "Olmadı: " + err.message; });
  });

  goster();
})();
