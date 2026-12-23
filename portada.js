// Portada: datos sobre fotos, territorios, línea de pobreza, ruta de módulos, meta de ahorro y formulario. Cifras del DANE y del Reporte de Inclusión Financiera; la fuente va al pie de cada una.
(function () {
  var $ = function (id) { return document.getElementById(id); };
  var quieto = matchMedia('(prefers-reduced-motion: reduce)').matches;
  function pct(n) { return n.toFixed(1).replace('.', ',') + ' %'; }
  function pesos(n) { return '$' + Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.'); }
  function el(tag, cls, txt) { var e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; }
  function svg(tag, at, txt) {
    var e = document.createElementNS('http://www.w3.org/2000/svg', tag);
    for (var k in at) e.setAttribute(k, at[k]);
    if (txt != null) e.textContent = txt; return e;
  }
  function alVer(nodo, fn) {
    if (!('IntersectionObserver' in window)) { fn(); return; }
    var io = new IntersectionObserver(function (es) { if (es[0].isIntersecting) { io.disconnect(); fn(); } }, { threshold: .2 });
    io.observe(nodo);
  }
  // Grupo de botones donde solo uno queda elegido
  function opciones(caja, fn) {
    var bs = [].slice.call(caja.querySelectorAll('button'));
    bs.forEach(function (b, i) {
      b.addEventListener('click', function () {
        bs.forEach(function (x) { x.setAttribute('aria-pressed', String(x === b)); });
        fn(i);
      });
    });
  }
  function tabla(caja, cabeza, filas) {
    var t = el('table'), h = t.createTHead().insertRow(), b = t.createTBody();
    cabeza.forEach(function (c) { var th = el('th', '', c); th.scope = 'col'; h.appendChild(th); });
    filas.forEach(function (f) { var r = b.insertRow(); f.forEach(function (c) { r.insertCell().textContent = c; }); });
    caja.querySelectorAll('table').forEach(function (x) { x.remove(); });
    caja.appendChild(t);
  }

  /* ---------- de cada 100: la foto se destapa según la cifra ---------- */
  (function () {
    var caja = $('cuadros'), num = $('cien-num'), actual = 0, turno = 0, i;
    var datos = [
      [28, 'de cada 100 personas en Colombia vivían en pobreza monetaria en 2025. Son 14,4 millones.', 'img/barrio-pintado.jpg', 'Fuente: DANE, Pobreza monetaria 2025.'],
      [55, 'de cada 100 personas ocupadas trabajan en la informalidad. Son 13,2 millones.', 'img/mercado.jpg', 'Fuente: DANE, GEIH, junio a agosto de 2026. Cifra redondeada.'],
      [52, 'de cada 100 adultos tienen crédito formal, aunque 97 ya tienen una cuenta o depósito. El resto queda expuesto al gota a gota.', 'img/negocio.jpg', 'Fuente: Banca de las Oportunidades y Superfinanciera, Reporte de Inclusión Financiera 2025. Cifras redondeadas.']
    ];
    for (i = 0; i < 100; i++) {
      var c = el('i'); c.style.setProperty('--d', (Math.floor(i / 10) * 45 + i % 10 * 18) + 'ms'); caja.appendChild(c);
    }
    // recorta la foto a un cuadrado y reparte un pedazo a cada casilla
    function foto(ruta, listo) {
      var im = new Image();
      im.onload = function () {
        var w = im.naturalWidth, h = im.naturalHeight, corte = { 'img/barrio-pintado.jpg': [.6, .62, .55], 'img/mercado.jpg': [1, .62, 0], 'img/negocio.jpg': [1, .6, 0] }[ruta], l = Math.min(w, h) * corte[0], fx = corte[1], fy = corte[2];
        [].forEach.call(caja.children, function (c, i) {
          var t = c.offsetWidth * 10 / l, px = (w - l) * fx * t + (i % 10) * c.offsetWidth, py = (h - l) * fy * t + Math.floor(i / 10) * c.offsetHeight;
          c.style.backgroundImage = 'url(' + ruta + ')'; c.style.backgroundSize = w * t + 'px ' + h * t + 'px'; c.style.backgroundPosition = -px + 'px ' + -py + 'px';
        });
        if (listo) listo();
      };
      im.src = ruta;
    }
    var cual = 0;
    function mostrar(k) {
      var fin = datos[k][0], ini = actual, t0 = null, mio = ++turno; cual = k;
      actual = fin; $('cien-dice').textContent = datos[k][1]; $('cien-fuente').textContent = datos[k][3];
      caja.setAttribute('aria-label', 'Foto dividida en 100 cuadros, con ' + fin + ' destapados');
      [].forEach.call(caja.children, function (c) { c.classList.remove('si'); });
      setTimeout(function () {
        if (mio === turno) foto(datos[k][2], function () { if (mio === turno) [].forEach.call(caja.children, function (c, i) { c.classList.toggle('si', i < fin); }); });
      }, ini && !quieto ? 700 : 0);
      if (quieto) { num.textContent = fin; return; }
      requestAnimationFrame(function paso(t) {
        if (mio !== turno) return;
        if (!t0) t0 = t;
        var a = Math.min(1, (t - t0) / 900);
        num.textContent = Math.round(ini + (fin - ini) * (1 - Math.pow(1 - a, 3)));
        if (a < 1) requestAnimationFrame(paso);
      });
    }
    opciones($('cien-elige'), mostrar);
    alVer(caja, function () { if (!turno) mostrar(0); });
    addEventListener('resize', function () { if (turno) foto(datos[cual][2]); });
  })();

  /* ---------- pobreza 2012–2025 ---------- */
  (function () {
    var caja = $('linea'), globo = el('div', 'globo'), marca = null;
    var nombres = ['Todo el país', 'Ciudades', 'Campo'], colores = ['#05301A', '#0A7A3B', '#D4237F'];
    var series = [
      [41.0, 38.7, 37.0, 36.8, 36.8, 35.9, 35.5, 36.5, 43.1, 39.7, 36.6, 34.6, 31.8, 28.0],
      [35.3, 33.2, 31.2, 30.8, 31.6, 31.1, 30.7, 31.4, 41.5, 37.0, 33.8, 31.8, 28.6, 24.6],
      [58.9, 55.7, 54.9, 55.4, 52.9, 50.9, 51.0, 52.6, 48.6, 48.5, 45.9, 44.0, 42.5, 39.5]
    ];
    var n = 14, H = 380, m = { t: 14, r: 128, b: 30, l: 30 }, W, x, y, guia, puntos;
    function dibujar(animar) {
      W = caja.clientWidth; if (!W) return;
      x = function (i) { return m.l + i * (W - m.l - m.r) / (n - 1); };
      y = function (v) { return m.t + (60 - v) * (H - m.t - m.b) / 60; };
      var s = svg('svg', { width: W, height: H, viewBox: '0 0 ' + W + ' ' + H, tabindex: 0, role: 'img',
        'aria-label': 'Pobreza monetaria de 2012 a 2025. ' + nombres.map(function (t, k) { return t + ': de ' + pct(series[k][0]) + ' a ' + pct(series[k][13]); }).join('. ') + '. Usa las flechas para recorrer los años.' });
      [0, 20, 40, 60].forEach(function (v) {
        s.appendChild(svg('line', { x1: m.l, x2: W - m.r, y1: y(v), y2: y(v), stroke: v ? '#DCE5DF' : '#05301A' }));
        s.appendChild(svg('text', { x: m.l - 8, y: y(v) + 5, 'text-anchor': 'end' }, v));
      });
      [0, 4, 8, 13].forEach(function (i) { s.appendChild(svg('text', { x: x(i), y: H - 6, 'text-anchor': 'middle' }, 2012 + i)); });
      guia = svg('line', { y1: m.t, y2: y(0), stroke: '#05301A', opacity: 0 }); s.appendChild(guia);
      puntos = [];
      [0, 1, 2].forEach(function (k) {
        var p = svg('path', { d: series[k].map(function (v, i) { return (i ? 'L' : 'M') + x(i).toFixed(1) + ' ' + y(v).toFixed(1); }).join(''),
          fill: 'none', stroke: colores[k], 'stroke-width': k ? 5 : 2, 'stroke-linejoin': 'round', 'stroke-linecap': 'round' });
        s.appendChild(p);
        if (animar && !quieto) { p.setAttribute('pathLength', 1); p.style.strokeDasharray = 1; p.animate([{ strokeDashoffset: 1 }, { strokeDashoffset: 0 }], { duration: 1200, easing: 'ease-out' }); }
        var c = svg('circle', { cx: x(13), cy: y(series[k][13]), r: k ? 7 : 5, fill: colores[k], stroke: '#fff', 'stroke-width': 2 });
        s.appendChild(c); puntos.push([k, c]);
        // el total y las ciudades terminan cerca: sus nombres se separan
        s.appendChild(svg('text', { x: x(13) + 13, y: y(series[k][13]) + [-1, 21, 7][k], 'class': 'fin' }, nombres[k].replace('Todo el país', 'País') + ' ' + pct(series[k][13])));
      });
      s.addEventListener('pointermove', function (e) {
        apuntar(Math.max(0, Math.min(n - 1, Math.round((e.clientX - s.getBoundingClientRect().left - m.l) / (W - m.l - m.r) * (n - 1)))));
      });
      s.addEventListener('pointerleave', quitar); s.addEventListener('blur', quitar);
      s.addEventListener('focus', function () { if (s.matches(':focus-visible')) apuntar(13); });
      s.addEventListener('keydown', function (e) {
        var d = { ArrowLeft: -1, ArrowRight: 1 }[e.key]; if (!d) return;
        e.preventDefault(); apuntar(Math.max(0, Math.min(n - 1, (marca == null ? 13 : marca) + d)));
      });
      caja.textContent = ''; caja.appendChild(s); caja.appendChild(globo); quitar();
    }
    function apuntar(i) {
      marca = i;
      guia.setAttribute('x1', x(i)); guia.setAttribute('x2', x(i)); guia.setAttribute('opacity', .5);
      puntos.forEach(function (p) { p[1].setAttribute('cx', x(i)); p[1].setAttribute('cy', y(series[p[0]][i])); });
      globo.textContent = ''; globo.appendChild(el('b', '', 2012 + i));
      [2, 0, 1].forEach(function (k) {
        var f = el('div'); f.style.setProperty('--c', ['#fff', '#94B13A', '#FF7DBB'][k]); f.appendChild(el('b', '', pct(series[k][i]))); f.appendChild(el('span', '', nombres[k])); globo.appendChild(f);
      });
      var a = globo.offsetWidth, izq = x(i) + 14;
      if (izq + a > W) izq = Math.max(0, x(i) - a - 14);
      globo.style.transform = 'translate(' + izq + 'px,' + (H - m.b - globo.offsetHeight - 6) + 'px)';
      globo.classList.add('ver');
    }
    function quitar() {
      marca = null; globo.classList.remove('ver'); if (guia) guia.setAttribute('opacity', 0);
      (puntos || []).forEach(function (p) { p[1].setAttribute('cx', x(13)); p[1].setAttribute('cy', y(series[p[0]][13])); });
    }
    tabla($('linea-tabla'), ['Año'].concat(nombres), series[0].map(function (v, i) { return [2012 + i, pct(v), pct(series[1][i]), pct(series[2][i])]; }));
    dibujar(false);
    alVer(caja, function () { dibujar(true); });
    var ancho = caja.clientWidth;
    addEventListener('resize', function () { if (caja.clientWidth !== ancho) { ancho = caja.clientWidth; dibujar(false); } });
  })();

  /* ---------- compara tu territorio ---------- */
  (function () {
    var cols = $('cols'), lista = $('lugar'), modo, lugares, visto = false;
    var datos = [
      { ref: 28.0, refNombre: 'Colombia', que: 'de las personas vivía en pobreza monetaria en 2025', col: 'Departamento', inicio: 'Bogotá',
        etiqueta: 'Busca tu departamento', fuente: 'Fuente: DANE, Pobreza monetaria departamental 2025. El DANE publica 23 departamentos y Bogotá.',
        d: 'Chocó 65.3|La Guajira 60.2|Sucre 51.8|Magdalena 46.5|Bolívar 44.8|Cesar 44.4|Córdoba 44.0|Cauca 40.9|Huila 39.8|Caquetá 34.9|Norte de Santander 33.7|Nariño 33.4|Boyacá 31.6|Tolima 28.0|Atlántico 27.3|Santander 24.0|Meta 22.1|Valle del Cauca 21.8|Quindío 20.9|Risaralda 20.2|Antioquia 19.2|Bogotá 17.8|Caldas 17.5|Cundinamarca 15.1' },
      { ref: 42.0, refNombre: '23 ciudades', que: 'de las personas ocupadas trabaja en la informalidad', col: 'Ciudad', inicio: 'Bogotá',
        etiqueta: 'Busca tu ciudad', fuente: 'Fuente: DANE, GEIH, junio a agosto de 2026. Cúcuta, Barranquilla, Cali, Bucaramanga, Pereira, Medellín y Manizales incluyen su área metropolitana.',
        d: 'Sincelejo 65.4|Cúcuta 62.4|Riohacha 61.6|Montería 60.4|Valledupar 59.3|Florencia 58.9|Quibdó 57.7|Santa Marta 56.4|Villavicencio 54.8|Popayán 53.8|Barranquilla 50.8|Pasto 50.4|Neiva 48.8|Cartagena 47.5|Ibagué 47.3|Cali 43.8|Bucaramanga 43.1|Armenia 42.4|Pereira 39.7|Medellín 38.2|Manizales 35.3|Tunja 34.7|Bogotá 34.1' }
    ];
    datos.forEach(function (g) { g.d = g.d.split('|').map(function (t) { var i = t.lastIndexOf(' '); return [t.slice(0, i), +t.slice(i + 1)]; }); });
    function alto(v) { return v / 66 * 100 + '%'; }
    function elegir(i) {
      lista.value = i;
      [].forEach.call(cols.querySelectorAll('.c'), function (c, j) { c.classList.toggle('sel', j === i); });
      var l = lugares[i], dif = Math.round((l[1] - modo.ref) * 10) / 10, abs = Math.abs(dif);
      var ref = modo === datos[0] ? 'el total nacional' : 'el total de las 23 ciudades';
      var n = $('lugar-num'); n.textContent = l[1].toFixed(1).replace('.', ','); n.appendChild(el('small', '', ' %'));
      $('lectura').textContent = 'En ' + l[0] + ', ese porcentaje ' + modo.que + '. ' + (dif === 0 ? 'Es igual al total nacional.' :
        'Son ' + abs.toFixed(1).replace('.', ',') + (abs === 1 ? ' punto' : ' puntos') + (dif > 0 ? ' más que ' : ' menos que ') + ref + '.');
    }
    function crecer() { [].forEach.call(cols.querySelectorAll('.c i'), function (b, i) { b.style.transitionDelay = i * 20 + 'ms, 0s'; b.style.height = alto(lugares[i][1]); }); }
    function cargar(k) {
      modo = datos[k]; lugares = modo.d; cols.textContent = ''; lista.textContent = '';
      lugares.forEach(function (l) { var c = el('div', 'c'), b = el('i'); b.appendChild(el('span', '', l[0].replace('Norte de Santander', 'N. de Santander'))); c.appendChild(b); c.title = l[0] + ': ' + pct(l[1]); cols.appendChild(c); });
      var p = el('div', 'prom'); p.style.bottom = alto(modo.ref); p.appendChild(el('b', '', modo.refNombre + ' ' + pct(modo.ref))); cols.appendChild(p);
      lugares.map(function (l, i) { return [l[0], i]; }).sort(function (a, b) { return a[0].localeCompare(b[0], 'es'); })
        .forEach(function (o) { lista.add(new Option(o[0], o[1])); });
      $('lugar-et').textContent = modo.etiqueta; $('lugar-fuente').textContent = modo.fuente;
      tabla($('lugar-tabla'), [modo.col, k ? 'Informalidad' : 'Pobreza monetaria'], lugares.map(function (l) { return [l[0], pct(l[1])]; }));
      elegir(lugares.findIndex(function (l) { return l[0] === modo.inicio; }));
      if (visto) { cols.offsetHeight; crecer(); }
    }
    function desde(e) {
      var r = cols.getBoundingClientRect();
      elegir(Math.max(0, Math.min(lugares.length - 1, Math.floor((e.clientX - r.left) / r.width * lugares.length))));
    }
    cols.addEventListener('click', desde); cols.addEventListener('pointermove', desde);
    lista.addEventListener('change', function () { elegir(+lista.value); });
    opciones($('lugar-elige'), cargar);
    cargar(0);
    alVer(cols, function () { visto = true; crecer(); });
  })();

  alVer($('barras'), function () { $('barras').classList.add('on'); });

  /* ---------- ruta de Colombia Avanza ---------- */
  (function () {
    var caja = $('paradas'), ficha = $('ficha'), actual = 0;
    var grupos = ['Finanzas', 'Trabajo', 'Emprendimiento'];
    // nombre, grupo, semana de inicio, duración, pregunta, lo que se lleva
    var mods = [
      ['Educación financiera', 0, 1, 3, '¿A dónde se va mi dinero y cómo hago que alcance mejor?', 'tu presupuesto y una meta de ahorro'],
      ['Acceso a crédito', 0, 3, 2, '¿Cuándo me conviene endeudarme y cómo lo hago sin caer en trampas?', 'la lista «Antes de firmar»'],
      ['Fuentes de recursos', 0, 5, 2, '¿De dónde puedo conseguir recursos para mi proyecto o negocio?', 'tu mapa de fuentes y ficha de proyecto'],
      ['Cómo encontrar trabajo', 1, 7, 2, '¿Dónde y cómo busco trabajo de forma efectiva y segura?', 'tu plan de búsqueda semanal'],
      ['Perfil profesional', 1, 9, 2, '¿Cómo muestro lo que sé hacer?', 'hoja de vida y perfil en línea revisados'],
      ['Ley laboral', 1, 11, 3, '¿Cuáles son mis derechos y deberes cuando trabajo?', 'una guía de bolsillo con tus derechos'],
      ['Emprender y sus beneficios', 2, 13, 3, '¿Mi idea puede convertirse en un negocio y por qué conviene hacerlo de forma organizada?', 'modelo de negocio y hoja de costos y precios'],
      ['Cómo legalizarme', 2, 15, 3, '¿Qué necesito para formalizar mi negocio y qué gano al hacerlo?', 'tu ruta personal de formalización']
    ];
    var bs = mods.map(function (o, i) {
      var b = el('button'); b.type = 'button'; b.appendChild(el('b', '', i + 1)); b.appendChild(document.createTextNode(o[0]));
      b.addEventListener('click', function () { ir(i); }); caja.appendChild(b); return b;
    });
    function ir(i) {
      actual = i; var o = mods[i]; caja.style.setProperty('--i', i);
      bs.forEach(function (b, j) { b.setAttribute('aria-pressed', String(j === i)); b.classList.toggle('paso', j < i); });
      ficha.textContent = '';
      ficha.appendChild(el('p', '', grupos[o[1]] + ', semanas ' + o[2] + ' a ' + (o[2] + o[3] - 1)));
      ficha.appendChild(el('h3', '', o[0])); ficha.appendChild(el('p', 'grande', o[4])); ficha.appendChild(el('p', 'lleva', 'Te llevas: ' + o[5] + '.'));
      if (!quieto && ficha.animate) ficha.animate([{ clipPath: 'inset(0 100% 0 0)' }, { clipPath: 'inset(0 0 0 0)' }], { duration: 380, easing: 'cubic-bezier(.2,.8,.2,1)' });
      $('antes').disabled = i === 0; $('sigue').disabled = i === mods.length - 1;
    }
    $('antes').addEventListener('click', function () { ir(actual - 1); }); $('sigue').addEventListener('click', function () { ir(actual + 1); });
    ir(0);
  })();

  /* ---------- meta de ahorro en el celular de Platika (cuenta simple, sin intereses) ---------- */
  (function () {
    var ap = $('aporte'), me = $('meta');
    function pintar() {
      var a = +ap.value, g = +me.value, sem = Math.ceil(g / a);
      $('aporte-v').textContent = pesos(a); $('meta-v').textContent = pesos(g);
      ap.setAttribute('aria-valuetext', pesos(a) + ' por semana'); me.setAttribute('aria-valuetext', pesos(g) + ', en ' + sem + ' semanas');
      $('tel-meta').textContent = pesos(g);
      $('tel-sem').textContent = 'Llegas en ' + (sem > 104 ? 'unos ' + Math.round(sem / 52) + ' años' : sem + (sem === 1 ? ' semana' : ' semanas'));
      $('tel-barra').style.width = Math.min(100, sem / 52 * 100) + '%';
    }
    ap.addEventListener('input', pintar); me.addEventListener('input', pintar); pintar();
  })();

  /* ---------- formulario de voluntarios en dos pasos ---------- */
  (function () {
    var f = document.querySelector('#voluntario form'); if (!f) return;
    // cada etiqueta queda unida a su campo y el celular puede autocompletar
    var auto = ['given-name', 'family-name', 'tel', 'email', 'organization-title'];
    f.querySelectorAll('.p1 input').forEach(function (c, i) { c.id = 'vol-' + i; c.autocomplete = auto[i]; c.previousElementSibling.htmlFor = c.id; });
    f.querySelectorAll('[data-required-group]').forEach(function (g, i) {
      var n = g.querySelector('label'); n.id = 'vol-g' + i; g.setAttribute('role', 'group'); g.setAttribute('aria-labelledby', n.id);
    });
    f.querySelector('.err').setAttribute('role', 'alert');
    var guia = el('div', 'full'), pasos = el('div', 'pasos'), txt = el('span', '', 'Paso 1 de 2');
    pasos.appendChild(txt); pasos.appendChild(el('i')); guia.appendChild(pasos); f.insertBefore(guia, f.firstChild);
    var enviar = f.querySelector('.btn[type=submit]'); enviar.classList.add('p2');
    var sigue = el('button', 'btn p1', 'Continuar'); sigue.type = 'button';
    var volver = el('button', 'volver p2', 'Volver'); volver.type = 'button';
    f.insertBefore(sigue, enviar); f.appendChild(volver);
    f.classList.add('por-pasos'); f.noValidate = true;
    function ir(dos) {
      f.classList.toggle('paso2', dos); txt.textContent = 'Paso ' + (dos ? 2 : 1) + ' de 2'; f.querySelector('.err').textContent = '';
      var primero = f.querySelector(dos ? '.p2 input' : '.p1 input'); if (primero) primero.focus({ preventScroll: true });
      if (f.getBoundingClientRect().top < 80) scrollTo({ top: f.getBoundingClientRect().top + scrollY - 90, behavior: quieto ? 'auto' : 'smooth' });
    }
    function valida(sel) { return [].every.call(f.querySelectorAll(sel), function (c) { return c.reportValidity(); }); }
    function avanzar() { if (valida('.p1 input')) ir(true); }
    sigue.addEventListener('click', avanzar); volver.addEventListener('click', function () { ir(false); });
    // va antes del envío: en el paso 1 Enter avanza; en el 2 se revisa la autorización
    f.addEventListener('submit', function (e) {
      var dos = f.classList.contains('paso2');
      if (dos && [].every.call(f.querySelectorAll('[data-required-group]'), function (g) { return g.querySelector('input:checked'); }) && !valida('.p2 input')) { e.preventDefault(); e.stopImmediatePropagation(); }
      if (!dos) { e.preventDefault(); e.stopImmediatePropagation(); avanzar(); }
    }, true);
  })();
})();
