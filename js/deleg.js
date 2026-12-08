/* TOUCHLINE — delegar por áreas
 *
 * Cada área del club la llevas tú o la deja en manos de alguien de la casa:
 * - El once: tu segundo pone a los mejores y deja descansar a los que llegan fundidos (js/engine.js → userLineup).
 * - Renovaciones: la secretaría técnica renueva a quien merece la pena y deja ir al resto.
 * - Patrocinios: el área comercial firma la oferta más segura en cada espacio libre y acepta las renovaciones.
 *   El nombre del estadio no lo vende sin ti: solo renueva al que ya está.
 * - Cantera: el entrenador de juveniles sube a los que ya no crecen en el filial y te sirven.
 * - Prensa: el jefe de prensa atiende a los medios después de los partidos (hace falta su habilidad).
 * - Entrenamientos y padrinos: el cuerpo técnico aplica lo que te propondría en la reunión técnica (js/reunion.js).
 * Lo que hacen por ti llega al buzón en una línea. Estado en S.deleg = { xi, ren, spn, can, pre, ent, pad }.
 */
(function () {
  'use strict';
  const TL = window.TL;
  const U = TL.U;
  const G = () => TL.Game;
  const W = () => TL.World;
  const M = () => TL.Market;
  const esc = s => U.esc(String(s == null ? '' : s));
  const st = S => S.deleg || (S.deleg = {});
  const has = (S, id) => !TL.Unlock || TL.Unlock.has(S, id);
  const gx = (S, m, f) => (S && S.gender === 'F' ? f : m);
  const lc1 = t => (/^(Tu|El|La|Los|Las) /.test(t) ? t.charAt(0).toLowerCase() + t.slice(1) : t);

  const AREAS = [
    { k: 'xi', ic: 'people', n: 'El once', who: 'Tu segundo',
      on: 'Pone a los mejores y deja descansar a los que llegan fundidos.', off: 'Eliges tú el once en Tácticas.' },
    { k: 'ren', ic: 'pen', n: 'Renovaciones', who: 'La secretaría técnica',
      on: 'Renueva a quien merece la pena y deja ir a los veteranos que ya no rinden.', off: 'Renuevas tú: si se te pasa, se van gratis.' },
    { k: 'spn', ic: 'coins', n: 'Patrocinios', who: 'El área comercial', show: S => !!S.com,
      on: 'Firma la oferta más segura en cada espacio libre y acepta las renovaciones. El estadio no lo toca.', off: 'Negocias tú cada contrato.' },
    { k: 'can', ic: 'sprout', n: 'Cantera', who: 'El entrenador de juveniles', show: S => has(S, 'filial') && TL.Academy && TL.Academy.on(S),
      on: 'Sube al primer equipo a los que ya no crecen en el filial y te sirven.', off: 'Subes tú a los canteranos.' },
    { k: 'pre', ic: 'mic', n: 'Prensa', who: 'El jefe de prensa', show: S => has(S, 'prensa') && TL.Prensa && TL.Prensa.canDelegate(S),
      on: 'Atiende a los medios después de los partidos. Ni ganas ni pierdes nada.', off: 'Vas tú a las ruedas de prensa.' },
    { k: 'ent', ic: 'dumbbell', n: 'Entrenamientos', who: S => staffWho(S, ['fitness', 'coach'], 'Tu cuerpo técnico'), show: S => staffHas(S, 'fitness') || staffHas(S, 'coach'),
      on: 'Cada semana deciden cuánto se aprieta y qué se trabaja, y te cuentan por qué.', off: 'Decides tú: te proponen y tú eliges.' },
    { k: 'pad', ic: 'sprout', n: S => gx(S, 'Padrinos', 'Madrinas'), who: S => staffWho(S, ['youth', 'assistant'], 'Tu cuerpo técnico'), show: S => !!S.lk && (staffHas(S, 'youth') || staffHas(S, 'assistant')),
      on: S => gx(S, 'Buscan padrino a los jóvenes que no lo tienen: el veterano que mejor les va.', 'Buscan madrina a las jóvenes que no la tienen: la veterana que mejor les va.'), off: S => gx(S, 'Eliges tú los padrinos: te proponen y tú decides.', 'Eliges tú las madrinas: te proponen y tú decides.') }
  ];
  const staffHas = (S, r) => has(S, 'tecnicos') && !!(TL.Staff && TL.Staff.of(S, r));
  /** Quién lo lleva: el primero de esos puestos que tengas, con su nombre de pila y su puesto. */
  function staffWho(S, roles, def) {
    for (const r of roles) {
      const s = TL.Staff && TL.Staff.of(S, r);
      if (s) return `${String(s.name).split(' ')[0]}, ${TL.Reunion ? TL.Reunion.roleName(S, s, r).toLowerCase() : 'del cuerpo técnico'}`;
    }
    return def;
  }
  const val = (S, x) => (typeof x === 'function' ? x(S) : x);
  const on = (S, k) => !!(S && S.deleg && S.deleg[k]) && (k !== 'pre' || (TL.Prensa && TL.Prensa.canDelegate(S)));
  const areas = S => AREAS.filter(a => !a.show || a.show(S));

  // ------------------------------------------------------------ Renovaciones
  const expiring = S => W().squad(S, S.user).concat(W().reserve ? W().reserve(S) : [])
    .filter(p => p.contract <= S.season + 1 && !(TL.Locker && TL.Locker.onLoan(S, p.id)));
  /** ¿Merece la pena renovarle? Los 16 mejores, los jóvenes con futuro y el segundo portero. */
  function worth(S, p) {
    const sq = W().squad(S, S.user).slice().sort((a, b) => b.ovr - a.ovr);
    const cut = (sq[15] || sq[sq.length - 1] || p).ovr, mid = (sq[Math.floor(sq.length / 2)] || p).ovr;
    if (p.res) return p.pot >= mid;
    if (p.age >= 34 && p.ovr < (sq[10] || p).ovr) return false;
    if (p.ovr >= cut) return true;
    if (p.age <= 23 && p.pot >= mid + 2) return true;
    if (p.pos === 'GK') return sq.filter(x => x.pos === 'GK' && x !== p && x.contract > S.season + 1).length < 2;
    return false;
  }
  function renewals(S) {
    if (!on(S, 'ren') || !S.fixtures || S.week < Math.floor(S.fixtures.length / 2) - 1) return;
    const d = st(S), done = [], gone = [];
    let fail = null;
    for (const p of expiring(S).sort((a, b) => b.ovr - a.ovr)) {
      if (!worth(S, p)) { if (!(d.go || []).includes(p.id)) gone.push(p); continue; }
      const ys = M().renewOptions(S, p);
      if (!ys.length) continue;
      const y = p.age >= 31 ? ys[0] : ys.includes(2) ? 2 : ys[0];
      const r = M().renew(S, p, y, true);
      if (r.ok) done.push(p); else { fail = r.msg; break; }
    }
    if (gone.length) d.go = (d.go || []).concat(gone.map(p => p.id));
    if (!done.length && !gone.length && !(fail && d.failS !== S.season)) return;
    const bits = [];
    if (done.length) bits.push(`Renovados: ${done.map(p => `${p.short} (hasta ${p.contract})`).join(', ')}.`);
    if (gone.length) bits.push(`Se irán gratis en verano: ${gone.map(p => p.short).join(', ')}. No compensa lo que piden.`);
    if (fail && d.failS !== S.season) { d.failS = S.season; bits.push(`No llega para más: ${fail}`); }
    G().mail(S, 'Renovaciones: lo ha llevado la secretaría', bits.join(' '), 'club');
  }

  // ------------------------------------------------------------ Patrocinios
  function sponsors(S) {
    if (!on(S, 'spn') || !S.com || !TL.Sponsors) return;
    const CM = TL.Commerce, out = [];
    for (const slot of Object.keys(CM.SLOTS)) {
      if (CM.sponsor(S, slot)) continue;
      const list = S.com.offers[slot] || [];
      const ren = list.find(o => o.renew);
      if (slot === 'stadium' && !ren) continue;   // poner nombre al estadio es cosa tuya
      const o = ren || list.find(x => x.style === 'safe') || list[0];
      if (!o) continue;
      const r = TL.Sponsors.sign(S, slot, o.id, ren ? { renew: true } : {});
      if (r.ok) out.push(`${TL.Sponsors.SHORT[slot]}: ${o.brand}, ${U.money(o.weekly)}/sem hasta ${o.until}`);
    }
    if (out.length) G().mail(S, 'Patrocinios: lo ha firmado el área comercial', out.join('. ') + '.', 'club');
  }

  // ------------------------------------------------------------ Cantera
  function academy(S) {
    if (!on(S, 'can') || !TL.Academy || !TL.Academy.on(S)) return;
    const A = TL.Academy, sq = W().squad(S, S.user).slice().sort((a, b) => b.ovr - a.ovr);
    const bar = (sq[17] || sq[sq.length - 1] || { ovr: 0 }).ovr;
    const up = [];
    for (const p of A.reserve(S).filter(A.atCap).sort((a, b) => b.ovr - a.ovr)) {
      if (p.ovr < bar - 2) continue;
      const r = A.promote(S, p);
      if (r.ok) up.push(p); else break;
    }
    if (up.length) G().mail(S, 'Cantera: suben del filial', `${up.map(p => p.short).join(', ')} ${up.length > 1 ? 'ya no crecen' : 'ya no crece'} en el filial y ${up.length > 1 ? 'suben' : 'sube'} al primer equipo. Ahí ${up.length > 1 ? 'seguirán' : 'seguirá'} mejorando si ${up.length > 1 ? 'juegan' : 'juega'}.`, 'club');
  }

  /** Lo que hacen por ti cada semana (después de la jornada). */
  function weekly(S) {
    if (!S || S.mode === 'tour' || S.fired || S.user == null) return;
    try { renewals(S); } catch (e) { console.warn('deleg ren', e); }
    try { sponsors(S); } catch (e) { console.warn('deleg spn', e); }
    try { academy(S); } catch (e) { console.warn('deleg can', e); }
    try { if (TL.Reunion) TL.Reunion.auto(S); } catch (e) { console.warn('deleg ent/pad', e); }
  }
  /** Al encender un área, actúa ya (no espera a la jornada). */
  function now(S, k) {
    if (k === 'ren') renewals(S);
    else if (k === 'spn') sponsors(S);
    else if (k === 'can') academy(S);
    else if (k === 'xi') TL.Engine.userLineup(S);
    else if ((k === 'ent' || k === 'pad') && TL.Reunion) TL.Reunion.auto(S, k);
  }

  // ------------------------------------------------------------ Interfaz
  function row(S, a) {
    const v = on(S, a.k);
    return `<button class="deleg ${v ? 'on' : ''}" data-act="deleg-set" data-k="${a.k}" aria-pressed="${v}"><span class="deleg-ic">${TL.ic(a.ic)}</span>
      <span class="grow"><b>${esc(val(S, a.n))}<em>${v ? esc(val(S, a.who)) : 'Tú'}</em></b><small>${esc(val(S, v ? a.on : a.off))}</small></span><span class="deleg-sw" aria-hidden="true"><i></i></span></button>`;
  }
  /** Una sola área (para ponerla en su pantalla: Tácticas, Renovaciones, Comercial). */
  function one(S, k) { const a = AREAS.find(x => x.k === k); return a && (!a.show || a.show(S)) ? row(S, a) : ''; }
  function count(S) { return areas(S).filter(a => on(S, a.k)).length; }
  function panel(S) {
    return `<div class="deleg-list">${areas(S).map(a => row(S, a)).join('')}</div>`;
  }
  const A = TL.UI.actions;
  A.deleg = () => {
    const S = G().S;
    TL.UI.sheet(TL.UI.sheetHead('Quién lleva qué') + `<p class="note">Lo que dejes en manos de tu gente lo harán ellos cada semana, y te lo contarán en el buzón. Lo puedes recuperar cuando quieras.</p>${panel(S)}`);
  };
  A['deleg-set'] = el => {
    const S = G().S, k = el.dataset.k, d = st(S), a = AREAS.find(x => x.k === k);
    if (!a) return;
    d[k] = !d[k];
    if (d[k]) now(S, k);
    TL.UI.toast(d[k] ? `${val(S, a.n)}: ahora ${lc1(val(S, a.who))}.` : `${val(S, a.n)}: lo llevas tú.`);
    G().save();
    // Repinta lo que haya abierto: la hoja (si es la de delegar) y la pantalla de debajo
    const box = el.closest('.deleg-list');
    if (box) box.outerHTML = panel(S);
    else el.outerHTML = one(S, k);
    if (TL.Reunion && document.querySelector('.sheet .reu-box')) TL.Reunion.repaint(S);
    else TL.UI.refresh();
  };

  TL.Deleg = { AREAS, on, areas, count, weekly, now, one, panel, worth };
})();
