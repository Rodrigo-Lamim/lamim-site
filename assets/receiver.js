/* O receiver da capa: escolhe a faixa, move o ponteiro e acende o medidor de sinal.
   Sem este arquivo a página continua funcionando: todas as estações aparecem em lista. */
(function () {
  "use strict";

  document.documentElement.classList.add("js");

  var reduzMovimento = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var faixasValidas = ["tecnologia", "carros", "musica"];
  var faixaPadrao = "carros";

  var botoes = Array.prototype.slice.call(document.querySelectorAll(".faixa"));
  var bandas = Array.prototype.slice.call(document.querySelectorAll(".banda"));
  var ponteiro = document.querySelector(".ponteiro");
  var camada = document.querySelector(".estacoes");
  var sinal = document.querySelector(".sinal");
  if (!ponteiro || !camada || !sinal) return;

  var alvo = null;

  function sintonizar(freq) {
    if (alvo === freq) return;
    alvo = freq;
    sinal.classList.remove("forte");
    Array.prototype.forEach.call(camada.children, function (m) {
      m.classList.toggle("no-ar", Number(m.dataset.freq) === freq);
    });
    ponteiro.style.left = freq + "%";
    if (reduzMovimento) sinal.classList.add("forte");
  }

  ponteiro.addEventListener("transitionend", function (e) {
    if (e.propertyName === "left") sinal.classList.add("forte");
  });

  function desenharEstacoes(banda) {
    camada.textContent = "";
    banda.querySelectorAll(".estacao").forEach(function (item) {
      var freq = Number(item.dataset.freq);
      var marca = document.createElement(item.tagName === "A" ? "a" : "span");
      marca.className = "marca-estacao";
      if (item.tagName === "A") {
        marca.href = item.getAttribute("href");
        marca.tabIndex = -1;
      } else {
        marca.classList.add("fora-do-ar");
      }
      marca.dataset.freq = String(freq);
      marca.style.left = freq + "%";
      marca.textContent = item.dataset.curto;
      marca.setAttribute("aria-hidden", "true");
      marca.addEventListener("mouseenter", function () { sintonizar(freq); });
      camada.appendChild(marca);
    });
    afastarRotulos();
  }

  // Quando dois nomes ficam perto demais no mostrador, o de frequência maior desce uma linha
  // (até três). Nomes que passariam da borda do mostrador encostam nela.
  function afastarRotulos() {
    var marcas = Array.prototype.slice.call(camada.children);
    marcas.forEach(function (m) { m.classList.remove("linha-2", "linha-3", "na-esquerda", "na-direita"); });
    var caixa = camada.getBoundingClientRect();
    marcas.forEach(function (m) {
      var r = m.getBoundingClientRect();
      if (r.left < caixa.left) m.classList.add("na-esquerda");
      else if (r.right > caixa.right) m.classList.add("na-direita");
    });
    marcas.sort(function (a, b) { return Number(a.dataset.freq) - Number(b.dataset.freq); });
    var fins = [-Infinity, -Infinity, -Infinity];
    marcas.forEach(function (m) {
      var r = m.getBoundingClientRect();
      if (r.width === 0) return;
      var linha = 0;
      while (linha < 2 && r.left < fins[linha] + 6) linha++;
      if (linha === 1) m.classList.add("linha-2");
      if (linha === 2) m.classList.add("linha-3");
      fins[linha] = r.right;
    });
  }
  window.addEventListener("resize", afastarRotulos);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(afastarRotulos);

  function escolher(nome, atualizarEndereco) {
    if (faixasValidas.indexOf(nome) === -1) nome = faixaPadrao;
    botoes.forEach(function (b) {
      b.setAttribute("aria-pressed", String(b.dataset.faixa === nome));
    });
    var bandaEscolhida = null;
    bandas.forEach(function (s) {
      var esta = s.dataset.faixa === nome;
      s.hidden = !esta;
      if (esta) bandaEscolhida = s;
    });
    if (!bandaEscolhida) return;
    desenharEstacoes(bandaEscolhida);
    var primeira = bandaEscolhida.querySelector(".estacao");
    alvo = null;
    if (primeira) sintonizar(Number(primeira.dataset.freq));
    if (atualizarEndereco && window.history && history.replaceState) {
      history.replaceState(null, "", "#" + nome);
    }
  }

  botoes.forEach(function (b) {
    b.addEventListener("click", function () { escolher(b.dataset.faixa, true); });
  });

  document.querySelectorAll(".estacao").forEach(function (item) {
    var freq = Number(item.dataset.freq);
    item.addEventListener("mouseenter", function () { sintonizar(freq); });
    item.addEventListener("focus", function () { sintonizar(freq); });
  });

  window.addEventListener("hashchange", function () {
    escolher(location.hash.slice(1), false);
  });

  /* Ao abrir: o ponteiro parte do zero e corre até a primeira estação da faixa. */
  var inicial = location.hash.slice(1);
  if (!reduzMovimento) ponteiro.style.left = "0%";
  window.requestAnimationFrame(function () {
    window.requestAnimationFrame(function () {
      escolher(inicial || faixaPadrao, false);
    });
  });
})();
