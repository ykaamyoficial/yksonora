// Botao "Baixar": aponta direto para o instalador da ultima versao publicada.
// Sem resposta do GitHub, os links continuam levando para a pagina da ultima versao.
(function () {
  var API = "https://api.github.com/repos/ykaamyoficial/YkSoundpad-releases/releases/latest";

  fetch(API, { headers: { Accept: "application/vnd.github+json" } })
    .then(function (r) { return r.ok ? r.json() : Promise.reject(r.status); })
    .then(function (release) {
      var asset = (release.assets || []).filter(function (a) {
        return /-setup\.exe$/i.test(a.name);
      })[0];
      if (!asset) return;
      document.querySelectorAll("[data-baixar]").forEach(function (link) {
        link.href = asset.browser_download_url;
      });
      var versao = String(release.tag_name || "").replace(/^v/, "");
      var mb = Math.round(asset.size / 1048576);
      var texto = document.querySelector("[data-versao]");
      if (texto && versao) {
        texto.textContent = "Versão " + versao + " · " + mb + " MB · Windows 10 e 11 (64 bits).";
      }
    })
    .catch(function () {});

  // Entrada suave dos blocos ao rolar.
  if (!("IntersectionObserver" in window)) return;
  var alvos = document.querySelectorAll(".recursos li, .galeria figure, .passos li, .perguntas details");
  var obs = new IntersectionObserver(function (entradas) {
    entradas.forEach(function (e) {
      if (e.isIntersecting) { e.target.classList.add("visivel"); obs.unobserve(e.target); }
    });
  }, { rootMargin: "0px 0px -8% 0px" });
  alvos.forEach(function (el, i) {
    el.classList.add("revelar");
    el.style.transitionDelay = (i % 3) * 80 + "ms";
    obs.observe(el);
  });
})();
