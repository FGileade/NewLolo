/* Abertura Gileade Games: "Toque para começar", vídeo com som; toque no vídeo pula. */
(function () {
  if (location.pathname.indexOf('/sso') === 0) return;
  try {
    if (sessionStorage.getItem('gg-abertura')) return;
  } catch (e) {
    return;
  }
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  var box = document.createElement('button');
  box.type = 'button';
  box.setAttribute('aria-label', 'Toque para começar');
  box.style.cssText = 'position:fixed;inset:0;z-index:2147483647;margin:0;padding:0;border:0;width:100%;height:100%;background:#05060F;cursor:pointer';
  var video = document.createElement('video');
  video.preload = 'auto';
  video.playsInline = true;
  video.src = '/abertura/gileade-games-v1.mp4';
  video.style.cssText = 'width:100%;height:100%;object-fit:contain';
  var label = document.createElement('span');
  label.textContent = 'Toque para começar';
  label.style.cssText = 'position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);white-space:nowrap;padding:14px 26px;border:2px solid #60a5fa;border-radius:12px;color:#fff;font:700 18px sans-serif';
  box.appendChild(video);
  box.appendChild(label);

  var startedAt = 0;
  var limit = 0;
  var pad = 0;
  var padDown = true;

  function close() {
    clearTimeout(limit);
    clearInterval(pad);
    removeEventListener('keydown', key, true);
    video.pause();
    box.remove();
  }
  function act() {
    if (startedAt) {
      // toque duplo no começo não pula sem querer
      if (Date.now() - startedAt > 400) close();
      return;
    }
    startedAt = Date.now();
    try {
      sessionStorage.setItem('gg-abertura', '1');
    } catch (e) {}
    label.textContent = 'Pular';
    label.style.cssText = 'position:absolute;right:24px;bottom:24px;padding:8px 16px;border:1px solid rgba(255,255,255,.3);border-radius:8px;background:rgba(0,0,0,.5);color:#fff;font:600 14px sans-serif';
    box.setAttribute('aria-label', 'Pular abertura');
    limit = setTimeout(close, 7000);
    video.play().catch(function () {
      // controle (gamepad) não libera som: toca mudo
      video.muted = true;
      video.play().catch(close);
    });
  }
  function key(e) {
    e.preventDefault();
    e.stopImmediatePropagation();
    if (!e.repeat) act();
  }
  // o toque na abertura não chega ao jogo (evita música por cima)
  ['pointerdown', 'pointerup', 'mousedown', 'mouseup', 'touchstart', 'touchend', 'click'].forEach(function (type) {
    box.addEventListener(type, function (e) {
      e.stopPropagation();
      if (type === 'click') act();
    });
  });
  video.onended = close;
  video.onerror = close;
  addEventListener('keydown', key, true);
  pad = setInterval(function () {
    var list = navigator.getGamepads ? navigator.getGamepads() : [];
    var down = Array.prototype.some.call(list, function (g) {
      return g && g.buttons.some(function (b) { return b.pressed; });
    });
    if (down && !padDown) act();
    padDown = down;
  }, 100);
  (document.body || document.documentElement).appendChild(box);
})();
