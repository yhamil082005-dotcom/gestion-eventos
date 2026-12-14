/*
 * EventosBo - Sistema Web de Gestión de Eventos y Venta de Entradas
 * Autor: Yhamil William Nina Calani
 * Los datos se guardan en localStorage (simula la base de datos del modelo relacional).
 */
const KEY = 'eventosbo_db_v1';
const SESSION = 'eventosbo_user';
const $ = s => document.querySelector(s);
const app = $('#app');

/* ---------- Base de datos (Modelo de Contenido) ---------- */
let db;
function load() {
  try { db = JSON.parse(localStorage.getItem(KEY)); } catch (e) { db = null; }
  if (!db) { db = JSON.parse(JSON.stringify(SEED)); save(); }
}
function save() { try { localStorage.setItem(KEY, JSON.stringify(db)); } catch (e) {} }
function nextId(prefix, list) {
  const n = list.reduce((m, x) => Math.max(m, parseInt(x.id.split('-')[1], 10) || 0), 0) + 1;
  return `${prefix}-${String(n).padStart(2, '0')}`;
}
const by = (list, id) => list.find(x => x.id === id);
const esc = s => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const bs = n => `Bs. ${n}`;
const fmtDate = d => d.split('-').reverse().join('-');

function currentUser() {
  const id = localStorage.getItem(SESSION);
  return id ? by(db.usuarios, id) : null;
}
function toast(msg) {
  const t = $('#toast'); t.textContent = msg; t.classList.add('show');
  setTimeout(() => t.classList.remove('show'), 2600);
}
function vendidas(idEvento) {
  return db.entradas.filter(e => e.id_evento === idEvento && e.estado !== 'Anulada').length;
}

/* ---------- Sesión ---------- */
function renderUser() {
  const u = currentUser();
  $('#userBox').innerHTML = u
    ? `<span>${esc(u.nombre)}</span><button class="btn sm ghost" style="color:#fff;border-color:#fff" id="out">Salir</button>`
    : `<a class="btn sm" href="#/login">Iniciar sesión</a>`;
  if (u) $('#out').onclick = () => { localStorage.removeItem(SESSION); renderUser(); location.hash = '#/inicio'; toast('Sesión cerrada'); };
}
function viewLogin() {
  app.innerHTML = `
  <div class="panel" style="max-width:460px">
    <h2>Iniciar sesión o registrarse</h2>
    <label for="lc">Carnet de identidad (CI)</label><input id="lc" inputmode="numeric">
    <label for="ln">Nombre completo (solo si es nuevo)</label><input id="ln">
    <label for="le">Email (solo si es nuevo)</label><input id="le" type="email">
    <label for="lt">Teléfono (solo si es nuevo)</label><input id="lt" inputmode="tel">
    <p style="margin-top:1rem"><button class="btn" id="go">Continuar</button></p>
    <p style="color:var(--muted);font-size:.85rem;margin-top:.8rem">Usuarios de prueba: CI 7019495 (organizador Eventos Andes) y 9948144 (organizador Fiesta Show).</p>
  </div>`;
  $('#go').onclick = () => {
    const ci = $('#lc').value.trim();
    if (!ci) return toast('Escribe tu CI');
    let u = db.usuarios.find(x => x.ci === ci);
    if (!u) {
      const nombre = $('#ln').value.trim(), email = $('#le').value.trim();
      if (!nombre || !email) return toast('Usuario nuevo: completa nombre y email');
      u = {id: nextId('U', db.usuarios), ci, nombre, email, telefono: $('#lt').value.trim()};
      db.usuarios.push(u); save(); toast('Cuenta creada');
    }
    localStorage.setItem(SESSION, u.id); renderUser();
    location.hash = sessionStorage.getItem('volver') || '#/inicio';
    sessionStorage.removeItem('volver');
  };
}
function needLogin() {
  if (currentUser()) return false;
  sessionStorage.setItem('volver', location.hash);
  location.hash = '#/login'; toast('Primero inicia sesión'); return true;
}

