(function(){
"use strict";
const ING = window.ING, REC = window.REC, AXES = window.AXES, CATS = window.CATS;
const $ = s => document.querySelector(s);
const esc = s => String(s == null ? "" : s).replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const MS = ["janv.","févr.","mars","avr.","mai","juin","juil.","août","sept.","oct.","nov.","déc."];
const MF = ["janvier","février","mars","avril","mai","juin","juillet","août","septembre","octobre","novembre","décembre"];
const byId = {};
ING.forEach((x, i) => { byId[x.id] = x; x.code = "FT-" + String(i + 1).padStart(3, "0"); });
window.BYID = byId;
const ENC = window.ENC || { ing: [], rec: [], wiki: {} };
const MONDE = window.MONDE || { ing: [], rec: [] };
MONDE.ing.forEach(x => { if (!ENC.ing.some(y => y.id === x.id)) ENC.ing.push(x); });
const SPORT = window.SPORT || { disc: [], rec: [], ing: [], mom: {} };
SPORT.ing.forEach(x => { if (!ENC.ing.some(y => y.id === x.id)) ENC.ing.push(x); });
if (window.FICHES) window.FICHES = window.FICHES.filter(f => !/lapin/i.test(f.n || ""));
if (window.SUBS) window.SUBS.forEach(f => { f.ids = f.ids.filter(i => i !== "l-lapin"); });
ENC.ing.forEach(x => { x.m = "*"; x.code = "LGT"; byId[x.id] = x; window.DIETF[x.id] = x.fl || ""; });

/* ───── répertoire complet (chargé depuis alim.json) ───── */
let CAT = null, CATERR = false; const CATBY = {}, CH = {}, REFBACK = {};
const REFMAP = window.REFMAP || {}; Object.keys(REFMAP).forEach(k => { if (!REFBACK[REFMAP[k]]) REFBACK[REFMAP[k]] = k; });
function registerCat(id) { const c = S.cat && S.cat[id]; if (!c) return; byId[id] = { id, n: c.n, c: c.g || "Répertoire", u: c.u, pl: c.u === "pc" ? "pièce" : undefined, pr: c.pr, cat: 1, m: "*", p: [0,0,0,0,0,0,0] }; }

function qtok(q) { return norm(q || "").split(/[^a-z0-9]+/).filter(Boolean).map(w => w.length > 3 ? w.replace(/(s|x)$/, "") : w); }
function qmatch(hay, toks) { return toks.every(w => hay.includes(w)); }
function FIRSTL(s) { const c = norm(s).charAt(0).toUpperCase(); return /[A-Z]/.test(c) ? c : "#"; }
function loadCat() { Promise.all([(window.__ALIM ? Promise.resolve(window.__ALIM) : fetch("alim.json").then(r => r.json())), fetch("alim_extra.json").then(r => r.ok ? r.json() : []).catch(() => [])]).then(([j, ex]) => { if (ex && ex.length && !j.__merged) { j.items = j.items.concat(ex); j.__merged = 1; } CAT = j;
  j.items.forEach(x => { CATBY[x.i] = x; x._n = norm(x.n + " " + Object.values(x.t || {}).join(" ")); x._l = FIRSTL(x.n); (x.p || []).forEach(p => { (CH[p] = CH[p] || []).push(x.i); }); });
  Object.keys(CH).forEach(k => CH[k].sort((a, b) => CATBY[a].n.localeCompare(CATBY[b].n, "fr")));
  render(true); }).catch(() => { CATERR = true; render(true); }); }

/* ───── état persistant (navigateur) ───── */
const KEY = "miseenplace.v1";
let S = { prices: {}, custom: [], plan: [], budget: 60, persons: 2, cat: {}, tools: [], wiki: {}, fav: {}, rn: {}, notes: [] };
try { const r = localStorage.getItem(KEY); if (r) S = Object.assign(S, JSON.parse(r)); } catch (e) {}
S.cat = S.cat || {}; S.tools = S.tools || []; S.wiki = S.wiki || {}; S.fav = S.fav || {}; S.rn = S.rn || {}; S.notes = S.notes || [];
function save() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} }

/* ───── état de vue (mémoire) ───── */
const F = { dtab: "quiz", quiz: { step: 0, ans: [], done: false, diet: "" }, sur: { mood: 50, diet: "", maxp: 0, reg: "", cat: "", res: undefined, world: "", spun: false }, fridge: new Set(), ntab: "tout", nd: { t: "", x: "", k: "note" }, rshow: 48, rper: "", rreg: "", rmood: "", rdiet: "", tname: "", tmsg: "", tbusy: false, tsel: "", advice: {}, upd: null, updMsg: "", updRun: false, cq: "", cg: "Tous", cvar: true, cseason: false, cveg: false, cvegan: false, cl: "", cshow: 90, cunit: {}, fq: "", fcat: "Tous", fseason: false, fsort: "az", rq: "", rcat: "Tous", rveg: false, rsort: "cost",
  pq: "", pcat: "Tous", pstale: false, portions: {}, checked: {}, draft: null };

