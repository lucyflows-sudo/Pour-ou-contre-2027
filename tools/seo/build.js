/* Génère les pages statiques pour le référencement (Google) à partir de index.html.
   Pages produites : /candidats/<id>/, /mesures/<id>/, /themes/<id>/, /premier-vote/, /plan-du-site/,
   plus sitemap.xml et robots.txt. Tout le contenu vient des données de index.html (C, P, PX, EX, EXH, EXJ, VOTE, S) :
   ne rien modifier à la main dans ces dossiers, relancer ce script.
   Lancer depuis la racine du dépôt : node tools/seo/build.js  (Playwright et Chromium requis). */
const fs = require("fs");
const path = require("path");
const { chromium } = require("playwright");

const ROOT = path.resolve(__dirname, "../..");
const SITE = "https://monbarometre2027.fr";
const NAME = "Mon baromètre 2027";
const GEN = ["candidats", "mesures", "themes", "premier-vote", "plan-du-site"];

const esc = (s) => String(s == null ? "" : s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const cut = (s, n = 155) => { s = String(s).replace(/\s+/g, " ").trim(); if (s.length <= n) return s; const t = s.slice(0, n - 1); return t.slice(0, t.lastIndexOf(" ")).replace(/[ ,;:.(]+$/, "") + "…"; };
const lc1 = (s) => s.charAt(0).toLowerCase() + s.slice(1);

async function loadData() {
  const b = await chromium.launch();
  const p = await b.newPage();
  await p.route(/^https?:/, (r) => r.abort());
  await p.goto("file://" + path.join(ROOT, "index.html"));
  const d = await p.evaluate(() => ({
    THEMES, S, C, P, PX, EX, EXH, EXJ, VOTE, PC, CQ: typeof CQ === "undefined" ? {} : CQ,
    ogImage: (document.querySelector('meta[property="og:image"]') || {}).content || "",
  }));
  await b.close();
  return d;
}

function render(d) {
  const { THEMES, S, C, P, PX, EX, EXH, EXJ, VOTE, PC, CQ } = d;
  const AR = { up: "↑", down: "↓", eq: "=", nc: "?", info: "i" };
  const ALL = [...P.map((x) => ({ ...x, out: false })), ...PX.map((x) => ({ ...x, out: true }))];
  const TH = Object.fromEntries(THEMES.map((t) => [t.id, t]));
  const CB = Object.fromEntries(C.map((c) => [c.id, c]));
  const sn = (c) => (c.id === "lepen" ? "Le Pen" : c.id === "villepin" ? "de Villepin" : c.name.split(" ").slice(-1)[0]);
  const party = (c) => c.party || (PC[c.id] || [""])[0];
  const maj = (c) => c.maj || "8 novembre 2026";
  const files = {};

  const chips = (ids) => (ids || "").split(",").map((x) => S[x.trim()]).filter(Boolean)
    .map((s) => `<a class="src ${s[2]}" href="${esc(s[1])}" rel="noopener" title="${s[2] === "c" ? "Comparateur en ligne, à recouper avec le site du candidat" : "Source presse ou officielle"}">${esc(s[0])}</a>`).join(" ");
  const li = ([t, s]) => `<li>${esc(t)} ${chips(s)}</li>`;

  function page({ url, title, desc, crumbs, body, ld = [] }) {
    const bc = { "@context": "https://schema.org", "@type": "BreadcrumbList",
      itemListElement: crumbs.map(([n, u], i) => ({ "@type": "ListItem", position: i + 1, name: n, item: SITE + u })) };
    const lds = [bc, ...ld].map((o) => `<script type="application/ld+json">${JSON.stringify(o).replace(/</g, "\\u003c")}</script>`).join("\n");
    const og = d.ogImage ? `\n<meta property="og:image" content="${esc(d.ogImage)}">` : "";
    const html = `<!DOCTYPE html>
<html lang="fr">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)}</title>
<meta name="description" content="${esc(desc)}">
<link rel="canonical" href="${SITE}${url}">
<meta property="og:site_name" content="${NAME}">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(desc)}">
<meta property="og:url" content="${SITE}${url}">
<meta property="og:type" content="article">
<meta property="og:locale" content="fr_FR">${og}
<link rel="stylesheet" href="/seo.css">
${lds}
</head>
<body>
<header class="bar"><a class="logo" href="/">${NAME}</a><a class="cta sm" href="/#p">Faire le baromètre</a></header>
<main class="wrap">
<nav class="crumbs" aria-label="Fil d'Ariane">${crumbs.map(([n, u], i) => i === crumbs.length - 1 ? `<span aria-current="page">${esc(n)}</span>` : `<a href="${u}">${esc(n)}</a>`).join(" › ")}</nav>
${body}
</main>
<footer class="foot wrap">
<p>${NAME} est une initiative citoyenne et indépendante. Chaque position est accompagnée de sa source : pastille pleine pour la presse ou une source officielle, pointillés pour un comparateur en ligne ou un think-tank. Le baromètre indique de quelles positions publiques on se rapproche ; ce n'est jamais une recommandation de vote.</p>
<p><a href="/">Accueil</a> · <a href="/#p">Baromètre</a> · <a href="/candidats/">Candidats</a> · <a href="/mesures/">Mesures</a> · <a href="/themes/">Thèmes</a> · <a href="/premier-vote/">Premier vote</a> · <a href="/plan-du-site/">Plan du site</a> · <a href="/#a-propos">À propos et mentions légales</a></p>
</footer>
<script async src="https://gc.zgo.at/count.js" data-goatcounter="https://monbarometre2027.goatcounter.com/count"></script>
</body>
</html>
`;
    files[url] = html;
  }
  const home = ["Accueil", "/"];
  const posLabel = (v) => (v === 1 ? "Pour" : "Contre");

  /* Candidats */
  C.forEach((c, i) => {
    const url = `/candidats/${c.id}/`;
    const themes = THEMES.filter((t) => (c.t[t.id] || []).length);
    const ms = ALL.filter((m) => m.st[c.id]);
    const pv = C[i - 1], nx = C[i + 1];
    const first = themes.length ? c.t[themes[0].id][0][0] : "";
    const desc = cut(`${c.name} (${party(c)}) : ses propositions pour la présidentielle 2027, thème par thème, chacune avec sa source. ${first}`);
    const body = `
<h1>${esc(c.name)} : ses propositions pour la présidentielle 2027</h1>
<p class="lead"><strong>${esc(party(c))}</strong>. ${esc(c.status || "")} Positions recoupées au ${esc(maj(c))}.</p>
<p class="actions"><a class="cta" href="/#c-${c.id}">Voir la fiche dans l'application</a> <a class="btn" href="/#p">Faire le baromètre</a></p>
${themes.map((t) => `<section><h2>${esc(t.name)}</h2><ul>${c.t[t.id].map(li).join("")}</ul><p class="more"><a href="/themes/${t.id}/">Comparer les candidats sur le thème ${esc(lc1(t.name))}</a></p></section>`).join("")}
<section><h2>Ses positions sur les mesures du baromètre</h2>
${ms.length ? `<ul class="pos">${ms.map((m) => `<li><span class="tag ${m.st[c.id][0] === 1 ? "pour" : "contre"}">${posLabel(m.st[c.id][0])}</span> <a href="/mesures/${m.id}/">${esc(m.text)}</a>${m.st[c.id][2] ? ` : ${esc(m.st[c.id][2])}` : ""} ${chips(m.st[c.id][1])}</li>`).join("")}</ul>` : `<p>Aucune position comparable n'a été documentée sur les mesures du baromètre. Cela ne signifie pas un désaccord : une position peut exister sans avoir été trouvée.</p>`}
</section>
<nav class="pn">${pv ? `<a href="/candidats/${pv.id}/">← ${esc(pv.name)}</a>` : "<span></span>"}${nx ? `<a href="/candidats/${nx.id}/">${esc(nx.name)} →</a>` : ""}</nav>`;
    page({ url, title: `${c.name} : programme présidentielle 2027 | ${NAME}`, desc, crumbs: [home, ["Candidats", "/candidats/"], [c.name, url]], body,
      ld: [{ "@context": "https://schema.org", "@type": "WebPage", name: `${c.name} : ses propositions pour la présidentielle 2027`, inLanguage: "fr",
        about: { "@type": "Person", name: c.name, affiliation: party(c) }, isPartOf: { "@type": "WebSite", name: NAME, url: SITE + "/" } }] });
  });

  /* Mesures */
  ALL.forEach((m) => {
    const url = `/mesures/${m.id}/`;
    const e = EX[m.id] || {}, h = EXH[m.id] || {}, t = TH[m.theme];
    const gaps = [];
    const keep = (a) => (a || []).filter(([x, s]) => { if (!s) { gaps.push(x); return false; } return true; });
    const now = keep(e.now), change = keep(e.change), how = keep(e.how);
    const sec = (title, arr, extra = "") => (arr.length || extra) ? `<section><h2>${title}</h2>${arr.length ? `<ul>${arr.map(li).join("")}</ul>` : ""}${extra}</section>` : "";
    const pour = C.filter((c) => m.st[c.id] && m.st[c.id][0] === 1), contre = C.filter((c) => m.st[c.id] && m.st[c.id][0] === -1), sans = C.filter((c) => !m.st[c.id]);
    const posList = (arr) => `<ul class="pos">${arr.map((c) => `<li><a href="/candidats/${c.id}/">${esc(c.name)}</a> (${esc(party(c))})${m.st[c.id][2] ? ` : ${esc(m.st[c.id][2])}` : ""} ${chips(m.st[c.id][1])}</li>`).join("")}</ul>`;
    const tb = h.table ? `<table><tbody>${h.table.map(([a, b]) => `<tr><td>${esc(a)}</td><td>${esc(b)}</td></tr>`).join("")}</tbody></table>` : "";
    const kf = h.key ? `<div class="kf">${h.key.map(([v, l]) => `<div><b>${esc(v)}</b><span>${esc(l)}</span></div>`).join("")}</div>` : "";
    const sibs = ALL.filter((x) => x.theme === m.theme && x.id !== m.id);
    const desc = cut(`${m.text} : ce que changerait cette mesure, expliqué simplement, et la position des candidats à la présidentielle 2027. ${h.clair || ""}`);
    const body = `
<p class="eyebrow"><a href="/themes/${t.id}/">${esc(t.name)}</a>${m.out ? " · hors baromètre" : ""}</p>
<h1>${esc(m.text)}</h1>
${h.clair ? `<section class="clair"><h2>En clair</h2><p>${esc(h.clair)}</p></section>` : ""}
${CQ[m.id] ? `<section class="cq"><h2>Ce que cela changerait pour les ménages</h2>${CQ[m.id].bref ? `<h3>En bref</h3><ul>${CQ[m.id].bref.map((x) => `<li>${esc(x)}</li>`).join("")}</ul><h3>Dans le détail</h3>` : ""}<p><strong>Être pour :</strong> ${esc(CQ[m.id].pour[0])} ${chips(CQ[m.id].pour[1])}</p><p><strong>Être contre :</strong> ${esc(CQ[m.id].contre[0])} ${chips(CQ[m.id].contre[1])}</p><ul>${CQ[m.id].rows.map(([cat, d, x, s, who, ws]) => `<li>${AR[d] || ""} <strong>${esc(cat)}</strong> : ${esc(x)} ${s ? chips(s) : ""}${who ? `<br><em>Concerne : ${esc(who)}</em>${ws ? " " + chips(ws) : ""}` : ""}</li>`).join("")}</ul></section>` : h.moi && h.moi.length ? `<section><h2>Pour moi, concrètement</h2><ul>${h.moi.map((x) => `<li>${esc(x)}</li>`).join("")}</ul></section>` : ""}
${EXJ[m.id] && EXJ[m.id].length ? `<section class="jeu"><h2>Pour les 18-25 ans</h2><ul>${EXJ[m.id].map(li).join("")}</ul></section>` : ""}
<section><h2>Qui est pour, qui est contre ?</h2>
${pour.length ? `<h3>Pour</h3>${posList(pour)}` : ""}${contre.length ? `<h3>Contre</h3>${posList(contre)}` : ""}
${sans.length ? `<p class="hint">Pas de position comparable documentée : ${sans.map((c) => `<a href="/candidats/${c.id}/">${esc(c.name)}</a>`).join(", ")}. Cela ne signifie pas un désaccord.</p>` : ""}
<p class="actions">${m.out ? `<a class="btn" href="/#t-${t.id}">Voir le thème dans l'application</a>` : `<a class="cta" href="/#p">Donner son avis dans le baromètre</a> <a class="btn" href="/#t-${t.id}">Voir le thème dans l'application</a>`}</p>
</section>
${h.bref || kf ? `<section><h2>Chiffres clés</h2>${h.bref ? `<p>${esc(h.bref)}</p>` : ""}${kf}</section>` : ""}
${sec("Aujourd'hui", now, tb)}
${sec("Ce que changerait la mesure", change)}
${sec("Comment ça se décide", how)}
${gaps.length ? `<section class="gap"><h2>À savoir</h2><ul>${gaps.map((x) => `<li>${esc(x)}</li>`).join("")}</ul></section>` : ""}
<p class="hint">Point de départ officiel, pas une prévision. « Calcul indicatif » : simple opération sur les chiffres cités.</p>
${sibs.length ? `<section><h2>Autres mesures : ${esc(lc1(t.name))}</h2><ul>${sibs.map((x) => `<li><a href="/mesures/${x.id}/">${esc(x.text)}</a></li>`).join("")}</ul></section>` : ""}`;
    page({ url, title: `${cut(m.text, 70)} : qui propose quoi en 2027 ? | ${NAME}`, desc, crumbs: [home, ["Mesures", "/mesures/"], [cut(m.text, 60), url]], body });
  });

  /* Thèmes */
  THEMES.forEach((t) => {
    const url = `/themes/${t.id}/`;
    const ms = ALL.filter((m) => m.theme === t.id);
    const cs = C.filter((c) => (c.t[t.id] || []).length);
    const body = `
<h1>${esc(t.name)} : ce que proposent les candidats en 2027</h1>
<p class="lead">${esc(t.ctx)}</p>
<p class="hint">Question à se poser : ${esc(t.ask)}</p>
<p class="actions"><a class="cta" href="/#t-${t.id}">Voir le thème dans l'application</a> <a class="btn" href="/#p">Faire le baromètre</a></p>
<section><h2>Les mesures expliquées</h2><ul>${ms.map((m) => `<li><a href="/mesures/${m.id}/">${esc(m.text)}</a>${m.out ? " (hors baromètre)" : ""}</li>`).join("")}</ul></section>
<section><h2>Les propositions, candidat par candidat</h2><p class="hint">Ordre alphabétique par nom.</p>
${cs.map((c) => `<h3><a href="/candidats/${c.id}/">${esc(c.name)}</a> <small>${esc(party(c))}</small></h3><ul>${c.t[t.id].map(li).join("")}</ul>`).join("")}
</section>
<nav class="more"><p>Autres thèmes : ${THEMES.filter((x) => x.id !== t.id).map((x) => `<a href="/themes/${x.id}/">${esc(x.name)}</a>`).join(" · ")}</p></nav>`;
    page({ url, title: `${t.name} : les programmes comparés, présidentielle 2027 | ${NAME}`,
      desc: cut(`${t.name} : les propositions des candidats à la présidentielle 2027 comparées, chacune avec sa source, et les mesures expliquées simplement. ${t.ctx}`),
      crumbs: [home, ["Thèmes", "/themes/"], [t.name, url]], body });
  });

  /* Pages d'index */
  page({ url: "/candidats/", title: `Les candidats à la présidentielle 2027 et leurs programmes | ${NAME}`,
    desc: cut(`Les ${C.length} candidats à la présidentielle 2027 couverts par ${NAME}, par ordre alphabétique : leurs propositions thème par thème, chacune avec sa source.`),
    crumbs: [home, ["Candidats", "/candidats/"]],
    body: `<h1>Les candidats à la présidentielle 2027</h1><p class="lead">${C.length} candidats, par ordre alphabétique de nom. Chaque fiche suit la même structure.</p><ul class="grid">${C.map((c) => `<li><a href="/candidats/${c.id}/"><b>${esc(c.name)}</b><span>${esc(party(c))}</span></a></li>`).join("")}</ul>` });
  page({ url: "/mesures/", title: `Les mesures des programmes 2027 expliquées simplement | ${NAME}`,
    desc: cut(`${ALL.length} mesures des programmes de la présidentielle 2027 expliquées en langage simple : ce qu'elles changeraient, pour qui, et quels candidats les défendent.`),
    crumbs: [home, ["Mesures", "/mesures/"]],
    body: `<h1>Les mesures des programmes 2027, expliquées</h1><p class="lead">Pour chaque mesure : une explication simple, ce qu'elle changerait concrètement, et la position documentée de chaque candidat.</p>${THEMES.map((t) => `<section><h2><a href="/themes/${t.id}/">${esc(t.name)}</a></h2><ul>${ALL.filter((m) => m.theme === t.id).map((m) => `<li><a href="/mesures/${m.id}/">${esc(m.text)}</a>${m.out ? " (hors baromètre)" : ""}</li>`).join("")}</ul></section>`).join("")}` });
  page({ url: "/themes/", title: `Comparer les programmes 2027 par thème | ${NAME}`,
    desc: cut(`Comparer les programmes de la présidentielle 2027 par thème : ${THEMES.map((t) => lc1(t.name)).join(", ")}.`),
    crumbs: [home, ["Thèmes", "/themes/"]],
    body: `<h1>Comparer les programmes 2027 par thème</h1><ul class="grid">${THEMES.map((t) => `<li><a href="/themes/${t.id}/"><b>${esc(t.name)}</b><span>${esc(t.ctx)}</span></a></li>`).join("")}</ul>` });

  /* Premier vote, avec FAQ structurée */
  const Q = { "v-verif": "Comment vérifier son inscription sur les listes électorales ?", "v-inscr": "Comment s'inscrire sur les listes électorales pour la présidentielle 2027 ?",
    "v-ou": "Étudiant ou jeune actif : où s'inscrire pour voter ?", "v-jour": "Comment se déroule le vote le jour du scrutin ?",
    "v-proc": "Comment voter par procuration ?", "v-tours": "Comment le président de la République est-il élu ?" };
  const qOf = ([id, t]) => Q[id] || t.replace(/^\d+\.\s*/, "");
  const faq = { "@context": "https://schema.org", "@type": "FAQPage", inLanguage: "fr",
    mainEntity: [{ "@type": "Question", name: "Quelles sont les dates de l'élection présidentielle 2027 ?", acceptedAnswer: { "@type": "Answer", text: VOTE.dates.map(([a, b]) => `${a} : ${b}`).join(". ") + "." } },
      ...VOTE.steps.map((s) => ({ "@type": "Question", name: qOf(s), acceptedAnswer: { "@type": "Answer", text: s[2].map(([x]) => x).join(" ") } }))] };
  page({ url: "/premier-vote/", title: `Premier vote en 2027 : s'inscrire et voter, étape par étape | ${NAME}`,
    desc: cut(`Premier vote à la présidentielle 2027 : vérifier son inscription, s'inscrire avant le ${VOTE.dates[0][1]}, voter ou donner procuration. Les règles officielles, sourcées.`),
    crumbs: [home, ["Premier vote", "/premier-vote/"]], ld: [faq],
    body: `<h1>Premier vote : s'inscrire et voter en 2027</h1>
<p class="lead">${esc(VOTE.intro)}</p>
<dl class="dates">${VOTE.dates.map(([a, b]) => `<div><dt>${esc(a)}</dt><dd>${esc(b)}</dd></div>`).join("")}</dl>
<p class="hint">Dates annoncées par le Gouvernement ${chips(VOTE.datesSrc)}</p>
${VOTE.steps.map(([id, t, items]) => `<section id="${id}"><h2>${esc(t)}</h2><ul>${items.map(li).join("")}</ul></section>`).join("")}
<section class="gap"><h2>À savoir</h2><ul>${VOTE.gaps.map((x) => `<li>${esc(x)}</li>`).join("")}</ul></section>
<section><h2>Et ensuite ?</h2><p>Le baromètre existe en version 18-25 ans : les mêmes ${P.length} mesures, formulées de façon plus explicite, avec un exemple lié à la situation d'un étudiant, d'un apprenti ou d'un jeune actif. Aucune recommandation de vote.</p>
<p class="actions"><a class="cta" href="/#p">Faire le baromètre</a> <a class="btn" href="/mesures/">Les mesures expliquées</a></p></section>` });

  /* Plan du site */
  page({ url: "/plan-du-site/", title: `Plan du site | ${NAME}`, desc: `Toutes les pages de ${NAME} : candidats, thèmes, mesures expliquées et premier vote.`,
    crumbs: [home, ["Plan du site", "/plan-du-site/"]],
    body: `<h1>Plan du site</h1>
<section><h2>Application</h2><ul><li><a href="/">Accueil</a></li><li><a href="/#p">Le baromètre</a></li><li><a href="/premier-vote/">Premier vote</a></li></ul></section>
<section><h2><a href="/candidats/">Candidats</a></h2><ul>${C.map((c) => `<li><a href="/candidats/${c.id}/">${esc(c.name)}</a></li>`).join("")}</ul></section>
<section><h2><a href="/themes/">Thèmes</a></h2><ul>${THEMES.map((t) => `<li><a href="/themes/${t.id}/">${esc(t.name)}</a></li>`).join("")}</ul></section>
<section><h2><a href="/mesures/">Mesures</a></h2><ul>${ALL.map((m) => `<li><a href="/mesures/${m.id}/">${esc(m.text)}</a></li>`).join("")}</ul></section>` });

  return files;
}

(async () => {
  const d = await loadData();
  const files = render(d);
  for (const g of GEN) fs.rmSync(path.join(ROOT, g), { recursive: true, force: true });
  for (const [url, html] of Object.entries(files)) {
    const dir = path.join(ROOT, url);
    fs.mkdirSync(dir, { recursive: true });
    fs.writeFileSync(path.join(dir, "index.html"), html);
  }
  const urls = ["/", ...Object.keys(files)];
  const prio = (u) => (u === "/" ? "1.0" : u === "/premier-vote/" || u.split("/").length === 3 ? "0.8" : "0.6");
  fs.writeFileSync(path.join(ROOT, "sitemap.xml"), `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.map((u) => `  <url><loc>${SITE}${u}</loc><priority>${prio(u)}</priority></url>`).join("\n")}
</urlset>
`);
  fs.writeFileSync(path.join(ROOT, "robots.txt"), `User-agent: *\nAllow: /\n\nSitemap: ${SITE}/sitemap.xml\n`);
  console.log(`${Object.keys(files).length} pages générées, sitemap : ${urls.length} adresses.`);
})();