/* ---------- Nodo: Inicio ---------- */
function viewInicio() {
  const prox = db.eventos.filter(e => e.estado === 'Publicado').slice(0, 3);
  app.innerHTML = `
  <section class="hero">
    <h1>Tu próxima entrada está aquí.</h1>
    <p>Descubre conciertos, conferencias y obras en Bolivia. Compra en minutos y entra con tu código QR.</p>
    <a class="btn" href="#/catalogo">Ver eventos</a>
    <a class="btn ghost" href="#/organizador">Publicar un evento</a>
  </section>
  <h2>Próximos eventos</h2><div class="grid">${prox.map(cardEvento).join('')}</div>`;
}

/* ---------- Nodo: Catálogo de eventos ---------- */
function cardEvento(e) {
  const cat = by(db.categorias, e.id_categoria), ubi = by(db.ubicaciones, e.id_ubicacion);
  const quedan = e.cupo - vendidas(e.id);
  return `<article class="ticket">
    <div class="img" style="background:${e.color}">${esc(e.titulo.slice(0, 2).toUpperCase())}</div>
    <div class="body">
      <span class="tag">${esc(cat.nombre)}</span>
      <h3>${esc(e.titulo)}</h3>
      <div>${fmtDate(e.fecha)} · ${esc(ubi.lugar)}</div>
      <div class="price">${bs(e.precio)} <small style="font-weight:400;color:var(--muted)">(${quedan} disponibles)</small></div>
      <a class="btn sm" href="#/evento/${e.id}">Ver detalle</a>
    </div></article>`;
}
function viewCatalogo() {
  app.innerHTML = `<h2>Catálogo de eventos</h2>
  <div class="row panel">
    <div><label for="q">Buscar</label><input id="q" placeholder="Nombre del evento"></div>
    <div><label for="fc">Categoría</label><select id="fc"><option value="">Todas</option>${db.categorias.map(c => `<option value="${c.id}">${esc(c.nombre)}</option>`).join('')}</select></div>
  </div><div class="grid" id="lista"></div>`;
  const pintar = () => {
    const q = $('#q').value.toLowerCase(), c = $('#fc').value;
    const r = db.eventos.filter(e => e.estado === 'Publicado' && e.titulo.toLowerCase().includes(q) && (!c || e.id_categoria === c));
    $('#lista').innerHTML = r.length ? r.map(cardEvento).join('') : '<p>No hay eventos con esos filtros. Prueba con otra búsqueda.</p>';
  };
  $('#q').oninput = pintar; $('#fc').onchange = pintar; pintar();
}

/* ---------- Nodo: Detalle del evento (con mapa) ---------- */
function viewDetalle(id) {
  const e = by(db.eventos, id); if (!e) return viewInicio();
  const ubi = by(db.ubicaciones, e.id_ubicacion), cat = by(db.categorias, e.id_categoria);
  const org = by(db.organizadores, e.id_organizador), quedan = e.cupo - vendidas(e.id);
  const d = 0.006, bbox = `${ubi.lng - d},${ubi.lat - d},${ubi.lng + d},${ubi.lat + d}`;
  app.innerHTML = `
  <a class="crumb" href="#/catalogo">← Volver al catálogo</a>
  <div class="cols">
    <div class="panel">
      <span class="tag">${esc(cat.nombre)}</span>
      <h2 style="margin-top:.5rem">${esc(e.titulo)}</h2>
      <p><b>Fecha:</b> ${fmtDate(e.fecha)}</p>
      <p><b>Lugar:</b> ${esc(ubi.lugar)}, ${esc(ubi.direccion)} (${esc(ubi.ciudad)})</p>
      <p><b>Organiza:</b> ${esc(org.empresa)}</p>
      <p class="price" style="margin:.8rem 0">${bs(e.precio)} por entrada · ${quedan} disponibles</p>
      <a class="btn" href="#/comprar/${e.id}">Comprar entradas</a>
    </div>
    <div class="panel"><h3 style="margin-bottom:.6rem">Mapa de ubicación</h3>
      <iframe class="map" title="Mapa de ${esc(ubi.lugar)}" loading="lazy"
        src="https://www.openstreetmap.org/export/embed.html?bbox=${bbox}&layer=mapnik&marker=${ubi.lat},${ubi.lng}"></iframe>
      <p style="font-size:.85rem;margin-top:.5rem"><a target="_blank" rel="noopener" href="https://www.openstreetmap.org/?mlat=${ubi.lat}&mlon=${ubi.lng}#map=17/${ubi.lat}/${ubi.lng}">Abrir mapa completo</a></p>
    </div>
  </div>`;
}

