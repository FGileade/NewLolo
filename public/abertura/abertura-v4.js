/* Abertura Gileade Games: vídeo sem som, começa sozinho; toque ou tecla pula; nunca prende o jogo. */
(function () {
  if (location.pathname.indexOf('/sso') === 0) return;
  try {
    if (sessionStorage.getItem('gg-abertura')) return;
    sessionStorage.setItem('gg-abertura', '1');
  } catch (e) {
    return;
  }
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  var box = document.createElement('button');
  box.type = 'button';
  box.setAttribute('aria-label', 'Pular abertura');
  box.style.cssText = 'position:fixed;inset:0;z-index:2147483647;margin:0;padding:0;border:0;width:100%;height:100%;background:#05060F;cursor:pointer';
  var video = document.createElement('video');
  video.muted = true;
  video.autoplay = true;
  video.playsInline = true;
  video.src = '/abertura/gileade-games-v3.mp4';
  video.style.cssText = 'width:100%;height:100%;object-fit:contain';
  var label = document.createElement('span');
  label.textContent = 'Pular';
  label.style.cssText = 'position:absolute;right:24px;bottom:24px;padding:8px 16px;border:1px solid rgba(255,255,255,.3);border-radius:8px;background:rgba(0,0,0,.5);color:#fff;font:600 14px sans-serif';
  box.appendChild(video);
  box.appendChild(label);

  var limit = 0;
  var pad = 0;
  var padDown = true;
  function close() {
    clearTimeout(limit);
    clearInterval(pad);
    removeEventListener('keydown', key, true);
    box.remove();
  }
  function key(e) {
    e.preventDefault();
    e.stopImmediatePropagation();
    close();
  }
  // o toque na abertura não chega ao jogo
  ['pointerdown', 'pointerup', 'mousedown', 'mouseup', 'touchstart', 'touchend', 'click'].forEach(function (type) {
    box.addEventListener(type, function (e) {
      e.stopPropagation();
      if (type === 'click') close();
    });
  });
  limit = setTimeout(close, 6000);
  video.onended = close;
  video.onerror = close;
  addEventListener('keydown', key, true);
  pad = setInterval(function () {
    var list = navigator.getGamepads ? navigator.getGamepads() : [];
    var down = Array.prototype.some.call(list, function (g) {
      return g && g.buttons.some(function (b) { return b.pressed; });
    });
    if (down && !padDown) close();
    padDown = down;
  }, 100);
  (document.body || document.documentElement).appendChild(box);
  var playing = video.play();
  if (playing) playing.catch(close);
})();
