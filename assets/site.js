(function () {
  "use strict";
  var semMovimento = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var raiz = document.documentElement;

  // ---------------------------------------------------------------- download
  // "Baixar" aponta direto para o instalador da ultima versao publicada.
  // Sem resposta do GitHub, os links continuam levando para a pagina da ultima versao.
  fetch("https://api.github.com/repos/ykaamyoficial/YkSoundpad-releases/releases/latest", {
    headers: { Accept: "application/vnd.github+json" },
  })
    .then(function (r) { return r.ok ? r.json() : Promise.reject(r.status); })
    .then(function (release) {
      var asset = (release.assets || []).filter(function (a) { return /-setup\.exe$/i.test(a.name); })[0];
      if (!asset) return;
      document.querySelectorAll("[data-baixar]").forEach(function (link) { link.href = asset.browser_download_url; });
      var versao = String(release.tag_name || "").replace(/^v/, "");
      var texto = document.querySelector("[data-versao]");
      if (texto && versao) {
        texto.textContent = "Versão " + versao + " · " + Math.round(asset.size / 1048576) + " MB · Windows 10 e 11 (64 bits).";
      }
    })
    .catch(function () {});

  // ---------------------------------------------------------------- comparador (funciona mesmo sem animacao)
  var comparar = document.querySelector("[data-comparar]");
  if (comparar) {
    var controle = comparar.querySelector("input");
    var aplicar = function () { comparar.style.setProperty("--corte", controle.value + "%"); };
    controle.addEventListener("input", aplicar);
    aplicar();
  }

  // ---------------------------------------------------------------- perguntas abrem e fecham suave
  document.querySelectorAll(".perguntas details").forEach(function (det) {
    var resumo = det.querySelector("summary");
    var corpo = det.querySelector(".resposta");
    resumo.addEventListener("click", function (e) {
      if (semMovimento || !corpo.animate) return;
      e.preventDefault();
      if (det.open) {
        var a = corpo.animate([{ height: corpo.offsetHeight + "px", opacity: 1 }, { height: "0px", opacity: 0 }], { duration: 260, easing: "ease-in" });
        a.onfinish = function () { det.open = false; };
      } else {
        det.open = true;
        var h = corpo.offsetHeight;
        corpo.animate([{ height: "0px", opacity: 0 }, { height: h + "px", opacity: 1 }], { duration: 380, easing: "cubic-bezier(0.23, 1, 0.32, 1)" });
      }
    });
  });

  if (semMovimento) {
    document.querySelectorAll(".revelar").forEach(function (el) { el.classList.add("visivel"); });
    return;
  }

  // ---------------------------------------------------------------- entrada ao rolar
  if ("IntersectionObserver" in window) {
    var obs = new IntersectionObserver(function (entradas) {
      entradas.forEach(function (e) {
        if (!e.isIntersecting) return;
        e.target.classList.add("visivel");
        obs.unobserve(e.target);
        var numero = e.target.querySelector("[data-conta]");
        if (numero) contar(numero);
      });
    }, { rootMargin: "0px 0px -10% 0px" });
    // Itens irmaos entram um depois do outro
    document.querySelectorAll(".revelar").forEach(function (el) {
      var irmaos = Array.prototype.filter.call(el.parentNode.children, function (c) { return c.classList.contains("revelar"); });
      el.style.setProperty("--atraso", (irmaos.indexOf(el) % 6) * 90 + "ms");
      obs.observe(el);
    });
  } else {
    document.querySelectorAll(".revelar").forEach(function (el) { el.classList.add("visivel"); });
  }

  function contar(el) {
    var alvo = Number(el.getAttribute("data-conta"));
    if (!alvo) return;
    var inicio = null;
    var passo = function (agora) {
      if (inicio === null) inicio = agora;
      var t = Math.min(1, (agora - inicio) / 1100);
      el.textContent = Math.round(alvo * (1 - Math.pow(1 - t, 3)));
      if (t < 1) requestAnimationFrame(passo);
    };
    el.textContent = "0";
    requestAnimationFrame(passo);
  }

  // ---------------------------------------------------------------- brilho que segue o mouse nos cartoes
  document.querySelectorAll("[data-holofote] li").forEach(function (card) {
    card.addEventListener("pointermove", function (e) {
      var r = card.getBoundingClientRect();
      card.style.setProperty("--mx", e.clientX - r.left + "px");
      card.style.setProperty("--my", e.clientY - r.top + "px");
    });
  });

  // ---------------------------------------------------------------- efeitos ligados a rolagem
  var progresso = document.querySelector(".progresso");
  var topo = document.querySelector(".topo");
  var heroi = document.querySelector("[data-heroi]");
  var tela = document.querySelector("[data-inclina]");
  var barra = document.querySelector("[data-barra]");
  var auroras = document.querySelectorAll(".heroi .aurora");
  var passos = document.querySelectorAll(".passo-historia");
  var quadros = document.querySelectorAll("[data-quadro]");
  var pontos = document.querySelectorAll(".historia-pontos span");
  var linha = document.querySelector("[data-linha]");
  var links = document.querySelectorAll(".topo nav a[href^='#']");
  var secoes = Array.prototype.map.call(links, function (a) { return document.querySelector(a.getAttribute("href")); });
  var passoAtual = -1;
  var pendente = false;

  var limita = function (v) { return Math.max(0, Math.min(1, v)); };
  var suave = function (t) { return 1 - Math.pow(1 - t, 3); };

  function quadro() {
    pendente = false;
    var y = window.scrollY;
    var alto = window.innerHeight;
    var total = document.documentElement.scrollHeight - alto;

    progresso.style.setProperty("--p", total > 0 ? (y / total).toFixed(4) : 0);
    topo.classList.toggle("rolou", y > 12);

    // Abertura: a tela se endireita nos primeiros 55% da altura da janela e a barra sobe em seguida
    if (heroi && tela) {
      var t = limita(y / (alto * 0.55));
      tela.style.setProperty("--t", suave(t).toFixed(4));
      var b = limita((y - alto * 0.12) / (alto * 0.45));
      barra.style.setProperty("--b", suave(b).toFixed(4));
      auroras.forEach(function (a) { a.style.setProperty("--paralaxe", (y * 0.35).toFixed(1) + "px"); });
    }

    // Como funciona: o passo mais perto do meio da tela manda no quadro
    if (passos.length && window.innerWidth > 920) {
      var escolhido = 0;
      passos.forEach(function (p, i) {
        var r = p.getBoundingClientRect();
        if (r.top + r.height / 2 < alto * 0.62) escolhido = i;
      });
      if (escolhido !== passoAtual) {
        passoAtual = escolhido;
        passos.forEach(function (p, i) { p.classList.toggle("ativo", i === escolhido); });
        quadros.forEach(function (q) { q.classList.toggle("ativo", Number(q.getAttribute("data-quadro")) === escolhido); });
        pontos.forEach(function (p, i) { p.classList.toggle("ativo", i === escolhido); });
      }
    }

    // Linha dos passos de instalacao se desenha conforme entra na tela
    if (linha) {
      var r = linha.getBoundingClientRect();
      linha.style.setProperty("--l", suave(limita((alto * 0.85 - r.top) / (r.height + alto * 0.25))).toFixed(4));
    }

    // Link do menu da secao visivel
    var atual = -1;
    secoes.forEach(function (s, i) { if (s && s.getBoundingClientRect().top < alto * 0.4) atual = i; });
    links.forEach(function (a, i) { a.classList.toggle("atual", i === atual); });
  }

  function pedir() {
    if (!pendente) { pendente = true; requestAnimationFrame(quadro); }
  }
  window.addEventListener("scroll", pedir, { passive: true });
  window.addEventListener("resize", pedir);
  quadro();
})();
