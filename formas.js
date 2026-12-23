// Las flores y soles giran y la cinta se corre a medida que se baja por la página.
(function () {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  var raiz = document.documentElement, pide = false;
  addEventListener('scroll', function () {
    if (pide) return;
    pide = true;
    requestAnimationFrame(function () {
      pide = false;
      raiz.style.setProperty('--giro', (scrollY * .06).toFixed(1) + 'deg');
      raiz.style.setProperty('--corre', Math.round(-scrollY * .12));
    });
  }, { passive: true });
})();
