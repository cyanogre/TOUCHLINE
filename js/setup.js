/* TOUCHLINE — el juego te lleva de la mano al empezar: pretemporada guiada y tareas pendientes
 *
 * Partida nueva: antes del primer partido hay que dejar el club listo. En Inicio, en lugar de «Jugar», sale la lista:
 * firmar camiseta y proveedor técnico, aprender las primeras habilidades, equipar el alma (modo fantasía) y confirmar
 * el once. Cada paso te lleva a su sitio y el Profe lo explica señalando dónde tocar. Al acabar, ya se juega.
 * Después, la tarjeta «Pendiente» de Inicio recuerda lo que conviene atender (puntos sin gastar, un espacio de
 * patrocinio libre, una marca que quiere renovar, almas sin equipar, la ciudad del club para las tiendas…).
 * Partidas ya empezadas y modo torneo: sin pretemporada guiada.
 */
(function () {
  'use strict';
  const TL = window.TL;
  const U = TL.U;
  const esc = s => U.esc(String(s == null ? '' : s));
  const G = () => TL.Game, UI = () => TL.UI, CM = () => TL.Commerce;
  const fan = S => !!(TL.Events && TL.Events.fantasy(S));
  const NEEDED = ['shirt', 'kit', 'sleeve'];   // el nombre del estadio es opcional (cambia el nombre del estadio)
  const freeSlots = (S, list) => (list || NEEDED).filter(sl => S.com && !CM().sponsor(S, sl));
  const mentorOn = () => TL.Mentor && TL.Mentor.on();

  function nav(tab, sub, then) {
    const ui = UI();
    if (TL.UI.closeSheet) TL.UI.closeSheet();
    ui.tab = tab;
    if (tab === 'club' && sub) ui.clubTab = sub;
    if (tab === 'squad' && sub) ui.squadTab = sub;
    ui.render(false);
    if (then) setTimeout(then, 260);
  }
  const scrollTo = sel => { const el = document.querySelector(sel); if (el) el.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' }); };
  /** El Profe explica el paso (o, sin Profe, un aviso corto). */
  function explain(lines, hint) {
    if (mentorOn()) TL.Mentor.say(lines, { dim: true });
    else if (hint) TL.UI.toast(hint);
  }

  // ------------------------------------------------------------ Pasos de la pretemporada
  const STEPS = [
    { id: 'spons', ic: '💰', n: 'Firma tus patrocinadores',
      d: S => { const f = freeSlots(S).map(sl => TL.Sponsors.SHORT[sl].toLowerCase()); return f.length ? `Te falta: ${f.length > 1 ? f.slice(0, -1).join(', ') + ' y ' + f[f.length - 1] : f[0]}. Es dinero fijo cada semana.` : 'Camiseta, proveedor técnico y manga firmados.'; },
      done: S => !freeSlots(S).length,
      go: S => { const f = freeSlots(S)[0] || 'shirt'; nav('club', 'commercial', () => { scrollTo('#spn-' + f);
        explain([
          { sel: '#spn-' + f + ' .spn-offer', text: f === 'shirt' ? 'Empieza por la **camiseta**: es el contrato más gordo. Mira el **carácter** de cada marca y su **condición**: no todas piden lo mismo.' : f === 'kit' ? 'Ahora el **proveedor técnico**: la marca que os viste.' : 'Y la **manga**: menos dinero, pero suma cada semana.', emo: 'thinking' },
          { sel: '#spn-' + f + ' [data-act="sp-nego"]', text: 'Puedes **firmar** tal cual o **negociar**: pedir más, cambiar los años o quitar la condición. Pero cada marca tiene un límite… y si aprietas de más, se levanta de la mesa.', emo: 'laugh' },
          { text: 'Necesitamos **camiseta, proveedor y manga**: sin ellos, las cuentas no salen. El **nombre del estadio** es cosa tuya: si lo vendes, el estadio llevará el nombre de la marca.', emo: 'neutral' }
        ], 'Firma camiseta, proveedor técnico y manga: su oferta tal cual o negociando.'); }); } },
    { id: 'skills', ic: '🎓', n: 'Aprende tus primeras habilidades',
      d: S => S.mgr.points > 0 ? `Tienes ${S.mgr.points} punto${S.mgr.points > 1 ? 's' : ''} para tu árbol de mánager.` : 'Ya tienes tus primeras habilidades.',
      done: S => S.mgr.points <= 0 || !(TL.SkillTree && TL.SkillTree.canSpend(S)),
      go: S => nav('club', 'manager', () => { scrollTo('.sk-card');
        explain([
          { sel: '#sk-stage', text: 'Tu **árbol de mánager**: en el centro estás tú y salen ocho ramas. Lo que brilla está a tu alcance; lo de la niebla, aún no lo conoces.', emo: 'thinking' },
          { sel: '#sk-stage', text: 'Toca un nodo y **apréndelo**. Al hacerlo se despliegan sus vecinos: así se abren las ramas. Si dudas, **Pizarra** sube a todo el equipo y **Charla de vestuario** te da los descansos.', emo: 'happy' }
        ], 'Toca un nodo del árbol y apréndelo.'); }) },
    { id: 'soul', ic: '✨', n: 'Equipa tu alma', when: S => fan(S) && S.ev && S.ev.souls.length > 0,
      d: S => S.ev.souls.some(x => x.pid != null) ? 'Tu alma ya tiene dueño.' : 'Empiezas con el alma de una leyenda. Dásela a un jugador de su línea del campo.',
      done: S => S.ev.souls.some(x => x.pid != null),
      go: S => nav('squad', 'gear', () => { scrollTo('.gear-grid');
        explain([
          { sel: '.gear-grid', text: 'En este mundo el fútbol tiene **magia**: empiezas con un **alma** de leyenda. Tócala y elige a quién se la das.', emo: 'happy' },
          { text: 'Rinde **entera** en su línea del campo y a medias fuera de ella. Busca a alguien que juegue siempre.', emo: 'thinking' }
        ], 'Toca tu alma y equípasela a un jugador.'); }) },
    { id: 'xi', ic: '📋', n: 'Confirma tu once',
      d: S => st(S).xi ? 'Once confirmado.' : 'Te he puesto el once más en forma. Cambia el sistema o a quien quieras y confírmalo.',
      done: S => !!st(S).xi,
      go: S => nav('tactics', null, () => { window.scrollTo(0, 0);
        explain([
          { sel: '.setup-xi', text: 'Aquí está tu **once**. Cambia el **sistema** o toca a un jugador para cambiarlo. Cuando te guste, **confírmalo** y a jugar.', emo: 'thinking' }
        ], 'Revisa tu once y pulsa «Confirmar once».'); }) }
  ];
  const st = S => S.setup || (S.setup = { on: 0 });
  const steps = S => STEPS.filter(s => !s.when || s.when(S));

  /** Partida nueva: con pretemporada guiada (las ya empezadas y el torneo, no). */
  function init(S) {
    if (S.setup) return;
    const fresh = S.user != null && S.mode !== 'tour' && (S.week || 0) === 0 && !(S.history && S.history.length);
    S.setup = { on: fresh ? 1 : 0, seen: {}, xi: 0 };
  }
  /** ¿Aún no se puede jugar? */
  function blocking(S) {
    if (!S || S.mode === 'tour' || S.over || !S.setup || !S.setup.on) return false;
    return steps(S).some(s => !s.done(S));
  }
  function progress(S) { const L = steps(S); return { n: L.length, k: L.filter(s => s.done(S)).length, next: L.find(s => !s.done(S)) }; }

  /** Lo que sustituye a los botones de jugar mientras falta algo. */
  function gateHtml(S) {
    if (!blocking(S)) return '';
    const L = steps(S), P = progress(S);
    return `<div class="setup-gate"><div class="sg-head"><b>Antes del primer partido</b><span>${P.k} de ${P.n} listo</span></div>
      <div class="sg-bar"><i style="width:${P.k / P.n * 100}%"></i></div>
      <ol class="sg-list">${L.map(s => { const ok = s.done(S), first = s === P.next;
        return `<li class="${ok ? 'ok' : first ? 'now' : ''}"><span class="sg-ic">${ok ? '✓' : s.ic}</span><span class="grow"><b>${esc(s.n)}</b><small>${esc(s.d(S))}</small></span>
          ${ok ? '' : `<button class="btn sm ${first ? 'primary' : ''}" data-act="setup-go" data-id="${s.id}">${first ? 'Empezar' : 'Ir'}</button>`}</li>`; }).join('')}</ol>
      <button class="btn block sg-play" data-act="setup-go" data-id="${P.next.id}" aria-label="Jugar partido: antes, completa la lista">🔒 Jugar partido</button></div>`;
  }
  /** Si intentas jugar antes de tiempo. */
  function nudge(S) {
    const P = progress(S);
    TL.UI.toast(`Antes de jugar, deja el club listo: ${P.next.n.toLowerCase()}.`, true);
    if (UI().tab !== 'home') nav('home');
  }
  /** Tras cada acción: marca lo hecho y, al completar la lista, se abre el partido. */
  function after(S) {
    if (!S || !S.setup || !S.setup.on) return;
    const s0 = st(S);
    s0.seen = s0.seen || {};
    for (const s of steps(S)) if (s.done(S) && !s0.seen[s.id]) { s0.seen[s.id] = 1; TL.UI.toast(`✓ ${s.n}`); }
    // Patrocinios a medias: te lleva al siguiente espacio que falta
    const f = freeSlots(S)[0];
    if (f && UI().tab === 'club' && UI().clubTab === 'commercial') { setTimeout(() => scrollTo('#spn-' + f), 350); TL.UI.toast(`Firmado. Ahora: ${TL.Sponsors.SHORT[f].toLowerCase()}.`); }
    if (blocking(S)) return;
    s0.on = 0; s0.fin = 1;
    G().save();
    if (TL.FX && TL.FX.confetti) TL.FX.confetti();
    if (TL.SFX && TL.SFX.levelUp) TL.SFX.levelUp();
    const go = () => nav('home', null, () => window.scrollTo(0, 0));
    if (mentorOn()) {
      setTimeout(() => TL.Mentor.say([{ text: '**Club listo**, míster. Patrocinadores firmados, tus primeras habilidades y el once a tu gusto. Ahora sí: a por el primer partido.', emo: 'proud',
        choices: [{ label: 'Ir al partido', value: 'go', fx: () => setTimeout(go, 200) }, { label: 'Me quedo aquí', value: 'stay', reply: { text: 'Cuando quieras, el partido te espera en **Inicio**.', emo: 'happy' } }] }], { dim: true }), 500);
    } else { TL.UI.toast('¡Club listo! Ya puedes jugar el primer partido.'); setTimeout(go, 900); }
  }

  // ------------------------------------------------------------ Pendiente (después de la pretemporada)
  function todos(S) {
    if (!S || S.mode === 'tour' || S.over || blocking(S)) return [];
    const out = [];
    const has = id => !TL.Unlock || TL.Unlock.has(S, id);
    if (S.mgr && S.mgr.points > 0 && TL.SkillTree && TL.SkillTree.canSpend(S)) out.push({ ic: '🎓', t: `${S.mgr.points} punto${S.mgr.points > 1 ? 's' : ''} de habilidad sin gastar`, go: 'club:manager' });
    if (S.com) {
      const ren = Object.values(S.com.offers || {}).flat().filter(o => o && o.renew && !CM().sponsor(S, o.slot));
      for (const o of ren) out.push({ ic: '💰', t: `${o.brand} quiere renovar`, go: 'club:commercial', sl: o.slot });
      const free = freeSlots(S).filter(sl => !ren.some(o => o.slot === sl));
      for (const sl of free) out.push({ ic: '💰', t: `${TL.Sponsors.SHORT[sl]}: sin patrocinador`, go: 'club:commercial', sl });
    }
    if (fan(S) && S.ev) { const n = S.ev.souls.filter(x => x.pid == null).length; if (n) out.push({ ic: '✨', t: n === 1 ? 'Un alma sin equipar' : `${n} almas sin equipar`, go: 'squad:gear' }); }
    if (has('tiendas') && TL.Tiendas && !TL.Tiendas.homeCity(S)) out.push({ ic: '🌍', t: 'Dinos de qué ciudad es tu club (tiendas)', go: 'club:tiendas' });
    if (TL.Tiendas && S.tiendas) for (const t of S.tiendas.list) if (t.inc) out.push({ ic: TL.ic('shop'), t: `Tienda de ${t.city}: ${TL.Tiendas.incTitle(S, t)}`, go: 'club:tiendas', c: t.city });
    return out;
  }
  function todoCard(S) {
    const L = todos(S);
    if (!L.length) return '';
    return `<section class="card todo-card"><div class="card-head"><h2>Pendiente</h2><span class="muted">${L.length}</span></div>
      ${L.map(x => `<button class="todo-row" data-act="setup-todo" data-go="${x.go}"${x.sl ? ` data-sl="${x.sl}"` : ''}${x.c ? ` data-c="${esc(x.c)}"` : ''}><span class="todo-ic">${x.ic}</span><span class="grow">${esc(x.t)}</span><span class="todo-go">›</span></button>`).join('')}</section>`;
  }

  // ------------------------------------------------------------ Acciones y enganches
  const A = TL.UI.actions;
  A['setup-go'] = el => { const S = G().S, s = STEPS.find(x => x.id === el.dataset.id); if (s) s.go(S); };
  A['setup-xi'] = () => {
    const S = G().S;
    st(S).xi = 1;
    if (TL.SFX && TL.SFX.success) TL.SFX.success();
    G().save();
    TL.UI.refresh();
    after(S);
  };
  A['setup-todo'] = el => {
    const [tab, sub] = el.dataset.go.split(':'), sl = el.dataset.sl;
    if (el.dataset.c && TL.Tiendas) TL.Tiendas.want(el.dataset.c);   // abre la tienda que pide una decisión
    nav(tab, sub, sl ? () => scrollTo('#spn-' + sl) : null);
  };
  // Lo que completa pasos: aprender habilidades y equipar almas
  for (const k of ['skill', 'gear-on']) {
    const orig = A[k];
    if (orig) A[k] = (el, ev) => { orig(el, ev); after(G().S); };
  }
  /** Dónde acaba el primer elemento (el título de la página), contando los <div> que abre y cierra. */
  function endOfFirst(html) {
    if (!html.startsWith('<div')) return 0;
    const re = /<\/?div\b[^>]*>/g;
    let depth = 0, m;
    while ((m = re.exec(html))) { depth += m[0][1] === '/' ? -1 : 1; if (depth === 0) return m.index + m[0].length; }
    return 0;
  }
  // Tácticas: aviso para confirmar el once mientras dura la pretemporada
  const V = TL.UI.VIEWS;
  if (V && V.tactics) {
    const orig = V.tactics;
    V.tactics = S => {
      const html = orig(S);
      if (!blocking(S) || st(S).xi) return html;
      const banner = `<section class="card setup-xi"><span class="sx-ic">📋</span><div class="grow"><b>Tu once para empezar</b><small>Cambia el sistema o a quien quieras. Cuando te guste, confírmalo.</small></div>
        <button class="btn sm primary" data-act="setup-xi">Confirmar once</button></section>`;
      const cut = endOfFirst(html);   // justo debajo del título
      return html.slice(0, cut) + banner + html.slice(cut);
    };
  }

  TL.Setup = { STEPS, init, blocking, progress, gateHtml, nudge, after, todos, todoCard };
})();