/* ---------- Nodo: Compra de entradas (Compra + Pago + QR) ---------- */
function viewCompra(id) {
  if (needLogin()) return;
  const e = by(db.eventos, id); if (!e) return viewInicio();
  const quedan = e.cupo - vendidas(e.id);
  if (quedan <= 0) { app.innerHTML = `<div class="panel"><h2>Entradas agotadas</h2><p>Este evento ya no tiene entradas. <a href="#/catalogo">Ver otros eventos</a>.</p></div>`; return; }
  app.innerHTML = `
  <a class="crumb" href="#/evento/${e.id}">← Volver al evento</a>
  <div class="panel" style="max-width:560px">
    <h2>Comprar: ${esc(e.titulo)}</h2>
    <label for="cant">Cantidad (máx. ${Math.min(quedan, 6)})</label>
    <input id="cant" type="number" min="1" max="${Math.min(quedan, 6)}" value="1">
    <div id="asist"></div>
    <label for="met">Método de pago</label>
    <select id="met"><option>Tarjeta</option><option>QR Bancario</option><option>Transferencia</option></select>
    <p class="price" style="margin:1rem 0">Total: <span id="tot"></span></p>
    <button class="btn" id="pagar">Pagar y generar entradas</button>
  </div>`;
  const u = currentUser();
  const pintar = () => {
    const n = Math.max(1, Math.min(parseInt($('#cant').value) || 1, Math.min(quedan, 6)));
    $('#tot').textContent = bs(n * e.precio);
    $('#asist').innerHTML = Array.from({length: n}, (_, i) => `
      <label>Asistente ${i + 1}: nombre</label><input class="an" value="${i === 0 ? esc(u.nombre) : ''}">
      <label>Asistente ${i + 1}: CI</label><input class="ac" value="${i === 0 ? esc(u.ci) : ''}">`).join('');
  };
  $('#cant').oninput = pintar; pintar();
  $('#pagar').onclick = () => {
    const nombres = [...document.querySelectorAll('.an')].map(x => x.value.trim());
    const cis = [...document.querySelectorAll('.ac')].map(x => x.value.trim());
    if (nombres.some(x => !x) || cis.some(x => !x)) return toast('Completa los datos de todos los asistentes');
    const n = nombres.length, total = n * e.precio;
    // Procesar pago (simulado: siempre aprobado)
    const compra = {id: nextId('COM', db.compras), id_usuario: u.id, fecha: new Date().toISOString().slice(0, 10), total};
    db.compras.push(compra);
    db.pagos.push({id: nextId('PAG', db.pagos), id_compra: compra.id, metodo: $('#met').value, monto: total, estado: 'Aprobado'});
    nombres.forEach((nom, i) => {
      const ent = {id: nextId('ENT', db.entradas), id_evento: e.id, id_compra: compra.id, precio: e.precio,
        codigo: 'QR-' + String(db.entradas.length + 1).padStart(4, '0'), estado: 'Válida'};
      db.entradas.push(ent);
      db.asistentes.push({id: nextId('ASI', db.asistentes), id_entrada: ent.id, nombre: nom, ci: cis[i]});
    });
    save(); toast('Pago aprobado. Entradas generadas'); location.hash = '#/mis-entradas';
  };
}