/* ───── utilitaires ───── */
const today = () => { const d = new Date(); return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0"); };
const nf = (x, d = 1) => Number(x).toLocaleString("fr-FR", { maximumFractionDigits: d });
const eur = x => (x > 0 && x < 0.005) ? "< 0,01 €" : Number(x).toLocaleString("fr-FR", { style: "currency", currency: "EUR" });
const norm = s => String(s).toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");
Object.keys(S.cat).forEach(registerCat);
const link = (id) => byId[id] ? `<a class="link" href="#${byId[id].cat ? "aliment" : "fiche"}-${id}">${esc(byId[id].n)}</a>` : esc(id);
function lastEntry(id) { const h = S.prices[id]; return h && h.length ? h[h.length - 1] : null; }
function price(id) { const e = lastEntry(id); return e ? e.p : byId[id].pr; }
function unitLabel(x) { return x.u === "kg" ? "€/kg" : x.u === "L" ? "€/L" : "€/" + (x.pl || "pièce"); }
function lineCost(id, q) { const x = byId[id]; return x.u === "pc" ? q * price(id) : q / 1000 * price(id); }
function frac(q) { const f = { .25: "¼", .5: "½", .75: "¾" }; const w = Math.floor(q), r = Math.round((q - w) * 100) / 100;
  if (f[r]) return (w ? w + " " : "") + f[r]; return nf(Math.round(q * 10) / 10, 1); }
function fmtQty(id, q) { const x = byId[id];
  if (x.u === "pc") return frac(q) + " " + (x.pl || "pièce") + (q > 1 && !/s$/.test(x.pl || "pièce") ? "s" : "");
  const base = x.u === "kg" ? "g" : "mL", big = x.u === "kg" ? "kg" : "L";
  if (q >= 1000) return nf(q / 1000, 2) + " " + big;
  return nf(q < 10 ? Math.round(q * 10) / 10 : Math.round(q), 1) + " " + base; }
function inSeason(m) { if (m === "*") return true; const [a, b] = m.split("-").map(Number), mo = new Date().getMonth() + 1;
  return a <= b ? (mo >= a && mo <= b) : (mo >= a || mo <= b); }
function seasonLabel(m) { if (m === "*") return "Toute l'année"; const [a, b] = m.split("-").map(Number); return MS[a - 1] + " – " + MS[b - 1]; }
function seasonTag(x) { if (x.m === "*") return ""; return inSeason(x.m) ? '<span class="tag good">De saison</span>' : '<span class="tag warn">Hors saison</span>'; }
function freshness(id) { const e = lastEntry(id); if (!e) return { k: "warn", t: "Estimation", age: null };
  const age = Math.floor((new Date(today()) - new Date(e.d)) / 864e5);
  if (age <= 21) return { k: "good", t: "À jour", age }; if (age <= 60) return { k: "warn", t: "À vérifier", age }; return { k: "bad", t: "Ancien", age }; }
function needsCheck(id) { const f = freshness(id); return f.k !== "good"; }
const GENR = window.GEN || [];
const PERIODS = ["Préhistoire", "Antiquité : Mésopotamie et Égypte", "Antiquité : Grèce", "Antiquité : Rome", "Moyen Âge", "Renaissance", "XVIIe siècle", "XVIIIe siècle", "XIXe siècle", "XXe siècle"];
const _pk = new Map(); const noPork = () => false;
const porkFree = r => { let v = _pk.get(r.id); if (v === undefined) { v = recDiets(r).includes("sans-porc"); _pk.set(r.id, v); } return v; };
let _bk = null, _bv = null;
/* Lapin : jamais proposé. Porc : si « Sans porc » est actif, les recettes au porc sont remplacées par une version adaptée. */
const noRabbit = r => !(/lapin/i.test(r.n) || r.i.some(([id]) => id === "l-lapin"));
const PORKSUB = { "lardons": "l-lardons-dinde", "l-porc-echine": "l-veau-epaule", "l-saucisse-de-toulouse": "l-saucisse-volaille", "l-saucisse-fumee": "l-saucisse-volaille", "l-jambon-blanc": "l-jambon-dinde", "l-jambon-cru": "l-jambon-dinde", "l-poitrine-fumee": "l-poitrine-dinde-fumee", "l-poitrine-salee": "l-poitrine-dinde-fumee", "l-boudin-noir": "l-saucisse-veau", "l-andouillette": "l-saucisse-veau", "l-saucisson-a-l-ail": "l-saucisson-boeuf", "l-chorizo": "l-chorizo-boeuf" };
const PORKTXT = [[/\bjambon (blanc|cru)\b(?! de dinde)/gi, "jambon de dinde"], [/\bjambon\b(?! de dinde)/gi, "jambon de dinde"], [/\blardons?\b(?! de dinde)/gi, m => m.toLowerCase().endsWith("s") ? "lardons de dinde" : "lardon de dinde"], [/\bsaucisses? (de Toulouse|fumée)/gi, "saucisse de volaille"], [/\bpoitrine (fumée|salée)/gi, "poitrine de dinde fumée"], [/\bporc\b/gi, "veau"], [/\bboudin noir/gi, "saucisse de veau"], [/\bandouillettes?/gi, "saucisse de veau"], [/\bsaucisson à l'ail/gi, "saucisson de bœuf"], [/\bchorizo\b(?! de)/gi, "chorizo de bœuf"]];
const fixTxt = t => PORKTXT.reduce((a, [re, to]) => a.replace(re, to), t || "");
const _adp = new Map();
function adaptPork(r) { let v = _adp.get(r.id); if (v !== undefined) return v; const m = new Map(), notes = [];
  r.i.forEach(([id, q]) => { const t = PORKSUB[id]; if (t && byId[t]) { m.set(t, (m.get(t) || 0) + q); notes.push(byId[id].n + " → " + byId[t].n.toLowerCase()); } else m.set(id, (m.get(id) || 0) + q); });
  v = Object.assign({}, r, { id: r.id + "-sp", n: fixTxt(r.n) === r.n ? r.n + " (sans porc)" : fixTxt(r.n), o: fixTxt(r.o), e: (r.e || []).map(fixTxt), i: [...m.entries()], adp: notes, orig: r.id });
  if (!recDiets(v).includes("sans-porc")) v = null; _adp.set(r.id, v); return v; }
const allRec = () => { const k = noPork(); if (k !== _bk) { const b = REC.concat(ENC.rec, GENR, MONDE.rec, SPORT.rec).filter(noRabbit); _bv = k ? b.map(r => porkFree(r) ? r : adaptPork(r)).filter(Boolean) : b; _bk = k; } return _bv.concat(S.custom); };
let _spl = null; const spList = () => _spl || (_spl = allRec().filter(r => !r.perso).map(r => porkFree(r) ? r : adaptPork(r)).filter(Boolean).concat(S.custom.filter(porkFree)));
const recById = id => { const a = allRec(); return a.find(r => r.id === id) || spList().find(r => r.id === id || r.id === id + "-sp"); };
const recTotal = (r, po) => r.i.reduce((s, [id, q]) => s + lineCost(id, q), 0) * (po || r.po) / r.po;
const recPer = (r, po) => recTotal(r, po) / (po || r.po);
const isVeg = r => recDiets(r).includes("vegetarien");
const planCost = () => S.plan.reduce((s, p) => { const r = recById(p.r); return s + (r ? recTotal(r, p.portions) : 0); }, 0);
const LV = ["Facile", "Moyen", "Technique"];
function toast(t) { const e = $("#toast"); e.textContent = t; e.classList.add("on"); clearTimeout(toast.t); toast.t = setTimeout(() => e.classList.remove("on"), 2200); }
async function copy(text, ok) { try { await navigator.clipboard.writeText(text); toast(ok); } catch (e) { toast("Copie impossible ici : sélectionne le texte à la main."); } }

/* ───── graphiques ───── */
function radar(p, size, labels) {
  const n = AXES.length, c = size / 2, R = size * (labels ? 0.31 : 0.44), pt = (i, v) => { const a = -Math.PI / 2 + 2 * Math.PI * i / n; return [c + R * v / 5 * Math.cos(a), c + R * v / 5 * Math.sin(a)]; };
  let g = ""; for (let l = 1; l <= 5; l++) g += `<polygon points="${AXES.map((_, i) => pt(i, l).join(",")).join(" ")}" fill="none" stroke="var(--line)" stroke-width="${l === 5 ? 1.2 : .7}"/>`;
  const ax = labels ? AXES.map((_, i) => { const [x, y] = pt(i, 5); return `<line x1="${c}" y1="${c}" x2="${x}" y2="${y}" stroke="var(--line)" stroke-width=".7"/>`; }).join("") : "";
  const poly = p.map((v, i) => pt(i, Math.max(v, .35)).join(",")).join(" ");
  const dots = labels ? p.map((v, i) => { const [x, y] = pt(i, Math.max(v, .35)); return `<circle cx="${x}" cy="${y}" r="2.6" fill="var(--accent)"/>`; }).join("") : "";
  const lab = labels ? AXES.map((t, i) => { const a = -Math.PI / 2 + 2 * Math.PI * i / n, x = c + (R + 17) * Math.cos(a), y = c + (R + 17) * Math.sin(a) + 3;
    return `<text x="${x}" y="${y}" text-anchor="${Math.abs(Math.cos(a)) < .2 ? "middle" : Math.cos(a) > 0 ? "start" : "end"}">${t}${p[i] ? " " + p[i] : ""}</text>`; }).join("") : "";
  return `<svg class="radar${labels ? "" : " mini"}" viewBox="${labels ? "-40 0 " + (size + 80) : "0 0 " + size} ${size}" role="img" aria-label="Profil de goût">${g}${ax}<polygon points="${poly}" fill="var(--accent)" fill-opacity=".18" stroke="var(--accent)" stroke-width="1.6" stroke-linejoin="round"/>${dots}${lab}</svg>`;
}
function spark(h) {
  if (!h || h.length < 2) return '<span class="muted mono" style="font-size:11px">pas d\'historique</span>';
  const w = 120, hh = 32, ps = h.map(e => e.p), mn = Math.min(...ps), mx = Math.max(...ps), rg = (mx - mn) || 1;
  const xy = h.map((e, i) => [4 + i * (w - 8) / (h.length - 1), hh - 5 - (e.p - mn) / rg * (hh - 10)]);
  const l = xy[xy.length - 1];
  return `<svg width="${w}" height="${hh}" viewBox="0 0 ${w} ${hh}" role="img" aria-label="Évolution du prix"><polyline points="${xy.map(a => a.join(",")).join(" ")}" fill="none" stroke="var(--accent)" stroke-width="1.6"/><circle cx="${l[0]}" cy="${l[1]}" r="3" fill="var(--accent)"/></svg>`;
}

/* ───── navigation ───── */
const PAGES = [["accueil", "Accueil", "Accueil"], ["repertoire", "Ingrédients", "Fiches"], ["recettes", "Recettes", "Recettes"], ["liste", "Liste de courses", "Courses"], ["assistant", "J'ai ça chez moi", "Assistant"], ["plats", "Plats du monde", "Plats"], ["sport", "Sport", "Sport"], ["plansport", "Mon plan sport", "Plan sport"], ["enfants", "Enfants", "Enfants"], ["sante", "Santé & besoins", "Santé"], ["decouvrir", "Découvrir", "Découvrir"], ["carnet", "Carnet", "Carnet"], ["atelier", "Archéologie expérimentale", "Archéo"], ["cuisson", "Cuisson", "Cuisson"], ["prix", "Prix", "Prix"], ["budget", "Budget", "Budget"], ["partage", "Partager & sauvegarder", "Partage"]];
function route() { const h = location.hash.slice(1) || "accueil";
  if (h === "catalogue") return { k: "repertoire" };
  if (h === "fiches") return { k: "fiches" };
  if (h.startsWith("aliment-")) return { k: "aliment", id: h.slice(8) };
  if (h.startsWith("fiche-")) return { k: "fiche", id: h.slice(6) };
  if (h.startsWith("recette-")) return { k: "recette", id: h.slice(8) };
  if (h === "fiches") return { k: "fiches" }; if (h === "atelier") return { k: "atelier" };
  if (h.startsWith("archeo-")) return { k: "archeofiche", id: h.slice(7) };
  if (h === "archeo") { F.atab = "recon"; try { history.replaceState(null, "", "#atelier"); } catch (e) { } return { k: "atelier" }; }
  return { k: PAGES.some(p => p[0] === h) ? h : "accueil" }; }
function activeNav(r) { return (r.k === "archeofiche") ? "atelier" : (r.k === "fiche" || r.k === "fiches" || r.k === "catalogue" || r.k === "aliment") ? "repertoire" : r.k === "recette" ? "recettes" : r.k; }
function chrome() {
  const r = route(), a = activeNav(r);
  const counts = { liste: S.plan.length, plats: (window.FICHES || []).length, repertoire: CAT ? CAT.items.length : ING.length, recettes: allRec().length, carnet: Object.keys(S.fav).length + S.notes.length, cuisson: S.tools.length, prix: ING.filter(x => needsCheck(x.id)).length, budget: S.plan.length };
  $("#nav").innerHTML = PAGES.map((p, i) => `<a href="#${p[0]}" class="${a === p[0] ? "on" : ""}"${a === p[0] ? ' aria-current="page"' : ""}><span class="n">${NAVEMO[p[0]]}</span><span class="t">${p[1]}</span><span class="c">${counts[p[0]] != null ? counts[p[0]] : ""}</span></a>`).join("");
  { const MAIN = ["accueil", "recettes", "liste", "repertoire"], inMain = MAIN.includes(a); $("#dock").innerHTML = MAIN.map(k => { const p = PAGES.find(x => x[0] === k); return `<a href="#${k}" class="${a === k ? "on" : ""}"><span class="n">${NAVEMO[k]}</span>${p[2]}</a>`; }).join("") + `<button type="button" data-act="more" class="${!inMain ? "on" : ""}"><span class="n">${!inMain ? NAVEMO[a] || NAVEMO.more : NAVEMO.more}</span>${!inMain ? ((PAGES.find(x => x[0] === a) || [])[2] || "Plus") : "Plus"}</button>`; }
  const c = planCost(), over = c > S.budget;
  $("#railfoot").innerHTML = `<div class="l"><span>Semaine</span><span>${S.plan.length} plats</span></div><div class="v">${eur(c)}</div><div class="gauge${over ? " over" : ""}"><i style="width:${Math.min(100, S.budget ? c / S.budget * 100 : 0)}%"></i></div><div class="l"><span>Budget</span><span>${eur(S.budget)}</span></div>`;
}
let lastKey = "";
function render(keepScroll) {
  const r = route(); let h = "";
  try { h = ((window.NZ_VIEWS || {})[r.k] || ({ accueil: vHome, repertoire: vCatalogue, fiches: vRep, recettes: vRecs, assistant: vAssistant, courses: vCourses, plats: vPlats, decouvrir: vDecouvrir, carnet: vCarnet, atelier: vAtelier, archeofiche: vArcheoFiche, cuisson: vCuisson, prix: vPrix, budget: vBudget, liste: vListe, sport: vSport, fiche: vFiche, recette: vRecette, catalogue: vCatalogue, aliment: vAliment })[r.k])(r); }
  catch (e) { h = `<div class="empty">Une erreur s'est produite à l'affichage : ${esc(e.message)}</div>`; }
  const v = $("#view"); document.querySelectorAll("body>.fback,body>.fpanel").forEach(e => e.remove()); v.innerHTML = h; v.querySelectorAll(".fback,.fpanel").forEach(e => { if (innerWidth <= 760) document.body.appendChild(e); }); chrome();
  const key = r.k + (r.id || "");
  if (key !== lastKey) { v.classList.remove("enter"); void v.offsetWidth; v.classList.add("enter"); if (!keepScroll) window.scrollTo(0, 0); }
  lastKey = key;
  document.title = ({ accueil: "NOURRIR", repertoire: "Ingrédients · NOURRIR", recettes: "Recettes · NOURRIR", decouvrir: "Découvrir · NOURRIR", carnet: "Carnet · NOURRIR", archeo: "Reconstitutions historiques · NOURRIR", atelier: "Archéologie expérimentale · NOURRIR", cuisson: "Cuisson · NOURRIR", prix: "Prix · NOURRIR", budget: "Budget · NOURRIR" })[r.k] || (r.k === "archeofiche" && (window.ARCHX || []).find(a => a.id === r.id) ? (window.ARCHX.find(a => a.id === r.id).n + " · NOURRIR") : r.k === "catalogue" ? "Répertoire complet · NOURRIR" : r.k === "aliment" && CATBY[r.id] ? CATBY[r.id].n + " · NOURRIR" : r.k === "fiche" && byId[r.id] ? byId[r.id].n + " · NOURRIR" : (recById(r.id) ? recById(r.id).n + " · NOURRIR" : "NOURRIR"));
}
const head = (num, label, title, lead, extra) => `<div class="head"><div><div class="eyebrow"><b>§ ${num}</b><span>${label}</span></div><h1 class="h1">${title}</h1>${lead ? `<p class="lead">${lead}</p>` : ""}</div>${extra || ""}</div>`;

function deskCard() {
  if (inApp()) return `<div class="note safe" style="margin-bottom:14px"><div><b>Appli de bureau active.</b> Tu peux chercher les prix sur internet depuis l'onglet Prix, et lire Wikipédia sur les fiches.</div></div>`;
  if (DSTATE === "available") return `<div class="card row" style="margin-bottom:14px"><div style="flex:1;min-width:220px"><b>Installer comme appli de bureau</b><p class="muted" style="font-size:13.5px">Fenêtre et icône à elle, avec les mises à jour de prix depuis internet et la lecture de Wikipédia. Sur téléphone, la page s'ouvre dans l'appli Claude, sans mise à jour automatique des prix.</p></div><button type="button" class="btn acc" data-act="dinstall">Installer l'appli</button></div>`;
  if (DSTATE === "installed" && DESK && DESK.install.open) return `<div class="card row" style="margin-bottom:14px"><div style="flex:1"><b>L'appli de bureau est installée.</b><p class="muted" style="font-size:13.5px">Ouvre-la pour mettre à jour les prix depuis internet.</p></div><button type="button" class="btn" data-act="dopen">Ouvrir l'appli</button></div>`;
  return "";
}

/* ───── SPORT ───── */
const MOMEMO = { avant: "⏳", pendant: "⚡", apres: "🔄", jour: "🥗" };
const MOMNAME = { avant: "Avant l'effort", pendant: "Pendant l'effort", apres: "Après l'effort", jour: "Au quotidien" };
function sportBox(r) {
  const ds = (r.sport || []).map(id => SPORT.disc.find(d => d.id === id)).filter(Boolean);
  return `<div class="note safe sportbox"><div><b>${MOMEMO[r.mom] || "🏅"} ${MOMNAME[r.mom] || "Sport"}</b> · ${ds.map(d => d.em + " " + esc(d.n)).join(" · ")}</div>
    <div class="nutrow">${[["Énergie", r.nut[0], "kcal"], ["Protéines", r.nut[1], "g"], ["Glucides", r.nut[2], "g"], ["Lipides", r.nut[3], "g"]].map(x => `<div><b>${x[1]}</b><span>${x[0]}</span><small>${x[2]}</small></div>`).join("")}</div>
    <p style="margin:6px 0 0;font-size:13.5px"><b>Pourquoi cette recette :</b> ${esc(r.o)}</p>
    ${r.tip ? `<p style="margin:6px 0 0;font-size:13.5px"><b>Astuce :</b> ${esc(r.tip)}</p>` : ""}
    <p class="muted" style="margin:6px 0 0;font-size:12px">Valeurs approximatives par portion, calculées à partir de moyennes. Repères généraux, pas un avis médical.</p></div>`;
}
function vSport() {
  const D = SPORT.disc; if (F.sdisc === undefined) F.sdisc = ""; if (F.smom === undefined) F.smom = "";
  const d = D.find(x => x.id === F.sdisc);
  let l = SPORT.rec.filter(r => (!d || r.sport.includes(d.id)) && (!F.smom || r.mom === F.smom));
  const ord = ["avant", "pendant", "apres", "jour"];
  l = l.slice().sort((a, b) => ord.indexOf(a.mom) - ord.indexOf(b.mom) || a.n.localeCompare(b.n, "fr"));
  const cnt = m => SPORT.rec.filter(r => (!d || r.sport.includes(d.id)) && (!m || r.mom === m)).length;
  return head("11", "Sport", "Manger pour bouger", "Choisis ta discipline : repères avant, pendant et après l'effort, et des recettes adaptées.") +
  `<div class="chips hs" style="margin:6px 0 12px"><button type="button" class="chip${F.sdisc ? "" : " on"}" data-act="sdisc" data-v="">🏅 Toutes</button>${D.map(x => `<button type="button" class="chip${F.sdisc === x.id ? " on" : ""}" data-act="sdisc" data-v="${x.id}">${x.em} ${esc(x.n)}</button>`).join("")}</div>
  ${d ? `<div class="card sportcard"><h2 style="font-size:26px;margin-bottom:10px">${d.em} ${esc(d.n)}</h2>
    <div class="lab" style="margin-bottom:6px">À retenir</div><ul class="sportul">${d.k.map(t => `<li>${esc(t)}</li>`).join("")}</ul>
    <div class="momgrid">${[["avant", "⏳", "Avant"], ["pendant", "⚡", "Pendant"], ["apres", "🔄", "Après"]].map(m => `<div class="mombox"><b>${m[1]} ${m[2]}</b><p>${esc(d.m[m[0]])}</p></div>`).join("")}</div>
    <p style="margin:12px 0 0;font-size:14px">💧 ${esc(d.h)}</p></div>` : `<p class="lead" style="margin:0 0 14px">${D.length} disciplines, ${SPORT.rec.length} recettes. Touche une discipline pour voir ses repères.</p>`}
  <div class="chips hs" style="margin:14px 0 14px">${[["", "Tous les moments"], ["avant", "⏳ Avant"], ["pendant", "⚡ Pendant"], ["apres", "🔄 Après"], ["jour", "🥗 Au quotidien"]].map(m => `<button type="button" class="chip${F.smom === m[0] ? " on" : ""}" data-act="smom" data-v="${m[0]}">${m[1]} <span class="mono" style="opacity:.6">${cnt(m[0])}</span></button>`).join("")}</div>
  ${l.length ? `<div class="grid gauto">${l.map(recCard).join("")}</div>` : `<div class="empty">Aucune recette pour cette combinaison.</div>`}
  <div class="note" style="margin-top:22px"><div><b>À savoir.</b> Ce sont des repères généraux d'alimentation, pas un avis médical ni un programme. Les besoins varient selon l'âge, le poids, l'intensité et la santé. Pour un objectif précis de poids, une allergie, un diabète ou un entraînement intense, parle à un médecin du sport ou à un·e diététicien·ne. Ne te prive jamais d'énergie avant un effort.</div></div>`;
}
/* ───── 01 ACCUEIL ───── */
function vHome() {
  const mo = new Date().getMonth(), day = Math.floor(Date.now() / 864e5), x = ING[day % ING.length];
  const cheap = allRec().map(r => [r, recPer(r)]).sort((a, b) => a[1] - b[1]).slice(0, 5);
  const seas = ING.filter(i => i.m !== "*" && inSeason(i.m));
  const chk = ING.filter(i => needsCheck(i.id)).sort((a, b) => (lastEntry(a.id) ? 1 : 0) - (lastEntry(b.id) ? 1 : 0)).slice(0, 6);
  const c = planCost();
  return `${themeHero()}<div class="hero"><div>
    <div class="eyebrow"><b>${MF[mo]} ${new Date().getFullYear()}</b></div>
    <h1 class="h1">Qu'est-ce qu'on mange cette semaine ?</h1>
    <p class="lead">Des ingrédients avec leur histoire et leur goût, des recettes sûres, des régimes, et un budget qui se calcule tout seul.</p></div>
    <div class="quick"><a href="#repertoire"><span class="qe">🥕</span><b>Ingrédients</b><span>${CAT ? nf(CAT.items.length, 0) : "…"} aliments · ${ING.length} fiches détaillées</span></a><a href="#recettes"><span class="qe">🍳</span><b>Recettes</b><span>${allRec().length} au catalogue</span></a><a href="#decouvrir"><span class="qe">🎯</span><b>Découvrir</b><span>Quiz, hasard, frigo</span></a><a href="#sport"><span class="qe">🏅</span><b>Sport</b><span>${SPORT.disc.length} disciplines · ${SPORT.rec.length} recettes</span></a></div></div>
  <div class="lab" style="margin:6px 0 10px">Explorer par catégorie</div>
  <div class="tiles">${CAT ? CAT.groups.map((g, gi) => { const n = CAT.items.filter(x => x.g === gi && x.c).length; return n ? `<button type="button" class="tile" style="--c:${GCOL(gi)}" data-act="gogrp" data-v="${esc(g)}"><span class="te">${GEMO(gi)}</span><b>${esc(g)}</b><span class="mono">${nf(n, 0)}</span></button>` : ""; }).join("") : CATLIST.map(c => `<button type="button" class="tile" style="--c:${COLOR(c)}" data-act="gocat" data-v="${esc(c)}"><span class="te">${CATEMO(c)}</span><b>${esc(c)}</b><span class="mono">${ING.filter(i => i.c === c).length}</span></button>`).join("")}</div>
  <div class="lab" style="margin:22px 0 10px">Manger selon ton régime</div>
  <div class="tiles dt">${DIETS.map(d => `<button type="button" class="tile" style="--c:#7C5CFF" data-act="godiet" data-v="${d.id}"><span class="te">${DEMO[d.id]}</span><b>${esc(d.n)}</b><span class="mono">${allRec().filter(r => recDiets(r).includes(d.id)).length}</span></button>`).join("")}</div>
  ${deskCard()}
  <div class="grid g4">
    <div class="card stat"><span class="lab">Budget semaine</span><span class="big">${eur(S.budget)}</span><a class="link" href="#budget" style="align-self:flex-start">Modifier</a></div>
    <div class="card stat"><span class="lab">Menu prévu</span><span class="big">${eur(c)}</span><span class="muted" style="font-size:13px">${S.plan.length ? S.plan.length + " recette(s) au plan" : "Rien au plan"}</span></div>
    <div class="card stat"><span class="lab">Prix à confirmer</span><span class="big">${ING.filter(i => needsCheck(i.id)).length}</span><a class="link" href="#prix" style="align-self:flex-start">Mettre à jour</a></div>
    <div class="card stat"><span class="lab">Plat le moins cher</span><span class="big">${eur(cheap[0][1])}</span><a class="link" href="#recette-${cheap[0][0].id}" style="align-self:flex-start">${esc(cheap[0][0].n)}</a></div>
  </div>
  <div class="grid g2 sec">
    <div class="card"><div class="eyebrow" style="margin-bottom:10px"><b>Fiche du jour</b><span>${x.code}</span></div>
      <div class="radarwrap"><div>${radar(x.p, 220, true)}</div><div><h2 style="font-size:30px;font-weight:800">${esc(x.n)}</h2><p class="muted" style="margin:6px 0 12px">${esc(x.c)} · ${esc(x.ori)}</p><p style="font-size:14px">${esc(x.g.split(". ")[0])}.</p><p style="margin-top:14px"><a class="btn sm" href="#fiche-${x.id}">Ouvrir la fiche</a></p></div></div></div>
    <div class="card"><div class="eyebrow" style="margin-bottom:6px"><b>Les moins chères</b><span>par portion</span></div>
      ${cheap.map(([r, p]) => `<a class="listrow" href="#recette-${r.id}"><b style="font-weight:600">${esc(r.n)}</b><span class="mono">${eur(p)}</span></a>`).join("")}</div>
  </div>
  <div class="grid g2 sec">
    <div class="card"><div class="eyebrow" style="margin-bottom:12px"><b>De saison</b><span>${MF[mo]}</span></div><div class="chips">${seas.map(i => `<a class="chip" href="#fiche-${i.id}" style="text-decoration:none">${esc(i.n)}</a>`).join("") || '<span class="muted">Rien de spécifique ce mois-ci.</span>'}</div>
      <p class="muted" style="font-size:13px;margin-top:12px">Les ingrédients sans saison (conserves, épicerie sèche, produits laitiers) sont disponibles toute l'année.</p></div>
    <div class="card"><div class="eyebrow" style="margin-bottom:6px"><b>À confirmer</b><span>prix estimés ou anciens</span></div>
      ${chk.map(i => `<a class="listrow" href="#fiche-${i.id}"><b style="font-weight:600">${esc(i.n)}</b><span class="mono">${eur(price(i.id))} <small class="muted">${unitLabel(i)}</small></span></a>`).join("") || '<span class="muted">Tous les prix sont à jour.</span>'}</div>
  </div>`;
}

/* ───── 02 RÉPERTOIRE ───── */
function ingCard(x) {
  return `<a class="card ing" href="#fiche-${x.id}"><div class="pic" style="--c:${COLOR(x.c)}"><span>${EMO(x)}</span></div><div class="top"><div><h3>${esc(x.n)}</h3></div></div>
  <div class="meta">${esc(x.c)}${x.k ? " · " + esc(x.k) : ""}</div><div class="row">${seasonTag(x)}${freshness(x.id).k !== "good" ? "" : ""}</div>
  <div class="foot"><div class="pr">${eur(price(x.id))}<small>${unitLabel(x)}</small></div><span class="muted" style="font-size:12px">${esc((x.ar || []).slice(0, 2).join(", "))}</span></div></a>`;
}
function repList() {
  let l = ING.filter(x => (F.fcat === "Tous" || x.c === F.fcat) && (!F.fseason || inSeason(x.m)) && (!F.fq || NSearch.test(NSearch.prep(F.fq), NSearch.N(x.n + " " + x.c + " " + (x.ar || []).join(" ")))));
  if (F.fsort === "az") l = l.slice().sort((a, b) => a.n.localeCompare(b.n, "fr")); else if (F.fsort === "pu") l = l.slice().sort((a, b) => price(a.id) - price(b.id)); else if (F.fsort === "pd") l = l.slice().sort((a, b) => price(b.id) - price(a.id));
  return l.length ? `<div class="grid gauto">${l.map(ingCard).join("")}</div>` : '<div class="empty">Aucun ingrédient ne correspond à ces filtres.</div>';
}
function seg(a) { return `<div class="seg"><a href="#repertoire" class="${a === "c" ? "on" : ""}">Tous les aliments <b>${CAT ? nf(CAT.items.length, 0) : "…"}</b></a><a href="#fiches" class="${a === "d" ? "on" : ""}">Fiches détaillées <b>${ING.length}</b></a></div>`; }
function vRep() {
  return seg("d") + head("02", "Répertoire", "Ingrédients", `${ING.length} fiches techniques. Histoire, profil de goût, conservation, sécurité, prix. Les produits industriels sont des suggestions. Pour chercher parmi tous les aliments, ouvre le répertoire complet.`) +
  `<div class="bar"><input class="in" id="fq" data-in="fq" type="search" placeholder="Filtrer par nom ou arôme" value="${esc(F.fq)}" aria-label="Filtrer"><select class="in" data-in="fsort" style="max-width:190px" aria-label="Tri"><option value="az"${F.fsort === "az" ? " selected" : ""}>A → Z</option><option value="pu"${F.fsort === "pu" ? " selected" : ""}>Prix croissant</option><option value="pd"${F.fsort === "pd" ? " selected" : ""}>Prix décroissant</option></select>
  <button type="button" class="chip${F.fseason ? " on" : ""}" data-act="fseason">De saison (${MF[new Date().getMonth()]})</button></div>
  <div class="chips" style="margin-bottom:20px">${["Tous"].concat(CATS).map(c => `<button type="button" class="chip${F.fcat === c ? " on" : ""}" data-act="fcat" data-v="${esc(c)}">${esc(c)}</button>`).join("")}</div><div id="res">${repList()}</div>`;
}

/* ───── FICHE ───── */
function vFiche(r) {
  const x = byId[r.id]; if (x && x.light) return vLight(x); if (!x) return `<div class="empty">Cette fiche n'existe pas. <a class="link" href="#repertoire">Retour au répertoire</a></div>`;
  const i = ING.indexOf(x), pv = ING[(i - 1 + ING.length) % ING.length], nx = ING[(i + 1) % ING.length], hist = S.prices[x.id] || [], fr = freshness(x.id);
  const used = allRec().filter(rc => rc.i.some(l => l[0] === x.id));
  const sp = [["Famille", x.fam], ["Origine", x.ori], ["Saison", seasonLabel(x.m)], ["Prix au", x.u === "kg" ? "kilo" : x.u === "L" ? "litre" : x.pl || "pièce"], ["Format", x.pd], ["Rendement", x.rd], ["Allergène", x.al], ["À chercher", x.q]].filter(a => a[1] && a[1] !== "—");
  const per = x.u === "pc" ? "" : `<span class="muted mono" style="font-size:12px">≈ ${eur(price(x.id) / 10)} les ${x.u === "kg" ? "100 g" : "100 mL"}</span>`;
  return `<div class="eyebrow"><a href="#fiches" class="link">Ingrédients</a><span>/</span><span>${esc(x.c)}</span><span>/</span><b>${x.code}</b></div>
  <div class="fiche-head"><div class="row" style="gap:18px;flex-wrap:nowrap"><div class="bigpic" style="--c:${COLOR(x.c)}">${EMO(x)}</div><div><h1 class="h1" style="margin-bottom:12px">${esc(x.n)}</h1><div class="row">${seasonTag(x)}<span class="tag">${esc(x.c)}</span>${REFMAP[x.id] && CAT ? `<a class="tag acc" href="#aliment-${REFMAP[x.id]}" style="text-decoration:none">Dans le répertoire complet</a>` : ""}${x.k ? `<span class="tag acc">Industriel · ${esc(x.k)}</span>` : ""}</div></div></div>
  <div class="price"><div class="lab">Prix actuel</div><div class="big">${eur(price(x.id))}</div><div class="muted mono" style="font-size:12px">${unitLabel(x)}</div></div></div>
  <div class="fiche-grid"><div class="card"><div class="lab" style="margin-bottom:12px">Profil de goût</div><div class="radarwrap"><div>${radar(x.p, 230, true)}</div><div>
    <p style="font-size:14.5px">${esc(x.g)}</p><div class="chips" style="margin-top:12px">${(x.ar || []).map(a => `<span class="tag">${esc(a)}</span>`).join("")}</div><p class="muted" style="font-size:13px;margin-top:12px">Texture : ${esc(x.tx)}</p></div></div></div>
  <div class="card"><div class="lab" style="margin-bottom:6px">Fiche technique</div><dl class="spec">${sp.map(a => `<div><dt>${a[0]}</dt><dd>${esc(a[1])}</dd></div>`).join("")}</dl></div></div>
  <div class="grid g2 sec"><div class="card prose"><div class="lab" style="margin-bottom:8px">Histoire</div><p>${esc(x.h)}</p>${wikiBlock("f:" + x.id, REFMAP[x.id] && CATBY[REFMAP[x.id]] ? CATBY[REFMAP[x.id]].q : "", x.n)}</div>
  <div class="card prose"><div class="lab" style="margin-bottom:8px">En cuisine</div><p>${esc(x.ck)}</p><p class="muted" style="font-size:13.5px"><b style="color:var(--ink)">Accords :</b> ${(x.ac || []).map(link).join(", ")}</p><p class="muted" style="font-size:13.5px"><b style="color:var(--ink)">Remplacer par :</b> ${esc(x.sb)}</p></div></div>
  ${x.sg ? `<div class="grid g2 sec"><div class="card"><div class="lab" style="margin-bottom:8px">Ce que je te suggère</div><p>${esc(x.sg)}</p></div><div class="card"><div class="lab" style="margin-bottom:8px">À lire sur l'étiquette</div><p>${esc(x.ev)}</p></div></div>` : ""}
  <div class="grid g2 sec"><div class="card"><div class="lab" style="margin-bottom:8px">Conservation</div><p>${esc(x.cs)}</p></div>
  <div class="note ${x.sf && x.sf !== "—" ? "" : "safe"}"><div><div class="lab" style="margin-bottom:6px">Sécurité</div><p>${esc(x.sf && x.sf !== "—" ? x.sf : "Pas de précaution particulière au-delà de l'hygiène habituelle.")}</p></div></div></div>
  <div class="sec"><h2>Prix <small>mis à jour par toi</small></h2><div class="card"><div class="row" style="gap:18px;align-items:flex-end">
    <div class="field"><label for="px">Prix relevé (${unitLabel(x)})</label><input class="in pin" id="px" data-in="pp" data-id="${x.id}" inputmode="decimal" value="${String(price(x.id)).replace(".", ",")}"></div>
    <div><span class="tag ${fr.k}">${fr.t}${fr.age != null ? " · " + (fr.age === 0 ? "aujourd'hui" : "il y a " + fr.age + " j") : ""}</span></div>${per}<div class="sp"></div>${spark(hist)}</div>
    ${hist.length ? `<p class="muted mono" style="font-size:12px;margin-top:14px">${hist.slice(-5).reverse().map(e => e.d + " : " + eur(e.p)).join(" · ")}</p>` : `<p class="muted" style="font-size:13px;margin-top:14px">Ce prix est une estimation de départ. Saisis celui que tu vois en rayon pour l'enregistrer avec sa date.</p>`}</div></div>
  ${used.length ? `<div class="sec"><h2>Recettes avec cet ingrédient <small>${used.length}</small></h2><div class="grid gauto">${used.map(recCard).join("")}</div></div>` : ""}
  <div class="pn"><a href="#fiche-${pv.id}"><small>← ${pv.code}</small><b>${esc(pv.n)}</b></a><a href="#fiche-${nx.id}"><small>${nx.code} →</small><b>${esc(nx.n)}</b></a></div>`;
}

/* ───── Wikipédia (lu depuis l'ordinateur de la personne) ───── */
let WK = Object.assign({}, ENC.wiki || {}); function loadWiki() { (window.__WIKI ? Promise.resolve(window.__WIKI) : fetch("wiki.json").then(r => r.ok ? r.json() : null)).then(j => { if (j) { WK = Object.assign(j, ENC.wiki || {}); const k = route().k; if (["fiche", "aliment"].includes(k)) render(true); } }).catch(() => {}); }
function wikiBlock(key, q, name) {
  const st = WK && WK[key];
  if (st) { const u = "https://fr.wikipedia.org/wiki/" + encodeURIComponent(st.t.replace(/ /g, "_")); return `<div style="margin-top:16px;padding-top:14px;border-top:1px dotted var(--line)"><div class="lab" style="margin-bottom:8px">Wikipédia · ${esc(st.t)}</div>${st.h ? `<p style="font-size:14.5px"><b>Histoire.</b> ${esc(st.h)}</p>` : ""}<p style="font-size:14.5px;${st.h ? "margin-top:8px;" : ""}" class="${st.h ? "muted" : ""}">${esc(st.e)}</p><p class="muted" style="font-size:12px;margin-top:8px">Extraits de Wikipédia, licence CC BY-SA 4.0. <a class="link" href="${esc(u)}" target="_blank" rel="noopener">Lire l'article complet</a></p></div>`; }
  const w = S.wiki[key];
  if (w) return `<div style="margin-top:16px;padding-top:14px;border-top:1px dotted var(--line)"><div class="lab" style="margin-bottom:8px">Wikipédia · ${esc(w.t)}</div><p style="font-size:14.5px">${esc(w.e)}</p><p class="muted" style="font-size:12px;margin-top:8px">Texte de Wikipédia, licence CC BY-SA 4.0. <a class="link" href="${esc(w.u)}" target="_blank" rel="noopener">Lire l'article</a></p></div>`;
  if (inApp() || window.__STANDALONE) return `<div style="margin-top:16px"><button type="button" class="btn ghost sm" data-act="wiki" data-k="${esc(key)}" data-q="${esc(q || "")}" data-n="${esc(name)}">${F.wikiBusy === key ? "Lecture…" : "Lire l'histoire sur Wikipédia"}</button>${F.wikiErr && F.wikiErr[0] === key ? `<p class="muted" style="font-size:13px;margin-top:8px">${esc(F.wikiErr[1])}</p>` : ""}</div>`;
  return `<p class="muted" style="font-size:13px;margin-top:14px"><a class="link" href="https://fr.wikipedia.org/w/index.php?search=${encodeURIComponent(name)}" target="_blank" rel="noopener">Chercher « ${esc(name)} » sur Wikipédia</a>${DSTATE !== "unavailable" ? " · ou installe l'appli de bureau pour l'afficher ici." : ""}</p>`;
}
async function wikiFetch(key, q, name) {
  F.wikiBusy = key; F.wikiErr = null; render(true);
  const run = async url => { if (!inApp()) { const r = await fetch(url + (url.includes("?") ? "&" : "?") + "origin=*"); return r.json(); } const r = await DESK.childProcess.exec(`curl -s -m 20 -L -A "MiseEnPlace/1.0 (usage personnel)" "${url}"`, { timeout: 25000 }); return JSON.parse(r.stdout); };
  try { if (inApp()) await DESK.permissions.request(["full-access"]);
    let title = name;
    if (/^Q\d+$/.test(q || "")) { try { const j = await run("https://www.wikidata.org/w/api.php?action=wbgetentities&ids=" + q + "&props=sitelinks&sitefilter=frwiki&format=json"); const l = j.entities && j.entities[q] && j.entities[q].sitelinks && j.entities[q].sitelinks.frwiki; if (l && l.title) title = l.title; } catch (e) {} }
    const j = await run("https://fr.wikipedia.org/api/rest_v1/page/summary/" + encodeURIComponent(title.replace(/ /g, "_")));
    if (!j || !j.extract || j.type === "disambiguation") throw new Error("Pas d'article précis trouvé pour « " + title + " ».");
    S.wiki[key] = { t: j.title || title, e: String(j.extract).slice(0, 1100), u: (j.content_urls && j.content_urls.desktop && String(j.content_urls.desktop.page).startsWith("https://")) ? j.content_urls.desktop.page : "https://fr.wikipedia.org/wiki/" + encodeURIComponent(title) }; save();
  } catch (e) { F.wikiErr = [key, "Impossible de lire Wikipédia : " + (e && e.message ? e.message : "erreur réseau") + "."]; }
  F.wikiBusy = null; render(true);
}

/* ───── RÉPERTOIRE COMPLET ───── */
const MLET = ["J","F","M","A","M","J","J","A","S","O","N","D"];
function catFiltered() { const mo = new Date().getMonth() + 1, P = NSearch.prep(F.cq || ""), has = P.length > 0;
  const l = CAT.items.filter(x => (F.cvar || x.c || has) && (F.cg === "Tous" || CAT.groups[x.g] === F.cg) && (!F.cseason || (x.m && x.m.includes(mo))) && (!F.cveg || x.T === 1 || x.V === 1) && (!F.cvegan || x.V === 1) && (!F.cl || x._l === F.cl));
  if (!has) return l;
  return l.map(x => [x, NSearch.score(P, x._ns || (x._ns = NSearch.N(x.n + " " + Object.values(x.t || {}).join(" "))), x._nn || (x._nn = NSearch.N(x.n)))]).filter(a => a[1] > 0 && (F.cvar || a[0].c || a[1] >= 4)).sort((a, b) => b[1] - a[1] || (a[0].c ? 0 : 1) - (b[0].c ? 0 : 1)).map(a => a[0]); }
function catRow(x) { const mo = new Date().getMonth() + 1, ins = x.m && x.m.includes(mo);
  return `<a class="alim" href="#aliment-${x.i}" style="--c:${GCOL(x.g)}"><span class="em">${EMO(x)}</span><span class="nm">${esc(x.n)}</span><span class="gr">${esc(CAT.groups[x.g])}</span>${ins ? '<span class="tag good">De saison</span>' : ""}${S.cat[x.i] ? `<span class="mono pr">${eur(price(x.i))}</span>` : ""}</a>`; }
function catRes() { const l = catFiltered(), sh = l.slice(0, F.cshow);
  return `<p class="muted mono" style="font-size:12px;margin:0 0 12px">${nf(l.length, 0)} aliment${l.length > 1 ? "s" : ""}</p>` + (sh.length ? `<div class="alimgrid">${sh.map(catRow).join("")}</div>` : '<div class="empty">Aucun aliment ne correspond. Essaie d\'activer « Inclure les variantes ».</div>') +
    (l.length > sh.length ? `<div style="text-align:center;margin-top:18px"><button type="button" class="btn ghost" data-act="cmore">Afficher plus (${nf(l.length - sh.length, 0)} restants)</button></div>` : ""); }
function vCatalogue() {
  const h = head("02", "Répertoire", "Tous les aliments", `${CAT ? nf(CAT.items.length, 0) : ""} aliments en 18 groupes : fruits, légumes, viandes, poissons, fromages, épices, boissons… Cherche par nom, dans plusieurs langues. Les 49 fiches détaillées (histoire, goût, prix) sont dans l'autre onglet.`);
  if (CATERR) return seg("c") + h + '<div class="empty">Le répertoire n\'a pas pu être chargé. Recharge la page.</div>';
  if (!CAT) return seg("c") + h + '<div class="empty">Chargement du répertoire…</div>';
  const letters = ["A","B","C","D","E","F","G","H","I","J","K","L","M","N","O","P","Q","R","S","T","U","V","W","X","Y","Z","#"];
  return seg("c") + h + `<div class="bar"><input class="in" id="cq" data-in="cq" type="search" placeholder="Chercher un aliment, dans plusieurs langues" value="${esc(F.cq)}" aria-label="Chercher">
  <button type="button" class="chip${F.cseason ? " on" : ""}" data-act="cseason">De saison</button><button type="button" class="chip${F.cveg ? " on" : ""}" data-act="cveg">Végétarien</button><button type="button" class="chip${F.cvegan ? " on" : ""}" data-act="cvegan">Vegan</button><button type="button" class="chip${F.cvar ? " on" : ""}" data-act="cvar">Avec variantes</button></div>
  ${F.cfold ? `<div class="cfold"><span class="muted">Filtres :</span> ${[F.cg !== "Tous" ? F.cg : "", F.cl ? "lettre " + F.cl : ""].filter(Boolean).map(x => `<span class="tag acc">${esc(x)}</span>`).join(" ") || '<span class="tag">tous</span>'}<button type="button" class="btn ghost sm" data-act="cftoggle">Modifier ▾</button><button type="button" class="btn ghost sm" data-act="cg" data-v="Tous">Réinitialiser</button></div>` : `<div class="cfold-open"><div class="chips" style="margin-bottom:12px">${["Tous"].concat(CAT.groups.filter(g => CAT.items.some(x => CAT.groups[x.g] === g))).map(g => `<button type="button" class="chip${F.cg === g ? " on" : ""}" data-act="cg" data-v="${esc(g)}">${esc(g)}</button>`).join("")}</div>
  <div class="letters"><button type="button" class="${F.cl ? "" : "on"}" data-act="cl" data-v="">Tout</button>${letters.map(c => `<button type="button" class="${F.cl === c ? "on" : ""}" data-act="cl" data-v="${c}">${c}</button>`).join("")}</div><div class="row" style="margin-top:12px"><button type="button" class="btn ghost sm" data-act="cftoggle">Replier ▴</button></div></div>`}
  <div id="res" style="margin-top:18px">${catRes()}</div>
  <p class="muted" style="font-size:13px;margin-top:24px">Source : Open Food Facts, base collaborative ouverte. Les noms et groupes viennent de leur taxonomie, filtrée et regroupée ici. Les saisons concernent la France.</p>`;
}
function vAliment(r) {
  if (CATERR) return '<div class="empty">Le répertoire n\'a pas pu être chargé. Recharge la page.</div>';
  if (!CAT) return '<div class="empty">Chargement…</div>';
  const x = CATBY[r.id]; if (!x) return `<div class="empty">Cet aliment n'existe pas. <a class="link" href="#repertoire">Retour au répertoire</a></div>`;
  const mo = new Date().getMonth() + 1, ref = REFBACK[x.i], par = (x.p || []).map(p => CATBY[p]).filter(Boolean), ch = (CH[x.i] || []).map(c => CATBY[c]).filter(c => c.c || F.cvar || true);
  const pc = S.cat[x.i], u = F.cunit[x.i] || (pc && pc.u) || "kg", fr = pc ? freshness(x.i) : null, sp = [["Groupe", CAT.groups[x.g]]];
  if (x.w) sp.push(["Poids moyen", nf(x.w, 1) + " g l'unité"]);
  if (x.t) sp.push(["Autres langues", Object.keys(x.t).map(l => ({ en: "EN", es: "ES", it: "IT", de: "DE" })[l] + " " + x.t[l]).join(" · ")]);
  return `<div class="eyebrow"><a href="#repertoire" class="link">Répertoire complet</a><span>/</span><a class="link" href="#repertoire" data-act="cg" data-v="${esc(CAT.groups[x.g])}">${esc(CAT.groups[x.g])}</a></div>
  <div class="fiche-head"><div><h1 class="h1" style="margin-bottom:12px">${esc(x.n)}</h1><div class="row">${x.m ? (x.m.includes(mo) ? '<span class="tag good">De saison</span>' : '<span class="tag warn">Hors saison</span>') : ""}${x.V === 1 ? '<span class="tag good">Vegan</span>' : x.T === 1 ? '<span class="tag good">Végétarien</span>' : x.T === 0 ? '<span class="tag">Contient de la viande ou du poisson</span>' : ""}${(x.a || []).map(a => `<span class="tag bad">Allergène : ${esc(a)}</span>`).join("")}${ref ? `<a class="tag acc" href="#fiche-${ref}" style="text-decoration:none">Fiche détaillée</a>` : ""}</div></div>
  <div class="price"><div class="lab">Ton prix</div><div class="big">${pc ? eur(price(x.i)) : "—"}</div><div class="muted mono" style="font-size:12px">${pc ? unitLabel(byId[x.i]) : "à renseigner"}</div></div></div>
  ${(() => { const toks = qtok(x.n).filter(w => w.length > 2), rid = ref || x.i; const rs = allRec().filter(r => r.i.some(([id]) => id === rid) || (toks.length && r.i.some(([id]) => byId[id] && qmatch(norm(byId[id].n), toks)))).sort((a, b) => (b.i.some(([id]) => id === rid) ? 1 : 0) - (a.i.some(([id]) => id === rid) ? 1 : 0) || recPer(a) - recPer(b)).slice(0, 6); return rs.length ? `<div class="sec" style="margin-top:24px"><h2>Recettes avec cet aliment <small>${rs.length}</small></h2><div class="grid gauto">${rs.map(recCard).join("")}</div></div>` : ""; })()}
  <div class="fiche-grid"><div class="card"><div class="lab" style="margin-bottom:10px">Saison en France</div>${x.m ? `<div class="mstrip">${MLET.map((l, i) => `<span class="${x.m.includes(i + 1) ? "in" : ""}${i + 1 === mo ? " now" : ""}" title="${MF[i]}">${l}</span>`).join("")}</div><p class="muted" style="font-size:13px;margin-top:10px">Les mois colorés sont ceux de la production française. Le contour marque ce mois-ci.</p>` : '<p class="muted">Pas de saison renseignée pour cet aliment : il se trouve toute l\'année ou dépend de la préparation.</p>'}
    ${wikiBlock("a:" + x.i, x.q || "", x.n)}
    ${x.d ? `<div class="lab" style="margin:20px 0 8px">Description</div><p style="font-size:14.5px">${esc(x.d)}</p><p class="muted" style="font-size:12px;margin-top:6px">${x.dl === "en" ? "Texte en anglais, tel que fourni par Open Food Facts." : "Source : Open Food Facts."}</p>` : ""}</div>
  <div class="card"><div class="lab" style="margin-bottom:6px">Fiche</div><dl class="spec">${sp.map(a => `<div><dt>${a[0]}</dt><dd>${esc(a[1])}</dd></div>`).join("")}${x.q ? `<div><dt>Wikidata</dt><dd><a class="link" href="https://www.wikidata.org/wiki/${esc(x.q)}" target="_blank" rel="noopener">${esc(x.q)}</a></dd></div>` : ""}</dl></div></div>
  ${par.length ? `<details class="sec fold"><summary><h2>Fait partie de <small>${par.length}</small></h2></summary><div class="chips">${par.map(c => `<a class="chip" href="#aliment-${c.i}" style="text-decoration:none">${esc(c.n)}</a>`).join("")}</div></details>` : ""}
  ${ch.length ? `<details class="sec fold"><summary><h2>Variétés et dérivés <small>${ch.length}</small></h2></summary><div class="chips">${ch.slice(0, 80).map(c => `<a class="chip" href="#aliment-${c.i}" style="text-decoration:none">${esc(c.n)}</a>`).join("")}${ch.length > 80 ? `<span class="muted" style="align-self:center">… et ${ch.length - 80} autres</span>` : ""}</div></details>` : ""}
  <div class="sec"><h2>Prix <small>saisi par toi</small></h2><div class="card"><div class="row" style="gap:18px;align-items:flex-end"><div class="field"><label for="cu">Vendu au</label><select class="in" id="cu" data-in="cu" data-id="${x.i}" style="width:130px"><option value="kg"${u === "kg" ? " selected" : ""}>kilo</option><option value="L"${u === "L" ? " selected" : ""}>litre</option><option value="pc"${u === "pc" ? " selected" : ""}>pièce</option></select></div>
    <div class="field"><label for="cpx">Prix (${u === "kg" ? "€/kg" : u === "L" ? "€/L" : "€/pièce"})</label><input class="in pin" id="cpx" data-in="cpp" data-id="${x.i}" inputmode="decimal" placeholder="0,00" value="${pc ? String(price(x.i)).replace(".", ",") : ""}"></div>
    ${fr ? `<span class="tag ${fr.k}">${fr.t}${fr.age != null ? " · " + (fr.age === 0 ? "aujourd'hui" : "il y a " + fr.age + " j") : ""}</span>` : ""}<div class="sp"></div>${spark(S.prices[x.i])}</div>
    <p class="muted" style="font-size:13px;margin-top:14px">${pc ? "Cet aliment est maintenant disponible dans l'Atelier et suit tes mises à jour de prix." : "Saisis un prix pour pouvoir utiliser cet aliment dans l'Atelier et le budget."}</p></div></div>`;
}

/* ───── 03 RECETTES ───── */
function recCard(r) {
  const p = recPer(r);
  return `<a class="card rc" href="#recette-${r.id}"><div class="pic" style="--c:${RCOL(r)}"><span>${RECEMO(r)}</span></div><div class="row"><span class="tag acc">${esc(r.cat)}</span>${r.nut ? `<span class="tag">${MOMEMO[r.mom] || ""} ${r.nut[0]} kcal · ${r.nut[1]} g prot.</span>` : ""}${recDiets(r).includes("vegan") ? '<span class="tag good">Vegan</span>' : isVeg(r) ? '<span class="tag good">Végé</span>' : ""}${recDiets(r).includes("sans-gluten") ? '<span class="tag">Sans gluten</span>' : ""}${r.reg ? `<span class="tag">${REGEMO[r.reg] || "📍"} ${esc(r.reg)}</span>` : ""}${S.fav[r.id] ? '<span class="tag acc">★</span>' : ""}${r.perso ? '<span class="tag">Perso</span>' : ""}${r.per ? `<span class="tag">🕰️ ${esc(r.per)}</span>` : r.gen ? '<span class="tag">Variante</span>' : ""}${r.tier ? `<span class="tag ${r.tier === "A" ? "good" : ""}">${TIERN[r.tier][0]}</span>` : ""}</div>
  <h3>${esc(r.n)}</h3><div class="row" style="justify-content:space-between;align-items:flex-end"><div class="cost">${eur(p)}<small> / portion</small></div><span class="muted mono" style="font-size:12px">${(r.pt || 0) + (r.ct || 0)} min · ${r.i.length} ingr.</span></div></a>`;
}

/* ───── PLATS DU MONDE (fiches encyclopédiques) ───── */
Object.assign(F, { tq: "", tk: "", treg: "", tshow: 48 });
const FICH = () => window.FICHES || [];
function platRecipe(f) { const n = norm(f.n); if (n.length < 5) return null; return allRec().find(r => { const m = norm(r.n); return m === n || m.includes(n) || (m.length > 6 && n.includes(m)); }); }
function platList() {
  const q = norm(F.tq);
  const l = FICH().filter(f => (!F.tk || f.k === F.tk) && (!F.treg || f.r.includes(F.treg)) && (!q || norm(f.n + " " + f.r.join(" ") + " " + f.e).includes(q)));
  const card = f => { const rc = platRecipe(f); return `<div class="card" style="gap:8px"><div class="row" style="gap:6px">${f.r.slice(0, 3).map(x => `<span class="tag">${REGEMO[x] || "📍"} ${esc(x)}</span>`).join("")}</div><h3 style="margin:2px 0">${esc(f.n)}</h3><p class="muted" style="font-size:13.5px;margin:0;line-height:1.55">${esc(f.e)}</p><div class="row" style="gap:12px;margin-top:6px">${rc ? `<a class="link" href="#recette-${rc.id}">Voir la recette</a>` : '<span class="muted" style="font-size:12px">Fiche sans recette</span>'}<a class="link" href="https://fr.wikipedia.org/wiki/${encodeURIComponent(f.n.replace(/ /g, "_"))}" target="_blank" rel="noopener">Wikipédia</a></div></div>`; };
  return l.length ? `<p class="muted mono" style="font-size:12px;margin:0 0 12px">${l.length} plat${l.length > 1 ? "s" : ""}</p><div class="grid gauto">${l.slice(0, F.tshow).map(card).join("")}</div>${l.length > F.tshow ? `<div style="text-align:center;margin-top:18px"><button type="button" class="btn ghost" data-act="tmore">Afficher plus (${l.length - F.tshow} restants)</button></div>` : ""}<p class="muted" style="font-size:12px;margin-top:18px">Résumés issus de Wikipédia (CC BY-SA). Ce sont des fiches de plats : l'histoire et l'origine, sans recette détaillée sauf quand un lien l'indique.</p>` : '<div class="empty">Aucun plat ne correspond.</div>';
}
function vPlats() {
  const regs = {}; FICH().filter(f => !F.tk || f.k === F.tk).forEach(f => f.r.forEach(r => regs[r] = (regs[r] || 0) + 1));
  const rl = Object.keys(regs).sort((a, b) => regs[b] - regs[a]);
  return head("03", "Plats du monde", "Plats du monde", "Une encyclopédie des plats par région et par pays : d'où ils viennent, ce qu'ils sont. Certains ont une recette dans l'appli, les autres sont des fiches de culture culinaire.", "") +
  `<div class="bar"><input class="in" data-in="tq" type="search" placeholder="Chercher un plat, une région, un pays" value="${esc(F.tq)}" aria-label="Chercher"></div>
  <div class="chips" style="margin-bottom:12px">${[["", "Tout"], ["fr", "🇫🇷 France"], ["world", "🌍 Monde"]].map(m => `<button type="button" class="chip${F.tk === m[0] ? " on" : ""}" data-act="tk" data-v="${m[0]}">${m[1]}</button>`).join("")}</div>
  <div class="chips" style="margin-bottom:18px"><button type="button" class="chip${F.treg ? "" : " on"}" data-act="treg" data-v="">Toutes les régions</button>${rl.map(a => `<button type="button" class="chip${F.treg === a ? " on" : ""}" data-act="treg" data-v="${esc(a)}">${REGEMO[a] || "📍"} ${esc(a)} <span class="mono" style="opacity:.6">${regs[a]}</span></button>`).join("")}</div><div id="res">${platList()}</div>`;
}

/* ───── ASSISTANT : « j'ai ça chez moi » ───── */
const porkToggle = () => `<button type="button" class="chip${noPork() ? " on" : ""}" data-act="nopork" title="Retire toutes les recettes qui contiennent du porc ou de la charcuterie de porc">🐖 Sans porc : ${noPork() ? "activé" : "désactivé"}</button>`;
const MARI = {
  volaille: ["Poulet, dinde", [
    ["Citron, ail et thym", "Provence", "le jus de 2 citrons, 4 gousses d'ail écrasées, 1 c. à s. de thym, 4 c. à s. d'huile, sel, poivre", "2 à 12 h", "La base méditerranéenne : l'acidité attendrit en surface, l'huile porte les aromates."],
    ["Yaourt et épices tandoori", "Inde", "250 g de yaourt nature, 1 c. à s. de curry ou de paprika, 1 c. à c. de cumin, 3 gousses d'ail, 1 morceau de gingembre râpé, le jus de 1 citron, sel", "4 à 24 h", "Le yaourt est doux : il attendrit sans cuire la viande. C'est le principe du poulet tandoori."],
    ["Moutarde et miel", "France", "3 c. à s. de moutarde, 2 c. à s. de miel, 2 c. à s. d'huile, 1 c. à s. de vinaigre, thym, sel, poivre", "1 à 6 h", "Marinade douce-piquante, qui caramélise bien au four."],
    ["Soja, gingembre et miel", "Chine", "4 c. à s. de sauce soja, 1 c. à s. de miel, 1 morceau de gingembre râpé, 3 gousses d'ail, 1 c. à s. d'huile", "2 à 8 h", "Très salée : ne pas saler en plus. Idéale pour des cuisses ou des morceaux à rôtir."],
    ["Harissa et citron", "Maghreb", "2 c. à s. de harissa, le jus de 1 citron, 3 gousses d'ail, 1 c. à c. de cumin, 4 c. à s. d'huile", "2 à 12 h", "Piquante et fumée. Réduire la harissa pour les enfants."],
    ["Paprika, ail et huile d'olive", "Espagne", "2 c. à s. de paprika, 4 gousses d'ail, 5 c. à s. d'huile, le jus de 1 citron, origan, sel", "2 à 12 h", "Le paprika colore la peau et donne un goût de braise, même au four."],
    ["Cumin, coriandre et citron", "Maroc", "1 c. à s. de cumin, 1 c. à s. de paprika, 1 bouquet de coriandre ou de persil, 3 gousses d'ail, le jus de 2 citrons, 5 c. à s. d'huile", "3 à 12 h", "Proche d'une chermoula : une marinade fraîche, herbacée, très répandue au Maghreb."],
    ["Cidre, moutarde et thym", "Normandie", "20 cl de cidre brut, 2 c. à s. de moutarde, 1 oignon émincé, thym, laurier, poivre", "4 à 12 h", "Se marie avec la crème, les pommes et les champignons."],
    ["Piment, thym et girofle (style jerk)", "Jamaïque", "1 piment (ou 1 c. à c. de piment d'Espelette), 1 c. à s. de thym, 1 pincée de clou de girofle, 1 c. à c. de cannelle, 2 c. à s. de sauce soja, 1 oignon, 1 citron", "6 à 24 h", "La cuisine jerk est une marinade épicée dont l'origine est jamaïcaine."]]],
  boeuf: ["Bœuf, veau", [
    ["Vin rouge, oignon et laurier", "Bourgogne", "25 cl de vin rouge, 1 oignon, 2 carottes, thym, laurier, 2 c. à s. d'huile, poivre", "8 à 24 h", "La base des daubes et du bœuf bourguignon. Sécher la viande avant de la saisir."],
    ["Soja, ail et poivre", "Corée", "4 c. à s. de sauce soja, 1 c. à s. de miel, 4 gousses d'ail, 1 c. à s. d'huile, poivre", "1 à 4 h", "Marinade courte, pour des tranches fines ou des brochettes."],
    ["Moutarde, huile et herbes", "France", "3 c. à s. de moutarde, 4 c. à s. d'huile, romarin, thym, ail, poivre", "2 à 8 h", "Sert aussi de croûte pour un rôti."],
    ["Tomate, paprika et cumin", "Espagne", "3 c. à s. de concentré de tomate, 2 c. à s. de paprika, 1 c. à c. de cumin, 3 gousses d'ail, huile, sel", "2 à 12 h", "Pour des brochettes ou une viande au barbecue."]]],
  agneau: ["Agneau", [
    ["Ail, romarin et citron", "Provence", "6 gousses d'ail, 2 branches de romarin, le jus de 1 citron, 5 c. à s. d'huile, sel, poivre", "4 à 24 h", "Piquer l'ail dans le gigot, frotter d'huile et d'herbes."],
    ["Yaourt, menthe et cumin", "Moyen-Orient", "250 g de yaourt, 1 c. à s. de cumin, menthe ou persil, 3 gousses d'ail, le jus de 1 citron", "4 à 24 h", "Le yaourt attendrit l'agneau, un grand classique des brochettes."],
    ["Harissa, cumin et coriandre", "Maghreb", "2 c. à s. de harissa, 1 c. à s. de cumin, coriandre fraîche, ail, huile", "4 à 12 h", "Pour méchoui, tajine, brochettes."]]],
  poisson: ["Poissons et fruits de mer", [
    ["Citron, huile et aneth ou persil", "Méditerranée", "le jus de 1 citron, 3 c. à s. d'huile, persil ou aneth, 1 gousse d'ail", "20 à 30 min seulement", "Le citron « cuit » le poisson s'il marine trop longtemps : rester court."],
    ["Soja, gingembre et miel", "Japon", "3 c. à s. de sauce soja, 1 c. à s. de miel, gingembre râpé, 1 c. à c. d'huile", "15 à 30 min", "Très bien pour le saumon : on obtient un glaçage caramélisé."],
    ["Moutarde et miel", "France", "2 c. à s. de moutarde, 1 c. à s. de miel, 1 c. à s. d'huile, aneth", "20 à 30 min", "Se badigeonne juste avant le four."],
    ["Chermoula", "Maroc", "coriandre, persil, 3 gousses d'ail, 1 c. à s. de cumin, 1 c. à s. de paprika, jus de citron, huile", "30 min à 2 h", "Marinade fraîche des poissons et crevettes du Maghreb."]]],
  tofu: ["Tofu, légumineuses", [
    ["Soja, ail et gingembre", "Asie", "4 c. à s. de sauce soja, 1 c. à s. de miel, ail, gingembre, 1 c. à c. d'huile", "1 à 12 h", "Presser le tofu avant de le laisser mariner, pour qu'il absorbe le goût."],
    ["Paprika fumé, ail et citron", "Espagne", "2 c. à s. de paprika, 2 gousses d'ail, jus de citron, 3 c. à s. d'huile", "1 à 12 h", "Rendu proche du barbecue."]]],
  legume: ["Légumes", [
    ["Huile, ail, thym et vinaigre", "Méditerranée", "5 c. à s. d'huile, 2 gousses d'ail, thym, 1 c. à s. de vinaigre, sel", "30 min à 2 h", "Pour courgettes, aubergines et poivrons grillés."],
    ["Citron, cumin et coriandre", "Maghreb", "jus de 1 citron, 1 c. à c. de cumin, coriandre, huile", "30 min à 2 h", "Pour carottes, chou-fleur, aubergine rôtis."]]]
};
const MCAT = id => { const x = byId[id]; if (!x) return null; const n = norm(x.n);
  if (/poulet|dinde|lapin|canard|pintade|volaille/.test(n)) return "volaille";
  if (/boeuf|veau|entrecote|steak/.test(n)) return "boeuf"; if (/agneau|mouton/.test(n)) return "agneau";
  if (/saumon|cabillaud|colin|thon|sardine|crevette|moule|poisson|morue|anchois/.test(n)) return "poisson";
  if (/tofu|pois chiche|lentille|haricot/.test(n)) return "tofu";
  if (x.c === "Légumes") return "legume"; return null; };
function parseHave(q) {
  const toks = q.split(/[,;\n]|\bet\b|\bavec\b/i).map(t => norm(t.trim())).filter(t => t.length > 2); const ids = [];
  toks.forEach(t => { const all = Object.values(byId); let m = all.filter(x => norm(x.n) === t); if (!m.length) m = all.filter(x => !x.cat && (norm(x.n).includes(t) || (t.length > 4 && t.includes(norm(x.n)) && norm(x.n).length > 3)));
    m.sort((a, b) => a.n.length - b.n.length); m.slice(0, 2).forEach(x => { if (!ids.includes(x.id)) ids.push(x.id); }); });
  return { toks, ids }; }
function haveRecipes(ids) {
  const have = new Set(ids); ids.forEach(id => famOf(id).forEach(f => f.forEach(a => have.add(a))));
  const direct = new Set(ids);
  return allRec().map(r => { const core = r.i.filter(([id]) => !STAPLE_IDS.has(id)); if (!core.length) return null; let d = 0, f = 0; core.forEach(([id]) => { if (direct.has(id)) d++; else if (have.has(id)) f++; });
    return (d + f) ? [r, d, f, core.length] : null; }).filter(Boolean).sort((a, b) => (b[1] * 2 + b[2]) / b[3] - (a[1] * 2 + a[2]) / a[3] || b[1] - a[1] || recPer(a[0]) - recPer(b[0])).slice(0, 18); }
async function netGet(url) { if (!inApp()) { const r = await fetch(url + "&origin=*"); return r.json(); } await DESK.permissions.request(["full-access"]); const r = await DESK.childProcess.exec(`curl -s -m 20 -L -A "MiseEnPlace/1.0 (usage personnel)" "${url}"`, { timeout: 25000 }); return JSON.parse(r.stdout || r); }
async function assistGo() {
  const q = (F.asq || "").trim(); if (!q) return; const p = parseHave(q);
  F.as = { q, ids: p.ids, toks: p.toks, recs: haveRecipes(p.ids), wiki: null, wbusy: true, ai: null, abusy: false }; render(true);
  const key = p.ids.length ? byId[p.ids[0]].n : q;
  try { const out = []; for (const sr of ["marinade " + key, key + " cuisine recette"]) { const j = await netGet("https://fr.wikipedia.org/w/api.php?action=query&list=search&srlimit=4&format=json&srprop=snippet&srsearch=" + encodeURIComponent(sr)); ((j.query && j.query.search) || []).forEach(x => { if (!out.some(o => o.t === x.title)) out.push({ t: x.title, s: String(x.snippet).replace(/<[^>]+>/g, "").replace(/&[a-z#0-9]+;/g, " ") }); }); }
    F.as.wiki = out.slice(0, 6); } catch (e) { F.as.wiki = []; F.as.werr = true; }
  F.as.wbusy = false; if (route().k === "assistant") render(true);
}
async function assistAI() {
  const a = F.as; if (!a || !SAMPLE) return; a.abusy = true; render(true);
  const prompt = "Tu es un cuisinier français précis et prudent. La personne a chez elle : " + a.q + ". Elle ne mange pas de porc. Donne en français : 1) trois marinades ou assaisonnements adaptés, avec quantités pour 1 kg et durée de marinade au frigo ; 2) trois idées de plats complets avec ce qu'elle a ; 3) une ligne de sécurité alimentaire (marinade crue jamais réutilisée telle quelle, cuisson à cœur). Pas de porc. Réponse courte, sans préambule.";
  try { const o = await SAMPLE(prompt, { modelTier: "default", cache: false }); a.ai = String(o.text || "").slice(0, 3500); } catch (e) { a.ai = "Impossible de générer une réponse pour l'instant."; }
  a.abusy = false; if (route().k === "assistant") render(true);
}
function vAssistant() {
  const a = F.as, cats = a ? [...new Set(a.ids.map(MCAT).filter(Boolean))] : [];
  const mari = cats.length ? cats.map(c => `<div class="sec"><h2>Marinades : ${esc(MARI[c][0])}</h2><div class="grid gauto">${MARI[c][1].map(m => `<div class="card" style="gap:8px"><div class="row" style="gap:6px"><span class="tag">${REGEMO[m[1]] || "📍"} ${esc(m[1])}</span><span class="tag">⏱ ${esc(m[3])}</span></div><h3>${esc(m[0])}</h3><p style="margin:0;font-size:14px"><b>Pour 1 kg :</b> ${esc(m[2])}.</p><p class="muted" style="margin:0;font-size:13px">${esc(m[4])}</p></div>`).join("")}</div><p class="muted" style="font-size:12.5px;margin-top:10px">Marine toujours au frigo, dans un récipient fermé. Ne réutilise jamais la marinade qui a touché de la viande crue ou du poisson cru sans la faire bouillir quelques minutes.</p></div>`).join("") : "";
  const rec = a && a.recs.length ? `<div class="sec"><h2>Recettes avec ce que tu as</h2><div class="grid gauto">${a.recs.map(([r, d, f, n]) => `<div>${recCard(r)}<p style="font-size:13px;margin:6px 4px 0"><b>${d + f}/${n}</b> ingrédients principaux${f ? " (dont " + f + " par équivalent)" : ""}</p></div>`).join("")}</div></div>` : a ? '<div class="empty">Aucune recette trouvée avec ces mots. Essaie un nom plus simple (poulet, tomate, riz…).</div>' : "";
  const wiki = a ? `<div class="sec"><h2>Dans Wikipédia</h2>${a.wbusy ? '<p class="muted">Recherche en cours…</p>' : a.wiki && a.wiki.length ? `<div class="grid gauto">${a.wiki.map(w => `<a class="card" href="https://fr.wikipedia.org/wiki/${encodeURIComponent(w.t.replace(/ /g, "_"))}" target="_blank" rel="noopener"><h3>${esc(w.t)}</h3><p class="muted" style="font-size:13.5px;margin:0">${esc(w.s)}…</p></a>`).join("")}</div>` : `<p class="muted">La recherche en direct n'est pas disponible ici (elle marche dans la version à télécharger et dans l'appli de bureau). <a class="link" href="https://fr.wikipedia.org/w/index.php?search=${encodeURIComponent("marinade " + (a.q))}" target="_blank" rel="noopener">Ouvrir la recherche Wikipédia</a>.</p>`}</div>` : "";
  const ai = a ? `<div class="sec"><h2>Réponse sur mesure</h2>${a.ai ? `<div class="card"><p style="white-space:pre-wrap;margin:0;font-size:14.5px">${esc(a.ai)}</p></div><p class="muted" style="font-size:12px;margin-top:8px">Texte généré à la demande, à relire : ce n'est pas une source.</p>` : SAMPLE ? `<button type="button" class="btn acc" data-act="asai"${a.abusy ? " disabled" : ""}>${a.abusy ? "Génération…" : "✨ Générer des conseils sur mesure"}</button>` : '<p class="muted">La génération de conseils sur mesure marche quand la page est ouverte dans Claude.</p>'}</div>` : "";
  return head("04", "J'ai ça chez moi", "Dis-moi ce que tu as", "Tape ce que tu as dans le frigo : tu obtiens des recettes, des marinades adaptées, et ce que Wikipédia en dit.", "") +
    `<div class="card" style="margin-bottom:22px"><div class="row" style="gap:10px"><input class="in" data-in="asq" list="fl2" placeholder="Ex. poulet entier, citron, yaourt" value="${esc(F.asq || "")}" style="flex:1;min-width:240px"><datalist id="fl2">${FRIDGE_LIST().map(x => `<option value="${esc(x.n)}">`).join("")}</datalist><button type="button" class="btn acc" data-act="asgo">Chercher</button></div>
    ${a ? `<p class="muted" style="font-size:13px;margin:10px 0 0">Reconnu : ${a.ids.length ? a.ids.map(i => esc(byId[i].n)).join(", ") : "rien (essaie un autre mot)"}.</p>` : ""}</div>` + mari + rec + wiki + ai;
}

/* ───── COURSES CARREFOUR (connecteur) ───── */
let MCP = null;
F.crs = { q: "", qres: null, free: [], city: "", stores: null, busy: "", msg: "", res: {}, cart: null, raw: "" };
const CSV = "Carrefour";
function unwrapP(x) { return x && x.payload !== undefined ? x.payload : x; }
async function cCall(tool, input) { let last = null;
  try { const srv = await MCP.server(CSV); const f = srv && srv[tool]; if (typeof f === "function") return unwrapP(await f.call(srv, input)); } catch (e) { last = e; if (e && e.retryable === false) throw e; }
  try { if (typeof MCP.callTool === "function") return unwrapP(await MCP.callTool(CSV, tool, input)); } catch (e) { last = e; }
  try { if (typeof MCP.callTool === "function") return unwrapP(await MCP.callTool({ server: CSV, tool, input })); } catch (e) { last = e; }
  throw last || new Error("outil indisponible : " + tool); }
const cErr = e => { try { return (e && (e.code ? e.code + " : " : "") + (e.message || "")) || JSON.stringify(e) || "erreur"; } catch (x) { return "erreur"; } };
function cObjs(x, out, depth) { out = out || []; depth = depth || 0; if (depth > 8 || x == null) return out;
  if (typeof x === "string") { const t = x.trim(); const i = t.search(/[\[{]/); if (i >= 0) { try { cObjs(JSON.parse(t.slice(i)), out, depth + 1); } catch (e) { const j = t.lastIndexOf("]"); if (j > i && t[i] === "[") { try { cObjs(JSON.parse(t.slice(i, j + 1)), out, depth + 1); } catch (e2) {} } } } return out; }
  if (Array.isArray(x)) { x.forEach(v => cObjs(v, out, depth + 1)); return out; }
  if (typeof x === "object") { out.push(x); Object.values(x).forEach(v => cObjs(v, out, depth + 1)); } return out; }
const cNum = v => { if (typeof v === "number") return v; if (typeof v === "string") { const m = v.replace(",", ".").match(/-?\d+(\.\d+)?/); return m ? parseFloat(m[0]) : null; } if (v && typeof v === "object") return cNum(v.value != null ? v.value : v.amount != null ? v.amount : v.price); return null; };
function cStores(p) { const seen = new Set(); const out = [];
  cObjs(p).forEach(o => { if (!o.name) return; let fs = o.facility_service_id; if (!fs && Array.isArray(o.services)) { const sv = o.services.find(x => x && x.facility_service_id && x.storeService === "PICKING_DRIVE") || o.services.find(x => x && x.facility_service_id); fs = sv && sv.facility_service_id; }
    if (!fs || seen.has(fs)) return; seen.add(fs); out.push({ id: String(o.id || ""), name: String(o.name), city: String(o.city || ""), fsid: String(fs) }); }); return out; }
function cProducts(p) { const seen = new Set(); const out = [];
  cObjs(p).forEach(o => { const g = o.gtin || o.ean || o.EAN || o.gtin13; const name = o.title || o.name || o.label || o.description; if (!g || !name) return; let price = null, unit = null;
    for (const [k, v] of Object.entries(o)) { const kk = k.toLowerCase(); const n = cNum(v); if (n == null) continue;
      if (/(unit|kg|litre|liter|per|par).*pri|pri.*(unit|kg|litre|liter|per|par)|prix.*(kg|litre)|per_?kg/.test(kk) && unit == null) unit = n;
      else if (/^(price|prix|sale_?price|offer_?price|current_?price|amount)$/.test(kk) && price == null) price = n; }
    if (price == null) { const k = Object.keys(o).find(k => /pric|prix/i.test(k) && cNum(o[k]) != null && !/unit|kg|litre|per/i.test(k)); if (k) price = cNum(o[k]); }
    if (price == null || seen.has(String(g))) return; seen.add(String(g)); out.push({ gtin: String(g), name: String(name).slice(0, 90), price, unit, pack: o.packaging || o.conditioning || o.unit_label || "" }); });
  return out; }
function cList() { const agg = {}; S.plan.forEach(p => { const r = recById(p.r); if (!r) return; r.i.forEach(([id, q]) => { if (STAPLE_IDS.has(id) && false) return; agg[id] = (agg[id] || 0) + q * p.portions / r.po; }); }); return Object.entries(agg); }
async function cChooseStore() { const q = (F.crs.city || "").trim(); if (!q || !MCP) return; const c = F.crs; c.busy = "store"; c.msg = ""; c.dbg = []; render(true);
  try { await cCall("set_pickup_mode", { pickup_mode: "DRIVE" }); c.dbg.push("set_pickup_mode ok"); } catch (e) { c.dbg.push("set_pickup_mode : " + cErr(e)); }
  try { const p = await cCall("search_store", { query: q, serviceType: "DRIVE", radius: 30000 }); c.dbg.push("search_store ok"); c.stores = cStores(p); c.raw = JSON.stringify(p).slice(0, 1500); if (!c.stores.length) c.msg = "Le connecteur a répondu mais je n'ai pas pu lire la liste des magasins (voir diagnostic en bas)."; }
  catch (e) { c.dbg.push("search_store : " + cErr(e)); c.msg = "Le connecteur a refusé la recherche : " + cErr(e); try { c.dbg.push("outils : " + JSON.stringify(await MCP.listTools(CSV)).slice(0, 400)); } catch (x) {} } c.busy = ""; render(true); }
async function cSetStore(i) { const c = F.crs, st = c.stores && c.stores[i]; if (!st) return; c.busy = "store"; render(true);
  try { await cCall("set_store", { store: { id: st.id, name: st.name, city: st.city, facility_service_id: st.fsid } }); S.store = st; save(); c.msg = ""; } catch (e) { c.msg = "Impossible de choisir ce magasin : " + (e && (e.message || e.code) || "erreur") + "."; } c.busy = ""; render(true); }
async function cPrices() { const c = F.crs, st = S.store; if (!st || !MCP) return; const list = cList(); if (!list.length) return; c.busy = "prices"; c.res = {}; c.msg = ""; c.done = 0; render(true);
  for (const [id] of list) { const x = byId[id]; if (!x) continue; try { const p = await cCall("search_products", { keyword: x.n, limit: 6, facility_service_id: st.fsid, service_type: "DRIVE", continue_without_sign_in: true, cart_id: c.cartId || undefined }); const pr = cProducts(p); if (!c.raw2 && !pr.length) c.raw2 = JSON.stringify(p).slice(0, 1200); const cid = cObjs(p).map(o => o.cart_id).find(Boolean); if (cid) c.cartId = cid; c.res[id] = { opts: pr, sel: pr.length ? pr.indexOf(pr.slice().sort((a, b) => (a.unit != null && b.unit != null ? a.unit - b.unit : a.price - b.price))[0]) : -1, qty: 1 }; } catch (e) { c.res[id] = { opts: [], sel: -1, qty: 1, err: 1 }; } c.done++; if (c.done % 3 === 0) render(true); }
  c.busy = ""; render(true); }
function cUsePrices() { let n = 0; Object.entries(F.crs.res).forEach(([id, r]) => { const o = r.opts[r.sel]; if (!o || o.unit == null || !byId[id]) return; const u = byId[id].u; if (u === "kg" || u === "L") { setPrice(id, o.unit); n++; } }); toast(n ? n + " prix mis à jour dans l'appli." : "Aucun prix au kilo ou au litre lisible dans les produits choisis : rien n'a été changé (les articles vendus à la pièce ne sont pas mis à jour)."); render(true); }
async function cFree() { const c = F.crs, st = S.store, q = (c.q || "").trim(); if (!st || !MCP || !q) return; c.busy = "free"; c.msg = ""; render(true);
  try { const p = await cCall("search_products", { keyword: q, limit: 15, facility_service_id: st.fsid, service_type: "DRIVE", continue_without_sign_in: true, cart_id: c.cartId || undefined }); c.qres = cProducts(p); const cid = cObjs(p).map(o => o.cart_id).find(Boolean); if (cid) c.cartId = cid; if (!c.qres.length) c.raw2 = JSON.stringify(p).slice(0, 1200); }
  catch (e) { c.msg = "Recherche refusée : " + (e && (e.message || e.code) || "erreur") + "."; } c.busy = ""; render(true); }
async function cAdd() { const c = F.crs, st = S.store; if (!st || !MCP) return; const prods = Object.values(c.res).map(r => r.opts[r.sel] ? { gtin: r.opts[r.sel].gtin, quantity: Math.max(1, Math.min(99, r.qty | 0 || 1)) } : null).filter(Boolean).concat(c.free.map(f => ({ gtin: f.gtin, quantity: Math.max(1, Math.min(99, f.qty | 0 || 1)) }))); if (!prods.length) return;
  c.busy = "add"; render(true); try { const p = await cCall("add_to_cart", { products: prods, facility_service_id: st.fsid, service_type: "DRIVE", store_name: st.name, cart_id: c.cartId || undefined }); const o = cObjs(p); const link = o.map(x => x.cart_in_carrefour_link).find(l => typeof l === "string" && l.startsWith("https://")); const tot = o.map(x => x.estimated_total).find(v => v != null); const cid = o.map(x => x.cart_id).find(Boolean); if (cid) c.cartId = cid; c.cart = { link, tot: tot != null ? cNum(tot) : null, n: prods.length }; c.msg = ""; }
  catch (e) { c.msg = "Ajout refusé par le connecteur : " + (e && (e.message || e.code) || "erreur") + "."; } c.busy = ""; render(true); }
function vCourses() {
  const c = F.crs, st = S.store, list = cList(), head_ = head("08", "Courses", "Courses Carrefour", "Choisis ton magasin, récupère les vrais prix, mets à jour l'appli et remplis ton panier. Tu valides et tu paies toi-même sur Carrefour.", "");
  if (!MCP) return head_ + '<div class="card"><p style="margin:0">Cette page marche quand l\'appli est ouverte dans Claude, avec le connecteur Carrefour autorisé. Ici, il n\'est pas disponible.</p></div>';
  const stores = c.stores && c.stores.length ? `<div class="chips" style="margin-top:12px">${c.stores.map((x, i) => `<button type="button" class="chip${st && st.fsid === x.fsid ? " on" : ""}" data-act="cpick" data-v="${i}">${esc(x.name)} · ${esc(x.city)}</button>`).join("")}</div>` : "";
  const store = `<div class="card" style="margin-bottom:18px"><div class="lab" style="margin-bottom:8px">1 · Ton magasin (retrait drive)</div><div class="row" style="gap:10px"><input class="in" data-in="ccity" placeholder="Ville ou code postal" value="${esc(c.city)}" style="max-width:260px"><button type="button" class="btn" data-act="cstore"${c.busy ? " disabled" : ""}>${c.busy === "store" ? "Recherche…" : "Chercher"}</button></div>${stores}${st ? `<p style="margin:12px 0 0"><b>Choisi :</b> ${esc(st.name)} · ${esc(st.city)}</p>` : ""}</div>`;
  const rows = list.map(([id, q]) => { const x = byId[id], r = c.res[id]; if (!x) return ""; const o = r && r.opts[r.sel]; const qs = (x.u === "pc" ? Math.ceil(q) + " pièce(s)" : q >= 1000 ? (q / 1000).toFixed(2).replace(".", ",") + " " + (x.u === "L" ? "L" : "kg") : Math.round(q) + (x.u === "L" ? " mL" : " g"));
    return `<tr><td>${esc(x.n)}<div class="muted" style="font-size:12px">besoin : ${esc(qs)}</div></td><td>${r ? r.opts.length ? `<select class="in" data-in="cprod" data-id="${esc(id)}" style="max-width:340px">${r.opts.map((p, i) => `<option value="${i}"${i === r.sel ? " selected" : ""}>${esc(p.name)} · ${String(p.price).replace(".", ",")} €${p.unit != null ? " · " + String(p.unit).replace(".", ",") + " €/kg-L" : ""}</option>`).join("")}</select>` : `<span class="muted">${r.err ? "erreur" : "aucun produit lu"}</span>` : '<span class="muted">—</span>'}</td><td class="r">${o ? `<input class="in" type="number" min="1" max="99" value="${r.qty}" data-in="cqty" data-id="${esc(id)}" style="width:64px">` : ""}</td></tr>`; }).join("");
  const freeBox = `<div class="card" style="margin-top:18px"><div class="lab" style="margin-bottom:8px">Chercher n'importe quel produit du magasin</div><div class="row" style="gap:10px"><input class="in" data-in="crq" placeholder="Ex. yaourt grec, riz, lessive, café" value="${esc(c.q)}" style="max-width:320px"><button type="button" class="btn" data-act="cfree"${!st || c.busy ? " disabled" : ""}>${c.busy === "free" ? "Recherche…" : "Chercher"}</button></div>${c.qres ? c.qres.length ? `<div class="grid gauto" style="margin-top:14px">${c.qres.map((p, i) => `<div class="card" style="gap:6px"><b style="font-size:14px">${esc(p.name)}</b><span class="mono">${String(p.price).replace(".", ",")} €${p.unit != null ? " · " + String(p.unit).replace(".", ",") + " €/kg-L" : ""}</span><button type="button" class="btn sm" data-act="cfadd" data-v="${i}">Ajouter à ma sélection</button></div>`).join("")}</div>` : '<p class="muted" style="margin:12px 0 0">Aucun produit lu pour cette recherche.</p>' : ""}${c.free.length ? `<div class="sec"><h3 style="font-size:20px">Ma sélection libre</h3><div class="tw"><table class="t"><tbody>${c.free.map((f, i) => `<tr><td>${esc(f.name)}</td><td class="r mono">${String(f.price).replace(".", ",")} €</td><td class="r"><input class="in" type="number" min="1" max="99" value="${f.qty}" data-in="cfq" data-v="${i}" style="width:64px"></td><td class="r"><button type="button" class="btn ghost sm" data-act="cfdel" data-v="${i}">×</button></td></tr>`).join("")}</tbody></table></div></div>` : ""}</div>`;
  const have = Object.values(c.res).some(r => r.opts.length) || c.free.length, tot = Object.values(c.res).reduce((s, r) => s + (r.opts[r.sel] ? r.opts[r.sel].price * (r.qty | 0 || 1) : 0), 0) + c.free.reduce((s, f) => s + f.price * (f.qty | 0 || 1), 0);
  const body = !list.length ? '<div class="empty">Ton plan de la semaine est vide. Ajoute des recettes dans Budget, ou cherche directement des produits ci-dessous.</div>' : `<div class="card"><div class="lab" style="margin-bottom:8px">2 · Prix et produits</div><div class="row" style="gap:10px;margin-bottom:12px"><button type="button" class="btn acc" data-act="cprices"${!st || c.busy ? " disabled" : ""}>${c.busy === "prices" ? "Recherche " + (c.done || 0) + "/" + list.length + "…" : "Chercher les prix de ma liste"}</button>${have ? '<button type="button" class="btn" data-act="cuse">Utiliser ces prix dans l\'appli</button>' : ""}</div><div class="tw"><table class="t"><tbody>${rows}</tbody></table></div>${have ? `<p style="margin:14px 0 0"><b>Total des produits choisis : ${eur(tot)}</b> <span class="muted">(un exemplaire de chaque, ajuste les quantités)</span></p><div class="row" style="margin-top:12px"><button type="button" class="btn acc" data-act="cadd"${c.busy ? " disabled" : ""}>${c.busy === "add" ? "Ajout…" : "Ajouter au panier Carrefour"}</button></div>` : ""}</div>`;
  const cart = c.cart ? `<div class="card" style="margin-top:18px"><b>${c.cart.n} produits envoyés dans ton panier${c.cart.tot != null ? " · " + eur(c.cart.tot) + " estimés" : ""}.</b>${c.cart.link ? `<p style="margin:10px 0 0"><a class="btn acc" href="${esc(c.cart.link)}" target="_blank" rel="noopener">Finir la commande sur Carrefour</a></p>` : ""}<p class="muted" style="font-size:12.5px;margin:10px 0 0">Tu choisis le créneau et tu paies sur le site de Carrefour.</p></div>` : "";
  const msg = c.msg ? `<div class="note" style="margin-bottom:14px"><div>${esc(c.msg)}</div></div>` : "";
  return head_ + msg + store + body + freeBox + (!list.length && c.free.length ? `<div class="row" style="margin-top:12px"><button type="button" class="btn acc" data-act="cadd"${c.busy ? " disabled" : ""}>Ajouter au panier Carrefour</button></div>` : "") + cart + ((c.dbg && c.dbg.length) || c.raw2 || (c.raw && (!c.stores || !c.stores.length)) ? `<details open style="margin-top:18px"><summary class="muted" style="cursor:pointer">Diagnostic</summary><pre style="white-space:pre-wrap;font-size:11px">${esc((c.dbg || []).join("\n") + "\n" + (c.raw2 || c.raw || ""))}</pre></details>` : "");
}

function recFiltered() {
  let l = (F.rdiet === "sans-porc" ? spList() : allRec()).filter(r => (F.rcat === "Tous" || r.cat === F.rcat) && (!F.rdiet || recDiets(r).includes(F.rdiet)) && (!F.rreg || r.reg === F.rreg) && (!F.rper || r.per === F.rper) && (!F.rmood || moodOf(r) === F.rmood) && (!F.rq || NSearch.test(NSearch.prep(F.rq), NSearch.N(r.n + " " + (r.o || "") + " " + (r.per || "") + " " + (r.tier ? TIERN[r.tier][0] : "") + " " + (r.reg || "") + " " + r.i.map(a => byId[a[0]] ? byId[a[0]].n : "").join(" ")))));
  l = l.slice().sort((a, b) => F.rsort === "cost" ? recPer(a) - recPer(b) : F.rsort === "time" ? ((a.pt || 0) + (a.ct || 0)) - ((b.pt || 0) + (b.ct || 0)) : a.n.localeCompare(b.n, "fr"));
  return l;
}
function recList() {
  const l = recFiltered();
  return l.length ? `<p class="muted mono" style="font-size:12px;margin:0 0 12px">${l.length} recette${l.length > 1 ? "s" : ""}</p><div class="grid gauto">${l.slice(0, F.rshow).map(recCard).join("")}</div>${l.length > F.rshow ? `<div style="text-align:center;margin-top:18px"><button type="button" class="btn ghost" data-act="rmore">Afficher plus (${l.length - F.rshow} restantes)</button></div>` : ""}` : '<div class="empty">Aucune recette ne correspond.</div>';
}
function recNFilt() { return (F.rdiet ? 1 : 0) + (F.rper ? 1 : 0) + (F.rreg ? 1 : 0) + (F.rmood ? 1 : 0); }
function recOpen() { return F.rfilt === undefined ? innerWidth > 760 : F.rfilt; }
function recBtns() { const n = recNFilt(); return `<button type="button" class="btn sm${n ? " acc" : ""}" data-act="rfilt" aria-label="Filtres">🎛️${n ? " " + n : ""}</button><button type="button" class="btn sm" data-act="rrand" aria-label="Surprends-moi">🎲</button>`; }
function recActive() {
  const act = [F.rdiet && ["rdiet", (DIETS.find(x => x.id === F.rdiet) || {}).n], F.rper && ["rper", F.rper], F.rreg && ["rreg", (REGEMO[F.rreg] || "📍") + " " + F.rreg], F.rmood && ["rmood", F.rmood === "s" ? "🥗 Léger" : "🍰 Plaisir"]].filter(Boolean);
  return act.length ? `<div class="chips hs" style="margin:2px 0 6px">${act.map(x => `<button type="button" class="chip on" data-act="${x[0]}" data-v="">${esc(x[1])} ✕</button>`).join("")}<button type="button" class="chip" data-act="rreset">Tout effacer</button></div>` : "";
}
function recSheet() {
  if (!recOpen()) return "";
  const n = recFiltered().length;
  return `<div class="fback" data-act="rfilt"></div><div class="fpanel"><div class="fphead"><b>Filtres</b><button type="button" class="btn ghost sm" data-act="rreset">Effacer</button></div>
    <div class="lab">Trier</div>
    <div class="hs">${[["cost", "💶 Moins chères"], ["time", "⏱️ Plus rapides"], ["az", "🔤 A → Z"]].map(o => `<button type="button" class="chip${F.rsort === o[0] ? " on" : ""}" data-act="rsortb" data-v="${o[0]}">${o[1]}</button>`).join("")}</div>
    <div class="lab">Régime</div>
    <div class="hs">${[{ id: "", n: "Tous", d: "" }].concat(DIETS).map(dt => { const c = dt.id ? (dt.id === "sans-porc" ? spList() : allRec()).filter(r => recDiets(r).includes(dt.id)).length : allRec().length; return `<button type="button" class="diet${F.rdiet === dt.id ? " on" : ""}" data-act="rdiet" data-v="${dt.id}"><span class="de">${dt.id ? DEMO[dt.id] : "🍽️"}</span><b>${esc(dt.n)}</b><span class="mono">${c}</span></button>`; }).join("")}</div>
    <div class="lab">Époque</div>
    <div class="chips hs"><button type="button" class="chip${F.rper ? "" : " on"}" data-act="rper" data-v="">Toutes</button>${PERIODS.map(p => `<button type="button" class="chip${F.rper === p ? " on" : ""}" data-act="rper" data-v="${esc(p)}">${p} <span class="mono" style="opacity:.6">${allRec().filter(r => r.per === p).length}</span></button>`).join("")}</div>
    <div class="lab">Région ou pays</div>
    <div class="chips hs"><button type="button" class="chip${F.rreg ? "" : " on"}" data-act="rreg" data-v="">Partout</button>${REGLIST().map(a => `<button type="button" class="chip${F.rreg === a[0] ? " on" : ""}" data-act="rreg" data-v="${esc(a[0])}">${REGEMO[a[0]] || "📍"} ${esc(a[0])} <span class="mono" style="opacity:.6">${a[1]}</span></button>`).join("")}</div>
    <div class="lab">Ambiance</div>
    <div class="chips hs">${[["", "Tout"], ["s", "🥗 Léger"], ["p", "🍰 Plaisir"]].map(m => `<button type="button" class="chip${F.rmood === m[0] ? " on" : ""}" data-act="rmood" data-v="${m[0]}">${m[1]}</button>`).join("")}</div>
    <button type="button" class="btn acc fpgo" data-act="rfilt">Voir ${n} recette${n > 1 ? "s" : ""}</button></div>`;
}
function vRecs() {
  const cats = ["Tous"].concat([...new Set(allRec().map(r => r.cat))]);
  return head("03", "Recettes", "Recettes", "Chaque recette indique son coût par portion, calculé avec les prix du moment. Chacune a ses points de sécurité et sa conservation.", `<a class="btn" href="#atelier">Nouvelle recette</a>`) +
  `<div class="recs"><div class="rbar"><input class="in" data-in="rq" type="search" placeholder="Chercher une recette" value="${esc(F.rq)}" aria-label="Chercher">${recBtns()}</div>
  ${recActive()}
  <div class="chips hs" style="margin:6px 0 14px">${cats.map(c => `<button type="button" class="chip${F.rcat === c ? " on" : ""}" data-act="rcat" data-v="${esc(c)}">${esc(c)}</button>`).join("")}</div>
  <div id="res">${recList()}</div></div>${recSheet()}`;
}
function adviceBlock(r) {
  if (window.NZ_ADVICE) return window.NZ_ADVICE(r);
  if (!S.tools.length) return `<div class="card" style="margin-bottom:22px"><div class="row"><div style="flex:1;min-width:200px"><div class="lab" style="margin-bottom:4px">Réglage de cuisson</div><p class="muted" style="font-size:13.5px">Ajoute ton four ou ta plaque en photo pour avoir les bons réglages ici.</p></div><a class="btn ghost sm" href="#cuisson">Ajouter un appareil</a></div></div>`;
  const sel = F.tsel || S.tools[0].id, a = F.advice[r.id];
  return `<div class="card" style="margin-bottom:22px"><div class="lab" style="margin-bottom:8px">Réglage de cuisson</div><div class="row"><select class="in" data-in="tsel" aria-label="Appareil" style="max-width:280px">${S.tools.map(t => `<option value="${esc(t.id)}"${t.id === sel ? " selected" : ""}>${esc(t.nom)}</option>`).join("")}</select>${SAMPLE ? `<button type="button" class="btn acc sm" data-act="advise" data-r="${r.id}"${a && a.busy ? " disabled" : ""}>${a && a.busy ? "Calcul…" : "Régler pour cette recette"}</button>` : '<span class="muted" style="font-size:13px">Conseil disponible dans l\'appli Claude.</span>'}</div>
  ${a && a.text ? `<div style="margin-top:12px;white-space:pre-wrap;font-size:14.5px">${esc(a.text)}</div><p class="muted" style="font-size:12px;margin-top:8px">Pour : ${esc(a.tool)}. Vérifie avec la notice de ton appareil.</p>` : ""}</div>`;
}
function vRecette(rt) {
  const r = recById(rt.id); if (!r) return `<div class="empty">Cette recette n'existe pas. <a class="link" href="#recettes">Retour aux recettes</a></div>`;
  const po = F.portions[r.id] || r.po, k = po / r.po, tot = recTotal(r, po), sf = r.sf || [];
  return `<div class="eyebrow"><a href="#recettes" class="link">Recettes</a><span>/</span><b>${esc(r.cat)}</b></div>
  <div class="fiche-head"><div><h1 class="h1" style="margin-bottom:12px">${esc(r.n)}</h1><div class="row"><span class="tag">${(r.pt || 0)} min de préparation</span><span class="tag">${(r.ct || 0)} min de cuisson</span><span class="tag">${LV[(r.lv || 1) - 1]}</span></div></div>
  <div class="price"><div class="lab">Coût par portion</div><div class="big">${eur(tot / po)}</div><div class="muted mono" style="font-size:12px">total ${eur(tot)}</div></div></div>
  <div class="row" style="margin-bottom:14px;gap:6px;flex-wrap:wrap">${r.reg ? `<span class="tag acc">${REGEMO[r.reg] || "📍"} ${esc(r.reg)}</span>` : ""}${moodOf(r) !== "n" ? `<span class="tag">${moodOf(r) === "s" ? "🥗 Léger" : "🍰 Plaisir"}</span>` : ""}${recDiets(r).map(id => `<span class="tag good">${esc(DIETS.find(x => x.id === id).n)}</span>`).join("")}</div>
  ${r.o ? `<p class="lead" style="margin-bottom:22px">${esc(r.o)}</p>` : ""}
  ${r.sport ? sportBox(r) : ""}
  ${r.adp ? `<div class="note safe"><b>Version sans porc.</b> ${r.adp.length ? "Remplacements : " + esc(r.adp.join(" ; ")) + "." : ""} L'adaptation garde l'esprit du plat ; le goût fumé ou salé sera un peu différent. Pour retrouver la recette d'origine, désactive « Sans porc ».</div>` : ""}
  ${r.per ? histBox(r) : ""}
  <div class="row" style="margin-bottom:18px"><span class="lab">Portions</span><div class="stepper"><button type="button" data-act="port" data-r="${r.id}" data-d="-1" aria-label="Moins">−</button><b>${po}</b><button type="button" data-act="port" data-r="${r.id}" data-d="1" aria-label="Plus">+</button></div><div class="sp"></div>
  <button type="button" class="btn acc" data-act="addplan" data-r="${r.id}">Ajouter à ma liste de courses</button>${r.perso ? `<button type="button" class="btn ghost" data-act="at-edit" data-r="${r.id}">Modifier</button><button type="button" class="btn danger" data-act="rec-del" data-r="${r.id}">Supprimer</button>` : ""}</div>
  <div class="grid" style="grid-template-columns:minmax(0,1fr);gap:22px"><div><h2 style="font-size:22px;margin-bottom:12px">Ingrédients</h2><div class="tw"><table class="t"><thead><tr><th>Ingrédient</th><th class="r">Quantité</th><th class="r">Coût</th></tr></thead><tbody>
  ${r.i.map(([id, q]) => `<tr><td>${link(id)}${byId[id].c === "Industriels" ? ' <span class="tag acc">industriel</span>' : ""}</td><td class="r mono">${fmtQty(id, q * k)}</td><td class="r mono">${eur(lineCost(id, q) * k)}</td></tr>`).join("")}
  <tr><td colspan="2"><b>Total</b></td><td class="r mono"><b>${eur(tot)}</b></td></tr></tbody></table></div></div>
  <div><h2 style="font-size:22px;margin-bottom:12px">Étapes <small class="muted mono" style="font-size:11px;font-weight:400">touche une étape pour la barrer</small></h2><ol class="steps">${(r.e || []).map(s => `<li data-act="tick">${esc(s)}</li>`).join("")}</ol></div>
  ${recExtras(r)}
  ${adviceBlock(r)}
  <div class="grid g2"><div class="note safe"><div><div class="lab" style="margin-bottom:6px">Points de sécurité</div>${sf.length ? `<ul style="margin:0;padding-left:18px">${sf.map(s => `<li>${esc(s)}</li>`).join("")}</ul>` : "<p>Hygiène habituelle : mains et plan de travail propres.</p>"}</div></div>
  <div class="card"><div class="lab" style="margin-bottom:8px">Conservation</div><p>${esc(r.cs || "À consommer rapidement ; au frigo, 3 jours maximum.")}</p></div></div></div>`;
}

/* ───── 04 ARCHÉOLOGIE EXPÉRIMENTALE ───── */
const CERT = { A: ["Attestée", "good", "La recette est écrite dans une source ancienne ; seules les quantités et les gestes ont été modernisés."], R: ["Reconstituée", "acc", "La source est partielle : les gestes et les quantités sont déduits d'indices, de textes voisins ou d'expériences."], H: ["Hypothétique", "warn", "Aucun texte : on propose une cuisine possible à partir de restes archéologiques."] };
function archSrcLine(k) { const s = (window.ARCH_SRC || {})[k]; return s ? `<li><b>${esc(s.n)}</b> <span class="muted">· ${esc(s.a)} · ${esc(s.d)}</span><br><span class="muted" style="font-size:13px">${esc(s.t)} — ${esc(s.r)}</span></li>` : ""; }
function archCard(a) { const c = CERT[a.cert] || CERT.R;
  return `<a class="card rc" href="#archeo-${a.id}" style="text-decoration:none;color:inherit"><div class="row" style="gap:6px"><span class="tag ${c[1]}">${c[0]}</span><span class="tag">${esc(a.when)}</span></div><h3 style="margin:8px 0 4px">${esc(a.n)}</h3><p class="muted" style="font-size:13px;margin:0">${esc(a.where)} · ${(a.src || []).length} source${(a.src || []).length > 1 ? "s" : ""}</p></a>`; }
function archFiltered() { const P = NSearch.prep(F.xq || "");
  let l = (window.ARCHX || []).filter(a => (!F.aper || a.per === F.aper) && (!F.acert || a.cert === F.acert));
  if (P.length) l = l.map(a => [a, NSearch.score(P, NSearch.N([a.n, a.per, a.where, a.when, a.orig, (a.src || []).map(k => ((window.ARCH_SRC || {})[k] || {}).n + " " + ((window.ARCH_SRC || {})[k] || {}).a).join(" "), a.note || "", a.i.map(x => x[0] + " " + x[2]).join(" ")].join(" ")), NSearch.N(a.n))]).filter(x => x[1] > 0).sort((x, y) => y[1] - x[1]).map(x => x[0]);
  return l; }
function archList() { const l = archFiltered();
  return `<p class="muted mono" style="font-size:12px;margin:0 0 12px">${l.length} reconstitution${l.length > 1 ? "s" : ""}</p>` + (l.length ? `<div class="grid gauto">${l.map(archCard).join("")}</div>` : '<div class="empty">Aucune reconstitution ne correspond. Essaie un ingrédient (« lentille », « miel ») ou une époque.</div>'); }
function archSubsRes() { const P = NSearch.prep(F.xsq || ""), L = window.ARCH_SUBS || [];
  const l = L.filter(r => !P.length || NSearch.test(P, NSearch.N(r.slice(0, 5).join(" "))));
  const cats = [...new Set(l.map(r => r[0]))];
  return l.length ? cats.map(c => `<div class="sec"><h2>${esc(c)} <small>${l.filter(r => r[0] === c).length}</small></h2><div class="card" style="padding:0;overflow:auto"><table class="tbl" style="width:100%"><thead><tr><th>Ancien</th><th>C'est</th><th>Aujourd'hui</th><th>Remarque</th></tr></thead><tbody>${l.filter(r => r[0] === c).map(r => `<tr><td><b>${esc(r[1])}</b></td><td>${esc(r[2])}</td><td>${esc(r[3])}</td><td>${r[5] ? '<span class="tag bad">Attention</span> ' : ""}${esc(r[4] || "")}</td></tr>`).join("")}</tbody></table></div></div>`).join("") : '<div class="empty">Aucun substitut ne correspond.</div>'; }
function vReconBody(tab) {
  const all = window.ARCHX || []; let body = "";
  if (tab === "recon") body = `<p class="muted" style="max-width:72ch;margin:0 0 14px">${all.length} reconstitutions sourcées de la Préhistoire au XXe siècle, avec le degré de certitude de chacune, les ingrédients d'origine, leurs équivalents d'aujourd'hui et les sources.</p>
    <div class="bar"><input class="in" id="xq" data-in="xq" type="search" placeholder="lentille, miel, Apicius, bière…" value="${esc(F.xq || "")}" aria-label="Chercher"></div>
    <div class="chips" style="margin:10px 0"><button type="button" class="chip${F.aper ? "" : " on"}" data-act="aper" data-v="">Toutes les époques</button>${PERIODS.map(p => `<button type="button" class="chip${F.aper === p ? " on" : ""}" data-act="aper" data-v="${esc(p)}">${esc(p)}</button>`).join("")}</div>
    <div class="chips" style="margin-bottom:18px">${[["", "Toute certitude"], ["A", "Attestées"], ["R", "Reconstituées"], ["H", "Hypothétiques"]].map(c => `<button type="button" class="chip${(F.acert || "") === c[0] ? " on" : ""}" data-act="acert" data-v="${c[0]}">${c[1]}</button>`).join("")}</div>
    <div class="note" style="margin-bottom:18px"><div><div class="lab" style="margin-bottom:4px">À lire d'abord</div><p>Les quantités sont des reconstitutions modernes : aucune source ancienne ne les donne. Les références sont citées au niveau de l'ouvrage, sans numéro de page, et NOURRIR rassemble ici des données existantes pour le plaisir de la curiosité : retrouve l'ouvrage d'origine avant de citer une source ailleurs.</p></div></div>
    <div id="res">${archList()}</div>`;
  else if (tab === "subs") body = `<div class="bar"><input class="in" id="xsq" data-in="xsq" type="search" placeholder="Chercher un ingrédient ancien : garum, verjus, maniguette…" value="${esc(F.xsq || "")}" aria-label="Chercher"></div><div id="res" style="margin-top:14px">${archSubsRes()}</div>`;
  else if (tab === "sources") { const S_ = window.ARCH_SRC || {}, keys = Object.keys(S_), types = ["Texte", "Archéologie", "Étude"];
    body = `<p class="muted" style="max-width:70ch">Chaque source est donnée au niveau de l'ouvrage (titre, auteur, date, édition de référence). Les numéros de page ne sont pas donnés : à retrouver dans l'édition citée.</p>` + types.map(t => { const k = keys.filter(x => (S_[x].k || "Texte") === t); return k.length ? `<div class="sec"><h2>${t === "Texte" ? "Textes anciens" : t === "Archéologie" ? "Archéologie" : "Études modernes"} <small>${k.length}</small></h2><div class="card"><ul style="margin:0;padding-left:18px;font-size:14px;line-height:1.7">${k.map(x => `<li>${archSrcLine(x)}</li>`).join("")}</ul></div></div>` : ""; }).join(""); }
  return body;
}
function vArcheoFiche(r) {
  const a = (window.ARCHX || []).find(x => x.id === r.id); if (!a) return `<div class="empty">Cette reconstitution n'existe pas. <a class="link" href="#archeo">Retour</a></div>`;
  const all = window.ARCHX, i = all.indexOf(a), pv = all[(i - 1 + all.length) % all.length], nx = all[(i + 1) % all.length], c = CERT[a.cert] || CERT.R;
  return `<div class="eyebrow"><a href="#archeo" class="link">Archéologie expérimentale</a><span>/</span><span>${esc(a.per)}</span></div>
  <h1 class="h1" style="margin-bottom:12px">${esc(a.n)}</h1>
  <div class="row" style="gap:8px;margin-bottom:18px"><span class="tag ${c[1]}">${c[0]}</span><span class="tag">${esc(a.when)}</span><span class="tag">${esc(a.where)}</span></div>
  <div class="card" style="margin-bottom:18px"><div class="lab" style="margin-bottom:6px">Degré de certitude : ${c[0]}</div><p style="margin:0;font-size:14px">${esc(c[2])}</p></div>
  <div class="grid g2 sec"><div class="card prose"><div class="lab" style="margin-bottom:8px">Ce que disent les sources</div><p>${esc(a.orig)}</p></div>
  <div class="card"><div class="lab" style="margin-bottom:8px">Sources</div><ul style="margin:0;padding-left:18px;font-size:14px;line-height:1.6">${(a.src || []).map(archSrcLine).join("")}</ul></div></div>
  <div class="sec"><h2>Ingrédients : d'hier à aujourd'hui</h2><div class="card" style="padding:0;overflow:auto"><table class="tbl" style="width:100%"><thead><tr><th>À l'époque</th><th>Quantité proposée</th><th>Aujourd'hui</th></tr></thead><tbody>${a.i.map(x => `<tr><td><b>${esc(x[0])}</b></td><td class="mono">${esc(x[1])}</td><td>${esc(x[2])}</td></tr>`).join("")}</tbody></table></div>
  <p class="muted" style="font-size:13px;margin-top:8px">Les ingrédients anciens introuvables sont détaillés dans <a class="link" href="#atelier" data-act="atab" data-v="subs">Substituts</a>.</p></div>
  <div class="sec"><h2>Méthode</h2><div class="card prose"><ol>${a.e.map(x => `<li>${esc(x)}</li>`).join("")}</ol></div></div>
  ${a.note ? `<div class="sec"><div class="card"><div class="lab" style="margin-bottom:6px">Notes d'expérimentation</div><p style="margin:0">${esc(a.note)}</p></div></div>` : ""}
  <div class="sec"><div class="note"><div><div class="lab" style="margin-bottom:6px">Sécurité</div><p>${esc(a.sf || "Pas de précaution particulière au-delà de l'hygiène habituelle.")}</p></div></div></div>
  <div class="pn"><a href="#archeo-${pv.id}"><small>←</small><b>${esc(pv.n)}</b></a><a href="#archeo-${nx.id}"><small>→</small><b>${esc(nx.n)}</b></a></div>`;
}

/* ───── 04b COMPOSER (ex-atelier) ───── */
function newDraft() { return { id: null, n: "", cat: "Plat", po: 4, pt: 15, ct: 20, rows: [{ id: "oignon", q: 100 }], e: "", sf: "", cs: "" }; }
function opts(sel) { const ex = Object.keys(S.cat); return (ex.length ? `<optgroup label="Répertoire complet (prix saisis)">${ex.map(id => `<option value="${id}"${id === sel ? " selected" : ""}>${esc(byId[id].n)}</option>`).join("")}</optgroup>` : "") + CATS.map(c => `<optgroup label="${esc(c)}">${ING.filter(x => x.c === c).map(x => `<option value="${x.id}"${x.id === sel ? " selected" : ""}>${esc(x.n)}</option>`).join("")}</optgroup>`).join(""); }
function atRows() { const d = F.draft; return d.rows.map((w, i) => { const x = byId[w.id], u = x.u === "kg" ? "g" : x.u === "L" ? "mL" : (x.pl || "pièce");
  return `<div class="rowedit"><div><select class="in" data-in="at-rid" data-i="${i}" aria-label="Ingrédient ${i + 1}">${opts(w.id)}</select><small class="muted mono" id="atc${i}">${eur(lineCost(w.id, w.q || 0))}</small></div>
  <input class="in qin" data-in="at-rq" data-i="${i}" inputmode="decimal" value="${String(w.q).replace(".", ",")}" aria-label="Quantité ${i + 1}"><span class="mono muted" style="font-size:13px">${u}</span><button type="button" class="btn ghost sm" data-act="at-del" data-i="${i}" aria-label="Retirer">×</button></div>`; }).join(""); }
function atTotals() { const d = F.draft, t = d.rows.reduce((s, w) => s + lineCost(w.id, w.q || 0), 0), po = Math.max(1, d.po || 1); return { t, p: t / po }; }
function vCompose() {
  if (!F.draft) F.draft = newDraft(); const d = F.draft, tt = atTotals();
  return `<h2 style="margin:0 0 6px">${d.id ? "Modifier la recette" : "Composer une recette"}</h2><p class="muted" style="margin:0 0 14px">Compose une recette avec les ingrédients du répertoire. Son coût se calcule en direct, avec les prix que tu as saisis.</p>` +
  `<div class="grid" style="grid-template-columns:minmax(0,1.6fr) minmax(0,1fr);gap:18px;align-items:start" id="atgrid"><div class="card" style="display:grid;gap:16px">
    <div class="field"><label for="atn">Nom</label><input class="in" id="atn" data-in="at-n" value="${esc(d.n)}" placeholder="Ex. Gratin de courgettes"></div>
    <div class="grid g4"><div class="field"><label for="atcat">Catégorie</label><select class="in" id="atcat" data-in="at-cat">${["Entrée", "Soupe", "Plat", "Accompagnement", "Dessert", "Base"].map(c => `<option${c === d.cat ? " selected" : ""}>${c}</option>`).join("")}</select></div>
    <div class="field"><label for="atpo">Portions</label><input class="in" id="atpo" data-in="at-po" type="number" min="1" value="${d.po}"></div>
    <div class="field"><label for="atpt">Préparation (min)</label><input class="in" id="atpt" data-in="at-pt" type="number" min="0" value="${d.pt}"></div>
    <div class="field"><label for="atct">Cuisson (min)</label><input class="in" id="atct" data-in="at-ct" type="number" min="0" value="${d.ct}"></div></div>
    <div><div class="lab" style="margin-bottom:8px">Ingrédients</div><div id="atrows">${atRows()}</div><button type="button" class="btn ghost sm" data-act="at-add">+ Ajouter un ingrédient</button></div>
    <div class="field"><label for="ate">Étapes (une par ligne)</label><textarea class="in" id="ate" data-in="at-e">${esc(d.e)}</textarea></div>
    <div class="field"><label for="atsf">Points de sécurité (un par ligne)</label><textarea class="in" id="atsf" data-in="at-sf" style="min-height:80px">${esc(d.sf)}</textarea></div>
    <div class="field"><label for="atcs">Conservation</label><input class="in" id="atcs" data-in="at-cs" value="${esc(d.cs)}" placeholder="Ex. Frigo 3 jours"></div></div>
  <div class="card" style="position:sticky;top:20px"><div class="lab">Coût de la recette</div><div class="big" id="attot" style="margin:8px 0 4px">${eur(tt.t)}</div><div class="muted mono" id="atper">${eur(tt.p)} par portion</div>
    <div class="row" style="margin-top:18px"><button type="button" class="btn acc" data-act="at-save">Enregistrer</button>${d.id ? '<button type="button" class="btn ghost" data-act="at-cancel">Annuler</button>' : ""}</div>
    <p class="muted" style="font-size:13px;margin-top:14px">Les recettes que tu crées restent dans ce navigateur. Elles apparaissent dans la liste des recettes et peuvent aller au budget.</p></div></div>`;
}

/* ───── ARCHÉOLOGIE EXPÉRIMENTALE ───── */
function vAtelier() {
  const t = F.atab || "frise", tabs = [["frise", "⏳ Époques"], ["recon", "🏺 Reconstitutions sourcées"], ["aliments", "🌱 Arrivée des aliments"], ["subs", "🔁 Substituts"], ["sources", "📚 Sources"], ["anachro", "🔎 Vérifier une recette"], ["compose", "✍️ Composer"]];
  const bar = `<div class="chips" style="margin-bottom:18px">${tabs.map(a => `<button type="button" class="chip${t === a[0] ? " on" : ""}" data-act="atab" data-v="${a[0]}">${a[1]}</button>`).join("")}</div>`;
  const lead = "Reconstituer des recettes de la Préhistoire au XXe siècle : quels aliments existaient, avec quels gestes, d'après quelles sources. Chaque recette dit si elle est attestée, reconstituée ou de tradition.";
  window.NZ_ATAB_OK = 1;
  let body = "";
  if (t === "frise") body = vAEras(); else if (t === "recon" || t === "sources") body = vReconBody(t); else if (t === "aliments") body = vAFoods(); else if (t === "subs") body = vALost() + `<div class="sec"><h2>Table des substituts</h2>${vReconBody("subs")}</div>`; else if (t === "anachro") body = vACheck(); else body = vCompose();
  return head("04", "Archéologie expérimentale", "Cuisiner à travers les siècles", lead) + bar + body;
}
function vAEras() {
  const i = F.aera || 0, e = AR.ERAS[i], all = allRec().filter(r => r.per === e.n), tier = F.atier || "", rs = all.filter(r => !tier || r.tier === tier);
  const li = a => a.length ? `<ul style="margin:0;padding-left:18px">${a.map(x => `<li>${esc(x)}</li>`).join("")}</ul>` : '<p class="muted" style="margin:0">Presque tout est disponible.</p>';
  const cnt = k => all.filter(r => r.tier === k).length;
  return `<div class="chips" style="margin-bottom:16px">${AR.ERAS.map((x, j) => `<button type="button" class="chip${i === j ? " on" : ""}" data-act="aera" data-v="${j}">${esc(x.n)}</button>`).join("")}</div>
  <div class="card prose" style="margin-bottom:16px"><div class="lab">${esc(e.d)}</div><h2 style="margin:6px 0 8px">${esc(e.n)}</h2><p>${esc(e.s)}</p></div>
  <div class="grid g2" style="margin-bottom:16px"><div class="card"><div class="lab" style="margin-bottom:8px">Disponible</div>${li(e.ok)}</div><div class="card"><div class="lab" style="margin-bottom:8px">Pas encore là</div>${li(e.no)}</div></div>
  <div class="grid g2" style="margin-bottom:16px"><div class="card"><div class="lab" style="margin-bottom:8px">Gestes et outils</div>${li(e.te)}</div><div class="note"><div><div class="lab" style="margin-bottom:6px">Expérience à tenter</div><p style="margin:0">${esc(e.pr)}</p></div></div></div>
  <div class="card" style="margin-bottom:16px"><div class="lab" style="margin-bottom:8px">Sources de cette époque</div><ul style="margin:0;padding-left:18px;font-size:14px">${srcLinks(e.src)}</ul></div>
  <div class="row" style="margin:10px 0 12px;justify-content:space-between"><h2 style="margin:0">Recettes <small>${all.length}</small></h2><div class="chips"><button type="button" class="chip${tier ? "" : " on"}" data-act="atier" data-v="">Toutes</button>${["A", "B", "C"].map(k => `<button type="button" class="chip${tier === k ? " on" : ""}" data-act="atier" data-v="${k}">${TIERN[k][0]} ${cnt(k)}</button>`).join("")}</div></div>
  <p class="muted" style="font-size:13px;margin:0 0 12px">${Object.values(TIERN).map(x => "<b>" + x[0] + "</b> : " + esc(x[1])).join(" ")}</p>
  ${rs.length ? `<div class="grid gauto">${rs.map(recCard).join("")}</div>` : '<div class="empty">Aucune recette pour ce filtre.</div>'}
  ${(window.ARCHX || []).filter(a => a.per === e.n).length ? `<div class="sec"><h2>Reconstitutions sourcées <small>${(window.ARCHX || []).filter(a => a.per === e.n).length}</small></h2><div class="grid gauto">${(window.ARCHX || []).filter(a => a.per === e.n).map(archCard).join("")}</div></div>` : ""}`;
}
function vAFoods() {
  const q = norm(F.aq || ""), l = AR.IN.filter(x => !q || norm(x.n + " " + x.note + " " + x.subs.join(" ")).includes(q)), nm = j => AR.ERAS[j].n;
  return `<p class="muted" style="margin:0 0 12px">Pour chaque aliment : l'époque où il arrive en Europe, puis celle où il devient courant en cuisine française, et par quoi le remplacer avant.</p>
  <div class="bar"><input class="in" data-in="aq" type="search" placeholder="Chercher un aliment ou un substitut" value="${esc(F.aq || "")}" aria-label="Chercher"></div>
  <div class="grid gauto" style="margin-top:14px">${l.map(x => `<div class="card"><h3 style="margin:0 0 6px">${esc(x.n)}</h3><div class="row" style="margin-bottom:8px"><span class="tag acc">Arrive : ${esc(nm(x.i))}</span><span class="tag">Courant : ${esc(nm(x.u))}</span></div><p style="font-size:14px;margin:0 0 8px">${esc(x.note)}</p><div class="lab" style="margin:8px 0 4px">En remplacement</div><div class="chips">${x.subs.map(a => `<span class="tag">${esc(a)}</span>`).join("")}</div><ul style="margin:10px 0 0;padding-left:18px;font-size:12.5px" class="muted">${srcLinks(x.src)}</ul></div>`).join("") || '<div class="empty">Aucun résultat.</div>'}</div>`;
}
function vALost() {
  return `<p class="muted" style="margin:0 0 12px">Ingrédients des textes anciens qui ont disparu ou qu'on ne trouve plus facilement, et ce qu'on peut utiliser à la place.</p>
  <div class="grid gauto">${AR.LOST.map(x => `<div class="card"><h3 style="margin:0 0 6px">${x.u ? `<a class="link" href="${x.u}" target="_blank" rel="noopener noreferrer">${esc(x.n)}</a>` : esc(x.n)}</h3><span class="tag acc">${esc(AR.ERAS[x.e].n)}</span><p style="font-size:14px;margin:10px 0 8px">${esc(x.note)}</p><div class="lab" style="margin:8px 0 4px">En remplacement</div><div class="chips">${x.subs.map(a => `<span class="tag">${esc(a)}</span>`).join("")}</div><ul style="margin:10px 0 0;padding-left:18px;font-size:12.5px" class="muted">${srcLinks(x.src)}</ul></div>`).join("")}</div>`;
}
function vACheck() {
  const hist = allRec().filter(r => r.per), rid = F.acr || (hist[0] && hist[0].id), r = recById(rid) || hist[0];
  const ei = F.ace != null ? F.ace : (AR.ERAIDX[r.per] != null ? AR.ERAIDX[r.per] : 0), an = AR.check(r, ei, id => (byId[id] && byId[id].n) || id);
  const opts = AR.ERAS.map(x => x.n).map(en => `<optgroup label="${esc(en)}">${hist.filter(h => h.per === en).map(h => `<option value="${h.id}"${h.id === r.id ? " selected" : ""}>${esc(h.n)}</option>`).join("")}</optgroup>`).join("");
  return `<p class="muted" style="margin:0 0 12px">Choisis une recette et une époque : l'outil repère les ingrédients qui n'existaient pas encore ou qui n'étaient pas courants, et propose des substituts.</p>
  <div class="card" style="margin-bottom:16px"><div class="grid g2"><div class="field"><label for="acr">Recette</label><select class="in" id="acr" data-in="acr">${opts}</select></div><div class="field"><label for="ace">Époque visée</label><select class="in" id="ace" data-in="ace">${AR.ERAS.map((x, j) => `<option value="${j}"${j === ei ? " selected" : ""}>${esc(x.n)}</option>`).join("")}</select></div></div></div>
  <div class="card"><h2 style="margin:0 0 4px">${esc(r.n)} <small>${esc(AR.ERAS[ei].n)}</small></h2>
  ${an.length ? `<ul style="margin:10px 0 0;padding-left:18px">${an.map(a => `<li style="margin-bottom:8px"><b>${esc(a.nm)}</b> <span class="tag ${a.lvl === "absent" ? "" : "acc"}">${a.lvl === "absent" ? "pas encore disponible" : "pas encore courant"}</span><br><span style="font-size:14px">${esc(a.e.note)}</span><br><span class="muted" style="font-size:13.5px">À la place : ${esc(a.e.subs.join(", "))}</span></li>`).join("")}</ul>` : '<p class="muted" style="margin:10px 0 0">Aucun anachronisme repéré pour cette époque dans les ingrédients de cette recette. La liste des aliments datés reste partielle : un oubli est possible.</p>'}
  <p style="margin:14px 0 0"><a class="link" href="#recette-${r.id}">Ouvrir la recette</a></p></div>`;
}

function atUpd() { const d = F.draft, tt = atTotals(); d.rows.forEach((w, i) => { const e = $("#atc" + i); if (e) e.textContent = eur(lineCost(w.id, w.q || 0)); }); $("#attot").textContent = eur(tt.t); $("#atper").textContent = eur(tt.p) + " par portion"; }
function atSave() {
  const d = F.draft, rows = d.rows.filter(w => w.q > 0), steps = d.e.split("\n").map(s => s.trim()).filter(Boolean);
  if (!d.n.trim()) return toast("Donne un nom à la recette."); if (!rows.length) return toast("Ajoute au moins un ingrédient avec une quantité."); if (!steps.length) return toast("Ajoute au moins une étape.");
  const rec = { id: d.id || "c" + Date.now(), perso: true, n: d.n.trim(), cat: d.cat, po: Math.max(1, +d.po || 1), pt: +d.pt || 0, ct: +d.ct || 0, lv: 1, o: "", i: rows.map(w => [w.id, +w.q]), e: steps, sf: d.sf.split("\n").map(s => s.trim()).filter(Boolean), cs: d.cs.trim() };
  const ix = S.custom.findIndex(r => r.id === rec.id); if (ix >= 0) S.custom[ix] = rec; else S.custom.push(rec);
  save(); F.draft = null; toast("Recette enregistrée."); location.hash = "recette-" + rec.id; render();
}


const AR = window.ARCH, TIERN = { A: ["Attestée", "Une source ancienne décrit cette recette ; les quantités sont modernes."], B: ["Reconstituée", "Le plat est attesté, mais la recette est reconstituée d'après le contexte."], C: ["Tradition", "Origine débattue ou transmise par la tradition ; pas de texte fondateur sûr."] };
function srcLinks(keys) { return keys.map(k => AR.SRC[k]).filter(Boolean).map(x => `<li>${x.u ? `<a class="link" href="${x.u}" target="_blank" rel="noopener noreferrer">${esc(x.t)}</a>` : esc(x.t)} <span class="tag">${x.k}</span></li>`).join(""); }
function histBox(r) {
  const ti = r.tier ? TIERN[r.tier] : null, ei = AR.ERAIDX[r.per], an = ei != null ? AR.check(r, ei, id => (byId[id] && byId[id].n) || id) : [];
  return `<div class="card" style="margin-bottom:18px"><div class="row" style="justify-content:space-between"><b>🕰️ ${esc(r.per)}</b>${ti ? `<span class="tag ${r.tier === "A" ? "good" : ""}">${ti[0]}</span>` : ""}</div>
  <p class="muted" style="margin:6px 0 0;font-size:13.5px">${ti ? esc(ti[1]) + " " : ""}Réécrite avec des ingrédients et des gestes d'aujourd'hui : les textes anciens donnent rarement des quantités.</p>
  ${r.src && r.src.length ? `<div class="lab" style="margin:12px 0 6px">Sources</div><ul style="margin:0;padding-left:18px;font-size:13.5px">${r.src.map(t => `<li>${esc(t)}</li>`).join("")}</ul>` : ""}
  ${an.length ? `<div class="lab" style="margin:12px 0 6px">Anachronismes pour cette époque</div><ul style="margin:0;padding-left:18px;font-size:13.5px">${an.map(a => `<li><b>${esc(a.nm)}</b> : ${a.lvl === "absent" ? "pas encore disponible" : "pas encore courant"}. ${esc(a.e.note)} À la place : ${esc(a.e.subs.join(", "))}.</li>`).join("")}</ul>` : ""}
  <p style="margin:12px 0 0"><a class="link" href="#atelier" data-act="atgo" data-v="${esc(r.per)}">Voir l'époque dans l'archéologie expérimentale</a></p></div>`;
}

/* ───── 05 CUISSON ───── */
function vCuisson() {
  let form;
  if (!SAMPLE) form = '<div class="note"><div>L\'analyse de photo fonctionne quand l\'appli est ouverte dans Claude (aperçu de la page ou appli de bureau). Ici, elle n\'est pas disponible. Tes appareils déjà analysés restent consultables.</div></div>';
  else if (!SAMPLE_IMG) form = '<div class="note"><div>L\'envoi d\'images n\'est pas autorisé sur ce compte : l\'analyse de photo est désactivée.</div></div>';
  else form = `<div class="card" style="display:grid;gap:14px"><div class="grid g2"><div class="field"><label for="tname">Nom de l'appareil (facultatif)</label><input class="in" id="tname" data-in="tname" value="${esc(F.tname)}" placeholder="Ex. Four de la cuisine"></div>
    <div class="field"><label for="tfile">Photo</label><input class="in" id="tfile" type="file" accept="image/*" capture="environment"></div></div>
    <div class="row"><button type="button" class="btn acc" data-act="tanalyze"${F.tbusy ? " disabled" : ""}>${F.tbusy ? "Analyse en cours…" : "Analyser la photo"}</button><span class="muted" id="tstat" style="font-size:13px">${esc(F.tmsg)}</span></div>
    <p class="muted" style="font-size:13px">Cadre le bandeau de commande, les symboles et les graduations. La photo est envoyée à Claude pour l'analyse ; seule une petite vignette est gardée dans ce navigateur.</p></div>`;
  return head("05", "Cuisson", "Mes appareils de cuisson", "Prends en photo ton four, ta plaque, ton airfryer ou ton autocuiseur. Claude lit ce qui est visible et t'explique chaque mode. Sur une recette, tu peux ensuite demander le bon réglage pour ton appareil.") + form +
  `<div class="sec"><h2>Appareils enregistrés <small>${S.tools.length}</small></h2>${S.tools.length ? `<div class="grid" style="gap:18px">${S.tools.map(toolCard).join("")}</div>` : '<div class="empty">Aucun appareil pour l\'instant.</div>'}</div>
  <p class="muted" style="font-size:13px;margin-top:20px">L\'analyse peut se tromper sur un symbole. Vérifie toujours avec la notice de ton appareil, surtout pour le gaz, le four et l'autocuiseur.</p>`;
}
function toolCard(t) {
  return `<div class="card"><div class="row" style="align-items:flex-start;gap:16px">${t.thumb ? `<img src="${esc(t.thumb)}" alt="Photo de ${esc(t.nom)}" style="width:120px;height:120px;object-fit:cover;border-radius:8px;border:1px solid var(--line)">` : ""}
  <div style="flex:1;min-width:200px"><div class="row"><span class="tag acc">${esc(t.type)}</span><span class="muted mono" style="font-size:12px">${esc(t.d)}</span></div><h3 style="font-size:24px;font-weight:600;margin:8px 0 4px">${esc(t.nom)}</h3>${t.marque ? `<p class="muted" style="font-size:13px">${esc(t.marque)}</p>` : ""}<p style="margin-top:8px">${esc(t.resume)}</p></div>
  <button type="button" class="btn danger sm" data-act="tdel" data-id="${esc(t.id)}">Supprimer</button></div>
  ${t.modes.length ? `<div class="tw" style="margin-top:16px"><table class="t"><thead><tr><th>Mode</th><th>Repère</th><th>Usage</th><th class="r">Temp.</th></tr></thead><tbody>${t.modes.map(m => `<tr><td><b>${esc(m.n)}</b></td><td class="muted">${esc(m.r)}</td><td>${esc(m.u)}</td><td class="r mono">${m.t != null ? esc(m.t) + " °C" : ""}</td></tr>`).join("")}</tbody></table></div>` : ""}
  ${t.conseils.length ? `<div class="lab" style="margin:16px 0 6px">Conseils pour cet appareil</div><ul style="margin:0;padding-left:18px">${t.conseils.map(c => `<li>${esc(c)}</li>`).join("")}</ul>` : ""}
  ${t.incert.length ? `<div class="note" style="margin-top:14px"><div><div class="lab" style="margin-bottom:6px">À vérifier</div><ul style="margin:0;padding-left:18px">${t.incert.map(c => `<li>${esc(c)}</li>`).join("")}</ul></div></div>` : ""}</div>`;
}
async function imgBlobs(file) {
  const bmp = await createImageBitmap(file), M = Math.max(bmp.width, bmp.height), draw = px => { const sc = Math.min(1, px / M), c = document.createElement("canvas"); c.width = Math.max(1, Math.round(bmp.width * sc)); c.height = Math.max(1, Math.round(bmp.height * sc)); c.getContext("2d").drawImage(bmp, 0, 0, c.width, c.height); return c; };
  const big = draw(1280), blob = await new Promise(r => big.toBlob(r, "image/jpeg", 0.85)); return { blob, thumb: draw(240).toDataURL("image/jpeg", 0.7) };
}
const str = (v, n) => String(v == null ? "" : v).slice(0, n || 300);
async function analyzeTool() {
  const inp = $("#tfile"), f = inp && inp.files && inp.files[0]; if (!f) return toast("Choisis d'abord une photo.");
  F.tbusy = true; F.tmsg = "Analyse en cours…"; render(true);
  const prompt = `Tu es un conseiller de cuisine. Voici la photo d'un appareil ou d'un ustensile de cuisson (four, plaque, airfryer, micro-ondes, multicuiseur, autocuiseur, poêle, casserole, cocotte, barbecue…). Décris uniquement ce qui est visible ou lisible sur la photo. N'invente rien : si un symbole, un chiffre ou une marque est illisible, dis-le dans « incertitudes ». Réponds en JSON strict avec ces clés : appareil (nom court, ex. « Four électrique à chaleur tournante »), type (four, plaque induction, plaque vitrocéramique, plaque gaz, airfryer, micro-ondes, multicuiseur, autocuiseur, poêle, casserole, cocotte, barbecue, autre), marque_modele (texte visible ou null), resume (2 phrases), modes (liste d'objets : nom, repere (symbole ou graduation tel qu'il apparaît, ex. « ventilateur seul », « graduation 1 à 9 »), usage (à quoi il sert en cuisine, une phrase), temperature_c (nombre ou null)), conseils (3 à 6 conseils pratiques de cuisson propres à CET appareil), incertitudes (liste de ce qui est illisible ou douteux). Sécurité : aucun conseil dangereux ; rappelle de ne pas laisser sans surveillance des matières grasses chaudes, de ne pas mettre de métal au micro-ondes, de respecter la notice. Tout en français.`;
  try { const { blob, thumb } = await imgBlobs(f);
    const o = await SAMPLE.json(prompt, { images: [blob], modelTier: "default", cache: false });
    if (!o || typeof o !== "object") throw new Error("Réponse inattendue.");
    const modes = (Array.isArray(o.modes) ? o.modes : []).slice(0, 25).map(m => ({ n: str(m && m.nom, 80), r: str(m && m.repere, 120), u: str(m && m.usage, 220), t: (m && typeof m.temperature_c === "number" && m.temperature_c > 0 && m.temperature_c < 600) ? Math.round(m.temperature_c) : null }));
    const arr = v => (Array.isArray(v) ? v : []).slice(0, 8).map(x => str(x, 260));
    S.tools.unshift({ id: "t" + Date.now(), nom: str(F.tname.trim() || o.appareil || "Appareil", 80), type: str(o.type || "autre", 40), marque: o.marque_modele ? str(o.marque_modele, 120) : "", resume: str(o.resume, 500), modes, conseils: arr(o.conseils), incert: arr(o.incertitudes), thumb, d: today() });
    save(); F.tname = ""; F.tmsg = "Appareil enregistré."; toast("Appareil analysé et enregistré.");
  } catch (e) { F.tmsg = e && e.code === "not_granted" ? "Autorisation refusée : l'analyse n'a pas eu lieu." : e && e.code === "rate_limited" ? "Trop de demandes : réessaie dans un moment." : "L'analyse a échoué : " + ((e && e.message) || "erreur") + ". Essaie une photo plus nette en JPEG ou PNG."; }
  F.tbusy = false; render(true);
}
async function adviseCooking(rid) {
  const r = recById(rid), t = S.tools.find(x => x.id === (F.tsel || (S.tools[0] && S.tools[0].id))); if (!r || !t) return;
  F.advice[rid] = { busy: true }; render(true);
  const prompt = `Tu aides à régler un appareil de cuisson pour une recette. Réponds en français, en texte simple, avec 4 à 7 puces courtes qui commencent par « - ». Base-toi UNIQUEMENT sur les modes de l'appareil listés ci-dessous ; si un réglage n'y figure pas, dis-le au lieu de l'inventer. Indique le mode à choisir, la température ou la graduation, la durée, la position ou le récipient, et ce qu'il faut surveiller. Respecte les points de sécurité de la recette.\n\nAPPAREIL : ${JSON.stringify({ nom: t.nom, type: t.type, modes: t.modes })}\n\nRECETTE : ${r.n}\nÉtapes : ${(r.e || []).join(" | ")}\nSécurité : ${(r.sf || []).join(" | ")}`;
  try { const o = await SAMPLE(prompt, { modelTier: "default", cache: false }); F.advice[rid] = { text: String(o.text || "").slice(0, 2500), tool: t.nom }; }
  catch (e) { F.advice[rid] = { text: "Le conseil n'a pas pu être obtenu : " + ((e && e.message) || "erreur") + ".", tool: t.nom }; }
  render(true);
}

/* ───── 05 PRIX ───── */
function pRow(x) { const f = freshness(x.id), e = lastEntry(x.id);
  return `<tr data-id="${x.id}"><td class="mono muted">${x.code || "RÉP."}</td><td><a class="link" href="#${x.cat ? "aliment" : "fiche"}-${x.id}">${esc(x.n)}</a></td><td class="r"><input class="in pin" data-in="pp" data-id="${x.id}" inputmode="decimal" value="${String(price(x.id)).replace(".", ",")}" aria-label="Prix de ${esc(x.n)}"></td><td class="mono muted">${unitLabel(x)}</td><td class="mono muted">${e ? e.d : "estimation"}</td><td><span class="tag ${f.k}">${f.t}</span></td><td>${spark(S.prices[x.id])}</td></tr>`; }
function pList() { return ING.filter(x => (F.pcat === "Tous" || x.c === F.pcat) && (!F.pstale || needsCheck(x.id)) && (!F.pq || norm(x.n).includes(norm(F.pq)))); }
function updBlock() {
  if (!inApp() && !window.__STANDALONE) return `<div class="note" style="margin-bottom:18px"><div><b>Mise à jour depuis internet.</b> Elle se lance depuis l'appli de bureau (bouton « Installer l'appli » sur l'accueil), car cette page seule ne peut pas interroger d'autres sites. Elle cherche des prix relevés en magasin dans la base collaborative Open Prices et te les propose : rien ne change sans ton accord.</div></div>`;
  const u = F.upd;
  return `<div class="card" style="margin-bottom:18px"><div class="row"><div style="flex:1;min-width:220px"><b>Mettre à jour depuis internet</b><p class="muted" style="font-size:13.5px">Cherche dans Open Prices (prix relevés par des contributeurs, en euros, sur les 12 derniers mois) pour les ingrédients de base. C'est la médiane qui est proposée, avec le nombre de relevés. Peu de relevés veut dire peu de fiabilité.</p></div><button type="button" class="btn acc" data-act="updrun"${F.updRun ? " disabled" : ""}>${F.updRun ? "Recherche…" : "Chercher des prix"}</button></div>
  ${F.updMsg ? `<p class="muted" style="font-size:13px;margin-top:10px">${esc(F.updMsg)}</p>` : ""}
  ${u && u.length ? `<div class="tw" style="margin-top:14px"><table class="t"><thead><tr><th></th><th>Ingrédient</th><th class="r">Actuel</th><th class="r">Proposé</th><th class="r">Relevés</th></tr></thead><tbody>${u.map((x, i) => `<tr><td style="width:36px"><input type="checkbox" data-act="updck" data-i="${i}"${x.ok ? " checked" : ""} aria-label="Appliquer"></td><td>${esc(x.n)}</td><td class="r mono">${eur(x.old)}</td><td class="r mono"><b>${eur(x.v)}</b></td><td class="r mono">${x.k}${x.k < 3 ? " ⚠" : ""}</td></tr>`).join("")}</tbody></table></div><div class="row" style="margin-top:12px"><button type="button" class="btn acc" data-act="updapply">Appliquer la sélection</button><button type="button" class="btn ghost" data-act="updclear">Ignorer</button></div>` : ""}</div>`;
}
async function updRun() {
  F.updRun = true; F.updMsg = "Interrogation d'Open Prices…"; F.upd = null; render(true);
  try { if (inApp()) await DESK.permissions.request(["full-access"]);
    const tasks = []; ING.forEach(x => { const tag = (window.PTAG || {})[x.id]; if (tag && x.u !== "pc") tasks.push({ id: x.id, n: x.n, tag, per: x.u === "L" ? "LITER" : "KILOGRAM" }); });
    Object.keys(S.cat).forEach(id => { const x = CATBY[id]; if (x && x.o && S.cat[id].u !== "pc") tasks.push({ id, n: x.n, tag: "en:" + x.o, per: S.cat[id].u === "L" ? "LITER" : "KILOGRAM" }); });
    const since = new Date(Date.now() - 365 * 864e5).toISOString().slice(0, 10), out = []; let done = 0, fail = 0;
    for (const t of tasks) {
      F.updMsg = "Interrogation d'Open Prices… " + (++done) + " / " + tasks.length; const m = $("#res"); 
      try { const url = "https://prices.openfoodfacts.org/api/v1/prices?category_tag=" + encodeURIComponent(t.tag) + "&currency=EUR&price_per=" + t.per + "&date__gte=" + since + "&size=100";
        const j = inApp() ? JSON.parse((await DESK.childProcess.exec(`curl -s -m 20 -A "MiseEnPlace/1.0 (usage personnel)" "${url}"`, { timeout: 25000 })).stdout) : await (await fetch(url)).json();
        const v = (j.items || []).map(i => +i.price).filter(n => isFinite(n) && n > 0.05 && n < 500).sort((a, b) => a - b);
        if (v.length) { const med = v.length % 2 ? v[(v.length - 1) / 2] : (v[v.length / 2 - 1] + v[v.length / 2]) / 2, old = price(t.id); out.push({ id: t.id, n: t.n, v: Math.round(med * 100) / 100, old, k: v.length, ok: v.length >= 3 }); } }
      catch (e) { fail++; if (fail >= 4 && !out.length) throw new Error("le service ne répond pas comme prévu (" + (e && e.message || "erreur") + ")"); }
    }
    F.upd = out; F.updMsg = out.length ? out.length + " prix trouvés sur " + tasks.length + " recherches. Coche ceux à appliquer : seuls ceux avec au moins 3 relevés le sont d'office." : "Aucun prix trouvé : la base n'a peut-être pas de relevés pour ces catégories.";
  } catch (e) { F.updMsg = "La mise à jour a échoué : " + ((e && e.message) || "erreur") + ". Rien n'a été modifié."; }
  F.updRun = false; render(true);
}
function vPrix() {
  const l = pList();
  return head("06", "Prix", "Prix du moment", "Les prix de départ sont des estimations. Saisis ceux que tu vois en rayon : chaque changement est daté, et les recettes et le budget se recalculent. Un prix de plus de 3 semaines passe en « à vérifier ».") +
  `<div class="bar"><input class="in" data-in="pq" type="search" placeholder="Chercher un ingrédient" value="${esc(F.pq)}" aria-label="Chercher"><button type="button" class="chip${F.pstale ? " on" : ""}" data-act="pstale">À vérifier seulement</button><div class="sp"></div>
  <button type="button" class="btn ghost sm" data-act="confirmall">Confirmer les prix affichés</button><button type="button" class="btn ghost sm" data-act="copyprices">Copier la liste</button></div>
  ${updBlock()}
  <div class="chips" style="margin-bottom:18px">${["Tous"].concat(CATS).map(c => `<button type="button" class="chip${F.pcat === c ? " on" : ""}" data-act="pcat" data-v="${esc(c)}">${esc(c)}</button>`).join("")}</div>
  <div class="tw"><table class="t"><thead><tr><th>Code</th><th>Ingrédient</th><th class="r">Prix</th><th>Unité</th><th>Relevé</th><th>État</th><th>Évolution</th></tr></thead><tbody id="res">${l.map(pRow).join("") || '<tr><td colspan="7"><div class="empty" style="border:0">Rien à afficher.</div></td></tr>'}</tbody></table></div>
  ${Object.keys(S.cat).length ? `<div class="sec"><h2>Ajoutés depuis le répertoire <small>${Object.keys(S.cat).length}</small></h2><div class="tw"><table class="t"><thead><tr><th>Code</th><th>Aliment</th><th class="r">Prix</th><th>Unité</th><th>Relevé</th><th>État</th><th>Évolution</th></tr></thead><tbody>${Object.keys(S.cat).map(id => pRow(byId[id])).join("")}</tbody></table></div></div>` : ""}
  <p class="muted" style="font-size:13px;margin-top:14px">Les prix sont enregistrés dans ce navigateur. Cette page ne peut pas aller lire les prix des magasins : c'est toi qui les mets à jour.</p>`;
}
function setPrice(id, raw) {
  const v = parseFloat(String(raw).replace(",", ".")); if (!isFinite(v) || v < 0) return toast("Prix non valide.");
  const h = S.prices[id] || (S.prices[id] = []), t = today(), e = h[h.length - 1];
  if (e && e.d === t) e.p = v; else h.push({ d: t, p: v }); if (h.length > 60) h.shift(); save();
}

/* ───── 06 BUDGET ───── */
function vBudget() {
  const c = planCost(), left = S.budget - c, over = left < 0, nport = S.plan.reduce((s, p) => s + p.portions, 0);
  const agg = {}; S.plan.forEach(p => { const r = recById(p.r); if (!r) return; r.i.forEach(([id, q]) => { agg[id] = (agg[id] || 0) + q * p.portions / r.po; }); });
  const ids = Object.keys(agg).sort((a, b) => CATS.indexOf(byId[a].c) - CATS.indexOf(byId[b].c) || byId[a].n.localeCompare(byId[b].n, "fr"));
  return head("07", "Budget", "Budget de la semaine", "Fixe un budget, ajoute des recettes ou demande un menu. La liste de courses se calcule à partir des quantités et des prix.") +
  `<div class="grid g4"><div class="card field"><label for="bud">Budget (€ / semaine)</label><input class="in" id="bud" data-in="bud" inputmode="decimal" value="${String(S.budget).replace(".", ",")}"></div>
  <div class="card field"><label for="pers">Personnes à table</label><input class="in" id="pers" data-in="pers" type="number" min="1" max="12" value="${S.persons}"></div>
  <div class="card stat"><span class="lab">Menu prévu</span><span class="big">${eur(c)}</span><span class="muted mono" style="font-size:12px">${nport} portions${nport ? " · " + eur(c / nport) + " / portion" : ""}</span></div>
  <div class="card stat"><span class="lab">${over ? "Dépassement" : "Reste"}</span><span class="big" style="color:var(${over ? "--bad" : "--good"})">${eur(Math.abs(left))}</span><span class="muted mono" style="font-size:12px">${eur(S.budget / 7)} / jour</span></div></div>
  <div class="gauge${over ? " over" : ""}" style="margin:16px 0 8px;height:10px"><i style="width:${Math.min(100, S.budget ? c / S.budget * 100 : 0)}%"></i></div>
  <div class="row sec" style="margin-top:20px"><button type="button" class="btn acc" data-act="propose">Proposer un menu pour ce budget</button><button type="button" class="btn ghost" data-act="clearplan">Vider le plan</button></div>
  <div class="sec"><h2>Plan de la semaine <small>${S.plan.length}</small></h2>${S.plan.length ? `<div class="tw"><table class="t"><thead><tr><th>Recette</th><th>Portions</th><th class="r">Coût</th><th></th></tr></thead><tbody>${S.plan.map((p, i) => { const r = recById(p.r); if (!r) return ""; return `<tr><td><a class="link" href="#recette-${r.id}">${esc(r.n)}</a></td><td><div class="stepper"><button type="button" data-act="planpo" data-i="${i}" data-d="-1" aria-label="Moins">−</button><b>${p.portions}</b><button type="button" data-act="planpo" data-i="${i}" data-d="1" aria-label="Plus">+</button></div></td><td class="r mono">${eur(recTotal(r, p.portions))}</td><td class="r"><button type="button" class="btn ghost sm" data-act="plandel" data-i="${i}" aria-label="Retirer">×</button></td></tr>`; }).join("")}</tbody></table></div>` : '<div class="empty">Le plan est vide. Ajoute une recette depuis sa page, ou demande un menu.</div>'}</div>
  ${ids.length ? `<div class="sec"><h2>Liste de courses <small>${ids.length} articles</small></h2><div class="tw"><table class="t"><tbody>${ids.map(id => `<tr><td style="width:36px"><input type="checkbox" data-act="shop" data-id="${id}"${F.checked[id] ? " checked" : ""} aria-label="Pris"></td><td${F.checked[id] ? ' style="text-decoration:line-through;opacity:.5"' : ""}>${link(id)} <span class="muted" style="font-size:12px">${esc(byId[id].c)}</span></td><td class="r mono">${fmtQty(id, agg[id])}</td><td class="r mono">${eur(lineCost(id, agg[id]))}</td></tr>`).join("")}</tbody></table></div><div class="row" style="margin-top:12px"><button type="button" class="btn ghost sm" data-act="copyshop">Copier la liste</button><span class="muted" style="font-size:13px">Les quantités sont celles des recettes : arrondis à ce que tu achètes vraiment.</span></div></div>` : ""}`;
}
/* ───── LISTE DE COURSES INTELLIGENTE ───── */
const RAYONS = [["Fruits & légumes", "🥬"], ["Boucherie & volaille", "🍗"], ["Poissonnerie", "🐟"], ["Crémerie & œufs", "🧀"], ["Épicerie", "🥫"], ["Condiments & huiles", "🫒"], ["Épices & aromates", "🌶️"], ["Surgelés", "🧊"], ["Boissons & alcool", "🍷"], ["Divers", "🛒"]];
const PLACARD = new Set(["sel", "poivre", "huile", "sucre", "vinaigre", "l-huile-de-tournesol", "l-muscade", "farine", "l-maizena", "l-levure-chimique", "moutarde", "bouillon"]);
const DRYX = new Set(["l-dattes", "l-abricots-secs", "l-raisins-secs", "l-pignons", "l-pistaches", "l-noix-de-cajou", "l-cacahuetes", "l-pruneaux", "l-noix", "l-noisettes", "l-amandes-en-poudre", "l-mais-conserve", "l-olives-noires", "l-cornichons", "l-capres", "pcboite", "tomconc", "concentre", "thon", "l-haricots-rouges-en-boite", "l-haricots-noirs", "l-sardines-en-boite", "l-pate-de-pruneaux", "l-confiture-d-abricot"]);
const FROZEN = new Set(["epinard", "petitspois"]);
function rayon(id) { const x = byId[id]; if (!x) return "Divers"; if (FROZEN.has(id)) return "Surgelés"; if (DRYX.has(id)) return "Épicerie"; if (/A/.test((window.DIETF || {})[id] || "")) return "Boissons & alcool";
  const c = x.c || ""; if (/^Épices/.test(c)) return x.u === "pc" ? "Fruits & légumes" : "Épices & aromates"; if (/légume|fruit|champignon/i.test(c) && !/sec/i.test(c)) return "Fruits & légumes";
  if (/viande|volaille|charcut/i.test(c)) return "Boucherie & volaille"; if (/poisson|mer/i.test(c)) return "Poissonnerie"; if (/œuf|laitage|fromage/i.test(c)) return "Crémerie & œufs";
  if (/huile|condiment|sauce|grasse/i.test(c)) return "Condiments & huiles"; if (/boisson/i.test(c)) return "Boissons & alcool"; if (/légumineuse|céréale|sucr|industr|noix|chocolat/i.test(c)) return "Épicerie"; if (/^Épice/i.test(c)) return "Épices & aromates"; return "Divers"; }
const PACK = { coco: [400, "boîte de 400 mL"], tomconc: [400, "boîte de 400 g"], concentre: [140, "petite boîte"], pcboite: [240, "boîte de pois chiches"], "l-haricots-rouges-en-boite": [250, "boîte"], "l-haricots-noirs": [250, "boîte"], thon: [140, "boîte"], creme: [200, "pot de 20 cl"], "l-creme-liquide": [200, "brique de 20 cl"], lait: [1000, "litre de lait"], "l-mais-conserve": [150, "boîte"], "l-sauce-soja": [150, "bouteille"], "l-sauce-poisson": [200, "bouteille"], "l-pate-de-curry": [50, "pot"], "l-gochujang": [200, "pot"], "l-miso": [300, "pot"], "l-tahini": [300, "pot"], "l-harissa": [140, "tube"], "l-beurre-cacahuete": [350, "pot"], "l-feta": [200, "bloc"], "l-paneer": [200, "bloc"], "l-halloumi": [225, "bloc"], "l-mozzarella": [125, "boule"], "l-mascarpone": [250, "pot"], "l-vin-blanc": [750, "bouteille"], "l-vin-rouge": [750, "bouteille"], "l-biere-blonde": [330, "bouteille"], "l-yaourt-nature": [500, "pot familial"], "l-fromage-blanc": [500, "pot"], epinard: [600, "sachet"], petitspois: [1000, "sachet"] };
function listAgg() { const agg = {}; S.plan.forEach(p => { const r = recById(p.r); if (!r) return; r.i.forEach(([id, q]) => { if (byId[id]) agg[id] = (agg[id] || 0) + q * p.portions / r.po; }); }); return agg; }
function buyOf(id, need) { const x = byId[id], pk = PACK[id];
  if (pk) { const n = Math.max(1, Math.ceil(need / pk[0] - 0.02)); return { q: n * pk[0], txt: n + " × " + pk[1], left: n * pk[0] - need, pack: pk[0] }; }
  if (x.u === "pc") { const q = Math.max(1, Math.ceil(need - 0.02)); return { q, txt: fmtQty(id, q), left: q - need }; }
  const step = need < 20 ? 5 : need < 100 ? 10 : need < 500 ? 50 : 100, q = Math.max(step, Math.ceil(need / step - 0.02) * step); return { q, txt: fmtQty(id, q), left: q - need }; }
function listModel() { const agg = listAgg(), have = S.have || {}, want = S.want || {}, groups = {}, home = [], plac = [];
  Object.keys(agg).forEach(id => { if (have[id]) { home.push(id); return; } if (PLACARD.has(id) && !want[id]) { plac.push(id); return; }
    const b = buyOf(id, agg[id]), g = rayon(id); (groups[g] = groups[g] || []).push({ id, need: agg[id], b, cost: lineCost(id, b.q) }); });
  Object.values(groups).forEach(a => a.sort((p, q) => byId[p.id].n.localeCompare(byId[q.id].n, "fr")));
  const items = Object.values(groups).flat(); return { agg, groups, home, plac, items, total: items.reduce((s, x) => s + x.cost, 0) }; }
function shopText(m) { const lines = ["🛒 Courses — " + S.plan.length + " plat" + (S.plan.length > 1 ? "s" : "") + " · " + S.plan.reduce((s, p) => s + p.portions, 0) + " portions", "≈ " + eur(m.total), ""];
  RAYONS.forEach(([g, e]) => { const a = m.groups[g]; if (!a) return; lines.push(e + " " + g.toUpperCase()); a.forEach(x => lines.push("☐ " + byId[x.id].n + " — " + x.b.txt)); lines.push(""); });
  const names = S.plan.map(p => { const r = recById(p.r); return r ? r.n + " (" + p.portions + ")" : null; }).filter(Boolean); if (names.length) lines.push("Plats : " + names.join(" ; "));
  return lines.join("\n").trim(); }
const MAINREC = () => allRec().filter(r => (r.cat === "Plat" || r.cat === "Soupe") && !r.per);
function listIdeas(m) { if (!S.plan.length) return { share: [], rest: [] }; const inPlan = new Set(S.plan.map(p => (recById(p.r) || {}).id)), have = S.have || {};
  const mine = new Set(Object.keys(m.agg).filter(id => !PLACARD.has(id)));
  const score = r => { const ids = r.i.map(a => a[0]).filter(id => byId[id] && !PLACARD.has(id) && !have[id]); const nw = ids.filter(id => !mine.has(id)); return { r, nw: nw.length, sh: ids.length - nw.length, nwn: nw.slice(0, 3).map(id => byId[id].n) }; };
  const share = MAINREC().filter(r => !inPlan.has(r.id)).map(score).filter(s => s.sh >= 2 && s.nw <= 3).sort((a, b) => a.nw - b.nw || b.sh - a.sh).slice(0, 5);
  const rest = []; m.items.forEach(x => { if (!x.b.pack || x.b.left < x.b.pack * 0.3) return; const cand = MAINREC().filter(r => !inPlan.has(r.id) && r.i.some(a => a[0] === x.id)).map(score).sort((a, b) => a.nw - b.nw)[0]; if (cand) rest.push({ id: x.id, left: x.b.left, c: cand }); });
  return { share, rest: rest.slice(0, 4) }; }
function smartMenu(n) { const pool = MAINREC().filter(r => !/-sp$/.test(r.id) || true); if (!pool.length) return; const tgt = S.budget / 7 / S.persons; let cand = pool.filter(r => recPer(r) <= Math.max(tgt, 4)); if (cand.length < 10) cand = pool;
  let pick = [cand[Math.floor(Math.random() * cand.length)]]; const keys = r => new Set(r.i.map(a => a[0]).filter(id => !PLACARD.has(id)));
  while (pick.length < n) { const have = new Set(); pick.forEach(r => keys(r).forEach(k => have.add(k))); let best = null, bs = 1e9; cand.forEach(r => { if (pick.includes(r)) return; const k = [...keys(r)], nw = k.filter(x => !have.has(x)).length; const s = nw + Math.random() * 2.5 + (pick.some(p => p.reg === r.reg) ? 1.5 : 0); if (s < bs) { bs = s; best = r; } }); if (!best) break; pick.push(best); }
  S.plan = pick.map(r => ({ r: r.id, portions: S.persons })); S.have = S.have || {}; save(); }
function vListe() { const m = listModel(), ideas = listIdeas(m), q = F.lq || "", toks = qtok(q);
  const res = toks.length ? allRec().filter(r => qmatch(norm(r.n + " " + (r.reg || "") + " " + r.i.map(a => byId[a[0]] ? byId[a[0]].n : "").join(" ")), toks)).slice(0, 8) : [];
  const nport = S.plan.reduce((s, p) => s + p.portions, 0), nItems = m.items.length;
  return head("06", "Courses", "Liste de courses", "Choisis tes plats : les quantités s'additionnent, la liste est rangée par rayon, et je te propose des plats qui réutilisent ce que tu achètes déjà.") +
  `<div class="grid g3"><div class="card field"><label for="lp">Personnes à table</label><input class="in" id="lp" data-in="pers2" type="number" min="1" max="12" inputmode="numeric" value="${S.persons}"></div>
  <div class="card stat"><span class="lab">À acheter</span><span class="big">${nItems} article${nItems > 1 ? "s" : ""}</span><span class="muted mono" style="font-size:12px">${S.plan.length} plat${S.plan.length > 1 ? "s" : ""} · ${nport} portions</span></div>
  <div class="card stat"><span class="lab">Estimation</span><span class="big">${eur(m.total)}</span><span class="muted mono" style="font-size:12px">${nport ? eur(m.total / nport) + " / portion" : "prix du dernier relevé"}</span></div></div>
  <div class="sec"><h2>Mes plats <small>${S.plan.length}</small></h2>
  <div class="bar" style="margin-bottom:14px"><input class="in" data-in="lq" type="search" placeholder="Ajouter un plat : « poulet », « curry », « Japon »…" value="${esc(q)}" aria-label="Ajouter un plat"></div>
  ${res.length ? `<div class="tw" style="margin-bottom:16px"><table class="t"><tbody>${res.map(r => `<tr><td><a class="link" href="#recette-${r.id}">${esc(r.n)}</a><div class="muted" style="font-size:13px">${esc(r.reg || r.cat)} · ${eur(recPer(r))} / portion</div></td><td class="r"><button type="button" class="btn sm" data-act="ladd" data-r="${r.id}">+ Ajouter</button></td></tr>`).join("")}</tbody></table></div>` : (toks.length ? '<div class="empty" style="margin-bottom:16px">Aucune recette trouvée.</div>' : "")}
  <div class="row" style="margin-bottom:16px;gap:8px;flex-wrap:wrap"><span class="muted" style="font-size:14px">Menu malin :</span>${[3, 4, 5, 7].map(n => `<button type="button" class="btn ghost sm" data-act="lsmart" data-n="${n}">${n} plats</button>`).join("")}<button type="button" class="btn ghost sm" data-act="clearplan">Tout vider</button></div>
  ${S.plan.length ? `<div class="tw"><table class="t"><tbody>${S.plan.map((p, i) => { const r = recById(p.r); if (!r) return ""; return `<tr><td><a class="link" href="#recette-${r.id}">${esc(r.n)}</a></td><td><div class="stepper"><button type="button" data-act="planpo" data-i="${i}" data-d="-1" aria-label="Moins">−</button><b>${p.portions}</b><button type="button" data-act="planpo" data-i="${i}" data-d="1" aria-label="Plus">+</button></div></td><td class="r"><button type="button" class="btn ghost sm" data-act="plandel" data-i="${i}" aria-label="Retirer">×</button></td></tr>`; }).join("")}</tbody></table></div>` : '<div class="empty">Aucun plat pour l\'instant. Cherche-en un ci-dessus, ou clique sur « Menu malin » : je choisis des plats qui partagent leurs ingrédients.</div>'}</div>
  ${nItems ? `<div class="sec"><h2>À acheter <small>${nItems}</small></h2>
  <div class="row" style="margin-bottom:16px;gap:8px;flex-wrap:wrap"><button type="button" class="btn acc" data-act="lshare">📤 Envoyer la liste</button><button type="button" class="btn ghost" data-act="lcopy">Copier</button><button type="button" class="btn ghost" data-act="lwa">WhatsApp</button><button type="button" class="btn ghost" data-act="lsms">SMS</button><button type="button" class="btn ghost" data-act="lprint">Imprimer</button></div>
  <p class="muted" style="font-size:14px;margin:0 0 16px">« Envoyer » ouvre le partage de ton téléphone : Notes, Rappels, Messages, AirDrop… Les quantités sont arrondies à ce qu'on achète vraiment (boîtes, bouteilles, pièces entières).</p>
  ${RAYONS.map(([g, e]) => { const a = m.groups[g]; if (!a) return ""; return `<div class="card lrayon" style="margin-bottom:14px"><h3 class="lh">${e} ${g} <small>${a.length}</small></h3>${a.map(x => `<div class="li${(S.got || {})[x.id] ? " done" : ""}"><label class="lk"><input type="checkbox" data-act="lgot" data-id="${x.id}"${(S.got || {})[x.id] ? " checked" : ""} aria-label="Pris"><span class="ln">${esc(byId[x.id].n)}</span></label><span class="lq"><b>${esc(x.b.txt)}</b>${x.b.left > 0.01 && x.b.txt !== fmtQty(x.id, x.need) ? `<small>besoin : ${fmtQty(x.id, x.need)}</small>` : ""}</span><button type="button" class="lhave" data-act="lhave" data-id="${x.id}" aria-label="Je l'ai déjà" title="Je l'ai déjà">🏠</button></div>`).join("")}</div>`; }).join("")}
  ${m.plac.length ? `<div class="card" style="margin-bottom:14px"><h3 class="lh">🧂 Placard <small>${m.plac.length}</small></h3><p class="muted" style="font-size:14px;margin:0 0 10px">On suppose que tu as ces produits de base. Coche ce qu'il te manque : ça l'ajoute à la liste.</p>${m.plac.map(id => `<div class="li"><label class="lk"><input type="checkbox" data-act="lwant" data-id="${id}" aria-label="Il me manque"><span class="ln">${esc(byId[id].n)}</span></label><span class="lq"><small>${fmtQty(id, m.agg[id])}</small></span></div>`).join("")}</div>` : ""}
  ${m.home.length ? `<div class="card" style="margin-bottom:14px"><h3 class="lh">🏠 Déjà à la maison <small>${m.home.length}</small></h3>${m.home.map(id => `<div class="li"><span class="ln" style="flex:1">${esc(byId[id].n)}</span><span class="lq"><small>${fmtQty(id, m.agg[id])}</small></span><button type="button" class="btn ghost sm" data-act="lhave" data-id="${id}">Remettre</button></div>`).join("")}</div>` : ""}</div>` : ""}
  ${ideas.share.length || ideas.rest.length ? `<div class="sec"><h2>Pour limiter la liste <small>idées</small></h2>
  ${ideas.share.length ? `<div class="card" style="margin-bottom:14px"><h3 class="lh">♻️ Plats qui réutilisent tes achats</h3>${ideas.share.map(s => `<div class="li"><div class="ln" style="flex:1"><a class="link" href="#recette-${s.r.id}">${esc(s.r.n)}</a><div class="muted" style="font-size:13.5px">${s.sh} ingrédient${s.sh > 1 ? "s" : ""} déjà dans ta liste · ${s.nw ? "à ajouter : " + esc(s.nwn.join(", ")) : "rien de plus à acheter"}</div></div><button type="button" class="btn sm" data-act="ladd" data-r="${s.r.id}">+</button></div>`).join("")}</div>` : ""}
  ${ideas.rest.length ? `<div class="card"><h3 class="lh">🥫 Restes à écouler</h3>${ideas.rest.map(s => `<div class="li"><div class="ln" style="flex:1">Il restera ≈ ${fmtQty(s.id, s.left)} de ${esc(byId[s.id].n.toLowerCase())}<div class="muted" style="font-size:13.5px">Idée : <a class="link" href="#recette-${s.c.r.id}">${esc(s.c.r.n)}</a>${s.c.nw ? " (+" + s.c.nw + " article" + (s.c.nw > 1 ? "s" : "") + ")" : ""}</div></div><button type="button" class="btn sm" data-act="ladd" data-r="${s.c.r.id}">+</button></div>`).join("")}</div>` : ""}</div>` : ""}`;
}
function propose() {
  const mains = allRec().filter(r => r.cat === "Plat" || r.cat === "Soupe"); if (!mains.length) return;
  const per = r => recPer(r), target = S.budget / 7 / S.persons;
  let pool = mains.filter(r => per(r) <= target); if (!pool.length) pool = [mains.slice().sort((a, b) => per(a) - per(b))[0]];
  { const m = F.sur.mood / 100; pool = pool.map(r => [r, Math.random() * (moodOf(r) === "s" ? 0.2 + 2.8 * (1 - m) : moodOf(r) === "p" ? 0.2 + 2.8 * m : 1)]).sort((a, b) => b[1] - a[1]).map(a => a[0]); } const cnt = {};
  for (let i = 0; i < 7; i++) { const r = pool[i % pool.length]; cnt[r.id] = (cnt[r.id] || 0) + 1; }
  S.plan = Object.keys(cnt).map(id => ({ r: id, portions: cnt[id] * S.persons })); save();
  const c = planCost(); toast(c > S.budget ? "Même les plats les moins chers dépassent le budget." : "Menu de 7 repas : " + eur(c) + ".");
}

/* ───── Palette de recherche ───── */
let palSel = 0, palRes = [];
function palItems(q) {
  const items = PAGES.map(p => ({ k: "Page", n: p[1], h: "#" + p[0], p: "" })).concat(ING.map(x => ({ k: "Fiche", n: x.n, h: "#fiche-" + x.id, p: eur(price(x.id)) + unitLabel(x).replace("€", ""), s: x.c })), allRec().map(r => ({ k: "Recette", n: r.n, h: "#recette-" + r.id, p: eur(recPer(r)) + "/p.", s: r.cat + " " + (r.reg || "") + " " + (r.per || "") + " " + r.i.map(a => byId[a[0]] ? byId[a[0]].n : "").join(" ") })))
    .concat(CAT ? CAT.items.map(x => ({ k: "Aliment", n: x.n, h: "#aliment-" + x.i, p: "", s: CAT.groups[x.g] + " " + Object.values(x.t || {}).join(" ") })) : [])
    .concat((window.FICHES || []).map(f => ({ k: "Plat", n: f.n || f.t || "", h: "#plats", p: "", s: f.r || "" })))
    .concat(AR.ERAS.map((e, j) => ({ k: "Époque", n: e.n, h: "#atelier", e: j, p: e.d, s: e.s })), AR.IN.map(x => ({ k: "Arrivée", n: x.n, h: "#atelier", a: x.n, p: AR.ERAS[x.i].n, s: x.subs.join(" ") })), AR.LOST.map(x => ({ k: "Introuvable", n: x.n, h: "#atelier", p: "", s: x.subs.join(" ") })), (window.ARCHX || []).map(a => ({ k: "Archéo", n: a.n, h: "#archeo-" + a.id, p: a.when, s: a.per + " " + a.where + " " + (a.src || []).map(k => ((window.ARCH_SRC || {})[k] || {}).n + " " + ((window.ARCH_SRC || {})[k] || {}).a).join(" ") })));
  const toks = qtok(q); if (!toks.length) return items.slice(0, 12);
  return items.filter(i => i.n).map(i => { const n = norm(i.n), t0 = toks[0]; const full = toks.every(w => n.includes(w)); const s = n === norm(q.trim()) ? 0 : n.startsWith(t0) && full ? 1 : full ? 2 : qmatch(norm(i.n + " " + (i.s || "")), toks) ? 3 : 9; return [i, s]; }).filter(a => a[1] < 9).sort((a, b) => a[1] - b[1]).slice(0, 40).map(a => a[0]);
}
function palDraw() { $("#pall").innerHTML = palRes.map((r, i) => `<li><a href="${r.h}" class="${i === palSel ? "sel" : ""}" data-pal="${i}"><span class="k">${r.k}</span><span>${esc(r.n)}</span><span class="p">${esc(r.p)}</span></a></li>`).join("") || '<li style="padding:16px" class="muted">Aucun résultat.</li>';
  const s = document.querySelector("#pall a.sel"); if (s) s.scrollIntoView({ block: "nearest" }); }
function palOpen() { $("#pal").classList.add("open"); const q = $("#palq"); q.value = ""; palSel = 0; palRes = palItems(""); palDraw(); q.focus(); }
function palClose() { $("#pal").classList.remove("open"); }

/* ───── ENCYCLOPÉDIE : goûts, similarité, remplacements ───── */
const STAPLE_IDS = new Set(["sel", "poivre", "huile", "sucre", "beurre", "farine", "vinaigre", "l-huile-de-tournesol", "l-muscade"]);
function recTaste(r) { if (r._t) return r._t; const v = [0, 0, 0, 0, 0, 0, 0]; let w = 0;
  r.i.forEach(([id, q]) => { const x = byId[id]; if (!x || !x.p) return; const g = x.u === "pc" ? q * 50 : q, k = Math.sqrt(Math.max(g, 1)); w += k; x.p.forEach((a, j) => { v[j] += a * k; }); });
  r._t = v.map(a => w ? a / w : 0); return r._t; }
const cosine = (a, b) => { let d = 0, na = 0, nb = 0; a.forEach((x, i) => { d += x * b[i]; na += x * x; nb += x * x * 0 + b[i] * b[i]; }); return na && nb ? d / Math.sqrt(na * nb) : 0; };
const REGGRP = { sud: ["Occitanie", "Nouvelle-Aquitaine", "Provence-Alpes-Côte d'Azur"], montagne: ["Auvergne-Rhône-Alpes", "Bourgogne-Franche-Comté", "Grand Est"], nord: ["Bretagne", "Normandie", "Hauts-de-France", "Île-de-France", "Centre-Val de Loire"], monde: ["Italie", "Espagne", "Grèce", "Maroc", "Maghreb", "Liban", "Moyen-Orient", "Inde", "Mexique", "Hongrie", "Royaume-Uni", "Ukraine"] };
const REGEMO = { "Hauts-de-France": "🍺", "Normandie": "🍎", "Bretagne": "🥞", "Île-de-France": "🥖", "Grand Est": "🥨", "Bourgogne-Franche-Comté": "🍷", "Auvergne-Rhône-Alpes": "🧀", "Provence-Alpes-Côte d'Azur": "🌞", "Occitanie": "🍲", "Nouvelle-Aquitaine": "🦆", "Centre-Val de Loire": "🏰", "France": "🇫🇷", "Italie": "🇮🇹", "Espagne": "🇪🇸", "Grèce": "🇬🇷", "Maroc": "🇲🇦", "Maghreb": "🌍", "Liban": "🇱🇧", "Moyen-Orient": "🌍", "Inde": "🇮🇳", "Mexique": "🇲🇽", "Hongrie": "🇭🇺", "Japon": "🇯🇵", "Corée": "🇰🇷", "Thaïlande": "🇹🇭", "Vietnam": "🇻🇳", "Indonésie": "🇮🇩", "Malaisie": "🇲🇾", "Sri Lanka": "🇱🇰", "Turquie": "🇹🇷", "Égypte": "🇪🇬", "Tunisie": "🇹🇳", "Algérie": "🇩🇿", "Sénégal": "🇸🇳", "Nigeria": "🇳🇬", "Ghana": "🇬🇭", "Côte d'Ivoire": "🇨🇮", "Éthiopie": "🇪🇹", "Pérou": "🇵🇪", "Brésil": "🇧🇷", "Cuba": "🇨🇺", "Antilles": "🌴", "États-Unis": "🇺🇸", "Russie": "🇷🇺", "Pologne": "🇵🇱", "Suède": "🇸🇪", "Autriche": "🇦🇹", "Portugal": "🇵🇹", "Irlande": "🇮🇪", "Chine": "🇨🇳", "Royaume-Uni": "🇬🇧", "Ukraine": "🇺🇦" };
const REGLIST = () => { const m = {}; allRec().forEach(r => { if (r.reg) m[r.reg] = (m[r.reg] || 0) + 1; }); return Object.keys(m).sort((a, b) => m[b] - m[a]).map(k => [k, m[k]]); };
const FAM = (window.SUBS || []).map(f => f.ids);
const famOf = id => FAM.filter(f => f.includes(id));
function swaps(r) { const out = [];
  r.i.forEach(([id, q]) => { const x = byId[id]; if (!x) return; const fams = famOf(id); if (!fams.length) return;
    const alts = [...new Set(fams.flatMap(f => f).filter(a => a !== id && byId[a] && !r.i.some(([k]) => k === a)))].slice(0, 4);
    if (alts.length) out.push({ id, alts: alts.map(a => ({ id: a, d: lineCost(a, q) - lineCost(id, q) })) }); });
  return out.slice(0, 6); }
function similar(r, n) { const set = new Set(r.i.map(a => a[0])), t = recTaste(r);
  return allRec().filter(o => o.id !== r.id).map(o => { const s2 = new Set(o.i.map(a => a[0])); let inter = 0; set.forEach(k => { if (s2.has(k)) inter++; });
    const jac = inter / (set.size + s2.size - inter || 1); return [o, jac * .5 + cosine(t, recTaste(o)) * .5 + (o.cat === r.cat ? .08 : 0)]; }).sort((a, b) => b[1] - a[1]).slice(0, n).map(a => a[0]); }
const MOODT = { s: "Léger", p: "Plaisir", n: "" };
const moodOf = r => r.mood || (window.MOOD || {})[r.id] || "n";
function recExtras(r) {
  const fav = !!S.fav[r.id], rn = S.rn[r.id] || {}, sw = swaps(r), sim = similar(r, 4), reg = r.reg;
  return `${wikiBlockCard("r:" + r.id, r)}
  <div class="card" style="margin-bottom:22px"><div class="row" style="justify-content:space-between"><div class="lab">Mon carnet</div><button type="button" class="btn${fav ? " acc" : " ghost"} sm" data-act="fav" data-r="${r.id}">${fav ? "★ Enregistrée" : "☆ Enregistrer"}</button></div>
    <div class="row" style="margin:10px 0">${[1, 2, 3, 4, 5].map(n => `<button type="button" class="star${(rn.s || 0) >= n ? " on" : ""}" data-act="rate" data-r="${r.id}" data-n="${n}" aria-label="${n} sur 5">★</button>`).join("")}<span class="muted" style="font-size:13px">${rn.s ? rn.s + " / 5" : "Ma note"}</span></div>
    <textarea class="in" data-in="rnote" data-r="${r.id}" style="min-height:70px" placeholder="Mes remarques, variantes, ce que j'ai changé…">${esc(rn.n || "")}</textarea></div>
  ${sw.length ? `<div class="card" style="margin-bottom:22px"><div class="lab" style="margin-bottom:8px">Avec des produits similaires</div><p class="muted" style="font-size:13.5px;margin-bottom:10px">Des remplacements possibles, de la même famille. Le goût et le temps de cuisson peuvent changer : à ajuster.</p>${sw.map(s => `<div style="padding:8px 0;border-top:1px dotted var(--line)"><b>${esc(byId[s.id].n)}</b> <span class="muted">→</span> ${s.alts.map(a => `<span class="tag" title="${a.d >= 0 ? "+" : ""}${eur(a.d)}">${esc(byId[a.id].n)} <span class="mono">${a.d >= 0 ? "+" : "−"}${eur(Math.abs(a.d))}</span></span>`).join(" ")}</div>`).join("")}</div>` : ""}
  ${sim.length ? `<div class="sec" style="margin-top:0"><h2 style="font-size:22px;margin-bottom:12px">Dans le même esprit</h2><div class="grid gauto">${sim.map(recCard).join("")}</div></div>` : ""}`;
}
function wikiBlockCard(key, r) { const st = WK && WK[key]; const reg = r.reg;
  const geo = reg ? `<p style="margin-bottom:10px"><span class="tag acc">${REGEMO[reg] || "📍"} ${esc(reg)}</span> <button type="button" class="link" style="background:none;border:0;cursor:pointer;font-size:13px" data-act="goreg" data-v="${esc(reg)}">Autres plats de cette région</button></p>` : "";
  if (!st && !reg) return "";
  return `<div class="card" style="margin-bottom:22px"><div class="lab" style="margin-bottom:8px">Histoire et géographie</div>${geo}${st ? `${st.h ? `<p style="font-size:14.5px"><b>${esc(st.t)}.</b> ${esc(st.h)}</p><p class="muted" style="font-size:14px;margin-top:8px">${esc(st.e)}</p>` : `<p style="font-size:14.5px">${esc(st.e)}</p>`}<p class="muted" style="font-size:12px;margin-top:8px">Extraits de Wikipédia, licence CC BY-SA 4.0. <a class="link" href="https://fr.wikipedia.org/wiki/${encodeURIComponent(st.t.replace(/ /g, "_"))}" target="_blank" rel="noopener">Lire l'article</a></p>` : `<p class="muted" style="font-size:13.5px">Pas de texte Wikipédia pour ce plat. <a class="link" href="https://fr.wikipedia.org/w/index.php?search=${encodeURIComponent(r.n)}" target="_blank" rel="noopener">Chercher sur Wikipédia</a></p>`}</div>`; }

/* ───── Fiche légère (ingrédient de l'encyclopédie) ───── */
function vLight(x) {
  const used = allRec().filter(r => r.i.some(([id]) => id === x.id)), fr = freshness(x.id);
  const st = WK && WK["i:" + x.id], dd = (window.DIETF[x.id] || "");
  return `<div class="eyebrow"><a href="#fiches" class="link">Ingrédients</a><span>/</span><b>${esc(x.c)}</b></div>
  <div class="fiche-head"><div class="row" style="gap:18px;flex-wrap:nowrap"><div class="bigpic" style="--c:${COLOR(x.c)}">${EMO(x)}</div><div><h1 class="h1" style="margin-bottom:12px">${esc(x.n)}</h1><div class="row"><span class="tag">${esc(x.c)}</span>${dd.includes("A") ? '<span class="tag warn">Alcool</span>' : ""}<span class="tag ${fr.k}">${fr.t}</span></div></div></div>
  <div class="price"><div class="lab">Prix</div><div class="big">${eur(price(x.id))}</div><div class="muted mono" style="font-size:12px">${unitLabel(x)}</div></div></div>
  <div class="grid g2 sec"><div class="card"><div class="lab" style="margin-bottom:8px">Profil de goût</div><div class="radarwrap"><div>${radar(x.p, 220, true)}</div><div><p class="muted" style="font-size:13.5px">Profil estimé : de 0 à 5 sur chaque saveur.</p></div></div></div>
  <div class="card"><div class="lab" style="margin-bottom:8px">Mon prix</div><div class="field"><label for="px">Prix relevé (${unitLabel(x)})</label><input class="in pin" id="px" data-in="pp" data-id="${x.id}" inputmode="decimal" value="${String(price(x.id)).replace(".", ",")}"></div><p class="muted" style="font-size:13px;margin-top:10px">Le prix de départ est une estimation. Mets le tien : les recettes se recalculent.</p></div></div>
  ${st ? `<div class="card sec"><div class="lab" style="margin-bottom:8px">Histoire</div>${st.h ? `<p><b>${esc(st.t)}.</b> ${esc(st.h)}</p><p class="muted" style="margin-top:8px">${esc(st.e)}</p>` : `<p>${esc(st.e)}</p>`}<p class="muted" style="font-size:12px;margin-top:8px">Extraits de Wikipédia, licence CC BY-SA 4.0. <a class="link" href="https://fr.wikipedia.org/wiki/${encodeURIComponent(st.t.replace(/ /g, "_"))}" target="_blank" rel="noopener">Lire l'article</a></p></div>` : wikiBlock("i:" + x.id, "", x.n)}
  <div class="sec"><h2>Recettes avec cet ingrédient <small>${used.length}</small></h2>${used.length ? `<div class="grid gauto">${used.slice(0, 12).map(recCard).join("")}</div>` : '<div class="empty">Aucune recette pour l\'instant.</div>'}</div>`;
}

/* ───── DÉCOUVRIR : quiz, hasard, frigo ───── */
const QUIZ = [
  { q: "Un dimanche idéal à table, c'est…", o: [["Un brunch sucré", [3, 0, 0, 0, 0, 0, 2]], ["Un grand plat qui mijote", [0, 2, 0, 0, 3, 0, 2]], ["Une salade fraîche au citron", [0, 1, 3, 0, 0, 0, 0]], ["Un plateau de fromages", [0, 2, 0, 0, 2, 0, 3]]] },
  { q: "Le piment, c'est…", o: [["Non merci", [0, 0, 0, 0, 0, -2, 0]], ["Un peu, pour relever", [0, 0, 0, 0, 0, 2, 0]], ["Plus il y en a, mieux c'est", [0, 0, 0, 0, 0, 5, 0]]] },
  { q: "Le gras (beurre, crème, fromage)…", o: [["Je préfère léger", [0, 0, 1, 0, 0, 0, -2]], ["Comme il faut", [0, 0, 0, 0, 0, 0, 1]], ["Fondant, généreux", [0, 0, 0, 0, 0, 0, 4]]] },
  { q: "Ce qui te fait fondre…", o: [["Miel, caramel", [4, 0, 0, 0, 0, 0, 1]], ["Charcuterie, fumé", [0, 3, 0, 0, 3, 0, 2]], ["Champignon, parmesan", [0, 1, 0, 0, 4, 0, 1]], ["Citron, vinaigre", [0, 0, 4, 0, 0, 0, 0]], ["Chocolat noir, endive", [0, 0, 0, 3, 0, 0, 0]]] },
  { q: "Où as-tu envie de voyager à table ?", g: 1, o: [["Sud : Provence, Sud-Ouest", "sud"], ["Montagne : Alpes, Alsace, Bourgogne", "montagne"], ["Nord et Ouest : Bretagne, Normandie", "nord"], ["Le monde : Italie, Inde, Maghreb…", "monde"], ["Partout", ""]] },
  { q: "Combien de temps pour cuisiner ?", t: 1, o: [["30 min maximum", 30], ["1 h", 60], ["Je prends mon temps", 999]] },
  { q: "Budget par portion ?", b: 1, o: [["Moins de 1,50 €", 1.5], ["Moins de 3 €", 3], ["Peu importe", 999]] },
  { q: "Ce soir, tu es plutôt…", m: 1, o: [["Léger, frais", "s"], ["Plaisir, sans culpabilité", "p"], ["Les deux, surprends-moi", ""]] }
];
function quizResult() { const a = F.quiz.ans, t = [1, 1, 1, 1, 1, 1, 1]; let reg = "", maxt = 999, maxb = 999, mood = "";
  QUIZ.forEach((q, i) => { const c = q.o[a[i]]; if (!c) return; if (q.g) reg = c[1]; else if (q.t) maxt = c[1]; else if (q.b) maxb = c[1]; else if (q.m) mood = c[1]; else c[1].forEach((d, j) => { t[j] = Math.max(0, t[j] + d); }); });
  const dt = F.quiz.diet;
  return allRec().filter(r => (r.pt || 0) + (r.ct || 0) <= maxt && recPer(r) <= maxb && (!dt || recDiets(r).includes(dt))).map(r => {
    let s = cosine(recTaste(r), t); const why = [];
    if (reg && r.reg && REGGRP[reg] && REGGRP[reg].includes(r.reg)) { s += .15; why.push("de ta région de cœur : " + r.reg); }
    if (mood && moodOf(r) === mood) { s += .08; why.push(mood === "s" ? "léger" : "plaisir"); }
    const tv = recTaste(r), top = tv.map((v, j) => [v, j]).sort((x, y) => y[0] - x[0]).slice(0, 2).filter(x => x[0] > 1).map(x => AXES[x[1]].toLowerCase());
    if (top.length) why.unshift("goût " + top.join(" et ")); return [r, s, why]; }).sort((x, y) => y[1] - x[1]).slice(0, 8); }
function wpick(list, wf) { const w = list.map(wf), s = w.reduce((a, b) => a + b, 0); let x = Math.random() * s; for (let i = 0; i < list.length; i++) { x -= w[i]; if (x <= 0) return list[i]; } return list[0]; }
function surprise() { const f = F.sur; let l = allRec().filter(r => (!f.diet || recDiets(r).includes(f.diet)) && (!f.maxp || recPer(r) <= f.maxp) && (!f.reg || r.reg === f.reg) && (!f.cat || r.cat === f.cat));
  if (!l.length) { f.res = null; return; }
  const m = f.mood / 100; f.res = wpick(l, r => { const k = moodOf(r); return k === "s" ? 0.2 + 2.8 * (1 - m) : k === "p" ? 0.2 + 2.8 * m : 1; }).id; }
const FRIDGE_LIST = () => Object.values(byId).filter(x => !x.cat).sort((a, b) => a.n.localeCompare(b.n, "fr"));
function fridgeResult() { const have = F.fridge; if (!have.size) return [];
  return allRec().map(r => { const core = r.i.filter(([id]) => !STAPLE_IDS.has(id)); if (!core.length) return null; let ok = 0, near = 0; const miss = [];
    core.forEach(([id]) => { if (have.has(id)) ok++; else if (famOf(id).some(f => f.some(a => have.has(a)))) { near++; miss.push([id, 1]); } else miss.push([id, 0]); });
    return ok ? [r, (ok + near * .5) / core.length, ok, near, miss, core.length] : null; }).filter(Boolean).sort((a, b) => b[1] - a[1] || recPer(a[0]) - recPer(b[0])).slice(0, 12); }
/* ───── QUIZ CULTURE ───── */
function qzStart(id) {
  const all = window.QZ || []; let pool;
  if (id === "mix") pool = shuf(all.flatMap(t => t.q.map(q => [t.id, q]))).slice(0, 10);
  else { const t = all.find(x => x.id === id); pool = shuf(t.q.map(q => [t.id, q])); }
  F.qz = { id, list: pool.map(([tid, q]) => { const ord = shuf([0, 1, 2, 3]); return { t: tid, q: q[0], o: ord.map(i => q[1][i]), a: ord.indexOf(q[2]), x: q[3] }; }), i: 0, pick: null, score: 0, done: false };
}
function vQz() {
  const all = window.QZ || [], z = F.qz; S.qzb = S.qzb || {};
  if (!z) return `<p class="muted" style="max-width:62ch;margin-bottom:16px">${all.reduce((n, t) => n + t.q.length, 0)} questions, avec l'explication à chaque réponse. L'ordre des réponses change à chaque partie.</p>
    <div class="tiles dt"><button type="button" class="tile" style="--c:#F5C84B" data-act="qzstart" data-v="mix"><span class="te">🎲</span><b>Mix de 10 questions</b><span class="mono">tous les thèmes</span></button>${all.map(t => `<button type="button" class="tile" style="--c:#8591FF" data-act="qzstart" data-v="${t.id}"><span class="te">${t.e}</span><b>${esc(t.n)}</b><span class="mono">${t.q.length} questions${S.qzb[t.id] != null ? " · record " + S.qzb[t.id] + "/" + t.q.length : ""}</span></button>`).join("")}</div>`;
  if (z.done) { const n = z.list.length, p = z.score / n, msg = p === 1 ? "Sans faute !" : p >= .8 ? "Excellent." : p >= .5 ? "Pas mal, avec de quoi progresser." : "À retenter : les explications aident.";
    return `<div class="card" style="text-align:center;padding:28px"><div class="lab">Résultat</div><div class="big" style="font-size:54px;margin:8px 0">${z.score} / ${n}</div><p>${msg}</p><div class="row" style="justify-content:center;gap:10px;margin-top:14px"><button type="button" class="btn acc" data-act="qzstart" data-v="${z.id}">Rejouer</button><button type="button" class="btn ghost" data-act="qzquit">Autres quiz</button></div></div>`; }
  const q = z.list[z.i], th = all.find(t => t.id === q.t), ans = z.pick != null;
  return `<div class="row" style="justify-content:space-between;margin-bottom:10px"><span class="tag acc">${th.e} ${esc(th.n)}</span><span class="mono muted" style="font-size:12px">Question ${z.i + 1} / ${z.list.length} · score ${z.score}</span></div>
  <div class="gauge" style="margin-bottom:18px"><i style="width:${(z.i + (ans ? 1 : 0)) / z.list.length * 100}%"></i></div>
  <div class="card"><h2 style="margin:0 0 16px;font-size:24px">${esc(q.q)}</h2><div style="display:grid;gap:10px">${q.o.map((o, i) => { const good = ans && i === q.a, bad = ans && i === z.pick && i !== q.a;
    return `<button type="button" class="btn${good ? " acc" : ""}" ${ans ? "disabled" : ""} data-act="qzpick" data-v="${i}" style="text-align:left;justify-content:flex-start;${bad ? "border-color:var(--bad);color:var(--bad)" : ""}${good ? "" : ans ? ";opacity:.7" : ""}">${good ? "✓ " : bad ? "✗ " : ""}${esc(o)}</button>`; }).join("")}</div>
  ${ans ? `<div class="note ${z.pick === q.a ? "safe" : ""}" style="margin-top:16px"><div><div class="lab" style="margin-bottom:4px">${z.pick === q.a ? "Bonne réponse" : "Pas tout à fait"}</div><p>${esc(q.x)}</p></div></div><div style="margin-top:14px"><button type="button" class="btn acc" data-act="qznext">${z.i + 1 >= z.list.length ? "Voir le résultat" : "Question suivante"}</button></div>` : ""}</div>
  <p style="margin-top:12px"><button type="button" class="link" style="background:none;border:0;cursor:pointer" data-act="qzquit">Quitter le quiz</button></p>`;
}


/* ───── QUIZ DE CULTURE ───── */
const KQ_HAND = [
  ["hyg", "Combien de temps un plat cuit peut-il rester à température ambiante, au maximum ?", ["2 heures", "6 heures", "Toute une nuit", "24 heures"], 0, "Au-delà de 2 heures (1 heure en pleine chaleur), les bactéries se multiplient vite : on refroidit et on met au frais."],
  ["hyg", "Faut-il laver le poulet cru avant de le cuire ?", ["Non, ça éclabousse des bactéries", "Oui, toujours", "Seulement avec du vinaigre", "Oui, à l'eau très chaude"], 0, "Le lavage disperse les bactéries (salmonelles, campylobacter) dans la cuisine. La cuisson à cœur suffit."],
  ["hyg", "Que signifie DLC sur un emballage ?", ["Date limite de consommation, à respecter", "Date limite de congélation", "Date de lancement commercial", "Date de bonne conservation, indicative"], 0, "La DLC concerne les produits très périssables : après, on ne consomme plus. La DDM (ex-DLUO) est indicative."],
  ["hyg", "Quel aliment ne doit pas être donné aux bébés de moins de 1 an ?", ["Le miel", "La compote de pomme", "Le riz", "La carotte cuite"], 0, "Le miel peut contenir des spores de botulisme, dangereuses pour les nourrissons."],
  ["hyg", "Comment décongeler de la viande en sécurité ?", ["Au réfrigérateur", "Sur le plan de travail toute la journée", "Dans de l'eau tiède", "On peut la recongeler après"], 0, "Au frigo, la température reste basse. On ne recongèle pas un produit décongelé cru."],
  ["hyg", "Combien de fois peut-on réchauffer un plat cuisiné ?", ["Une seule", "Trois fois", "À volonté", "Deux fois le même jour"], 0, "Chaque cycle de refroidissement et réchauffage favorise les bactéries : on réchauffe une fois, à cœur."],
  ["hyg", "Quel risque pour le riz cuit laissé longtemps à l'air libre ?", ["Bacillus cereus", "Aucun", "Il durcit seulement", "Il perd ses vitamines uniquement"], 0, "Les spores de Bacillus cereus survivent à la cuisson et produisent une toxine si le riz reste tiède."],
  ["hyg", "Quel œuf éviter cru pour une femme enceinte ?", ["Tous", "Seulement les œufs bruns", "Seulement les œufs de caille", "Aucun"], 0, "Les œufs crus ou peu cuits (mayonnaise, mousse) exposent aux salmonelles."],
  ["cul", "Qui a popularisé la pomme de terre en France à la fin du XVIIIe siècle ?", ["Parmentier", "Escoffier", "Carême", "Vatel"], 0, "Antoine-Augustin Parmentier a fait connaître les usages alimentaires de la pomme de terre."],
  ["cul", "Quel est le plus célèbre recueil de recettes romain ?", ["De re coquinaria (Apicius)", "Le Viandier", "L'Odyssée", "Les Géorgiques"], 0, "Le recueil attribué à Apicius rassemble des recettes romaines (IVe-Ve siècle)."],
  ["cul", "Le Viandier est attribué à…", ["Taillevent", "La Varenne", "Brillat-Savarin", "Platina"], 0, "Le Viandier est un livre de cuisine du XIVe siècle attribué à Taillevent."],
  ["cul", "Les tablettes de Yale, plus anciennes recettes connues, datent d'environ…", ["1750 av. J.-C.", "300 av. J.-C.", "500 apr. J.-C.", "1200 apr. J.-C."], 0, "Elles sont babyloniennes et ont été étudiées par Jean Bottéro."],
  ["cul", "Quel est le premier fromage à avoir obtenu une appellation d'origine en France ?", ["Le Roquefort (1925)", "Le Camembert", "Le Comté", "Le Brie"], 0, "Le Roquefort est le premier fromage protégé par une appellation, en 1925."],
  ["cul", "Qui a décrit le cinquième goût, l'umami, en 1908 ?", ["Kikunae Ikeda", "Auguste Escoffier", "Jean Bottéro", "Louis Pasteur"], 0, "Le chimiste japonais Kikunae Ikeda isole le goût umami à partir du kombu."],
  ["cul", "Combien de goûts de base reconnaît-on en général ?", ["5 : sucré, salé, acide, amer, umami", "3", "7", "10"], 0, "Cinq goûts de base sont admis : sucré, salé, acide, amer et umami."],
  ["cul", "Quelle épice est généralement la plus chère au poids ?", ["Le safran", "Le poivre", "La cannelle", "Le curcuma"], 0, "Le safran vient des stigmates du crocus, récoltés à la main."],
  ["cul", "Qui a écrit « La Physiologie du goût » (1825) ?", ["Brillat-Savarin", "Carême", "Taillevent", "Colette"], 0, "Jean Anthelme Brillat-Savarin, magistrat gastronome, auteur de ce classique."],
  ["cul", "Qu'est-ce que la « mise en place » en cuisine ?", ["Tout préparer avant de cuisiner", "Dresser l'assiette", "Nettoyer en fin de service", "Le menu du jour"], 0, "C'est la préparation et l'organisation des ingrédients et des outils avant de commencer."],
  ["cul", "D'où le mot « sandwich » tire-t-il son nom, selon la tradition ?", ["Un lord anglais, comte de Sandwich", "Une ville italienne", "Un cuisinier français", "Un fleuve"], 0, "La tradition l'attribue à John Montagu, comte de Sandwich (XVIIIe siècle)."],
  ["cul", "Quelle céréale était la base du pain et de la bière en Mésopotamie ?", ["L'orge", "Le maïs", "Le riz", "Le sarrasin"], 0, "L'orge et le blé amidonnier dominent les sociétés de Mésopotamie."],
  ["cul", "Quel pain plat remonte à environ 14 400 ans, selon des fouilles en Jordanie ?", ["Un pain de céréales sauvages cuit sur braises", "Une baguette", "Un pain au levain", "Un pain de seigle"], 0, "Les restes de Shubayqa 1 sont le plus ancien pain connu, antérieurs à l'agriculture."],
  ["cul", "Dans la cuisine romaine, que remplace l'asa foetida ?", ["Le laser (silphium)", "Le poivre", "Le garum", "Le vin cuit"], 0, "Apicius la cite comme substitut du silphium, devenu rare."],
  ["cul", "Que désigne le « garum » ?", ["Une sauce de poissons fermentés", "Un vin épicé", "Un fromage de brebis", "Un pain d'orge"], 0, "Le garum, ou liquamen, est la sauce de poisson emblématique de la cuisine romaine."],
  ["cul", "Dans quel livre apparaît la première trace de « bouquet garni » en France, selon la tradition ?", ["Le Cuisinier françois de La Varenne (1651)", "Le Viandier (XIVe s.)", "L'Encyclopédie (1751)", "Le Guide culinaire (1903)"], 0, "La cuisine de La Varenne fixe plusieurs bases classiques, dont le bouquet garni et le roux."],
  ["cul", "Qui est l'auteur du « Guide culinaire » (1903) ?", ["Auguste Escoffier", "Marie-Antoine Carême", "Paul Bocuse", "Taillevent"], 0, "Escoffier codifie la cuisine classique et organise la brigade."],
];
const KQ_CATS = [["mix", "Un peu de tout"], ["hist", "Histoire des aliments"], ["reg", "Régions"], ["epo", "Époques"], ["sai", "Saisons"], ["hyg", "Hygiène"], ["cul", "Culture"]];
function shuf(a) { const b = a.slice(); for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; }
function mkQ(q, good, bad, e) { const o = shuf([good].concat(shuf(bad).slice(0, 3))); return { q, o, a: o.indexOf(good), e }; }
function kqGen(cat) {
  const out = [], hi = AR.IN, eras = AR.ERAS.map(e => e.n);
  if (cat === "hist" || cat === "mix") {
    shuf(hi).slice(0, cat === "mix" ? 3 : 8).forEach(x => out.push(mkQ(`Pour « ${x.n} », quelle époque marque son arrivée en Europe ?`, eras[x.i], eras.filter((_, j) => j !== x.i), x.note)));
    shuf(hi.filter(x => x.subs.length)).slice(0, cat === "mix" ? 2 : 5).forEach(x => { const pool = hi.filter(y => y !== x).flatMap(y => y.subs).filter(s => !x.subs.includes(s)); out.push(mkQ(`Avant son arrivée ou sa diffusion, par quoi pouvait-on remplacer « ${x.n} » ?`, x.subs[0], pool, x.note)); });
  }
  const rs = allRec();
  if (cat === "reg" || cat === "mix") {
    const rl = REGLIST().map(a => a[0]), pr = shuf(rs.filter(r => r.reg && r.reg !== "France" && rl.includes(r.reg)));
    pr.slice(0, cat === "mix" ? 2 : 8).forEach(r => out.push(mkQ(`D'où vient « ${r.n} » ?`, r.reg, rl.filter(x => x !== r.reg), (r.o || "").slice(0, 220))));
  }
  if (cat === "epo" || cat === "mix") {
    shuf(rs.filter(r => r.per)).slice(0, cat === "mix" ? 2 : 8).forEach(r => out.push(mkQ(`À quelle époque rattache-t-on « ${r.n} » ?`, r.per, eras.filter(x => x !== r.per), (r.o || "").slice(0, 220) + (r.tier ? " (" + TIERN[r.tier][0].toLowerCase() + ")" : ""))));
  }
  if (cat === "sai" || cat === "mix") {
    const mo = MF[new Date().getMonth()], yes = ING.filter(x => x.m !== "*" && inSeason(x.m)), no = ING.filter(x => x.m !== "*" && !inSeason(x.m));
    for (let k = 0; k < (cat === "mix" ? 1 : 6); k++) { if (!yes.length || no.length < 3) break; const g = yes[Math.floor(Math.random() * yes.length)]; out.push(mkQ(`Lequel de ces produits est de saison en ${mo} ?`, g.n, no.map(x => x.n), g.n + " : saison en France d'après les fiches de l'appli.")); }
  }
  KQ_HAND.filter(h => cat === "mix" || h[0] === cat).forEach(h => { const good = h[2][h[3]]; out.push(mkQ(h[1], good, h[2].filter((_, i) => i !== h[3]), h[4])); });
  return shuf(out).slice(0, cat === "mix" ? 12 : 10);
}
function vKQuiz() {
  const k = F.kq || (F.kq = { cat: "mix", deck: null, i: 0, sel: -1, sc: 0 });
  const head2 = `<div class="chips" style="margin-bottom:16px">${KQ_CATS.map(c => `<button type="button" class="chip${k.cat === c[0] ? " on" : ""}" data-act="kqcat" data-v="${c[0]}">${c[1]}</button>`).join("")}</div>`;
  if (!k.deck) return head2 + `<div class="card"><h2 style="margin:0 0 8px">${KQ_CATS.find(c => c[0] === k.cat)[1]}</h2><p class="muted">Dix à douze questions tirées de l'appli : dates d'arrivée des aliments, régions, époques, saisons, hygiène et culture culinaire. Chaque réponse est expliquée.</p><button type="button" class="btn acc" data-act="kqstart">Commencer</button></div>`;
  if (k.i >= k.deck.length) return head2 + `<div class="card"><div class="lab">Résultat</div><div class="big" style="margin:8px 0">${k.sc} / ${k.deck.length}</div><p class="muted">${k.sc >= k.deck.length * .8 ? "Excellent. Tu peux passer à l'archéologie expérimentale." : k.sc >= k.deck.length * .5 ? "Bien joué. Les explications t'ont peut-être appris deux ou trois choses." : "Rien de grave : refais un tour, les questions changent."}</p><button type="button" class="btn acc" data-act="kqstart">Rejouer</button></div>`;
  const q = k.deck[k.i], done = k.sel >= 0;
  return head2 + `<div class="card"><div class="row" style="justify-content:space-between"><span class="lab">Question ${k.i + 1} sur ${k.deck.length}</span><span class="lab">Score ${k.sc}</span></div><h2 style="font-size:26px;margin:14px 0 16px">${esc(q.q)}</h2>
  <div class="qopts">${q.o.map((o, j) => `<button type="button" class="qopt" data-act="kqans" data-j="${j}"${done ? " disabled" : ""} style="${done ? (j === q.a ? "border-color:var(--good);background:var(--good-bg);color:var(--ink)" : j === k.sel ? "border-color:var(--bad);background:var(--bad-bg);color:var(--ink)" : "opacity:.6") : ""}">${esc(o)}</button>`).join("")}</div>
  ${done ? `<div class="note ${k.sel === q.a ? "safe" : ""}" style="margin-top:14px"><div><div class="lab" style="margin-bottom:4px">${k.sel === q.a ? "Bonne réponse" : "Pas tout à fait"}</div><p style="margin:0">${esc(q.e)}</p></div></div><div style="margin-top:14px"><button type="button" class="btn acc" data-act="kqnext">${k.i + 1 >= k.deck.length ? "Voir le score" : "Question suivante"}</button></div>` : ""}</div>`;
}
function vDecouvrir() {
  const tab = F.dtab, tabs = [["quiz", "🎯 Quiz de goûts"], ["hasard", "🎲 Au hasard"], ["monde", "🧭 Tour de France"], ["kquiz", "📚 Quiz express"], ["culture", "🧠 Quiz culture"], ["frigo", "🧊 Mon frigo"]];
  let body = "";
  if (tab === "culture") body = vQz(); else if (tab === "quiz") { const q = F.quiz;
    if (q.done) { const res = quizResult();
      body = `<div class="card" style="margin-bottom:18px"><div class="lab" style="margin-bottom:6px">Ton profil</div><div class="radarwrap"><div>${radar((function () { const t = [0, 0, 0, 0, 0, 0, 0]; res.slice(0, 5).forEach(([r]) => recTaste(r).forEach((v, j) => { t[j] += v / 5; })); return t.map(v => Math.round(v * 10) / 10); })(), 220, true)}</div><div><p>Voici les recettes qui collent le plus à tes réponses. Plus la carte est en haut, plus elle te ressemble.</p><div class="row" style="margin-top:12px"><button type="button" class="btn ghost sm" data-act="qreset">Refaire le quiz</button></div></div></div></div>
      ${res.length ? `<div class="grid gauto">${res.map(([r, s, why]) => `<div>${recCard(r)}<p class="muted" style="font-size:12.5px;margin:6px 4px 0">${esc(why.join(" · "))}</p></div>`).join("")}</div>` : '<div class="empty">Aucune recette avec ces contraintes. Essaie un budget ou un temps plus large.</div>'}`;
    } else { const i = q.step, qq = QUIZ[i];
      body = `<div class="card"><div class="row" style="justify-content:space-between"><span class="lab">Question ${i + 1} sur ${QUIZ.length}</span><div class="gauge" style="width:140px"><i style="width:${i / QUIZ.length * 100}%"></i></div></div><h2 style="font-size:28px;margin:14px 0 16px">${esc(qq.q)}</h2><div class="qopts">${qq.o.map((o, j) => `<button type="button" class="qopt" data-act="qans" data-j="${j}">${esc(o[0])}</button>`).join("")}</div>
      ${i === 0 ? `<div class="row" style="margin-top:18px"><span class="lab">Un régime ?</span><select class="in" data-in="qdiet" style="max-width:220px"><option value="">Aucun</option>${DIETS.map(d => `<option value="${d.id}"${q.diet === d.id ? " selected" : ""}>${esc(d.n)}</option>`).join("")}</select></div>` : ""}
      ${i > 0 ? `<div style="margin-top:14px"><button type="button" class="btn ghost sm" data-act="qback">← Retour</button></div>` : ""}</div>`; }
  } else if (tab === "kquiz") { body = vKQuiz();
  } else if (tab === "hasard") { const f = F.sur, r = f.res && recById(f.res);
    body = `<div class="card" style="margin-bottom:18px"><div class="grid g2"><div class="field"><label>Curseur : léger ↔ plaisir</label><input type="range" min="0" max="100" value="${f.mood}" data-in="smood" aria-label="Léger ou plaisir"><div class="row" style="justify-content:space-between"><span class="muted" style="font-size:12.5px">🥗 Sain</span><span class="muted" style="font-size:12.5px">🍰 Pas du tout sain</span></div></div>
      <div class="field"><label for="sd">Régime</label><select class="in" id="sd" data-in="sdiet"><option value="">Tous</option>${DIETS.map(d => `<option value="${d.id}"${f.diet === d.id ? " selected" : ""}>${esc(d.n)}</option>`).join("")}</select></div>
      <div class="field"><label for="sp">Prix max par portion</label><select class="in" id="sp" data-in="smax">${[[0, "Sans limite"], [1.5, "1,50 €"], [3, "3 €"], [5, "5 €"]].map(a => `<option value="${a[0]}"${f.maxp === a[0] ? " selected" : ""}>${a[1]}</option>`).join("")}</select></div>
      <div class="field"><label for="sr">Région</label><select class="in" id="sr" data-in="sreg"><option value="">Partout</option>${REGLIST().map(a => `<option${f.reg === a[0] ? " selected" : ""}>${esc(a[0])}</option>`).join("")}</select></div></div>
      <div class="row" style="margin-top:14px"><button type="button" class="btn acc" data-act="spin">🎲 Tire au sort</button><button type="button" class="btn ghost" data-act="spinmenu">Menu de la semaine au hasard</button></div></div>
    ${r ? `<div class="grid gauto">${recCard(r)}</div><p class="muted" style="margin-top:10px;font-size:13.5px">${esc(r.o || "")}</p>` : f.res === null && f.spun ? '<div class="empty">Rien ne correspond à ces filtres.</div>' : ""}`;
  } else if (tab === "monde") { const rg = REGLIST(), cur = F.sur.world;
    body = `<div class="row" style="margin-bottom:14px"><button type="button" class="btn acc" data-act="spinworld">🧭 Roulette : où mange-t-on ?</button></div>
    <div class="tiles">${rg.map(([k, n]) => `<button type="button" class="tile${cur === k ? " sel" : ""}" style="--c:#F5C84B" data-act="goreg" data-v="${esc(k)}"><span class="te">${REGEMO[k] || "📍"}</span><b>${esc(k)}</b><span class="mono">${n} plat${n > 1 ? "s" : ""}</span></button>`).join("")}</div>
    ${cur ? `<div class="sec"><h2>${REGEMO[cur] || ""} ${esc(cur)}</h2><div class="grid gauto">${allRec().filter(r => r.reg === cur).map(recCard).join("")}</div></div>` : ""}`;
  } else { const have = F.fridge, res = fridgeResult(), opts = FRIDGE_LIST();
    body = `<div class="card" style="margin-bottom:18px"><div class="row"><input class="in" list="fl" data-in="fadd" placeholder="Ajoute ce que tu as : tape un ingrédient" style="max-width:340px"><datalist id="fl">${opts.map(x => `<option value="${esc(x.n)}">`).join("")}</datalist><button type="button" class="btn ghost sm" data-act="fclear">Vider</button></div>
      <div class="chips" style="margin-top:12px">${[...have].map(id => `<button type="button" class="chip on" data-act="fdel" data-id="${esc(id)}">${esc(byId[id].n)} ×</button>`).join("") || '<span class="muted">Rien pour l\'instant. Sel, poivre, huile, farine, beurre, sucre et vinaigre sont considérés comme toujours là.</span>'}</div></div>
    ${res.length ? `<div class="grid gauto">${res.map(([r, s, ok, near, miss, n]) => `<div>${recCard(r)}<p style="font-size:13px;margin:6px 4px 0"><b>${ok}/${n}</b> ingrédients${near ? " · " + near + " à remplacer par du similaire" : ""}</p>${miss.length ? `<p class="muted" style="font-size:12.5px;margin:2px 4px 0">Manque : ${miss.slice(0, 5).map(m => esc(byId[m[0]].n) + (m[1] ? " (~)" : "")).join(", ")}</p>` : '<p class="muted" style="font-size:12.5px;margin:2px 4px 0">Tu as tout.</p>'}</div>`).join("")}</div>` : have.size ? '<div class="empty">Aucune recette ne contient ça. Ajoute d\'autres ingrédients.</div>' : ""}`; }
  return head("04", "Découvrir", "Ce soir, on mange quoi ?", "Un quiz de goûts, des quiz de culture culinaire, du hasard, un tour de France et un frigo à vider.") +
    `<div class="chips" style="margin-bottom:18px">${tabs.map(t => `<button type="button" class="chip${tab === t[0] ? " on" : ""}" data-act="dtab" data-v="${t[0]}">${t[1]}</button>`).join("")}</div>` + body;
}

/* ───── CARNET ───── */
function vCarnet() {
  const tab = F.ntab, favs = allRec().filter(r => S.fav[r.id]), notes = S.notes.filter(n => tab === "tout" || n.k === tab), d = F.nd;
  const KIND = { note: "📝 Note", idee: "💡 Idée", suggestion: "✨ Suggestion", course: "🛒 Courses", plaisir: "😈 Plaisir coupable" };
  return head("05", "Carnet", "Mon carnet", "Tes recettes enregistrées, tes idées, tes envies. Tout reste sur cet appareil.") +
  `<div class="sec" style="margin-top:0"><h2>Recettes enregistrées <small>${favs.length}</small></h2>${favs.length ? `<div class="grid gauto">${favs.map(recCard).join("")}</div>` : '<div class="empty">Ouvre une recette et appuie sur « Enregistrer ».</div>'}</div>
  <div class="sec"><h2>Notes et idées <small>${S.notes.length}</small></h2>
  <div class="card"><div class="grid g2"><div class="field"><label for="nt">Titre</label><input class="in" id="nt" data-in="nt" value="${esc(d.t)}" placeholder="Ex. Tester un cassoulet végétarien"></div><div class="field"><label for="nk">Type</label><select class="in" id="nk" data-in="nk">${Object.keys(KIND).map(k => `<option value="${k}"${d.k === k ? " selected" : ""}>${KIND[k]}</option>`).join("")}</select></div></div>
  <div class="field" style="margin-top:12px"><label for="nx">Texte</label><textarea class="in" id="nx" data-in="nx" placeholder="Ce que tu veux garder : une idée, une liste de courses, un accord…">${esc(d.x)}</textarea></div>
  <div class="row" style="margin-top:12px"><button type="button" class="btn acc" data-act="nsave">Enregistrer</button><button type="button" class="btn ghost" data-act="ncopy">Copier tout le carnet</button></div></div>
  <div class="chips" style="margin:16px 0">${[["tout", "Tout"]].concat(Object.keys(KIND).map(k => [k, KIND[k]])).map(t => `<button type="button" class="chip${tab === t[0] ? " on" : ""}" data-act="ntab" data-v="${t[0]}">${t[1]}</button>`).join("")}</div>
  ${notes.length ? `<div class="grid gauto">${notes.map(n => `<div class="card note-c"><div class="row" style="justify-content:space-between"><span class="tag">${KIND[n.k] || n.k}</span><span class="muted mono" style="font-size:11px">${esc(n.d)}</span></div><h3 style="font-size:19px;margin:8px 0 4px">${esc(n.t || "Sans titre")}</h3><p style="font-size:14px;white-space:pre-wrap">${esc(n.x)}</p><div style="margin-top:10px"><button type="button" class="btn ghost sm" data-act="ndel" data-id="${esc(n.id)}">Supprimer</button></div></div>`).join("")}</div>` : '<div class="empty">Aucune note dans cette catégorie.</div>'}</div>`;
}

/* ───── événements ───── */
function resUpdate() { const r = route().k; const el = $("#res"); if (!el) return; el.innerHTML = (r === "catalogue" || r === "repertoire") ? catRes() : r === "fiches" ? repList() : r === "recettes" ? recList() : r === "plats" ? platList() : r === "assistant" || r === "courses" ? "" : pList().map(pRow).join("") || '<tr><td colspan="7"><div class="empty" style="border:0">Rien à afficher.</div></td></tr>'; }
document.addEventListener("click", e => {
  const pa = e.target.closest("[data-pal]"); if (pa) { const it = palRes[+pa.dataset.pal]; if (it) { if (it.e != null) { F.atab = "frise"; F.aera = it.e; } else if (it.a) { F.atab = "aliments"; F.aq = it.a; } else if (it.k === "Introuvable") F.atab = "subs"; } palClose(); render(true); return; }
  if (e.target.id === "pal") { palClose(); return; }
  if (e.target.closest("#openpal")) { palOpen(); return; }
  const t = e.target.closest("[data-act]"); if (!t) return; const a = t.dataset.act, d = t.dataset;
  if (a === "openpal") return palOpen();
  if (window.NZ_ACTS && window.NZ_ACTS[a]) return window.NZ_ACTS[a](d, t, e);
  if (a === "nopork") { S.nopork = !noPork(); save(); render(true); return; }
  if (a === "cstore") { const el = $("[data-in=ccity]"); if (el) F.crs.city = el.value; return cChooseStore(); }
  if (a === "cpick") return cSetStore(+d.v);
  if (a === "cprices") return cPrices();
  if (a === "cuse") return cUsePrices();
  if (a === "cfree") { const el = $("[data-in=cq]"); if (el) F.crs.q = el.value; return cFree(); }
  if (a === "cfadd") { const p = F.crs.qres && F.crs.qres[+d.v]; if (p) { const e = F.crs.free.find(f => f.gtin === p.gtin); if (e) e.qty++; else F.crs.free.push({ gtin: p.gtin, name: p.name, price: p.price, qty: 1 }); render(true); } return; }
  if (a === "cfdel") { F.crs.free.splice(+d.v, 1); return render(true); }
  if (a === "cadd") return cAdd();
  if (a === "asgo") { const el = $("[data-in=asq]"); if (el) F.asq = el.value; return assistGo(); }
  if (a === "asai") return assistAI();
  if (a === "tk") { F.tk = d.v; F.treg = ""; F.tshow = 48; return render(true); }
  if (a === "treg") { F.treg = d.v; F.tshow = 48; return render(true); }
  if (a === "tmore") { F.tshow += 48; return resUpdate(); }
  if (a === "rmore") { F.rshow += 48; return resUpdate(); }
  if (a === "rper") { F.rper = d.v; F.rshow = 48; return render(true); }
  if (a === "rreg") { F.rreg = d.v; F.rshow = 48; return render(true); }
  if (a === "more") { let m = document.getElementById("moresheet"); if (m) { m.remove(); return; } m = document.createElement("div"); m.id = "moresheet"; m.innerHTML = `<div class="mback" data-act="moreclose"></div><div class="msheet"><div class="mgrid">${PAGES.filter(p => !["accueil", "recettes", "liste", "repertoire"].includes(p[0])).map(p => `<a href="#${p[0]}" data-act="moreclose"><span class="n">${NAVEMO[p[0]]}</span>${p[2]}</a>`).join("")}<button type="button" data-act="openpal"><span class="n">${NAVEMO.search}</span>Chercher</button></div></div>`; document.body.appendChild(m); return; }
  if (a === "moreclose") { const m = document.getElementById("moresheet"); if (m) m.remove(); return; }
  if (a === "sdisc") { F.sdisc = d.v; return render(true); }
  if (a === "smom") { F.smom = d.v; return render(true); }
  if (a === "rsortb") { F.rsort = d.v; F.rshow = 48; return render(true); }
  if (a === "rfilt") { F.rfilt = !(F.rfilt === undefined ? innerWidth > 760 : F.rfilt); return render(true); }
  if (a === "rreset") { F.rdiet = ""; F.rper = ""; F.rreg = ""; F.rmood = ""; F.rshow = 48; return render(true); }
  if (a === "rrand") { const l = recFiltered(); if (l.length) location.hash = "#recette-" + l[Math.floor(Math.random() * l.length)].id; return; }
  if (a === "rmood") { F.rmood = d.v; F.rshow = 48; return render(true); }
  if (a === "goreg") { F.rreg = d.v; F.rshow = 48; location.hash = "recettes"; return; }
  if (a === "fav") { S.fav[d.r] ? delete S.fav[d.r] : (S.fav[d.r] = 1); save(); return render(true); }
  if (a === "rate") { const o = S.rn[d.r] || (S.rn[d.r] = {}); o.s = o.s === +d.n ? 0 : +d.n; save(); return render(true); }
  if (a === "qzstart") { qzStart(d.v); return render(true); }
  if (a === "qzquit") { F.qz = null; return render(true); }
  if (a === "qzpick") { const z = F.qz; if (z && z.pick == null) { z.pick = +d.v; if (z.pick === z.list[z.i].a) z.score++; render(true); } return; }
  if (a === "qznext") { const z = F.qz; if (z.i + 1 >= z.list.length) { z.done = true; if (z.id !== "mix") { S.qzb = S.qzb || {}; if (S.qzb[z.id] == null || z.score > S.qzb[z.id]) S.qzb[z.id] = z.score; save(); } } else { z.i++; z.pick = null; } return render(true); }
  if (a === "dtab") { F.dtab = d.v; return render(true); }
  if (a === "qans") { const q = F.quiz; q.ans[q.step] = +d.j; if (q.step + 1 >= QUIZ.length) q.done = true; else q.step++; return render(true); }
  if (a === "qback") { if (F.quiz.step > 0) F.quiz.step--; return render(true); }
  if (a === "qreset") { F.quiz = { step: 0, ans: [], done: false, diet: F.quiz.diet }; return render(true); }
  if (a === "spin") { F.sur.spun = true; surprise(); return render(true); }
  if (a === "spinmenu") { propose(); location.hash = "budget"; return; }
  if (a === "spinworld") { const rg = REGLIST(); F.sur.world = rg[Math.floor(Math.random() * rg.length)][0]; return render(true); }
  if (a === "fdel") { F.fridge.delete(d.id); return render(true); }
  if (a === "fclear") { F.fridge.clear(); return render(true); }
  if (a === "ntab") { F.ntab = d.v; return render(true); }
  if (a === "nsave") { const n = F.nd; if (!n.t.trim() && !n.x.trim()) return toast("Écris au moins un titre ou un texte."); S.notes.unshift({ id: "n" + Date.now(), t: n.t.trim(), x: n.x.trim(), k: n.k, d: today() }); F.nd = { t: "", x: "", k: n.k }; save(); toast("Enregistré dans le carnet."); return render(true); }
  if (a === "ndel") { S.notes = S.notes.filter(n => n.id !== d.id); save(); return render(true); }
  if (a === "ncopy") return copy(S.notes.map(n => "[" + n.k + "] " + n.t + (n.x ? "\n" + n.x : "")).join("\n\n") + "\n\nRecettes enregistrées : " + allRec().filter(r => S.fav[r.id]).map(r => r.n).join(", "), "Carnet copié.");
  if (a === "tanalyze") return analyzeTool();
  if (a === "tdel") { if (t.dataset.sure !== "1") { t.dataset.sure = "1"; t.textContent = "Confirmer"; return; } S.tools = S.tools.filter(x => x.id !== d.id); save(); return render(true); }
  if (a === "advise") return adviseCooking(d.r);
  if (a === "wiki") return wikiFetch(d.k, d.q, d.n);
  if (a === "updrun") return updRun();
  if (a === "updck") { F.upd[+d.i].ok = t.checked; return; }
  if (a === "updclear") { F.upd = null; F.updMsg = ""; return render(true); }
  if (a === "updapply") { let n = 0; (F.upd || []).forEach(x => { if (x.ok) { setPrice(x.id, String(x.v)); n++; } }); F.upd = null; F.updMsg = n + " prix mis à jour."; save(); toast(n + " prix mis à jour."); return render(true); }
  if (a === "dinstall") { DESK.install.request().then(async () => { try { DSTATE = await DESK.install.state(); } catch (e) {} render(true); }).catch(() => toast("Installation annulée.")); return; }
  if (a === "dopen") { DESK.install.open().catch(() => toast("Impossible d'ouvrir l'appli.")); return; }
  if (a === "shop") { F.checked[d.id] = t.checked; return render(true); }
  if (a === "tick") return t.classList.toggle("done");
  if (a === "cg") { F.cg = d.v; F.cshow = 90; F.cfold = d.v !== "Tous"; return render(true); } if (a === "cl") { F.cl = d.v; F.cshow = 90; F.cfold = !!d.v; return render(true); }
  if (a === "cftoggle") { F.cfold = !F.cfold; return render(true); }
  if (a === "cvar" || a === "cseason" || a === "cveg" || a === "cvegan") { F[a] = !F[a]; F.cshow = 90; return render(true); }
  if (a === "cmoreall") { F.cshow = 99999; return render(true); }
  if (a === "cmore") { F.cshow += 90; return resUpdate(); }
  if (a === "fcat") { F.fcat = d.v; return render(true); } if (a === "fseason") { F.fseason = !F.fseason; return render(true); }
  if (a === "rcat") { F.rcat = d.v; return render(true); } if (a === "kqcat") { F.kq = { cat: d.v, deck: null, i: 0, sel: -1, sc: 0 }; return render(true); } if (a === "kqstart") { const k = F.kq || (F.kq = { cat: "mix" }); k.deck = kqGen(k.cat); k.i = 0; k.sel = -1; k.sc = 0; return render(true); } if (a === "kqans") { const k = F.kq; if (k.sel >= 0) return; k.sel = +d.j; if (k.sel === k.deck[k.i].a) k.sc++; return render(true); } if (a === "kqnext") { const k = F.kq; k.i++; k.sel = -1; return render(true); }
  if (a === "atab") { F.atab = d.v; return render(true); } if (a === "aera") { F.aera = +d.v; return render(true); } if (a === "atier") { F.atier = d.v; return render(true); } if (a === "atgo") { F.atab = "frise"; F.aera = AR.ERAIDX[d.v] || 0; return; } if (a === "gogrp") { F.cg = d.v; F.cl = ""; F.cq = ""; F.cshow = 90; location.hash = "repertoire"; return; } if (a === "gocat") { F.fcat = d.v; location.hash = "repertoire"; return; } if (a === "godiet") { F.rdiet = d.v; location.hash = "recettes"; return; } if (a === "rdiet") { F.rdiet = d.v; return render(true); } if (a === "rveg") { F.rveg = !F.rveg; return render(true); }
  if (a === "xtab") { F.atab = d.v; if (location.hash !== "#atelier") { location.hash = "atelier"; return; } return render(true); }
  if (a === "aper") { F.aper = d.v; return render(true); } if (a === "acert") { F.acert = d.v; return render(true); }
  if (a === "pcat") { F.pcat = d.v; return render(true); } if (a === "pstale") { F.pstale = !F.pstale; return render(true); }
  if (a === "port") { const r = recById(d.r), p = Math.max(1, (F.portions[d.r] || r.po) + +d.d); F.portions[d.r] = p; return render(true); }
  if (a === "addplan") { const r = recById(d.r), p = F.portions[d.r] || r.po, ex = S.plan.find(x => x.r === d.r); if (ex) ex.portions += p; else S.plan.push({ r: d.r, portions: p }); save(); chrome(); return toast("Ajouté à ta liste de courses : " + p + " portions."); }
  if (a === "planpo") { const p = S.plan[+d.i]; p.portions = Math.max(1, p.portions + +d.d); save(); return render(true); }
  if (a === "plandel") { S.plan.splice(+d.i, 1); save(); return render(true); }
  if (a === "clearplan") { S.plan = []; S.got = {}; save(); return render(true); }
  if (a === "propose") { propose(); return render(true); }
  if (a === "ladd") { const r = recById(d.r); if (!r) return; const ex = S.plan.find(x => x.r === d.r); if (ex) ex.portions += S.persons; else S.plan.push({ r: d.r, portions: S.persons }); save(); toast("Ajouté : " + r.n); return render(true); }
  if (a === "lsmart") { smartMenu(+d.n || 4); toast("Menu de " + S.plan.length + " plats prêt."); return render(true); }
  if (a === "lgot") { S.got = S.got || {}; S.got[d.id] = t.checked; save(); return render(true); }
  if (a === "lhave") { S.have = S.have || {}; if (S.have[d.id]) delete S.have[d.id]; else S.have[d.id] = true; save(); return render(true); }
  if (a === "lwant") { S.want = S.want || {}; S.want[d.id] = true; save(); return render(true); }
  if (a === "lcopy") return copy(shopText(listModel()), "Liste copiée.");
  if (a === "lshare") { const tx = shopText(listModel()); if (navigator.share) { navigator.share({ title: "Liste de courses", text: tx }).catch(e => { if (e && e.name !== "AbortError") copy(tx, "Partage indisponible ici : liste copiée."); }); } else copy(tx, "Liste copiée : colle-la où tu veux."); return; }
  if (a === "lwa") { window.open("https://wa.me/?text=" + encodeURIComponent(shopText(listModel())), "_blank"); return; }
  if (a === "lsms") { window.open("sms:&body=" + encodeURIComponent(shopText(listModel())), "_blank"); return; }
  if (a === "lprint") { window.print(); return; }
  if (a === "copyshop") { const agg = {}; S.plan.forEach(p => { const r = recById(p.r); if (r) r.i.forEach(([id, q]) => agg[id] = (agg[id] || 0) + q * p.portions / r.po); });
    return copy(Object.keys(agg).map(id => "- " + byId[id].n + " : " + fmtQty(id, agg[id])).join("\n"), "Liste copiée."); }
  if (a === "confirmall") { pList().forEach(x => setPrice(x.id, price(x.id))); toast("Prix confirmés pour aujourd'hui."); return render(true); }
  if (a === "copyprices") return copy(ING.map(x => x.code + " ; " + x.n + " ; " + price(x.id).toFixed(2).replace(".", ",") + " " + unitLabel(x) + " ; " + (lastEntry(x.id) ? lastEntry(x.id).d : "estimation")).join("\n"), "Liste copiée.");
  if (a === "at-add") { F.draft.rows.push({ id: "oignon", q: 100 }); $("#atrows").innerHTML = atRows(); return atUpd(); }
  if (a === "at-del") { F.draft.rows.splice(+d.i, 1); if (!F.draft.rows.length) F.draft.rows.push({ id: "oignon", q: 0 }); $("#atrows").innerHTML = atRows(); return atUpd(); }
  if (a === "at-save") return atSave();
  if (a === "at-cancel") { F.draft = null; return render(); }
  if (a === "at-edit") { const r = recById(d.r); F.draft = { id: r.id, n: r.n, cat: r.cat, po: r.po, pt: r.pt, ct: r.ct, rows: r.i.map(([id, q]) => ({ id, q })), e: (r.e || []).join("\n"), sf: (r.sf || []).join("\n"), cs: r.cs || "" }; F.atab = "compose"; location.hash = "atelier"; return render(); }
  if (a === "rec-del") { if (t.dataset.sure !== "1") { t.dataset.sure = "1"; t.textContent = "Confirmer la suppression"; return; }
    S.custom = S.custom.filter(r => r.id !== d.r); S.plan = S.plan.filter(p => p.r !== d.r); save(); toast("Recette supprimée."); location.hash = "recettes"; return render(); }
});
function onIn(e) {
  const t = e.target, k = t.dataset.in; if (!k) return; const ch = e.type === "change", d = t.dataset;
  if (window.NZ_INS && window.NZ_INS[k]) return window.NZ_INS[k](t, e, ch);
  if ((k === "aq" || k === "asq" || k === "xq" || k === "xsq" || k === "fq" || k === "rq" || k === "pq" || k === "cq" || k === "tq") && ch) return;
  if (k === "nt") { F.nd.t = t.value; return; } if (k === "nx") { F.nd.x = t.value; return; } if (k === "nk") { F.nd.k = t.value; return; }
  if (k === "rnote") { if (ch) { const o = S.rn[d.r] || (S.rn[d.r] = {}); o.n = t.value; save(); toast("Remarque enregistrée."); } return; }
  if (k === "aq") { F.aq = t.value; render(true); const e2 = document.querySelector("[data-in=aq]"); if (e2) { e2.focus(); e2.setSelectionRange(e2.value.length, e2.value.length); } return; } if (k === "acr" && ch) { F.acr = t.value; const r0 = recById(t.value); F.ace = AR.ERAIDX[r0.per]; return render(true); } if (k === "ace" && ch) { F.ace = +t.value; return render(true); }
  if (k === "lq") { F.lq = t.value; render(true); const e2 = document.querySelector("[data-in=lq]"); if (e2) { e2.focus(); e2.setSelectionRange(e2.value.length, e2.value.length); } return; }
  if (k === "pers2" && ch) { S.persons = Math.max(1, Math.min(12, +t.value || 1)); save(); return render(true); }
  if (k === "qdiet") { F.quiz.diet = t.value; return; }
  if (k === "xq") { F.xq = t.value; return $("#res").innerHTML = archList(); } if (k === "xsq") { F.xsq = t.value; return $("#res").innerHTML = archSubsRes(); }
  if (k === "smood") { F.sur.mood = +t.value; return; } if (k === "sdiet" && ch) { F.sur.diet = t.value; return; } if (k === "smax" && ch) { F.sur.maxp = +t.value; return; } if (k === "sreg" && ch) { F.sur.reg = t.value; return; }
  if (k === "fadd") { if (!ch) return; const x = FRIDGE_LIST().find(z => norm(z.n) === norm(t.value.trim())); if (x) { F.fridge.add(x.id); return render(true); } return; }
  if (k === "tname") { F.tname = t.value; return; } if (k === "tsel") { F.tsel = t.value; return render(true); }
  if (k === "fq") { F.fq = t.value; return resUpdate(); } if (k === "rq") { F.rq = t.value; return resUpdate(); } if (k === "pq") { F.pq = t.value; return resUpdate(); } if (k === "crq") { F.crs.q = t.value; return; } if (k === "cfq") { const f = F.crs.free[+t.dataset.v]; if (f) f.qty = Math.max(1, Math.min(99, +t.value || 1)); return; } if (k === "ccity") { F.crs.city = t.value; return; } if (k === "cprod") { const r = F.crs.res[t.dataset.id]; if (r) { r.sel = +t.value; render(true); } return; } if (k === "cqty") { const r = F.crs.res[t.dataset.id]; if (r) { r.qty = Math.max(1, Math.min(99, +t.value || 1)); } return; } if (k === "asq") { F.asq = t.value; if (ch) return; return; } if (k === "tq") { F.tq = t.value; F.tshow = 48; return resUpdate(); }
  if (k === "fsort" && ch) { F.fsort = t.value; return resUpdate(); } if (k === "rsort" && ch) { F.rsort = t.value; return resUpdate(); }
  if (k === "pp" && ch) { setPrice(d.id, t.value); if (route().k === "fiche") return render(true); const tr = t.closest("tr"); if (tr) { const x = byId[d.id]; tr.outerHTML = pRow(x); } return chrome(); }
  if (k === "bud" && ch) { const v = parseFloat(t.value.replace(",", ".")); if (isFinite(v) && v >= 0) { S.budget = v; save(); } return render(true); }
  if (k === "pers" && ch) { S.persons = Math.min(12, Math.max(1, parseInt(t.value) || 1)); save(); return render(true); }
  if (k === "cq") { F.cq = t.value; F.cshow = 90; return resUpdate(); }
  if (k === "cpp" && ch) { const id = d.id, x = CATBY[id], v = parseFloat(t.value.replace(",", ".")); if (!x) return; if (!isFinite(v) || v < 0) return toast("Prix non valide.");
    const u = F.cunit[id] || (S.cat[id] && S.cat[id].u) || "kg"; S.cat[id] = Object.assign(S.cat[id] || {}, { n: x.n, g: CAT.groups[x.g], u, pr: (S.cat[id] && S.cat[id].pr) || v }); registerCat(id); setPrice(id, t.value); save(); return render(true); }
  if (k === "cu" && ch) { F.cunit[d.id] = t.value; if (S.cat[d.id]) { S.cat[d.id].u = t.value; registerCat(d.id); save(); } return render(true); }
  if (!F.draft) return; const dr = F.draft;
  if (k === "at-n") dr.n = t.value; else if (k === "at-cat") dr.cat = t.value; else if (k === "at-po") { dr.po = +t.value; atUpd(); } else if (k === "at-pt") dr.pt = +t.value; else if (k === "at-ct") dr.ct = +t.value;
  else if (k === "at-e") dr.e = t.value; else if (k === "at-sf") dr.sf = t.value; else if (k === "at-cs") dr.cs = t.value;
  else if (k === "at-rq") { dr.rows[+d.i].q = parseFloat(t.value.replace(",", ".")) || 0; atUpd(); }
  else if (k === "at-rid" && ch) { dr.rows[+d.i].id = t.value; $("#atrows").innerHTML = atRows(); atUpd(); }
}
document.addEventListener("input", onIn); document.addEventListener("change", onIn);
document.addEventListener("keydown", e => {
  if (e.key === "Enter" && e.target && e.target.dataset && e.target.dataset.in === "asq") { F.asq = e.target.value; e.preventDefault(); assistGo(); return; }
  const op = $("#pal").classList.contains("open");
  if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") { e.preventDefault(); return op ? palClose() : palOpen(); }
  if (!op && e.key === "/" && !/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName)) { e.preventDefault(); return palOpen(); }
  if (!op) return;
  if (e.key === "Escape") return palClose();
  if (e.key === "ArrowDown") { e.preventDefault(); palSel = Math.min(palRes.length - 1, palSel + 1); return palDraw(); }
  if (e.key === "ArrowUp") { e.preventDefault(); palSel = Math.max(0, palSel - 1); return palDraw(); }
  if (e.key === "Enter" && palRes[palSel]) { e.preventDefault(); location.hash = palRes[palSel].h; palClose(); }
});
$("#palq").addEventListener("input", e => { palRes = palItems(e.target.value); palSel = 0; palDraw(); });
/* ───── capacités de la plateforme : analyse de photo, appli de bureau ───── */
let SAMPLE = null, SAMPLE_IMG = false, DESK = null, DSTATE = "unavailable";
const inApp = () => !!(DESK && DESK.childProcess);
function refreshCaps() { const k = route().k; if (["cuisson", "prix", "accueil", "aliment", "fiche", "recette", "courses", "assistant"].includes(k) && !F.tbusy && !F.updRun) render(true); }
function drawIcon() { const c = document.createElement("canvas"); c.width = c.height = 256; const g = c.getContext("2d");
  g.fillStyle = "#0F1311"; g.beginPath(); g.roundRect(8, 8, 240, 240, 52); g.fill();
  g.strokeStyle = "#8591FF"; g.lineWidth = 10; g.beginPath(); g.arc(128, 128, 62, 0, Math.PI * 2); g.stroke();
  g.fillStyle = "#ECEFE8"; g.font = "800 84px sans-serif"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("N", 128, 134); return c.toDataURL("image/png"); }
function setupDesktop() { if (!DESK || !DESK.app) return; try { DESK.app.dock.setIcon(drawIcon()).catch(() => {}); DESK.window.setOptions({ width: 1280, height: 860, minWidth: 900, minHeight: 600 }).catch(() => {}); } catch (e) {} }
function initCaps() { const c = window.claude; if (!c || !c.use) return;
  /* Carrefour désactivé pour le moment */
  c.use("sample").then(async s2 => { if (!s2) return; SAMPLE = s2; try { SAMPLE_IMG = !!((await s2.limits()).images); } catch (e) {} refreshCaps(); }).catch(() => {});
  c.use("desktop").then(async d => { if (!d) return; DESK = d; try { DSTATE = await d.install.state(); } catch (e) {} if (d.fs) setupDesktop(); refreshCaps(); }).catch(() => {}); }
const SKINS = [["", "Base · acide froid", "#D6FF3D", "#0A0B0D"], ["botanique", "Botanique · herbier vivant", "#2E6B3F", "#EEE8D7"]].concat((window.THEMES || []).map((t, i) => [t.k, t.k === "frutiger" ? "Aero Frutiger" : i < 5 ? ["Julien · Néon rétro", "Shaku · Cirque hanté", "Raph · Bluegrass", "Élise · Stardew Valley", "Juli · Arctique industriel"][i] : t.n, t.ac || "#888", t.bg]));
function themeOf(k) { return (window.THEMES || []).find(t => t.k === k); }
function themeHero() { const t = themeOf(S.skin); if (!t) return ""; return `<div class="thero" aria-hidden="true">${t.hero.replace("position:absolute;left:0;top:0", "display:block;width:100%;height:100%").replace("<svg ", '<svg preserveAspectRatio="xMidYMid slice" ')}</div>`; }
let applySkin = function (k) {
  if (!SKINS.some(x => x[0] === k)) { k = ""; S.skin = ""; }
  const r = document.documentElement; if (k) r.setAttribute("data-skin", k); else r.removeAttribute("data-skin");
  if (!document.getElementById("th-css") && window.THEMECSS) { const st = document.createElement("style"); st.id = "th-css"; st.textContent = window.THEMECSS; document.head.appendChild(st); }
  const t = themeOf(k); if (t && t.gf && !document.getElementById("thf-" + k)) { const l = document.createElement("link"); l.id = "thf-" + k; l.rel = "stylesheet"; l.href = "https://fonts.googleapis.com/css2?" + t.gf.replace(/&amp;/g, "&") + "&display=swap"; document.head.appendChild(l); }
};
const FONTS = [
  ["", "Celle du thème", "", "", ""],
  ["editorial", "Éditorial · Fraunces", "Fraunces:ital,opsz,wght@0,9..144,500;0,9..144,800;1,9..144,500", "Newsreader:ital,opsz,wght@0,6..72,400;0,6..72,600;1,6..72,400", "'Fraunces'|'Newsreader'|'Newsreader'"],
  ["livre", "Livre ancien · Playfair", "Playfair+Display:ital,wght@0,500;0,800;1,500", "Lora:ital,wght@0,400;0,600;1,400", "'Playfair Display'|'Lora'|'Lora'"],
  ["garamond", "Garamond élégant", "Cormorant+Garamond:ital,wght@0,500;0,700;1,500", "EB+Garamond:ital,wght@0,400;0,600;1,400", "'Cormorant Garamond'|'EB Garamond'|'EB Garamond'"],
  ["magazine", "Magazine · DM Serif", "DM+Serif+Display:ital@0;1", "DM+Sans:wght@400;500;700", "'DM Serif Display'|'DM Sans'|'DM Sans'"],
  ["carnet", "Carnet manuscrit", "Caveat+Brush", "Nunito:wght@400;600;800", "'Caveat Brush'|'Nunito'|'Nunito'"],
  ["marqueur", "Marqueur · Permanent", "Permanent+Marker", "Karla:wght@400;500;700", "'Permanent Marker'|'Karla'|'Karla'"],
  ["machine", "Machine à écrire", "Courier+Prime:wght@400;700", "Courier+Prime:ital,wght@0,400;0,700;1,400", "'Courier Prime'|'Courier Prime'|'Courier Prime'"],
  ["retro70", "Rétro 70s · Righteous", "Righteous", "Poppins:wght@400;500;600", "'Righteous'|'Poppins'|'Poppins'"],
  ["deco", "Art déco · Poiret", "Poiret+One", "Josefin+Sans:wght@400;600;700", "'Poiret One'|'Josefin Sans'|'Josefin Sans'"],
  ["gothique", "Gothique · Unifraktur", "UnifrakturCook:wght@700", "Libre+Baskerville:ital,wght@0,400;0,700;1,400", "'UnifrakturCook'|'Libre Baskerville'|'Libre Baskerville'"],
  ["affiche", "Affiche · Archivo Black", "Archivo+Black", "Space+Grotesk:wght@400;500;700", "'Archivo Black'|'Space Grotesk'|'Space Grotesk'"],
  ["galerie", "Galerie · Syne", "Syne:wght@500;700;800", "Work+Sans:wght@400;500;600", "'Syne'|'Work Sans'|'Work Sans'"],
  ["rond", "Rond & joyeux · Fredoka", "Fredoka:wght@500;700", "Nunito:wght@400;600;800", "'Fredoka'|'Nunito'|'Nunito'"],
  ["chic", "Gras chic · Abril", "Abril+Fatface", "Lato:wght@400;700", "'Abril Fatface'|'Lato'|'Lato'"],
  ["industriel", "Industriel · Bebas", "Bebas+Neue", "Barlow:wght@400;500;600", "'Bebas Neue'|'Barlow'|'Barlow'"],
  ["technique", "Technique · Space Mono", "Space+Mono:ital,wght@0,400;0,700;1,400", "Space+Mono:wght@400;700", "'Space Mono'|'Space Mono'|'Space Mono'"],
  ["pixel", "Pixel · Pixelify", "Pixelify+Sans:wght@500;700", "Pixelify+Sans:wght@400;600", "'Pixelify Sans'|'Pixelify Sans'|'Pixelify Sans'"]
];
let fontsLoaded = false;
function loadFonts() { if (fontsLoaded) return; fontsLoaded = true; const fam = [...new Set(FONTS.slice(1).flatMap(f => [f[2], f[3]]))].map(x => "family=" + x).join("&"); const l = document.createElement("link"); l.rel = "stylesheet"; l.href = "https://fonts.googleapis.com/css2?" + fam + "&display=swap"; document.head.appendChild(l); }
function applyFont(k) {
  const f = FONTS.find(x => x[0] === k); if (!f) { k = ""; S.font = ""; }
  let st = document.getElementById("font-css"); if (!st) { st = document.createElement("style"); st.id = "font-css"; document.head.appendChild(st); }
  if (!k) { st.textContent = ""; document.documentElement.removeAttribute("data-font"); return; }
  loadFonts(); const [d, b, m] = f[4].split("|"), fb = ",system-ui,sans-serif";
  st.textContent = `html[data-font]:root:root:root:root:root{--display:${d}${fb};--body:${b}${fb};--mono:${m},ui-monospace,monospace}html[data-font] .brand b,html[data-font] .h1{font-family:var(--display)}`;
  document.documentElement.setAttribute("data-font", k);
}
function skinPicker() {
  const b = document.createElement("button"); b.className = "skbtn"; b.type = "button"; b.title = "Changer de thème"; b.setAttribute("aria-label", "Changer de thème"); b.textContent = "🎨";
  const p = document.createElement("div"); p.className = "skp"; document.body.appendChild(b); document.body.appendChild(p);
  const draw = () => { loadFonts(); p.innerHTML = "<h4>Thème</h4>" + SKINS.map(x => `<button type="button" data-k="${x[0]}" class="${(S.skin || "") === x[0] ? "on" : ""}"><i style="background:linear-gradient(135deg,${x[3]} 50%,${x[2]} 50%)"></i>${x[1]}</button>`).join("") + "<h4 style=\"margin-top:12px\">Typographie</h4>" + FONTS.map(f => `<button type="button" data-f="${f[0]}" class="${(S.font || "") === f[0] ? "on" : ""}" style="${f[0] ? "font-family:" + f[4].split("|")[0] + ",system-ui;font-size:16px" : ""}">${f[1]}</button>`).join(""); };
  b.addEventListener("click", e => { e.stopPropagation(); draw(); p.classList.toggle("open"); });
  p.addEventListener("click", e => { e.stopPropagation(); const ft = e.target.closest("button[data-f]"); if (ft) { S.font = ft.dataset.f; save(); applyFont(S.font); draw(); try { render(true); } catch (_) { } return; } const t = e.target.closest("button[data-k]"); if (!t) return; S.skin = t.dataset.k; save(); applySkin(S.skin); draw(); try { render(true); } catch (_) { } });
  document.addEventListener("click", () => p.classList.remove("open"));
}
applySkin(S.skin); applyFont(S.font || ""); skinPicker();
/* ───── easter eggs & bulles ───── */
(function eggs() {
  const rain = (em, n) => { for (let i = 0; i < n; i++) { const e = document.createElement("span"); e.className = "rain"; e.textContent = em[i % em.length]; e.style.cssText = `left:${Math.random() * 96}vw;font-size:${22 + Math.random() * 26}px;animation-duration:${2.2 + Math.random() * 2.4}s;animation-delay:${Math.random() * .9}s`; document.body.appendChild(e); setTimeout(() => e.remove(), 6000); } };
  let pops = 0, suns = 0, h1n = 0, h1t = 0, skn = 0, skt = 0, kon = 0;
  const KON = ["ArrowUp", "ArrowUp", "ArrowDown", "ArrowDown", "ArrowLeft", "ArrowRight", "ArrowLeft", "ArrowRight", "b", "a"];
  const bubbles = () => {
    document.querySelectorAll(".fbub").forEach(e => e.remove());
    if (S.skin !== "frutiger") return;
    for (let i = 0; i < 10; i++) { const b = document.createElement("i"), z = 18 + Math.random() * 54; b.className = "fbub"; b.style.cssText = `left:${Math.random() * 100}vw;width:${z}px;height:${z}px;animation-duration:${14 + Math.random() * 16}s;animation-delay:-${Math.random() * 20}s`; document.body.appendChild(b); }
  };
  const oa = applySkin; applySkin = function (k) { oa(k); bubbles(); }; bubbles();
  document.addEventListener("click", e => {
    const t = e.target; if (!t.closest) return;
    const bub = t.closest(".bub");
    if (bub && !bub.classList.contains("pop")) { bub.classList.add("pop"); pops++; if (pops === 5) toast("🫧 Pop pop pop !"); if (pops === 12) { toast("🫧 Tu as le doigt zen"); rain(["🫧"], 24); } setTimeout(() => bub.classList.remove("pop"), 1800); return; }
    if (t.closest(".sun")) { suns++; toast(["☀️ Il fait beau dans l'assiette", "🌞 Encore un peu de soleil ?", "🍋 Vitamine C !", "🌻 Ça pousse bien"][suns % 4]); if (suns === 5) { rain(["🌞", "🌻", "🍋", "🍊"], 28); } return; }
    if (t.closest("h1.h1")) { const n = Date.now(); h1n = n - h1t < 900 ? h1n + 1 : 1; h1t = n; if (h1n === 7) { h1n = 0; toast("🐠 Banc de poissons !"); rain(["🐟", "🐠", "🐡", "🦈", "🐙"], 22); } return; }
    if (t.closest(".skbtn")) { const n = Date.now(); skn = n - skt < 1200 ? skn + 1 : 1; skt = n; if (skn === 6) { skn = 0; const l = SKINS.filter(x => x[0]); const k = l[Math.floor(Math.random() * l.length)]; S.skin = k[0]; save(); applySkin(S.skin); toast("🎲 Roulette : " + k[1]); try { render(true); } catch (_) { } } }
  });
  document.addEventListener("input", e => { const v = ((e.target && e.target.value) || "").toLowerCase().trim(); if (["aero", "frutiger", "bulles", "windows vista"].includes(v)) { rain(["🫧"], 30); toast("🫧 Bienvenue en 2007"); if (S.skin !== "frutiger") { S.skin = "frutiger"; save(); applySkin("frutiger"); } } else if (v === "poisson" || v === "miam") { rain(["🍣", "🐟", "🍤"], 18); toast("🍣 Miam"); } });
  document.addEventListener("keydown", e => { kon = e.key.toLowerCase() === KON[kon].toLowerCase() ? kon + 1 : 0; if (kon === KON.length) { kon = 0; toast("🍕 Mode buffet !"); rain(["🍕", "🥐", "🍓", "🥑", "🍣", "🧀", "🍩"], 36); } });
})();
window.NZ = { get S() { return S; }, recCard, F, save, render, esc, toast, byId, ING, allRec, eur, nf, head, norm, recById, get CAT() { return CAT; }, CATBY, fridgeList: () => Object.values(byId).filter(x => !x.cat).sort((a, b) => a.n.localeCompare(b.n, "fr")) };
if (window.NZ_BOOT) window.NZ_BOOT();
window.addEventListener("hashchange", () => render());
render(); loadCat(); loadWiki(); initCaps();
})();
