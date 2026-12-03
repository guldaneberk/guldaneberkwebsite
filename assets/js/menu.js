// Telefonda menüyü açıp kapatır; sayfa kayınca üst menüye hafif gölge verir.
(function () {
  var dugme = document.querySelector(".menu-dugme");
  var menu = document.getElementById("menu");
  var ust = document.querySelector(".ust");
  if (dugme && menu) {
    dugme.addEventListener("click", function () {
      var acik = menu.classList.toggle("acik");
      dugme.setAttribute("aria-expanded", acik ? "true" : "false");
    });
    menu.addEventListener("click", function (e) {
      if (e.target.tagName === "A") {
        menu.classList.remove("acik");
        dugme.setAttribute("aria-expanded", "false");
      }
    });
  }
  if (ust) {
    var kontrol = function () { ust.classList.toggle("golgeli", window.scrollY > 8); };
    window.addEventListener("scroll", kontrol, { passive: true });
    kontrol();
  }
})();

// Bağlantılar sayfasından (?b=1) gelindiyse üst şeritte, logonun yanında "← Geri dön" düğmesi gösterir (bağlantılar sayfasına götürür).
(function () {
  if (!new URLSearchParams(window.location.search).has("b")) return;
  var css = document.querySelector('link[rel="stylesheet"][href*="site.css"]');
  if (!css) return;
  var a = document.createElement("a");
  a.className = "geri-bag";
  a.href = new URL("../../baglantilar/", css.href).href;
  a.textContent = "← Geri dön";
  var ust = document.querySelector(".ust");
  var marka = ust && ust.querySelector(".marka");
  if (!marka) return;
  ust.classList.add("bag-geri");
  marka.insertAdjacentElement("afterend", a);
})();