/* ---------- Nodo: Mis entradas (QR) ---------- */
function viewMisEntradas() {
  if (needLogin()) return;
  const u = currentUser();
  const mias = db.entradas.filter(en => { const c = by(db.compras, en.id_compra); return c && c.id_usuario === u.id; });
  app.innerHTML = `<h2>Mis entradas</h2>` + (mias.length ? mias.map(en => {
    const ev = by(db.eventos, en.id_evento), as = db.asistentes.find(a => a.id_entrada === en.id);
    return `<div class="panel myticket">
      <div class="qr" data-code="${en.codigo}"></div>
      <div><h3>${esc(ev.titulo)}</h3><p>${fmtDate(ev.fecha)} · ${esc(by(db.ubicaciones, ev.id_ubicacion).lugar)}</p>
      <p>Asistente: ${esc(as ? as.nombre : '-')}</p><p>Código: <b>${en.codigo}</b></p>
      <p>Estado: <span class="${en.estado === 'Válida' ? 'ok' : 'bad'}">${en.estado}</span></p></div></div>`;
  }).join('') : `<div class="panel"><p>Aún no tienes entradas. <a href="#/catalogo">Explora los eventos</a>.</p></div>`);
  document.querySelectorAll('.qr').forEach(el => {
    if (window.QRCode) new QRCode(el, {text: el.dataset.code, width: 120, height: 120});
    else el.textContent = el.dataset.code;
  });
}

