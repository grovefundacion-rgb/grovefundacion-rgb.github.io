// Gráficas interactivas de la portada. Cifras del DANE y del Reporte de Inclusión Financiera; la fuente va al pie de cada una.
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

  /* ---------- de cada 100 ---------- */
  (function () {
    var caja = $('puntos'), num = $('cien-num'), dice = $('cien-dice'), actual = 0, turno = 0;
    var datos = [
      [28, 'de cada 100 personas en Colombia vivían en pobreza monetaria en 2025. Son 14,4 millones.'],
      [55, 'de cada 100 personas ocupadas trabajan en la informalidad. Son 13,2 millones.'],
      [52, 'de cada 100 adultos tienen crédito formal, aunque 97 de cada 100 ya tienen una cuenta o depósito.']
    ];
    for (var i = 0; i < 100; i++) { var p = el('i'); p.style.transitionDelay = quieto ? '0s' : (i * 7) + 'ms'; caja.appendChild(p); }
    function mostrar(k) {
      var fin = datos[k][0], ini = actual, t0 = null, mio = ++turno;
      actual = fin; dice.textContent = datos[k][1];
      [].forEach.call(caja.children, function (p, i) { p.classList.toggle('si', i < fin); });
      caja.setAttribute('aria-label', fin + ' ' + datos[k][1]);
      if (quieto) { num.textContent = fin; return; }
      requestAnimationFrame(function paso(t) {
        if (mio !== turno) return;
        if (!t0) t0 = t;
        var a = Math.min(1, (t - t0) / 700);
        num.textContent = Math.round(ini + (fin - ini) * (1 - Math.pow(1 - a, 3)));
        if (a < 1) requestAnimationFrame(paso);
      });
    }
    dice.textContent = datos[0][1];
    opciones($('cien-elige'), mostrar);
    alVer(caja, function () { if (!turno) mostrar(0); });
  })();

  /* ---------- pobreza 2012–2025 ---------- */
  (function () {
    var caja = $('linea'), globo = el('div', 'globo'), sel = 0, marca = null;
    var nombres = ['Todo el país', 'Ciudades y cabeceras', 'Campo'];
    var series = [
      [41.0, 38.7, 37.0, 36.8, 36.8, 35.9, 35.5, 36.5, 43.1, 39.7, 36.6, 34.6, 31.8, 28.0],
      [35.3, 33.2, 31.2, 30.8, 31.6, 31.1, 30.7, 31.4, 41.5, 37.0, 33.8, 31.8, 28.6, 24.6],
      [58.9, 55.7, 54.9, 55.4, 52.9, 50.9, 51.0, 52.6, 48.6, 48.5, 45.9, 44.0, 42.5, 39.5]
    ];
    var n = 14, H = 270, m = { t: 14, r: 64, b: 28, l: 34 }, W, x, y, guia, puntos;
    function dibujar(animar) {
      W = caja.clientWidth; if (!W) return;
      x = function (i) { return m.l + i * (W - m.l - m.r) / (n - 1); };
      y = function (v) { return m.t + (60 - v) * (H - m.t - m.b) / 60; };
      var s = svg('svg', { width: W, height: H, viewBox: '0 0 ' + W + ' ' + H, tabindex: 0, role: 'img',
        'aria-label': 'Pobreza monetaria de 2012 a 2025, ' + nombres[sel] + ': de ' + pct(series[sel][0]) + ' a ' + pct(series[sel][13]) + '. Usa las flechas para recorrer los años.' });
      [0, 20, 40, 60].forEach(function (v) {
        s.appendChild(svg('line', { x1: m.l, x2: W - m.r, y1: y(v), y2: y(v), stroke: v ? '#EFE6D9' : '#BFB19B' }));
        s.appendChild(svg('text', { x: m.l - 8, y: y(v) + 4, 'text-anchor': 'end' }, v));
      });
      [0, 4, 8, 13].forEach(function (i) { s.appendChild(svg('text', { x: x(i), y: H - 6, 'text-anchor': 'middle' }, 2012 + i)); });
      guia = svg('line', { y1: m.t, y2: y(0), stroke: '#5B6A5F', opacity: 0 }); s.appendChild(guia);
      puntos = [];
      [0, 1, 2].sort(function (a, b) { return (a === sel) - (b === sel); }).forEach(function (k) {
        var on = k === sel;
        var d = series[k].map(function (v, i) { return (i ? 'L' : 'M') + x(i).toFixed(1) + ' ' + y(v).toFixed(1); }).join('');
        var p = svg('path', { d: d, fill: 'none', stroke: on ? '#BF5B34' : '#CDBBA1', 'stroke-width': on ? 3 : 2, 'stroke-linejoin': 'round', 'stroke-linecap': 'round' });
        s.appendChild(p);
        if (on && animar && !quieto) {
          p.setAttribute('pathLength', 1); p.style.strokeDasharray = 1;
          p.animate([{ strokeDashoffset: 1 }, { strokeDashoffset: 0 }], { duration: 1100, easing: 'ease-out' });
        }
        var c = svg('circle', { cx: x(13), cy: y(series[k][13]), r: on ? 5 : 4, fill: on ? '#BF5B34' : '#CDBBA1', stroke: '#fff', 'stroke-width': 2 });
        s.appendChild(c); puntos.push([k, c]);
        if (on) s.appendChild(svg('text', { x: x(13) + 10, y: y(series[k][13]) + 5, 'class': 'fuerte' }, pct(series[k][13])));
      });
      s.addEventListener('pointermove', function (e) {
        var r = s.getBoundingClientRect();
        apuntar(Math.max(0, Math.min(n - 1, Math.round((e.clientX - r.left - m.l) / (W - m.l - m.r) * (n - 1)))));
      });
      s.addEventListener('pointerleave', quitar); s.addEventListener('blur', quitar);
      s.addEventListener('focus', function () { if (s.matches(':focus-visible')) apuntar(marca == null ? 13 : marca); });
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
        var f = el('div', k === sel ? 'sel' : ''); f.appendChild(el('b', '', pct(series[k][i]))); f.appendChild(el('span', '', nombres[k])); globo.appendChild(f);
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
    opciones($('linea-elige'), function (k) { sel = k; dibujar(true); });
    tabla($('linea-tabla'), ['Año'].concat(nombres), series[0].map(function (v, i) { return [2012 + i, pct(v), pct(series[1][i]), pct(series[2][i])]; }));
    dibujar(false);
    alVer(caja, function () { dibujar(true); });
    var ancho = caja.clientWidth;
    addEventListener('resize', function () { if (caja.clientWidth !== ancho) { ancho = caja.clientWidth; dibujar(false); } });
  })();

  /* ---------- compara tu territorio ---------- */
  (function () {
    var cols = $('cols'), lista = $('lugar'), lectura = $('lectura'), modo, lugares, elegido, visto = false;
    var datos = [
      { ref: 28.0, refNombre: 'Colombia', que: 'de las personas vivían en pobreza monetaria en 2025', col: 'Departamento', inicio: 'Bogotá',
        etiqueta: 'Elige tu departamento', fuente: 'Fuente: DANE, Pobreza monetaria departamental 2025. El DANE publica 23 departamentos y Bogotá.',
        d: 'Chocó 65.3|La Guajira 60.2|Sucre 51.8|Magdalena 46.5|Bolívar 44.8|Cesar 44.4|Córdoba 44.0|Cauca 40.9|Huila 39.8|Caquetá 34.9|Norte de Santander 33.7|Nariño 33.4|Boyacá 31.6|Tolima 28.0|Atlántico 27.3|Santander 24.0|Meta 22.1|Valle del Cauca 21.8|Quindío 20.9|Risaralda 20.2|Antioquia 19.2|Bogotá 17.8|Caldas 17.5|Cundinamarca 15.1' },
      { ref: 42.0, refNombre: '23 ciudades', que: 'de las personas ocupadas trabajan en la informalidad', col: 'Ciudad', inicio: 'Bogotá',
        etiqueta: 'Elige tu ciudad', fuente: 'Fuente: DANE, GEIH, junio a agosto de 2026. Cúcuta, Barranquilla, Cali, Bucaramanga, Pereira, Medellín y Manizales incluyen su área metropolitana.',
        d: 'Sincelejo 65.4|Cúcuta 62.4|Riohacha 61.6|Montería 60.4|Valledupar 59.3|Florencia 58.9|Quibdó 57.7|Santa Marta 56.4|Villavicencio 54.8|Popayán 53.8|Barranquilla 50.8|Pasto 50.4|Neiva 48.8|Cartagena 47.5|Ibagué 47.3|Cali 43.8|Bucaramanga 43.1|Armenia 42.4|Pereira 39.7|Medellín 38.2|Manizales 35.3|Tunja 34.7|Bogotá 34.1' }
    ];
    datos.forEach(function (g) { g.d = g.d.split('|').map(function (t) { var i = t.lastIndexOf(' '); return [t.slice(0, i), +t.slice(i + 1)]; }); });
    function alto(v) { return v / 70 * 100 + '%'; }
    function elegir(i) {
      elegido = i; lista.value = i;
      [].forEach.call(cols.querySelectorAll('.c'), function (c, j) { c.classList.toggle('sel', j === i); });
      var l = lugares[i], dif = Math.round((l[1] - modo.ref) * 10) / 10, texto = modo.que + '. ';
      var ref = modo === datos[0] ? 'el total nacional' : 'el total de las 23 ciudades';
      texto += dif === 0 ? 'Es igual ' + ref.replace('el ', 'al ') + '.' :
        Math.abs(dif).toFixed(1).replace('.', ',') + (Math.abs(dif) === 1 ? ' punto' : ' puntos') + (dif > 0 ? ' más que ' : ' menos que ') + ref + '.';
      lectura.textContent = ''; lectura.appendChild(el('b', '', l[0] + ': ' + pct(l[1]))); lectura.appendChild(document.createTextNode(texto));
    }
    function crecer() { [].forEach.call(cols.querySelectorAll('.c i'), function (b, i) { b.style.transitionDelay = quieto ? '0s' : i * 18 + 'ms, 0s'; b.style.height = alto(lugares[i][1]); }); }
    function cargar(k) {
      modo = datos[k]; lugares = modo.d; cols.textContent = ''; lista.textContent = '';
      [20, 40, 60].forEach(function (v) { var g = el('div', 'g'); g.style.bottom = alto(v); g.appendChild(el('span', '', v)); cols.appendChild(g); });
      lugares.forEach(function (l) { var c = el('div', 'c'); c.appendChild(el('i')); c.title = l[0] + ': ' + pct(l[1]); cols.appendChild(c); });
      var p = el('div', 'prom'); p.style.bottom = alto(modo.ref); p.appendChild(el('span', '', modo.refNombre + ' ' + pct(modo.ref))); cols.appendChild(p);
      lugares.map(function (l, i) { return [l[0], i]; }).sort(function (a, b) { return a[0].localeCompare(b[0], 'es'); })
        .forEach(function (o) { lista.add(new Option(o[0], o[1])); });
      $('lugar-et').textContent = modo.etiqueta; $('lugar-fuente').textContent = modo.fuente;
      $('ext-a').textContent = 'Más alto: ' + lugares[0][0]; $('ext-b').textContent = 'Más bajo: ' + lugares[lugares.length - 1][0];
      tabla($('lugar-tabla'), [modo.col, k ? 'Informalidad' : 'Pobreza monetaria'], lugares.map(function (l) { return [l[0], pct(l[1])]; }));
      elegir(lugares.findIndex(function (l) { return l[0] === modo.inicio; }));
      if (visto) { cols.offsetHeight; crecer(); }
    }
    function desde(e) {
      var r = cols.getBoundingClientRect();
      elegir(Math.max(0, Math.min(lugares.length - 1, Math.floor((e.clientX - r.left) / r.width * lugares.length))));
    }
    cols.addEventListener('click', desde);
    cols.addEventListener('pointermove', desde);
    lista.addEventListener('change', function () { elegir(+lista.value); });
    opciones($('lugar-elige'), cargar);
    cargar(0);
    alVer(cols, function () { visto = true; crecer(); });
  })();

  /* ---------- barras ---------- */
  document.querySelectorAll('.barras').forEach(function (b) {
    alVer(b, function () { b.querySelectorAll('i[data-v]').forEach(function (i) { i.style.width = i.getAttribute('data-v') + '%'; }); });
  });

  /* ---------- recorrido de Colombia Avanza ---------- */
  (function () {
    var caja = $('mods'), ficha = $('ficha');
    var grupos = [['Finanzas', '#BF5B34'], ['Trabajo', '#E9AB3C'], ['Emprendimiento', '#2F6B3B']];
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
    var ultimo = -1;
    function ver(i) {
      var o = mods[i]; ficha.textContent = '';
      ficha.appendChild(el('div', 'cuando', 'Módulo ' + (i + 1) + ', semanas ' + o[2] + ' a ' + (o[2] + o[3] - 1)));
      ficha.appendChild(el('h4', '', o[0])); ficha.appendChild(el('p', '', o[4])); ficha.appendChild(el('div', 'lleva', 'Te llevas: ' + o[5]));
      if (!quieto && ficha.animate) [].forEach.call(ficha.children, function (h, j) {
        h.animate([{ opacity: 0, transform: 'translateY(8px)' }, { opacity: 1, transform: 'none' }], { duration: 260, delay: j * 40, fill: 'backwards', easing: 'ease-out' });
      });
    }
    mods.forEach(function (o, i) {
      if (o[1] !== ultimo) { ultimo = o[1]; var g = el('div', 'grupo', grupos[o[1]][0]); g.style.setProperty('--c', grupos[o[1]][1]); caja.appendChild(g); }
      var b = el('button'); b.type = 'button'; b.setAttribute('aria-pressed', String(i === 0));
      b.appendChild(el('span', '', o[0]));
      var t = el('span', 't'), r = el('i');
      r.style.cssText = 'left:' + (o[2] - 1) / 17 * 100 + '%;width:' + o[3] / 17 * 100 + '%';
      r.style.setProperty('--c', grupos[o[1]][1]); r.style.setProperty('--d', i * .08 + 's');
      t.appendChild(r); b.appendChild(t); caja.appendChild(b);
    });
    var s = el('div', 'sem'); s.appendChild(el('span', '', 'Semana 1')); s.appendChild(el('span', '', '17')); caja.appendChild(s);
    opciones(caja, ver); ver(0);
    alVer(caja, function () { $('recorrido').classList.add('on'); });
  })();

  /* ---------- meta de ahorro (cuenta simple, sin intereses) ---------- */
  (function () {
    var ap = $('aporte'), me = $('meta'), caja = $('ahorro-graf');
    function corto(v) { return v >= 1e6 ? '$' + (v / 1e6).toFixed(1).replace('.0', '').replace('.', ',') + ' M' : '$' + Math.round(v / 1000) + ' mil'; }
    function pintar() {
      var a = +ap.value, g = +me.value, sem = Math.ceil(g / a);
      $('aporte-v').textContent = pesos(a); $('meta-v').textContent = pesos(g);
      ap.setAttribute('aria-valuetext', pesos(a) + ' por semana'); me.setAttribute('aria-valuetext', pesos(g));
      var res = $('ahorro-res'); res.textContent = '';
      res.appendChild(el('b', '', sem + (sem === 1 ? ' semana' : ' semanas')));
      res.appendChild(document.createTextNode('para llegar a tu meta. En un año juntarías ' + pesos(a * 52) + '.'));
      var W = caja.clientWidth; if (!W) return;
      var H = 240, l = 62, r = 14, t = 24, b = 28, total = a * 52, tope = Math.max(total, g) * 1.12;
      var x = function (s) { return l + s * (W - l - r) / 52; }, y = function (v) { return t + (1 - v / tope) * (H - t - b); };
      var s = svg('svg', { width: W, height: H, viewBox: '0 0 ' + W + ' ' + H, 'aria-hidden': 'true' });
      s.appendChild(svg('line', { x1: l, x2: W - r, y1: y(0), y2: y(0), stroke: '#BFB19B' }));
      s.appendChild(svg('text', { x: l - 8, y: y(0) + 4, 'text-anchor': 'end' }, '$0'));
      (W < 420 ? [0, 26, 52] : [0, 13, 26, 39, 52]).forEach(function (w) { s.appendChild(svg('text', { x: x(w), y: H - 6, 'text-anchor': w === 52 ? 'end' : w ? 'middle' : 'start' }, w ? w : 'Semana 0')); });
      s.appendChild(svg('path', { d: 'M' + x(0) + ' ' + y(0) + 'L' + x(52) + ' ' + y(total) + 'V' + y(0) + 'Z', fill: '#BF5B34', opacity: .12 }));
      s.appendChild(svg('path', { d: 'M' + x(0) + ' ' + y(0) + 'L' + x(52) + ' ' + y(total), stroke: '#BF5B34', 'stroke-width': 3, 'stroke-linecap': 'round' }));
      s.appendChild(svg('line', { x1: l, x2: W - r, y1: y(g), y2: y(g), stroke: '#5B6A5F', 'stroke-width': 1.5, 'stroke-dasharray': '6 4' }));
      s.appendChild(svg('text', { x: l + 4, y: y(g) - 7, 'class': 'fuerte' }, 'Tu meta: ' + corto(g)));
      if (sem <= 52) s.appendChild(svg('circle', { cx: x(g / a), cy: y(g), r: 7, fill: '#BF5B34', stroke: '#fff', 'stroke-width': 2 }));
      caja.textContent = ''; caja.appendChild(s);
    }
    ap.addEventListener('input', pintar); me.addEventListener('input', pintar); addEventListener('resize', pintar); pintar();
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
      if (f.getBoundingClientRect().top < 70) scrollTo({ top: f.getBoundingClientRect().top + scrollY - 90, behavior: quieto ? 'auto' : 'smooth' });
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
