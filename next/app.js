(function () {
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Навигация-пилюля: прячется при скролле вниз, возвращается при скролле вверх.
  var nav = document.getElementById('nav');
  var cue = document.getElementById('cue');
  var lastY = window.scrollY;
  var ticking = false;
  window.addEventListener('scroll', function () {
    if (ticking) return;
    ticking = true;
    window.requestAnimationFrame(function () {
      var y = window.scrollY;
      if (y > 120 && y > lastY + 4) nav.classList.add('is-hidden');
      else if (y < lastY - 4 || y <= 120) nav.classList.remove('is-hidden');
      if (cue) cue.classList.toggle('is-done', y > 40);
      lastY = y;
      ticking = false;
    });
  }, { passive: true });

  // Плавное появление блоков.
  if ('IntersectionObserver' in window) {
    var revealObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('in');
        revealObserver.unobserve(entry.target);
      });
    }, { threshold: 0.06, rootMargin: '0px 0px -5% 0px' });
    document.querySelectorAll('.reveal').forEach(function (el) { revealObserver.observe(el); });
  } else {
    document.querySelectorAll('.reveal').forEach(function (el) { el.classList.add('in'); });
  }

  // Видео: файл подгружаем заранее (за ~900px до экрана), играем только пока
  // ролик виден — иначе десяток webm одновременно декодируется в фоне.
  var videos = [].slice.call(document.querySelectorAll('video[data-src]'));
  if (!videos.length || !('IntersectionObserver' in window)) return;

  function ensureSrc(video) {
    if (video.getAttribute('src')) return;
    video.src = video.dataset.src;
    video.preload = 'metadata';
    video.load();
  }

  var loader = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (!entry.isIntersecting) return;
      ensureSrc(entry.target);
      loader.unobserve(entry.target);
    });
  }, { rootMargin: '900px 0px' });

  var player = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      var video = entry.target;
      if (entry.isIntersecting && !reduce) {
        ensureSrc(video);
        var p = video.play();
        if (p && p.catch) p.catch(function () {});
      } else {
        video.pause();
      }
    });
  }, { threshold: 0.25 });

  videos.forEach(function (video) {
    loader.observe(video);
    player.observe(video);
  });
})();