/* ---------- Nodo: Panel organizador (Dashboard, Acceso, Reportes) ---------- */
function viewOrganizador() {
  if (needLogin()) return;
  const u = currentUser();
  let org = db.organizadores.find(o => o.id_usuario === u.id);
  if (!org) {
    app.innerHTML = `<div class="panel" style="max-width:460px"><h2>Conviértete en organizador</h2>
      <label for="emp">Nombre de tu empresa o grupo</label><input id="emp">
      <p style="margin-top:1rem"><button class="btn" id="mk">Crear perfil de organizador</button></p></div>`;
    $('#mk').onclick = () => {
      const emp = $('#emp').value.trim(); if (!emp) return toast('Escribe un nombre');
      db.organizadores.push({id: nextId('ORG', db.organizadores), id_usuario: u.id, empresa: emp}); save(); viewOrganizador();
    }; return;
  }
  const mios = db.eventos.filter(e => e.id_organizador === org.id);
  const ents = db.entradas.filter(en => mios.some(m => m.id === en.id_evento));
  const ingresos = ents.reduce((s, x) => s + x.precio, 0);
  const idsEnt = ents.map(x => x.id);
  const accesos = db.accesos.filter(a => idsEnt.includes(a.id_entrada));
  const ingresados = new Set(accesos.filter(a => a.resultado === 'Permitido').map(a => a.id_entrada)).size;
  const max = Math.max(1, ...mios.map(m => vendidas(m.id)));

  app.innerHTML = `<h2>Panel organizador · ${esc(org.empresa)}</h2>
  <div class="stats">
    <div class="stat"><b>${ents.length}</b>Entradas vendidas</div>
    <div class="stat"><b>${bs(ingresos)}</b>Ingresos</div>
    <div class="stat"><b>${ingresados}</b>Asistentes ingresados</div>
    <div class="stat"><b>${mios.length}</b>Eventos publicados</div>
  </div>
  <div class="panel"><h3 style="margin-bottom:1.6rem">Ventas por evento</h3>
    <div class="bars">${mios.map(m => `<div style="height:${vendidas(m.id) / max * 100}%"><em>${vendidas(m.id)}</em><span>${esc(m.titulo.slice(0, 10))}</span></div>`).join('')}</div>
    <div style="height:1.4rem"></div></div>

  <div class="panel"><h3>Publicar evento</h3>
    <div class="row">
      <div><label for="et">Título</label><input id="et"></div>
      <div><label for="ef">Fecha</label><input id="ef" type="date"></div>
      <div><label for="ep">Precio (Bs.)</label><input id="ep" type="number" min="0" value="50"></div>
      <div><label for="ecu">Cupo</label><input id="ecu" type="number" min="1" value="100"></div>
    </div>
    <div class="row">
      <div><label for="ecat">Categoría</label><select id="ecat">${db.categorias.map(c => `<option value="${c.id}">${esc(c.nombre)}</option>`).join('')}</select></div>
      <div><label for="eub">Ubicación</label><select id="eub">${db.ubicaciones.map(c => `<option value="${c.id}">${esc(c.lugar)}</option>`).join('')}</select></div>
    </div>
    <p style="margin-top:1rem"><button class="btn" id="pub">Publicar evento</button></p></div>

  <div class="panel"><h3>Control de acceso</h3>
    <div class="row">
      <div><label for="cq">Código QR de la entrada</label><input id="cq" placeholder="Ej: QR-0001"></div>
      <div><label for="pu">Puerta</label><select id="pu"><option>Puerta 1</option><option>Puerta 2</option></select></div>
      <div><button class="btn" id="esc">Validar ingreso</button></div>
    </div><p id="res" style="margin-top:.8rem;font-weight:600"></p></div>

  <div class="panel"><h3>Reporte de asistencia</h3>
    <div class="table-wrap"><table><thead><tr><th>Evento</th><th>Vendidas</th><th>Ingresaron</th><th>Ausentes</th></tr></thead><tbody>
    ${mios.map(m => { const ids = db.entradas.filter(x => x.id_evento === m.id).map(x => x.id);
      const ing = new Set(db.accesos.filter(a => ids.includes(a.id_entrada) && a.resultado === 'Permitido').map(a => a.id_entrada)).size;
      return `<tr><td>${esc(m.titulo)}</td><td>${ids.length}</td><td>${ing}</td><td>${ids.length - ing}</td></tr>`; }).join('')}
    </tbody></table></div>
    <h3 style="margin:1.2rem 0 .5rem">Últimos accesos</h3>
    <div class="table-wrap"><table><thead><tr><th>Fecha y hora</th><th>Entrada</th><th>Puerta</th><th>Resultado</th></tr></thead><tbody>
    ${accesos.slice(-8).reverse().map(a => `<tr><td>${a.fecha_hora}</td><td>${by(db.entradas, a.id_entrada).codigo}</td><td>${a.puerta}</td><td class="${a.resultado === 'Permitido' ? 'ok' : 'bad'}">${a.resultado}</td></tr>`).join('') || '<tr><td colspan="4">Sin accesos registrados.</td></tr>'}
    </tbody></table></div></div>`;

  $('#pub').onclick = () => {
    const t = $('#et').value.trim(), f = $('#ef').value;
    if (!t || !f) return toast('Escribe el título y la fecha');
    const colores = ['#E8336D', '#3A5BD9', '#1B8A5A', '#B8741A', '#7A3FD1'];
    db.eventos.push({id: nextId('EV', db.eventos), titulo: t, fecha: f, id_organizador: org.id, id_categoria: $('#ecat').value,
      id_ubicacion: $('#eub').value, precio: +$('#ep').value || 0, cupo: +$('#ecu').value || 1, estado: 'Publicado',
      color: colores[db.eventos.length % colores.length]});
    save(); toast('Evento publicado'); viewOrganizador();
  };
  $('#esc').onclick = () => {
    const cod = $('#cq').value.trim().toUpperCase();
    const en = db.entradas.find(x => x.codigo === cod && idsEnt.includes(x.id));
    const ahora = new Date().toISOString().slice(0, 16).replace('T', ' ');
    let r = 'Permitido', msg;
    if (!en) { msg = 'Código no encontrado en tus eventos.'; r = null; }
    else if (en.estado !== 'Válida') { r = 'Rechazado'; msg = `Rechazado: la entrada está ${en.estado.toLowerCase()}.`; }
    else { en.estado = 'Usada'; msg = 'Permitido: entrada válida. Puede ingresar.'; }
    if (r) db.accesos.push({id: nextId('ACC', db.accesos), id_entrada: en.id, fecha_hora: ahora, puerta: $('#pu').value, resultado: r});
    save(); viewOrganizador();
    const p = $('#res'); p.textContent = msg; p.className = r === 'Permitido' ? 'ok' : 'bad';
  };
}

/* ---------- Router ---------- */
function route() {
  const [, ruta, param] = (location.hash || '#/inicio').split('/');
  document.querySelectorAll('.top nav a').forEach(a => a.classList.toggle('on', a.getAttribute('href') === '#/' + ruta));
  ({inicio: viewInicio, catalogo: viewCatalogo, evento: () => viewDetalle(param), comprar: () => viewCompra(param),
    'mis-entradas': viewMisEntradas, organizador: viewOrganizador, login: viewLogin}[ruta] || viewInicio)();
  window.scrollTo(0, 0);
}
load(); renderUser();
window.addEventListener('hashchange', route);
route();
