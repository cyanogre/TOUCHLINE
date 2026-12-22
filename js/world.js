/* TOUCHLINE — construcción del mundo (ligas, clubes, jugadores), guardado y carga */
(function () {
  'use strict';
  const TL = window.TL;
  const F = TL.F, U = TL.U;

  // ------------------------------------------------------------ Nombres ficticios
  // Para canteranos, plantillas incompletas y agentes libres generados.
  const NAMES = {
    es: {
      m: ['Pablo', 'Hugo', 'Álvaro', 'Diego', 'Mario', 'Iker', 'Adrián', 'Sergio', 'Javier', 'Lucas', 'Mateo', 'Nicolás', 'Tomás', 'Gonzalo'],
      f: ['Lucía', 'Paula', 'Carla', 'Marta', 'Irene', 'Laura', 'Nerea', 'Alba', 'Claudia', 'Sara', 'Julia', 'Ainhoa'],
      s: ['García', 'Romero', 'Navarro', 'Ortega', 'Castillo', 'Herrera', 'Molina', 'Vidal', 'Ramos', 'Gil', 'Serrano', 'Ibáñez', 'Méndez', 'Rojas', 'Acosta', 'Ferreyra']
    },
    pt: {
      m: ['João', 'Rafael', 'Tiago', 'Gabriel', 'Bruno', 'Vinícius', 'Matheus', 'Rodrigo', 'Gustavo', 'Diogo', 'Leandro', 'Caio'],
      f: ['Beatriz', 'Mariana', 'Inês', 'Ana', 'Larissa', 'Camila', 'Rita', 'Letícia', 'Débora', 'Joana'],
      s: ['Silva', 'Santos', 'Oliveira', 'Pereira', 'Costa', 'Almeida', 'Ribeiro', 'Carvalho', 'Moura', 'Teixeira', 'Barbosa', 'Nunes']
    },
    en: {
      m: ['Jack', 'Harry', 'Oliver', 'George', 'Charlie', 'Leo', 'Mason', 'Tyler', 'Callum', 'Ryan', 'Ethan', 'Jamie', 'Noah', 'Lewis'],
      f: ['Ella', 'Grace', 'Chloe', 'Lily', 'Amelia', 'Freya', 'Lauren', 'Megan', 'Sophie', 'Hannah', 'Abbie'],
      s: ['Walker', 'Hughes', 'Turner', 'Barnes', 'Cooper', 'Ward', 'Bennett', 'Mills', 'Fletcher', 'Shaw', 'Harper', 'Doyle', 'Reid', 'Morgan']
    },
    fr: {
      m: ['Lucas', 'Théo', 'Enzo', 'Hugo', 'Maxime', 'Yanis', 'Mathis', 'Rayan', 'Baptiste', 'Kylian', 'Adrien', 'Noé'],
      f: ['Léa', 'Manon', 'Camille', 'Inès', 'Chloé', 'Clara', 'Jade', 'Louise', 'Margaux', 'Océane'],
      s: ['Martin', 'Bernard', 'Dubois', 'Laurent', 'Lefèvre', 'Moreau', 'Girard', 'Fournier', 'Mercier', 'Blanc', 'Garnier', 'Rousseau']
    },
    de: {
      m: ['Lukas', 'Jonas', 'Leon', 'Finn', 'Paul', 'Niklas', 'Felix', 'Tim', 'Jannik', 'Moritz', 'Elias', 'Ben'],
      f: ['Lena', 'Laura', 'Anna', 'Lea', 'Sophie', 'Marie', 'Johanna', 'Hannah', 'Lina', 'Klara'],
      s: ['Müller', 'Schmidt', 'Fischer', 'Weber', 'Wagner', 'Becker', 'Hoffmann', 'Koch', 'Richter', 'Wolf', 'Neumann', 'Krüger']
    },
    it: {
      m: ['Lorenzo', 'Matteo', 'Alessandro', 'Davide', 'Riccardo', 'Federico', 'Gabriele', 'Simone', 'Andrea', 'Tommaso', 'Nicolò'],
      f: ['Giulia', 'Sofia', 'Martina', 'Chiara', 'Alice', 'Aurora', 'Elisa', 'Sara', 'Valentina', 'Arianna'],
      s: ['Rossi', 'Russo', 'Ferrari', 'Esposito', 'Bianchi', 'Romano', 'Colombo', 'Ricci', 'Marino', 'Greco', 'Conti', 'Gallo']
    },
    nl: {
      m: ['Daan', 'Sem', 'Thijs', 'Bram', 'Jesse', 'Lars', 'Ruben', 'Milan', 'Stijn', 'Joris', 'Wout'],
      f: ['Emma', 'Sanne', 'Fleur', 'Lotte', 'Noor', 'Isa', 'Femke', 'Jill', 'Roos'],
      s: ['de Jong', 'Jansen', 'de Vries', 'Bakker', 'Visser', 'Smit', 'Meijer', 'Mulder', 'Bos', 'Vos', 'Peters', 'Dekker']
    },
    nord: {
      m: ['Oskar', 'Emil', 'William', 'Magnus', 'Mathias', 'Sander', 'Elias', 'Isak', 'Viktor', 'Anton', 'Jonas'],
      f: ['Ingrid', 'Maja', 'Freja', 'Ida', 'Nora', 'Emma', 'Astrid', 'Sigrid', 'Elin', 'Tuva'],
      s: ['Hansen', 'Johansson', 'Nielsen', 'Larsen', 'Andersen', 'Berg', 'Lindqvist', 'Dahl', 'Holm', 'Eriksen', 'Strand', 'Nyström']
    },
    slav: {
      m: ['Jakub', 'Luka', 'Marko', 'Filip', 'Kacper', 'Nikola', 'Stefan', 'Matej', 'Dominik', 'Andrei', 'Bogdan'],
      f: ['Zuzana', 'Ana', 'Katarzyna', 'Petra', 'Ivana', 'Maja', 'Elena', 'Tereza', 'Natalia'],
      s: ['Nowak', 'Kovač', 'Horvat', 'Novák', 'Popescu', 'Petrović', 'Kowalski', 'Marić', 'Jovanović', 'Dvořák', 'Ionescu', 'Babić']
    },
    tr: {
      m: ['Emre', 'Burak', 'Mert', 'Kerem', 'Arda', 'Yusuf', 'Ozan', 'Can', 'Efe', 'Barış'],
      f: ['Elif', 'Zeynep', 'Ece', 'Defne', 'Selin', 'Ayşe'],
      s: ['Yılmaz', 'Kaya', 'Demir', 'Şahin', 'Çelik', 'Aydın', 'Öztürk', 'Arslan', 'Doğan', 'Kılıç']
    },
    ar: {
      m: ['Mohammed', 'Abdullah', 'Faisal', 'Youssef', 'Omar', 'Khalid', 'Hamza', 'Saud', 'Nasser', 'Karim', 'Amine'],
      f: ['Fatima', 'Yasmin', 'Leila', 'Nour', 'Salma', 'Amira'],
      s: ['Al-Harbi', 'Al-Shehri', 'Al-Qahtani', 'Benali', 'Haddad', 'Mansour', 'El Amrani', 'Saleh', 'Hamdan', 'Bensaid']
    },
    af: {
      m: ['Moussa', 'Ibrahima', 'Kwame', 'Seydou', 'Chidi', 'Ousmane', 'Mamadou', 'Kofi', 'Samuel', 'Emmanuel'],
      f: ['Aminata', 'Fatou', 'Ngozi', 'Ama', 'Awa', 'Grace'],
      s: ['Diallo', 'Traoré', 'Koné', 'Mensah', 'Okafor', 'Ndiaye', 'Camara', 'Sarr', 'Boateng', 'Adeyemi', 'Touré']
    },
    asia: {
      m: ['Min-jun', 'Ji-ho', 'Hiroto', 'Haruto', 'Wei', 'Hao', 'Sota', 'Seo-jun', 'Yuto', 'Jun'],
      f: ['Ji-woo', 'Yui', 'Mei', 'Hina', 'Seo-yeon', 'Xin'],
      s: ['Kim', 'Lee', 'Park', 'Tanaka', 'Suzuki', 'Wang', 'Zhang', 'Choi', 'Sato', 'Liu']
    }
  };

  const REGION = {
    es: ['España', 'México', 'Argentina', 'Colombia', 'Uruguay', 'Chile', 'Perú', 'Venezuela', 'Ecuador', 'Paraguay', 'Bolivia', 'Costa Rica', 'Honduras', 'Panamá', 'Guatemala', 'El Salvador'],
    pt: ['Portugal', 'Brasil', 'Angola', 'Cabo Verde', 'Mozambique', 'Guinea-Bisáu'],
    en: ['Inglaterra', 'Escocia', 'Gales', 'Irlanda', 'Irlanda del Norte', 'Estados Unidos', 'Australia', 'Canadá', 'Nueva Zelanda', 'Jamaica'],
    fr: ['Francia', 'Bélgica', 'Luxemburgo', 'Haití'],
    de: ['Alemania', 'Austria', 'Suiza'],
    it: ['Italia'],
    nl: ['Países Bajos', 'Surinam', 'Curazao'],
    nord: ['Noruega', 'Suecia', 'Dinamarca', 'Islandia', 'Finlandia'],
    slav: ['Polonia', 'Chequia', 'Croacia', 'Serbia', 'Rumanía', 'Ucrania', 'Rusia', 'Eslovaquia', 'Eslovenia', 'Bosnia y Herzegovina', 'Bulgaria', 'Hungría', 'Montenegro', 'Macedonia del Norte'],
    tr: ['Turquía', 'Azerbaiyán'],
    ar: ['Arabia Saudí', 'Marruecos', 'Argelia', 'Egipto', 'Túnez', 'Catar', 'Emiratos Árabes Unidos', 'Irak', 'Jordania'],
    af: ['Senegal', 'Nigeria', 'Ghana', 'Costa de Marfil', 'Camerún', 'Mali', 'Guinea', 'Gambia', 'RD del Congo', 'Burkina Faso', 'Sudáfrica'],
    asia: ['Corea del Sur', 'Japón', 'China', 'India', 'Tailandia', 'Vietnam']
  };
  const REGION_OF = {};
  for (const [r, list] of Object.entries(REGION)) for (const n of list) REGION_OF[n] = r;

  function genName(natEs, gender) {
    const N = NAMES[REGION_OF[natEs] || 'en'];
    const first = U.pick(gender === 'F' ? N.f : N.m);
    const last = U.pick(N.s);
    return [first + ' ' + last, last];
  }

  const LINE_POS = {
    1: ['CB', 'CB', 'CB', 'RB', 'LB'],
    2: ['CM', 'CM', 'CDM', 'CAM', 'RM', 'LM'],
    3: ['ST', 'ST', 'RW', 'LW']
  };

  const ALT_SUGGEST = {
    GK: [], CB: ['CDM', 'RB', 'LB'], RB: ['RM', 'CB'], LB: ['LM', 'CB'], CDM: ['CM', 'CB'], CM: ['CDM', 'CAM'],
    CAM: ['CM', 'ST'], RM: ['RW', 'RB'], LM: ['LW', 'LB'], RW: ['RM', 'ST'], LW: ['LM', 'ST'], ST: ['CAM']
  };

  /** Las seis estadísticas de un jugador generado, coherentes con su puesto. */
  function genStats(pos, ovr) {
    const isGK = pos === 'GK', st = [];
    for (let i = 0; i < 6; i++) {
      let base = ovr + U.int(-9, 9);
      if (isGK && i === 4) base = U.int(30, 60); // velocidad del portero
      if (!isGK) {
        const line = F.LINE[pos];
        if (i === 4 && line >= 2) base -= line === 3 ? 25 : 8; // defensa en atacantes
        if (i === 1 && line === 1) base -= 18; // tiro en defensas
        if (i === 0 && pos === 'CB') base -= 8;
      }
      st.push(U.clamp(base, 20, 97));
    }
    return st;
  }

  // ------------------------------------------------------------ Divisiones inferiores
  /**
   * Añade a los datos base las divisiones inferiores de data/game/pyramid.js (clubes reales con
   * plantillas generadas). Es determinista: con la misma versión salen siempre los mismos jugadores,
   * así que la partida guarda solo sus cambios, como con los jugadores reales.
   */
  const pyrCache = {};
  function pyramid(data, ver) {
    const P = window.TL_PYRAMID && window.TL_PYRAMID[ver] && window.TL_PYRAMID[ver][data.gender];
    if (!ver || !P) return data;
    const key = data.gender + ver;
    if (pyrCache[key] && pyrCache[key].src === data) return pyrCache[key].out;
    // Azar con semilla fija mientras se genera (nombres, edades, medias…)
    let seed = 0x9e3779b9 ^ (ver * 7919) ^ (data.gender === 'F' ? 0x5bd1e995 : 0);
    const rng = () => { seed |= 0; seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
    const out = Object.assign({}, data, {
      leagues: data.leagues.slice(), clubs: data.clubs.slice(), players: data.players.slice(), promotion: data.promotion.slice(), pyr: ver
    });
    const norm = n => n.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]/g, '');
    const taken = new Set(out.clubs.map(c => norm(c[0])));
    const nationIdx = name => out.nations.findIndex(n => n[0] === name);
    const real = Math.random;
    Math.random = rng;
    try {
      const gauss = () => { let a = 0; for (let i = 0; i < 4; i++) a += rng(); return (a - 2) * 1.73; };
      const ageOf = () => U.weighted([[17, 20, 20], [21, 25, 35], [26, 30, 30], [31, 35, 15]], a => a[2]);
      for (const L of P) {
        const parent = out.leagues.findIndex(l => l[0] === L.under);
        const clubs = L.clubs.filter(c => !taken.has(norm(c[0])));
        if (parent < 0 || clubs.length < L.k * 2 + 2) continue;
        if (clubs.length % 2) clubs.pop(); // calendario par
        const lid = out.leagues.length;
        const pl = out.leagues[parent];
        // Base nueva: hereda asociación y confederación de la liga de arriba, una división más abajo
        out.leagues.push(pl.length > 5 ? [L.name, L.country, L.flag, 1, L.wealth, (pl[5] || 1) + 1, pl[6], pl[7], pl[8], pl[9]] : [L.name, L.country, L.flag, 1, L.wealth]);
        out.promotion.push([parent, lid, L.k]);
        const local = nationIdx(L.country);
        const foreign = out.players.filter(r => out.clubs[r[2]] && out.clubs[r[2]][1] === parent).map(r => r[3]);
        clubs.forEach(([name, c1, c2, crestId, ini, kitP], j) => {
          taken.add(norm(name));
          const cid = out.clubs.length;
          out.clubs.push(crestId ? [name, lid, c1, c2, crestId, ini, 0, kitP || ''] : [name, lid]);
          if (c1 && window.TL_KITS && !window.TL_KITS[name]) window.TL_KITS[name] = [[c1, c2 || '#ffffff', ''], [c2 === '#ffffff' ? '#ffffff' : c2 || '#ffffff', c1, '']];
          // Los primeros de la lista, algo más fuertes
          const strength = L.rep + 3 - 6 * (j / Math.max(1, clubs.length - 1)) + (rng() - 0.5) * 2 + 0.5;
          const plan = ['GK', 'GK', 'GK'].concat(Array.from({ length: 7 }, () => U.pick(LINE_POS[1])), Array.from({ length: 7 }, () => U.pick(LINE_POS[2])),
            Array.from({ length: 5 }, () => U.pick(LINE_POS[3])));
          for (const pos of plan) {
            const nat = local >= 0 && (rng() < 0.85 || !foreign.length) ? local : U.pick(foreign);
            const [pname, short] = genName(out.nations[nat][0], data.gender);
            const [lo, hi] = ageOf(), age = U.int(lo, hi);
            const ovr = U.clamp(Math.round(strength - 2 + gauss() * 3.5 + (age <= 20 ? -3 : 0)), 40, 88);
            const pot = F.potentialFor(ovr, age, rng());
            const st = genStats(pos, ovr);
            const alt = rng() < 0.5 && ALT_SUGGEST[pos].length ? U.pick(ALT_SUGGEST[pos]) : '';
            const wage = F.wageFor(ovr, age, L.wealth, data.econ.wage);
            out.players.push([pname, short, cid, nat, pos, alt, age, ovr, pot, rng() < 0.25 ? 0 : 1, pos === 'GK' ? 1 : U.int(2, 4), U.int(2, 4),
              st[0], st[1], st[2], st[3], st[4], st[5], data.season + U.int(1, 3), wage, -1]);
          }
        });
      }
    } finally { Math.random = real; }
    out.genFrom = data.players.length;   // desde aquí, jugadores generados (para no repetir nombres en partidas nuevas)
    pyrCache[key] = { src: data, out };
    return out;
  }

  // ------------------------------------------------------------ Nombres sin repetir
  /*
   * Los nombres generados salen de listas cortas y se repetían (dos «Gonzalo Romero» en el mismo club).
   * Un jugador nuevo no repite nombre en su club ni, casi siempre, en su liga; si su apellido ya está en el
   * club, se le conoce por la inicial y el apellido («G. Romero»). Solo toca a jugadores nuevos: los de una
   * partida guardada conservan su nombre.
   */
  const leagueKey = (S, club) => (club >= 0 && S.clubs[club] ? 'L' + S.clubs[club].league : club === -1 ? 'libres' : null);
  function addName(S, X, p) {
    if (p.club < -1) return;
    const put = (m, k, v) => { let set = m.get(k); if (!set) m.set(k, set = new Set()); set.add(v); };
    put(X.club, p.club, p.name); put(X.short, p.club, p.short);
    const l = leagueKey(S, p.club);
    if (l) put(X.league, l, p.name);
  }
  /** Índice de nombres por club y por liga (se rehace cada jornada; entre medias se va apuntando lo nuevo). */
  function nameIndex(S) {
    const t = S.season * 100 + (S.week || 0);
    if (S._names && S._names.t === t) return S._names;
    const X = S._names = { t, club: new Map(), league: new Map(), short: new Map() };
    for (const p of S.players) addName(S, X, p);
    return X;
  }
  function freshName(S, natEs, club) {
    const X = nameIndex(S), inClub = X.club.get(club), inLeague = X.league.get(leagueKey(S, club));
    let pick = null;
    for (let t = 0; t < 40 && !pick; t++) {
      const n = genName(natEs, S.gender);
      if (inClub && inClub.has(n[0])) continue;
      if (t < 15 && inLeague && inLeague.has(n[0])) continue;   // si la liga está muy llena, basta con el club
      pick = n;
    }
    const [name, short] = pick || genName(natEs, S.gender);
    const shorts = X.short.get(club), init = name.charAt(0) + '. ' + short;
    return [name, !shorts || !shorts.has(short) ? short : !shorts.has(init) ? init : name];
  }
  /**
   * Partida nueva: los jugadores de las divisiones generadas (pyramid) que repiten nombre en su liga
   * cambian de nombre. Como esos nombres no se guardan con la partida, el cambio se apunta en S.nm.
   */
  function uniqueBaseNames(S, from) {
    const byL = new Map(), byC = new Map();
    const setOf = (m, k) => { let set = m.get(k); if (!set) m.set(k, set = new Set()); return set; };
    S.nm = {};
    for (let i = 0; i < S.baseCount; i++) {
      const p = S.players[i], l = leagueKey(S, p.club);
      if (!l) continue;
      const inL = setOf(byL, l), inC = setOf(byC, p.club);
      // Los de la base de datos no se tocan. Un generado que repite nombre en su club cambia a uno que no se repita
      // en el club y, si se puede, tampoco en la liga (las listas de nombres son cortas para una liga entera)
      if (i >= from && inC.has(p.name)) {
        let n = null;
        for (let t = 0; t < 40 && !n; t++) {
          const c = genName(S.nations[p.nat][0], S.gender);
          if (!inC.has(c[0]) && (t >= 15 || !inL.has(c[0]))) n = c;
        }
        if (n && n[0] !== p.name) { [p.name, p.short] = n; S.nm[i] = n; }
      }
      inL.add(p.name); inC.add(p.name);
    }
    S._names = null;
  }

  /** Crea un jugador ficticio. */
  function makePlayer(S, opt) {
    const nat = opt.nat;
    const [name, short] = freshName(S, S.nations[nat][0], opt.club);
    const pos = opt.pos;
    const ovr = U.clamp(Math.round(opt.ovr), 35, 92);
    const age = opt.age;
    const pot = opt.pot != null ? Math.max(ovr, Math.min(95, Math.round(opt.pot))) : F.potentialFor(ovr, age, Math.random());
    const isGK = pos === 'GK';
    const st = genStats(pos, ovr);
    const p = {
      id: S.players.length, name, short, club: opt.club, nat, pos,
      alt: U.chance(0.5) && ALT_SUGGEST[pos].length ? [U.pick(ALT_SUGGEST[pos])] : [],
      age, ovr, pot, foot: U.chance(0.25) ? 0 : 1, sm: isGK ? 1 : U.int(2, 4), wf: U.int(2, 4), st,
      contract: opt.contract || 0, wage: opt.wage || 0, fit: 100, inj: 0, sus: 0, listed: false, gen: true, base: -1
    };
    S.players.push(p);
    addName(S, nameIndex(S), p);
    return p;
  }

  // ------------------------------------------------------------ Construcción
  /* Cada club viste los tres colores de su escudo: camiseta, dibujo (rayas, banda...) y remates (cuello, bandas de
     las mangas y dorsal). Salen de data/game/colores-escudo.js (tools/colores-escudo.py los mide en cada escudo).
     Los escudos dibujados a mano (assets/escudos/propios) no salen de la base de datos: sus colores van aquí, por
     casilla de escudo: [color 1, color 2, color 3, primera equipación, segunda equipación];
     equipación = [camiseta, dibujo y cuello, dibujo, mangas y dorsal]
     (dibujo: s rayas, h banda, x diagonal, v mitades, k cuarteles, '' lisa). También vale para partidas guardadas. */
  const KIT_FIX = (() => {
    const RED = '#D9232B', WHITE = '#FFFFFF', BLACK = '#111111', GOLD = '#F5B71C';
    const ATM = '#D81E2C', NAVY = '#1C3F6E', BLAU = '#16407A', GRANA = '#9C1243', BETIS = '#0B8A3A', REAL = '#14275A';
    const SOC = '#1458B0', VCF = '#D6202C', TFE = '#1756A0', BADA = '#E2B455';
    const kits = {
      athletic: [RED, WHITE, BLACK, [RED, WHITE, 's', BLACK], [BLACK, WHITE, '', RED]],
      atletico: [ATM, WHITE, NAVY, [ATM, WHITE, 's', NAVY], [WHITE, NAVY, '', ATM]],           // rojiblanco siempre
      balcerona: [BLAU, GRANA, GOLD, [BLAU, GRANA, 's', GOLD], [GOLD, BLAU, '', GRANA]],      // azulgrana
      bediz: [BETIS, WHITE, GOLD, [BETIS, WHITE, 's', GOLD], [WHITE, BETIS, '', GOLD]],
      matled: [WHITE, REAL, GOLD, [WHITE, REAL, '', GOLD], [REAL, WHITE, '', GOLD]],
      societat: [SOC, WHITE, GOLD, [SOC, WHITE, 's', GOLD], [WHITE, SOC, '', GOLD]],
      varensia: [WHITE, BLACK, VCF, [WHITE, WHITE, '', VCF], [BLACK, BLACK, '', VCF]],        // blanca, con una banda roja en las mangas
      temerive: [WHITE, TFE, GOLD, [WHITE, TFE, '', GOLD], [TFE, WHITE, '', GOLD]],
      badaroma: [BLACK, WHITE, BADA, [BLACK, WHITE, '', BADA], [WHITE, BLACK, '', BADA]]
    };
    const ids = {
      athletic: ['C0465', 'C0571'], atletico: ['C0466', 'C0572'], balcerona: ['C0471', 'C0577'], bediz: ['C0479'],
      matled: ['C0480', 'C0582'], societat: ['C0481', 'C0583'], varensia: ['C0483', 'C0586'], temerive: ['C0491', 'C0574'],
      badaroma: ['C0573']
    };
    const out = {};
    for (const k in ids) for (const id of ids[k]) out[id] = kits[k];
    return out;
  })();
  /** El tercer color cuando no hay escudo del que sacarlo: blanco o negro, el que más se distinga. */
  const third = c1 => { const m = /^#?([0-9a-f]{6})$/i.exec(c1 || ''); if (!m) return '#FFFFFF'; const n = parseInt(m[1], 16); return (0.299 * (n >> 16 & 255) + 0.587 * (n >> 8 & 255) + 0.114 * (n & 255)) / 255 > 0.6 ? '#111111' : '#FFFFFF'; };

  function buildBase(data) {
    const S = {
      v: 1,
      gender: data.gender,
      season: data.season,
      week: 0,
      econ: data.econ,
      source: data.source,
      nations: data.nations,
      db: data.db || 'legacy',
      leagues: data.leagues.map((l, i) => ({
        id: i, name: l[0], country: l[1], flag: l[2], playable: !!l[3], wealth: l[4], clubs: [],
        // Base nueva: división, asociación, confederación, ranking UEFA y región AFC (para las competiciones)
        div: l[5] || 0, assoc: l[6] || '', conf: l[7] || '', rank: l[8] || 0, region: l[9] || ''
      })),
      promotion: data.promotion, pyr: data.pyr || 0,
      clubs: data.clubs.map((c, i) => {
        if (c[4]) {
          // Base nueva: colores, escudo (spritesheet), iniciales, coeficiente y equipación de la base de datos
          const base = { id: i, name: c[0], league: c[1], code: c[5] || U.clubCode(c[0]), crest: c[4], coef: c[6] || 0 };
          const fix = KIT_FIX[c[4]];
          if (fix) return Object.assign(base, { c1: fix[0], c2: fix[1], c3: fix[2], kit: [fix[3], fix[4]] });
          // Los tres colores del escudo (si no están medidos, los de la base de datos y blanco o negro)
          const tc = window.TL_CREST_COLORS && window.TL_CREST_COLORS[c[4]];
          const c1 = tc ? tc[0] : c[2], c2 = tc ? tc[1] : c[3] && c[3] !== c[2] ? c[3] : '#ffffff', c3 = tc ? tc[2] : third(c1);
          return Object.assign(base, { c1, c2, c3, kit: [[c1, c2, c[7] || '', c3], [c2, c1, '', c3]] });
        }
        const [c1, c2] = U.clubColors(c[0]);
        return { id: i, name: c[0], league: c[1], code: U.clubCode(c[0]), c1, c2, logo: U.crestUrl(data.gender, c[0]) };
      }),
      players: data.players.map((r, i) => ({
        id: i, name: r[0], short: r[1], club: r[2], nat: r[3], pos: r[4],
        alt: r[5] ? r[5].split(' ') : [], age: r[6], ovr: r[7], pot: r[8], foot: r[9], sm: r[10], wf: r[11],
        st: [r[12], r[13], r[14], r[15], r[16], r[17]], contract: r[18], wage: r[19],
        fit: 100, inj: 0, sus: 0, listed: false, gen: false, base: i
      })),
      baseCount: data.players.length
    };
    for (const c of S.clubs) S.leagues[c.league].clubs.push(c.id);
    // Cómo venía de la base (sin guardar): al guardar solo se apuntan los atributos que ya no salen de ahí
    for (const p of S.players) Object.defineProperty(p, '_b', { value: [p.ovr, p.st.slice()] });
    BASE_KEYS = new Set(Object.keys(S));
    return S;
  }
  let BASE_KEYS = null;

  /** Nueva partida a partir de los datos base. */
  function create(data, userClub, manager) {
    const S = buildBase(data);
    if (data.genFrom != null) uniqueBaseNames(S, data.genFrom);
    fillSquads(S);
    makeFreeAgents(S, S.gender === 'M' ? 45 : 20);
    initEconomy(S);
    S.user = userClub;
    S.manager = manager || 'Míster';
    S.stats = {};
    S.inbox = [];
    S.msgId = 1;
    S.neg = {};
    S.history = [];
    S.board = { conf: 60 };
    S.fin = newFin();
    S.tactics = { formation: '4-3-3', slots: [], mentality: 1, autoSubs: true };
    spreadContracts(S);
    dirty(S);
    migrate(S);
    return S;
  }

  /**
   * Los datos son una foto de un momento: un tercio de cada plantilla acababa contrato en el
   * primer verano y se iban todos de golpe. Como en la realidad, solo acaba un ~15 % cada año:
   * los más veteranos; al resto se le alargan 1-3 temporadas.
   */
  function spreadContracts(S) {
    const by = squadsIndex(S);
    for (const c of S.clubs) {
      const sq = (by[c.id] || []).map(id => S.players[id]);
      const exp = sq.filter(p => p.contract <= S.season + 1).sort((a, b) => b.age - a.age);
      const keep = Math.round(sq.length * 0.15);
      for (const p of exp.slice(keep)) p.contract = S.season + 1 + U.int(1, p.age >= 31 ? 1 : 3);
    }
  }

  function newFin() {
    return {
      tickets: 0, tv: 0, sponsors: 0, merch: 0, tour: 0, prizes: 0, sales: 0, socios: 0, vip: 0, bar: 0, museo: 0, tiendas: 0, formacion: 0,
      wages: 0, buys: 0, loans: 0, marketing: 0, fines: 0, other: 0
    };
  }

  /** Completa plantillas cortas o con huecos por línea con jugadores ficticios. */
  function fillSquads(S) {
    const bySquad = squadsIndex(S);
    for (const c of S.clubs) {
      const sq = (bySquad[c.id] || []).map(id => S.players[id]);
      const avg = sq.length ? U.sum(sq, p => p.ovr) / sq.length : 55;
      const nats = sq.length ? sq.map(p => p.nat) : [0];
      const count = [0, 0, 0, 0];
      for (const p of sq) count[F.LINE[p.pos]]++;
      const need = [];
      for (let i = count[0]; i < 2; i++) need.push('GK');
      for (let i = count[1]; i < 7; i++) need.push(U.pick(LINE_POS[1]));
      for (let i = count[2]; i < 6; i++) need.push(U.pick(LINE_POS[2]));
      for (let i = count[3]; i < 3; i++) need.push(U.pick(LINE_POS[3]));
      while (sq.length + need.length < 22) need.push(U.pick(LINE_POS[U.int(1, 3)]));
      for (const pos of need) {
        const age = U.int(18, 31);
        makePlayer(S, {
          club: c.id, nat: U.pick(nats), pos, age, ovr: avg - 3 + U.int(-4, 3),
          contract: S.season + U.int(1, 3)
        });
      }
    }
    // Salario de los generados
    const L = S.leagues;
    for (const p of S.players) {
      if (p.gen && !p.wage) p.wage = F.wageFor(p.ovr, p.age, L[S.clubs[p.club].league].wealth, S.econ.wage);
    }
  }

  const LINE_MIN = [2, 7, 6, 3];

  /**
   * Mantiene plantillas jugables (IA): mínimo por línea y 22 jugadores.
   * Primero ficha agentes libres asequibles; si no hay, genera jugadores.
   */
  function maintainSquads(S, clubIds) {
    const idx = squadsIndex(S);
    const free = S.players.filter(p => p.club === -1).sort((a, b) => b.ovr - a.ovr);
    const taken = new Set();
    for (const cid of clubIds) {
      const c = S.clubs[cid];
      const sq = (idx[cid] || []).map(id => S.players[id]);
      const count = [0, 0, 0, 0];
      for (const p of sq) count[F.LINE[p.pos]]++;
      const needLines = [];
      for (let l = 0; l < 4; l++) for (let i = count[l]; i < LINE_MIN[l]; i++) needLines.push(l);
      while (sq.length + needLines.length < 22) needLines.push(U.weighted([1, 2, 3], l => [3, 3, 2][l - 1]));
      if (!needLines.length) continue;
      const avg = sq.length ? U.sum(sq, p => p.ovr) / sq.length : c.rep - 5;
      const wealth = S.leagues[c.league].wealth;
      for (const line of needLines) {
        let p = free.find(f => !taken.has(f.id) && F.LINE[f.pos] === line && f.ovr <= c.rep + 2 && f.ovr >= avg - 8);
        if (p) taken.add(p.id);
        else {
          const pos = line === 0 ? 'GK' : U.pick(LINE_POS[line]);
          const nats = sq.length ? sq.map(x => x.nat) : [0];
          p = makePlayer(S, { club: cid, nat: U.pick(nats), pos, age: U.int(18, 30), ovr: avg - 3 + U.int(-4, 3) });
        }
        p.club = cid; p.contract = S.season + 1 + U.int(1, 2); p.fit = 100; p.listed = false;
        p.wage = F.wageFor(p.ovr, p.age, wealth, S.econ.wage);
        sq.push(p);
      }
    }
    dirty(S);
  }

  function makeFreeAgents(S, n) {
    const natPool = S.players.slice(0, 3000).map(p => p.nat);
    for (let i = 0; i < n; i++) {
      const line = U.weighted([0, 1, 2, 3], l => [1, 3, 3, 2][l]);
      const pos = line === 0 ? 'GK' : U.pick(LINE_POS[line]);
      makePlayer(S, {
        club: -1, nat: U.pick(natPool), pos, age: U.int(19, 34),
        ovr: 54 + Math.floor(Math.pow(Math.random(), 1.8) * 22), contract: 0
      });
    }
  }

  // ------------------------------------------------------------ Economía
  function revenueCurve(rep) { return Math.pow(1.17, rep - 50); }

  function initEconomy(S) {
    const idx = squadsIndex(S);
    const isF = S.gender === 'F';
    for (const c of S.clubs) {
      const sq = (idx[c.id] || []).map(id => S.players[id]);
      const L = S.leagues[c.league];
      const rep = repOf(sq);
      const wageBill = U.sum(sq, p => p.wage);
      const squadValue = U.sum(sq, p => value(S, p));
      const jitter = 0.8 + F.seeded('cap' + c.name) * 0.4;
      c.rep = rep;
      c.stature = rep; // talla del club: base de los ingresos comerciales
      c.revScale = (wageBill * 0.72) / revenueCurve(rep);
      let cap = isF
        ? 800 + Math.pow(Math.max(0, rep - 55), 2) * 9
        : 3000 + Math.pow(Math.max(0, rep - 55), 2) * 75 * U.clamp(L.wealth, 0.5, 1.3);
      c.capacity = Math.min(90000, Math.round(cap * jitter / 100) * 100);
      c.price = Math.round(U.clamp(0.5 * wageBill / (c.capacity * 0.85), isF ? 4 : 8, isF ? 40 : 150));
      c.cash = F.roundMoney(squadValue * 0.1 * Math.sqrt(L.wealth) * (0.7 + F.seeded('cash' + c.name) * 0.6));
      c.wageBudget = F.roundMoney(wageBill * 1.12);
      c.stadium = 'Estadio ' + c.name;
    }
  }

  function value(S, p) {
    return F.marketValue(p.ovr, p.age, p.pot, p.pos, S.econ.value);
  }

  function repOf(players) {
    const top = players.map(p => p.ovr).sort((a, b) => b - a).slice(0, 16);
    if (!top.length) return 50;
    return Math.round((U.sum(top) / top.length) * 10) / 10;
  }

  // ------------------------------------------------------------ Índices
  function squadsIndex(S) {
    const idx = { res: [] };
    for (const p of S.players) {
      if (p.res) {
        // Filial: solo existe en tu club. Si se va (traspaso, libre), deja de ser del filial; si está cedido, vuelve a él
        if (p.club === S.user) { idx.res.push(p.id); continue; }
        const l = TL.Locker && S.lk && TL.Locker.loanOf(S, p.id);
        if (!(l && l.from === S.user)) p.res = false;
      }
      if (p.club >= 0) (idx[p.club] || (idx[p.club] = [])).push(p.id);
    }
    return idx;
  }

  /** Plantilla de un club. En tu club, solo el primer equipo (el filial va aparte: reserve). */
  function squad(S, clubId) {
    if (!S._sq) S._sq = squadsIndex(S);
    return (S._sq[clubId] || []).map(id => S.players[id]);
  }
  /** Tu filial (la cantera). */
  function reserve(S) {
    if (!S._sq) S._sq = squadsIndex(S);
    return (S._sq.res || []).map(id => S.players[id]);
  }

  /** Invalida índices tras traspasos, retiradas, etc. y recalcula reputaciones. */
  function dirty(S) {
    S._sq = null;
    const idx = squadsIndex(S);
    S._sq = idx;
    for (const c of S.clubs) c.rep = repOf((idx[c.id] || []).map(id => S.players[id]));
  }

  function wageBill(S, clubId) {
    // Cedidos con parte de la ficha pagada por su club de origen
    const ls = clubId === S.user && S.lk && S.lk.loans && S.lk.loans.length ? new Map(S.lk.loans.filter(l => l.to === clubId && l.ws != null).map(l => [l.pid, l.ws])) : null;
    const res = clubId === S.user ? U.sum(reserve(S), p => p.wage) : 0;
    return U.sum(squad(S, clubId), p => p.wage * (ls && ls.has(p.id) ? ls.get(p.id) : 1)) + res;
  }

  function userLeague(S) { return S.leagues[S.clubs[S.user].league]; }

  // ------------------------------------------------------------ Guardado
  // Estado de sistemas más nuevos que se guarda tal cual (personalidad, prensa, carrera, panel…). Cualquier sistema
  // que guarde algo en S debe añadirse aquí o se pierde al recargar la partida.
  const EXTRA = ['persona', 'mule', 'cv', 'hud', 'hudLore', 'romance', 'affair', 'prensaStats', 'prensaFeed', 'prensaRival', 'prensaPre',
    'prensaPreDone', 'prensaBag', 'pressKnown', 'pressComp', 'pressMem', 'pressStyle', 'intel', 'coef', 'holdersNext', 'dedic'];
  // Lo que serialize() guarda a su manera (arriba, con nombre propio)
  const SAVED = new Set(['v', 'db', 'gender', 'season', 'week', 'user', 'manager', 'pyr', 'mgrG', 'face', 'leagues', 'clubs', 'players', 'wageShift',
    'jobOffers', 'endDone', 'mentor', 'coaches', 'lastForm', 'reviews', 'lk', 'tlog', 'ev', 'ac', 'cups', 'lastOrder', 'titles', 'staff', 'staffMarket',
    'hist', 'fixtures', 'stats', 'tactics', 'inbox', 'msgId', 'neg', 'history', 'board', 'fin', 'results', 'mgr', 'com', 'news', 'newsId', 'settings',
    'log', 'leader', 'over', 'fired', 'savedAt']);
  /** Todo lo demás que vive en S se guarda solo (desbloqueos, tiendas, entrenamiento, delegar, presión, cloacas...), para que
   *  un sistema nuevo no se pierda al recargar. Fuera: lo que se reconstruye con los datos base y lo temporal (empieza por _). */
  function extraKeys(S) {
    const out = new Set(EXTRA.filter(k => S[k] != null));
    for (const k of Object.keys(S)) {
      if (k[0] === '_' || SAVED.has(k) || (BASE_KEYS && BASE_KEYS.has(k)) || S[k] == null || typeof S[k] === 'function') continue;
      out.add(k);
    }
    return [...out];
  }
  function serialize(S) {
    const pb = [], pg = [], pst = [];
    for (const p of S.players) {
      const flags = (p.listed ? 1 : 0) | (p.res ? 2 : 0) | (p.cantera != null && p.cantera === S.user ? 4 : 0);   // 4: formado en tu cantera
      const mor = p.mor == null ? -1 : Math.round(p.mor);
      const arr = p.arr || 0;   // recién llegado: desde cuándo se puede traspasar (js/market.js)
      // Los retirados de la base ya no juegan: solo hace falta saber que lo están (cada verano son más, y el navegador
      // deja unos 5 MB por partida)
      if (!p.gen && p.club === -2) pb.push([-2, p.age, p.ovr]);
      else if (!p.gen) {
        pb.push([p.club, p.age, p.ovr, p.pot, p.contract, p.wage, p.fit, p.inj, p.sus, flags, mor, arr]);
        // Atributos que ya no son los de la base movidos a la par (el entrenamiento y el crecimiento los mueven uno a uno)
        if (p._b) { const d = p.ovr - p._b[0], st = p.st.join(','); if (p._b[1].map(v => U.clamp(v + d, 15, 99)).join(',') !== st) pst.push([p.id, st]); }
      }
      else pg.push([p.name, p.short, p.club, p.nat, p.pos, p.alt.join(' '), p.age, p.ovr, p.pot, p.foot, p.sm, p.wf,
        p.st.join(','), p.contract, p.wage, p.fit, p.inj, p.sus, flags, mor, arr]);
    }
    return {
      v: S.v, db: S.db || 'legacy', gender: S.gender, season: S.season, week: S.week, user: S.user, manager: S.manager, pyr: S.pyr || 0,
      mgrG: S.mgrG || 'M', face: S.face || null,
      leagues: S.leagues.map(l => l.clubs),
      clubs: S.clubs.map(c => [c.league, c.cash, c.wageBudget, c.revScale, c.capacity, c.price, c.stadium, c.stature]),
      nm: S.nm || null, wageShift: S.wageShift || 0, jobOffers: S.jobOffers || null, endDone: !!S.endDone, mentor: S.mentor || null,
      coaches: TL.Coach.serialize(S), lastForm: S.lastForm || {}, reviews: S.reviews || [],
      lk: S.lk ? Object.assign({}, S.lk, { _fx: undefined }) : null, tlog: S.tlog || [], ev: S.ev || null, ac: S.ac || null,
      cups: S.cups || [], lastOrder: S.lastOrder || null, titles: S.titles || [], staff: S.staff || [], staffMarket: S.staffMarket || null, hist: S.hist || null,
      pb, pg, pst, sales: S.players.filter(p => p.sale).map(p => [p.id, p.sale.r, p.sale.d, p.sale.w]),
      fixtures: S.fixtures, stats: S.stats, tactics: S.tactics, inbox: S.inbox, msgId: S.msgId,
      neg: S.neg, history: S.history, board: S.board, fin: S.fin, results: S.results || [],
      mgr: S.mgr, com: S.com, news: S.news, newsId: S.newsId, settings: S.settings, log: S.log, leader: S.leader,
      over: !!S.over, fired: !!S.fired, savedAt: Date.now(),
      xs: extraKeys(S).reduce((o, k) => { o[k] = S[k]; return o; }, {})
    };
  }

  function restore(data, save) {
    const S = buildBase(data);
    S.season = save.season; S.week = save.week; S.user = save.user; S.manager = save.manager; S.pyr = save.pyr || 0;
    S.mgrG = save.mgrG || 'M'; S.face = save.face || null;
    S.leagues.forEach((l, i) => { l.clubs = save.leagues[i]; });
    S.clubs.forEach((c, i) => {
      const r = save.clubs[i];
      [c.league, c.cash, c.wageBudget, c.revScale, c.capacity, c.price, c.stadium, c.stature] = r;
    });
    // Nombres cambiados al crear la partida (los de las partidas de antes no tienen ninguno)
    if (save.nm) { S.nm = save.nm; for (const i in save.nm) { const p = S.players[+i]; if (p) [p.name, p.short] = save.nm[i]; } }
    save.pb.forEach((r, i) => {
      const p = S.players[i];
      if (r[0] === -2 && r.length === 3) { [p.club, p.age, p.ovr] = r; p.inj = 0; p.sus = 0; p.contract = 0; p.listed = false; return; }   // retirado
      const d = r[2] - p.ovr;
      [p.club, p.age, p.ovr, p.pot, p.contract, p.wage, p.fit, p.inj, p.sus] = r;
      p.listed = !!(r[9] & 1); p.res = !!(r[9] & 2); if (r[9] & 4) p.cantera = save.user;
      if (r[10] != null && r[10] >= 0) p.mor = r[10];
      if (r[11]) p.arr = r[11];
      if (d) p.st = p.st.map(v => U.clamp(v + d, 15, 99));
    });
    for (const r of save.pg) {
      S.players.push({
        id: S.players.length, name: r[0], short: r[1], club: r[2], nat: r[3], pos: r[4],
        alt: r[5] ? r[5].split(' ') : [], age: r[6], ovr: r[7], pot: r[8], foot: r[9], sm: r[10], wf: r[11],
        st: r[12].split(',').map(Number), contract: r[13], wage: r[14], fit: r[15], inj: r[16], sus: r[17],
        listed: !!(r[18] & 1), res: !!(r[18] & 2), gen: true, base: -1, mor: r[19] != null && r[19] >= 0 ? r[19] : undefined,
        cantera: r[18] & 4 ? save.user : undefined, arr: r[20] || undefined
      });
    }
    for (const [id, st] of save.pst || []) if (S.players[id]) S.players[id].st = st.split(',').map(Number);
    for (const [id, r, d, w] of save.sales || []) if (S.players[id]) S.players[id].sale = { r, d, w };
    Object.assign(S, {
      fixtures: save.fixtures, stats: save.stats, tactics: save.tactics, inbox: save.inbox, msgId: save.msgId,
      neg: save.neg || {}, history: save.history || [], board: save.board, fin: Object.assign(newFin(), save.fin || {}),
      results: save.results || [], mgr: save.mgr, com: save.com, news: save.news || [], newsId: save.newsId || 1,
      settings: save.settings, log: save.log || { crowd: {} }, leader: save.leader,
      wageShift: save.wageShift || 0, jobOffers: save.jobOffers || null, endDone: !!save.endDone, mentor: save.mentor || null,
      lastForm: save.lastForm || {}, reviews: save.reviews || [], lk: save.lk || null, tlog: save.tlog || [],
      cups: save.cups || null, lastOrder: save.lastOrder || null, titles: save.titles || [], staff: save.staff || [], staffMarket: save.staffMarket || null, hist: save.hist || null,
      over: save.over, fired: save.fired, ev: save.ev || null, ac: save.ac || null
    });
    for (const k in save.xs || {}) if (save.xs[k] != null && !SAVED.has(k)) S[k] = save.xs[k];
    TL.Coach.restore(S, save.coaches);
    dirty(S);
    migrate(S);
    return S;
  }

  /** Valores por defecto para partidas antiguas o recién creadas. */
  function migrate(S) {
    for (const c of S.clubs) if (c.stature == null) c.stature = c.rep;
    S.wageShift = S.wageShift || 0;
    if (!S.mentor) S.mentor = { seen: {}, trust: 50, cool: {}, chapter: 1, lessons: {} };
    if (S.user != null) { TL.Coach.init(S); TL.Locker.init(S); TL.Staff.migrate(S); if (TL.Events) TL.Events.init(S); }
    if (S.user != null && !S.cups && S.fixtures && TL.Cups) TL.Cups.build(S);
    TL.Manager.init(S);
    S.settings = Object.assign({ narr: false, speed: 2, pause: { goal: true, red: true, inj: true, pen: true, var: true, crowd: false, ht: true } }, S.settings || {});
    // Por defecto, el partido entero en el campo (una vez para las partidas guardadas); las jugadas clave, con el botón
    if (!S.settings.narrV3) { S.settings.narr = false; S.settings.narrV3 = true; }
    S.news = S.news || [];
    S.log = S.log || { crowd: {} };
    S.fin = Object.assign(newFin(), S.fin || {});
    if (S.user != null) {
      // Primero el filial (también en partidas de antes de la cantera): sus sueldos cuentan al cuadrar los ingresos del club
      if (TL.Academy) TL.Academy.start(S);
      if (TL.Unlock) TL.Unlock.init(S);
      if (TL.Setup) TL.Setup.init(S);   // pretemporada guiada en partidas nuevas   // progresión: en partida nueva, lo justo; en partidas empezadas, todo
      for (const p of S.players) if (p.res && p.club === S.user && p.cantera == null) p.cantera = S.user;
      TL.Commerce.init(S);
      for (const p of squad(S, S.user)) if (p.mor == null) p.mor = Math.round(U.rand(62, 80));
    }
    return S;
  }

  TL.World = { NAMES,
    PYR: window.TL_PYRAMID_V || 0, pyramid,
    migrate,
    create, restore, serialize, makePlayer, maintainSquads, genName, squad, reserve, dirty, value, repOf, wageBill, userLeague,
    revenueCurve, newFin, LINE_POS
  };
})();
