/* NOURRIR — moteur de recherche : sans accents, multi-mots (ET), préfixes, pluriels, synonymes, fautes de frappe légères */
(function () {
  const N = s => String(s == null ? "" : s).toLowerCase().replace(/œ/g, "oe").replace(/æ/g, "ae").normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9]+/g, " ").trim();
  const SYN = {
    patate: ["pomme de terre"], patates: ["pomme de terre"], pdt: ["pomme de terre"], frites: ["pomme de terre"],
    zucchini: ["courgette"], eggplant: ["aubergine"], aubergines: ["aubergine"], tomates: ["tomate"],
    cacahuete: ["arachide"], cacahuetes: ["arachide"], peanut: ["arachide", "cacahuete"], arachides: ["arachide"],
    yogourt: ["yaourt"], yoghourt: ["yaourt"], yogurt: ["yaourt"], oeufs: ["oeuf"], egg: ["oeuf"], eggs: ["oeuf"],
    poulet: ["volaille", "poule"], volaille: ["poulet"], boeuf: ["boeuf"], viande: ["boeuf", "porc", "agneau", "veau"],
    crevette: ["gambas", "bouquet"], gambas: ["crevette"], calamar: ["calmar", "encornet"], calmar: ["encornet"],
    champignon: ["cepe", "girolle", "pleurote", "shiitake"], fromage: ["cheese"], cheese: ["fromage"], lait: ["milk"],
    sucre: ["sugar"], miel: ["honey"], farine: ["flour"], beurre: ["butter"], huile: ["oil"], riz: ["rice"], pates: ["pasta", "spaghetti", "tagliatelle"],
    fraises: ["fraise"], pomme: ["apple"], poire: ["pear"], citron: ["lemon"], orange: ["orange"], banane: ["banana"],
    maïs: ["mais"], mais: ["mais"], coriandre: ["cilantro"], persil: ["parsley"], basilic: ["basil"], ail: ["garlic"], oignon: ["onion"],
    haricot: ["bean"], pois: ["pea"], lentilles: ["lentille"], pois_chiche: ["pois chiche"], cabillaud: ["morue", "cod"], morue: ["cabillaud"],
    vegetarien: ["vegetarien", "vegan"], vegan: ["vegan"], dessert: ["gateau", "tarte", "creme"], gateau: ["cake", "dessert"],
    gruau: ["bouillie", "porridge"], bouillie: ["gruau"], biere: ["cervoise", "beer"], cervoise: ["biere"], garum: ["nuoc mam", "sauce de poisson", "liquamen"]
  };
  const lev = (a, b, max) => { if (Math.abs(a.length - b.length) > max) return max + 1; let p = Array.from({ length: b.length + 1 }, (_, i) => i);
    for (let i = 1; i <= a.length; i++) { const c = [i]; let m = i; for (let j = 1; j <= b.length; j++) { const v = Math.min(p[j] + 1, c[j - 1] + 1, p[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)); c.push(v); if (v < m) m = v; } if (m > max) return max + 1; p = c; } return p[b.length]; };
  const stem = w => w.length > 3 && /[sx]$/.test(w) ? w.slice(0, -1) : w;
  /* prep : découpe la requête en mots, chaque mot avec ses variantes */
  function prep(q) {
    const toks = N(q).split(" ").filter(Boolean);
    return toks.map(t => ({ t, alts: [t, stem(t)].concat((SYN[t] || []).map(N), (SYN[stem(t)] || []).map(N)).filter((v, i, a) => v && a.indexOf(v) === i) }));
  }
  /* score d'un texte déjà normalisé (N) ; 0 = pas de résultat, plus grand = meilleur */
  function score(P, text, nameN) {
    if (!P.length) return 1;
    const words = text.split(" "); let total = 0;
    for (const tk of P) {
      let best = 0;
      for (const a of tk.alts) {
        if (a.indexOf(" ") > -1) { if (text.includes(a)) best = Math.max(best, 3); continue; }
        for (const w of words) {
          if (w === a) { best = Math.max(best, 4); break; }
          if (w === stem(a) || stem(w) === a || stem(w) === stem(a)) best = Math.max(best, 3.8);
          else if (w.startsWith(a) && a.length >= 2) best = Math.max(best, 3);
          else if (a.length >= 4 && w.includes(a)) best = Math.max(best, 1.6);
        }
        if (best < 3 && a.length >= 5) { const mx = a.length >= 9 ? 2 : 1; for (const w of words) { if (w.length >= 4 && lev(a, w.slice(0, a.length + 1), mx) <= mx) { best = Math.max(best, 1.2); break; } } }
      }
      if (!best) return 0; total += best;
    }
    if (nameN) { const q = P.map(x => x.t).join(" "); if (P.length === 1 && P[0].alts.some(a => a === nameN)) total += 6; if (nameN === q) total += 6; else if (nameN.startsWith(q)) total += 3; else if (nameN.split(" ")[0] === P[0].t) total += 1; total -= Math.min(nameN.length, 60) / 60; }
    return total;
  }
  window.NSearch = { N, prep, score, test: (P, text) => score(P, text) > 0 };
})();
