/* Abertura Gileade Games: vídeo sem som, começa sozinho e não pode ser pulado.
   Dura 4 s contados do início do vídeo; a última imagem fica parada até completar. */
(function () {
  if (location.pathname.indexOf('/sso') === 0) return;
  try {
    if (sessionStorage.getItem('gg-abertura')) return;
    sessionStorage.setItem('gg-abertura', '1');
  } catch (e) {
    return;
  }
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  var DURACAO = 4000; // duração total da abertura, a partir do início do vídeo
  var ESPERA_CARREGAR = 6000; // se o vídeo não começar nesse tempo, a abertura sai

  var box = document.createElement('div');
  box.setAttribute('role', 'img');
  box.setAttribute('aria-label', 'Abertura Gileade Games');
  box.style.cssText = 'position:fixed;inset:0;z-index:2147483647;margin:0;padding:0;width:100%;height:100%;background:#05060F;touch-action:none;user-select:none;-webkit-user-select:none';
  var video = document.createElement('video');
  video.muted = true;
  video.autoplay = true;
  video.playsInline = true;
  video.disablePictureInPicture = true;
  video.src = '/abertura/gileade-games-v3.mp4';
  video.style.cssText = 'width:100%;height:100%;object-fit:contain;pointer-events:none';
  box.appendChild(video);

  var fim = 0;
  var carregar = 0;
  var comecou = false;
  function close() {
    clearTimeout(fim);
    clearTimeout(carregar);
    removeEventListener('keydown', key, true);
    removeEventListener('keyup', key, true);
    box.remove();
  }
  // teclas não pulam a abertura e não chegam ao jogo
  function key(e) {
    e.preventDefault();
    e.stopImmediatePropagation();
  }
  // toques e cliques não pulam a abertura e não chegam ao jogo
  ['pointerdown', 'pointerup', 'mousedown', 'mouseup', 'touchstart', 'touchend', 'click', 'dblclick', 'contextmenu'].forEach(function (type) {
    box.addEventListener(type, function (e) {
      e.stopPropagation();
      if (e.cancelable) e.preventDefault();
    }, {passive: false});
  });
  video.addEventListener('playing', function () {
    if (comecou) return;
    comecou = true;
    clearTimeout(carregar);
    fim = setTimeout(close, DURACAO);
  });
  // vídeo que não carrega nunca prende o jogo
  carregar = setTimeout(function () {
    if (!comecou) close();
  }, ESPERA_CARREGAR);
  video.onerror = close;
  addEventListener('keydown', key, true);
  addEventListener('keyup', key, true);
  (document.body || document.documentElement).appendChild(box);
  var playing = video.play();
  if (playing) playing.catch(close);
})();
