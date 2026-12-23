// Común a todas las páginas: menú en celular, avance de lectura, sección activa y aparición del contenido.
(function () {
  var header = document.querySelector('header.nav'), nav = header && header.querySelector('nav');
  if (!nav) return;

  // Menú en celular
  var btn = document.createElement('button');
  btn.type = 'button'; btn.className = 'menu-btn';
  btn.setAttribute('aria-expanded', 'false'); btn.setAttribute('aria-controls', 'menu');
  btn.innerHTML = '<i aria-hidden="true"></i>Menú';
  nav.id = 'menu'; nav.parentNode.insertBefore(btn, nav);
  function abrir(si) { nav.classList.toggle('abierto', si); btn.setAttribute('aria-expanded', String(si)); }
  btn.addEventListener('click', function () { abrir(!nav.classList.contains('abierto')); });
  nav.addEventListener('click', function (e) { if (e.target.closest('a')) abrir(false); });
  document.addEventListener('click', function (e) { if (!header.contains(e.target)) abrir(false); });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && nav.classList.contains('abierto')) { abrir(false); btn.focus(); }
  });

  // Avance de lectura y sección activa
  var links = [].slice.call(nav.querySelectorAll('a[href^="#"]')).map(function (a) {
    return { a: a, s: document.getElementById(a.getAttribute('href').slice(1)) };
  }).filter(function (x) { return x.s; });
  var pendiente = false;
  function pintar() {
    pendiente = false;
    var alto = document.documentElement.scrollHeight - innerHeight, activa = null;
    header.style.setProperty('--avance', alto > 0 ? Math.min(1, scrollY / alto) : 0);
    links.forEach(function (x) { if (x.s.getBoundingClientRect().top <= innerHeight * .4) activa = x; });
    links.forEach(function (x) {
      x.a.classList.toggle('aqui', x === activa);
      if (x === activa) x.a.setAttribute('aria-current', 'true'); else x.a.removeAttribute('aria-current');
    });
  }
  function pedir() { if (!pendiente) { pendiente = true; requestAnimationFrame(pintar); } }
  addEventListener('scroll', pedir, { passive: true }); addEventListener('resize', pedir); pintar();

  // El contenido aparece al llegar a él
  if (!('IntersectionObserver' in window) || document.body.classList.contains('portada')) return;
  var piezas = document.querySelectorAll('section .tile, section .chart, section .prog, section .event, section .photo, section .diagram, section .person, section .panel, section h2');
  var io = new IntersectionObserver(function (es) {
    es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('ya'); io.unobserve(e.target); } });
  }, { rootMargin: '0px 0px -6% 0px' });
  piezas.forEach(function (p) {
    if (p.getBoundingClientRect().top < innerHeight) return; // lo que ya se ve no se anima
    var i = [].indexOf.call(p.parentNode.children, p);
    p.style.setProperty('--r', Math.min(i, 3) * .08 + 's');
    p.classList.add('sube'); io.observe(p);
  });
})();
