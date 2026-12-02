/* ClickLit builder – turns CONTENT (data.js) into LEVELS > sets > activities. Do not edit. */
const LEVELS = (function () {
  "use strict";

  function shuffle(a) {
    const b = a.slice();
    for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; }
    return b;
  }
  function lev(a, b) {
    const d = Array.from({ length: a.length + 1 }, (_, i) => [i]);
    for (let j = 1; j <= b.length; j++) d[0][j] = j;
    for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++)
      d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    return d[a.length][b.length];
  }
  function nearest(w, pool, n) {
    return pool.filter(x => x !== w)
      .map(x => ({ x, d: lev(w, x) + Math.abs(w.length - x.length) * 0.5 }))
      .sort((a, b) => a.d - b.d).slice(0, n).map(o => o.x);
  }
  /* options with the right answer at a random place */
  function withAnswer(ans, others) {
    const opts = shuffle([ans].concat(others));
    return { options: opts, a: opts.indexOf(ans) };
  }
  const plain = s => s.replace(/-/g, "");
  const CHUNKS = {
    2: ["sh", "ch", "th", "wh", "ck", "ng", "nk"],
    3: ["igh", "ear", "eer", "air", "are", "ai", "ay", "ee", "ea", "oa", "ow", "ie", "oe", "oo", "ou", "oi", "oy", "aw", "ew", "ue", "ui", "ar", "or", "er", "ir", "ur", "sh", "ch", "th"]
  };
  function partsOf(word, lv) {
    if (word.includes("-")) return word.split("-");
    const list = CHUNKS[lv] || [];
    const out = [];
    let i = 0;
    while (i < word.length) {
      let hit = null;
      for (const c of list.filter(x => x.length === 3).concat(list.filter(x => x.length === 2)))
        if (word.startsWith(c, i)) { hit = c; break; }
      if (hit) { out.push(hit); i += hit.length; } else { out.push(word[i]); i++; }
    }
    return out;
  }
  function sentencesOf(text) {
    return (text.match(/[^.!?]+[.!?]+["”']?/g) || []).map(s => s.trim());
  }
  const strip = s => s.replace(/\[|\]/g, "");
  const target = s => { const m = s.match(/\[([^\]]+)\]/); return m ? m[1] : null; };

  /* ----- generic builders ----- */
  function mk(id, type, title, items, extra) {
    return Object.assign({ id, type, title, items }, extra || {});
  }

  function wordActs(L, si, set, pre) {
    const raw = set.w.split(/\s+/);
    const words = raw.map(plain);
    const acts = [];
    const lv = L + 1;

    acts.push(mk(pre + "w", "words", "Read the words",
      raw.map(r => r.includes("-") ? { w: plain(r), syl: r } : { w: r })));

    if ([1, 2, 3, 5].includes(lv)) {
      acts.push(mk(pre + "f", "flash", "Quick look",
        shuffle(words).slice(0, 8).map(w => Object.assign({ w }, withAnswer(w, nearest(w, words, 2))))));
    }
    if (lv <= 4) {
      const pw = words.filter(w => PICS[w]);
      if (pw.length >= 4) {
        acts.push(mk(pre + "p", "picmatch", "Pick the picture word",
          pw.slice(0, 6).map(w => Object.assign({ pic: PICS[w] }, withAnswer(w, nearest(w, words, 2))))));
      }
    }
    /* build */
    const bi = raw.map((r, i) => ({ w: words[i], parts: partsOf(r, lv) }))
      .filter(o => o.parts.length >= 2 && o.parts.length <= 7);
    if (bi.length >= 3) acts.push(mk(pre + "b", "build", "Build the word", bi.slice(0, lv === 5 ? 6 : 8)));
    /* spell */
    if (lv !== 8) {
      const sp = words.slice(lv === 4 ? -6 : -8);
      acts.push(mk(pre + "s", "spell", "Listen and spell", sp.map(w => ({ w }))));
    }
    /* sort */
    const sortItems = sortRounds(set, raw, words, lv);
    if (sortItems) acts.push(mk(pre + "o", "sort", "Sort the words", sortItems));
    return acts;
  }

  function sortRounds(set, raw, words, lv) {
    let buckets = null, map = {};
    if (set.sort) {
      buckets = set.sort;
      words.forEach(w => { const k = buckets.findIndex(b => w.includes(b)); if (k >= 0) map[w] = k; });
    } else if (lv === 4) {
      buckets = ["2 beats", "3 or more beats"];
      raw.forEach((r, i) => { map[words[i]] = r.split("-").length >= 3 ? 1 : 0; });
    }
    if (!buckets) return null;
    const groups = buckets.map((_, k) => shuffle(Object.keys(map).filter(w => map[w] === k)));
    if (groups.some(g => g.length < 2)) return null;
    const rounds = [[], []];
    groups.forEach(g => g.forEach((w, i) => rounds[i % 2].push(w)));
    return rounds.map(r => ({ words: shuffle(r), buckets, map }));
  }

  function sentenceActs(L, set, pre) {
    const lv = L + 1;
    const acts = [];
    const raw = set.s || [];
    const clean = raw.map(strip);
    /* cloze */
    if (lv !== 5 && lv !== 6 && lv !== 7) {
      const pool = set.w.split(/\s+/).map(plain);
      const items = [];
      raw.forEach(s => {
        const t = target(s);
        if (!t) return;
        const tl = t.toLowerCase();
        const ans = pool.find(w => w === tl) || tl;
        const others = nearest(ans, pool.filter(w => w !== ans), 2);
        const blanked = s.replace(/\[[^\]]+\]/, "___");
        const first = blanked.indexOf("___") === 0;
        const text = first ? blanked.replace("___", "___") : blanked;
        const shown = ans[0] !== t[0] ? t : t;
        items.push(Object.assign({ s: text }, { options: [t].concat(others.map(o => first ? o[0].toUpperCase() + o.slice(1) : o)), a: 0 }));
      });
      if (items.length) acts.push(mk(pre + "c", "cloze", "Fill the blank", items));
    }
    /* put in order */
    const sc = clean.filter(s => { const n = s.split(/\s+/).length; return n >= 3 && n <= 10; });
    if (sc.length >= 2) acts.push(mk(pre + "r", "scramble", "Put the words in order", sc.slice(0, 4).map(s => ({ s }))));
    if (clean.length) acts.push(mk(pre + "t", "sentences", "Read the sentences", clean));
    return acts;
  }

  function quizItems(qs) {
    return qs.map(line => {
      const p = line.split("|");
      const idx = parseInt(p[p.length - 1], 10);
      const opts = p.slice(1, -1);
      const r = withAnswer(opts[idx], opts.filter((_, i) => i !== idx));
      return { q: p[0], options: r.options, a: r.a };
    });
  }

  /* ----- level 6 ----- */
  function pairs(str) { return str.split("|").map(x => { const i = x.indexOf("="); return [x.slice(0, i), x.slice(i + 1)]; }); }
  function vocabActs(set, pre) {
    const syn = pairs(set.syn), ant = pairs(set.ant), def = pairs(set.def);
    const acts = [];
    acts.push(mk(pre + "w", "words", "Read the words", def.map(d => ({ w: d[0] }))));
    const rounds = p => [{ pairs: p.slice(0, 3) }, { pairs: p.slice(3, 6) }];
    acts.push(mk(pre + "m", "match", "Same meaning (synonyms)", rounds(syn)));
    acts.push(mk(pre + "n", "match", "Opposites (antonyms)", rounds(ant)));
    acts.push(mk(pre + "d", "match", "Match word and meaning", rounds(def)));
    acts.push(mk(pre + "q", "quiz", "What does it mean?", def.map((d, i) => {
      const others = shuffle(def.filter((_, k) => k !== i)).slice(0, 2).map(o => o[1]);
      return Object.assign({ q: "What does “" + d[0] + "” mean?", say: d[0] }, withAnswer(d[1], others));
    })));
    const pool = def.map(d => d[0]);
    const items = set.s.map(s => {
      const t = target(s), tl = t.toLowerCase();
      const others = shuffle(pool.filter(w => w !== tl)).slice(0, 2);
      return { s: s.replace(/\[[^\]]+\]/, "___"), options: [t].concat(others), a: 0 };
    });
    acts.push(mk(pre + "c", "cloze", "Fill the blank", items));
    return acts;
  }

  /* ----- passages ----- */
  function passageActs(set, pre, withOrder) {
    const acts = [];
    const sents = sentencesOf(set.p);
    acts.push(mk(pre + "q", "passage", "Read and answer", quizItems(set.q), { passage: set.p }));
    if (withOrder) {
      const seq = sents.slice(0, Math.min(5, sents.length));
      acts.push(mk(pre + "o", "scramble", "Put the story in order", [{ tokens: seq, s: seq.join(" ") }]));
      const short = sents.filter(s => s.split(/\s+/).length <= 14).slice(0, 4);
      if (short.length) acts.push(mk(pre + "t", "sentences", "Read it aloud", short));
    }
    return acts;
  }

  /* ----- assemble ----- */
  return CONTENT.map((sets, L) => {
    const info = LEVEL_INFO[L];
    return Object.assign({ id: "l" + (L + 1), n: L + 1 }, info, {
      sets: sets.map((set, si) => {
        const pre = "l" + (L + 1) + "s" + (si + 1) + "-";
        let acts;
        if (L === 5) acts = vocabActs(set, pre);
        else if (L === 6) acts = passageActs(set, pre, true);
        else {
          acts = wordActs(L, si, set, pre).concat(sentenceActs(L, set, pre));
          if (L === 7) acts = acts.concat(passageActs(set, pre, false));
        }
        return { id: "l" + (L + 1) + "s" + (si + 1), n: si + 1, name: set.name, art: set.art, activities: acts };
      })
    });
  });
})();
