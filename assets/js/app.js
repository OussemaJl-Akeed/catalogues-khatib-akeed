/* Akeed · Catalogues Khatib — Prod by Oussema Jl */
(function () {
  "use strict";
  const $ = (s, r) => (r || document).querySelector(s);
  const esc = (s) => String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const norm = (s) => String(s || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
  const SD = {
    kiosk: "Bornes interactives, kiosques libre-service, distributeurs automatiques et bornes de commande.",
    tpe: "Terminaux de paiement (TPE/POS Android, tablettes de paiement, lecteurs) et solutions d'encaissement.",
    print: "Imprimantes thermiques, imprimantes de tickets et périphériques.",
    affich: "Écrans, affichage dynamique et signalétique numérique.",
    cash: "Automates de dépôt/recyclage de cash, ATM, bornes de change.",
    fintech: "Sociétés de paiement électronique, wallets et services financiers rencontrés (Libye).",
    banque: "Banques et institutions financières (brochures, cartes de visite).",
    retail: "Logiciels, services marketing et solutions pour le commerce (salons Tech for Retail / Euroshop).",
  };
  let D, FAV;
  const favLoad = () => { try { return new Set(JSON.parse(localStorage.kh_fav || "[]")); } catch (e) { return new Set(); } };
  const favSave = () => { try { localStorage.kh_fav = JSON.stringify([...FAV]); } catch (e) {} };
  const byId = {}, byFile = {};

  const thumb = (f) => "thumbs/" + encodeURIComponent(f);
  const full = (f) => "photos/" + encodeURIComponent(f);
  const sec = (id) => D.sections.find((s) => s.id === id);
  const prodsOf = (c) => {
    const out = (c.products || []).map((p) => ({ ...p, src: "catalogue" }));
    const idx = {}; out.forEach((p, i) => (idx[norm(p.name)] = i));
    ((c.web && c.web.products) || []).forEach((p) => {
      const k = norm(p.name);
      if (k in idx) { const o = out[idx[k]]; o.specs = { ...(o.specs || {}), ...(p.specs || {}) }; if (p.description && (p.description.length > (o.description || "").length)) o.description = p.description; o.url = p.url || o.url; o.imgsrc = p.imgsrc || o.imgsrc; o.src = "catalogue + site"; }
      else out.push({ ...p, src: "web" });
    });
    return out;
  };

  /* index de recherche */
  function buildIndex() {
    D.companies.forEach((c) => {
      byId[c.id] = c;
      c.photos.forEach((p) => (byFile[p.file] = c));
      const prods = prodsOf(c);
      c._names = norm(c.name + " " + c.id);
      c._prod = norm(prods.map((p) => p.name).join(" "));
      c._ct = norm(D.contacts.filter((k) => k.company_id === c.id).map((k) => [k.name, k.title, k.phones.join(" "), k.emails.join(" ")].join(" ")).join(" "));
      c._txt = norm([c.section_name, (c.web && c.web.about) || "", c.photos.map((p) => p.topic + " " + p.text).join(" "), prods.map((p) => (p.description || "") + " " + Object.entries(p.specs || {}).map((e) => e.join(" ")).join(" ")).join(" "), c.websites.join(" ")].join(" "));
    });
  }
  function search(q) {
    const t = norm(q).split(/\s+/).filter((x) => x.length > 1);
    if (!t.length) return [];
    return D.companies.map((c) => {
      let s = 0;
      for (const w of t) {
        if (c._names.includes(w)) s += 10; else if (c._prod.includes(w)) s += 6; else if (c._ct.includes(w)) s += 4; else if (c._txt.includes(w)) s += 1; else { s = -1; break; }
      }
      if (s > 0 && c.fav) s += 0.5;
      return { c, s };
    }).filter((x) => x.s > 0).sort((a, b) => b.s - a.s).map((x) => x.c);
  }

  /* composants */
  const star = (c) => `<button class="k-star ${FAV.has(c.id) ? "on" : ""}" data-fav="${esc(c.id)}" title="Favori">★</button>`;
  const ini = (n) => n.replace(/[^A-Za-z0-9 ]/g, "").split(" ").filter(Boolean).slice(0, 2).map((x) => x[0]).join("").toUpperCase() || "•";
  const heroCss = (c) => (c.hero ? `background-image:url('${esc(c.hero)}')` : `background-image:linear-gradient(120deg,#123f7a,#2f7bd6 60%,#7dbb2e)`);
  const card = (c) => `<div class="card k-card" style="position:relative">${star(c)}<a href="#/c/${esc(c.id)}" style="color:inherit;text-decoration:none"><div class="th" style="${heroCss(c)};${c.hero ? "" : "display:grid;place-items:center;color:#fff;font-size:38px;font-weight:800"}">${c.hero ? "" : esc(ini(c.name))}</div><div class="bd"><h3>${esc(c.name)}</h3><div class="meta">${esc(c.section_name)}</div><div class="meta">${prodsOf(c).length} produit(s) · ${(c.article && c.article.lead) ? esc(c.article.lead.slice(0, 90)) + "…" : ""}</div></div></a></div>`;
  const cards = (l) => (l.length ? `<div class="k-grid">${l.map(card).join("")}</div>` : `<div class="card" style="padding:22px">Aucun résultat.</div>`);
  const contactCard = (k) => `<div class="card k-ct"><b>${esc(k.name || "(sans nom)")}</b>${k.title ? `<span>${esc(k.title)}</span>` : ""}<a class="co" href="#/c/${esc(k.company_id)}">${esc(k.company)}</a>${k.phones.map((p) => `<a href="tel:${esc(p.replace(/[^+\d]/g, ""))}">📞 ${esc(p)}</a>`).join("")}${k.emails.map((e) => `<a href="mailto:${esc(e)}">✉ ${esc(e)}</a>`).join("")}${k.chat ? `<span>💬 ${esc(k.chat)}</span>` : ""}${k.website ? `<a href="${esc(/^https?:/.test(k.website) ? k.website : "https://" + k.website)}" target="_blank" rel="noopener">🌐 ${esc(k.website)}</a>` : ""}${k.address ? `<span>📍 ${esc(k.address)}</span>` : ""}</div>`;

  /* pages */
  function home() {
    const st = D.stats;
    const kio = D.companies.filter((c) => c.section === "kiosk"), tpe = D.companies.filter((c) => c.section === "tpe");
    const names = (l) => l.slice(0, 8).map((c) => esc(c.name)).join(" · ");
    return `<section class="hero"><h1>Catalogues Khatib</h1><p>Synthèse de ${st.photos} photos (catalogues, cartes de visite, documents) remises par Khatib : ${st.companies} sociétés classées en ${D.sections.length} rubriques, ${st.contacts} contacts et ${st.products} produits/gammes référencés, complétés avec les informations publiées sur les sites web des fournisseurs.</p><div class="actions"><a class="btn" href="#/s/kiosk">Bornes kiosk</a><a class="btn" href="#/s/tpe">TPE</a><a class="btn" href="#/contacts">Tous les contacts</a><a class="btn" href="#/fav">⭐ Favoris</a></div></section>
    <div class="stats"><div class="card stat"><div class="ic">📄</div><div><div class="v">${st.photos}</div><div class="l">photos analysées</div></div></div><div class="card stat"><div class="ic g">🏢</div><div><div class="v">${st.companies}</div><div class="l">sociétés</div></div></div><div class="card stat"><div class="ic">📦</div><div><div class="v">${st.products}</div><div class="l">produits / gammes</div></div></div><div class="card stat"><div class="ic g">☎</div><div><div class="v">${st.contacts}</div><div class="l">contacts</div></div></div></div>
    <div class="k-big"><a class="b1" href="#/s/kiosk"><h2>⭐ Bornes kiosk</h2><p>${esc(SD.kiosk)}</p><div class="ls">${kio.length} sociétés : ${names(kio)}</div></a><a class="b2" href="#/s/tpe"><h2>⭐ TPE &amp; paiement</h2><p>${esc(SD.tpe)}</p><div class="ls">${tpe.length} sociétés : ${names(tpe)}</div></a></div>
    <div class="k-sec"><h2>Toutes les rubriques</h2><p>Cliquez sur une rubrique pour voir ses sociétés.</p></div>
    <div class="k-grid">${D.sections.map((s) => `<a class="card k-card" href="#/s/${s.id}"><div class="bd"><h3>${s.fav ? "⭐ " : ""}${esc(s.name)}</h3><div class="meta">${s.n} société${s.n > 1 ? "s" : ""}</div><div class="meta">${esc(SD[s.id] || "")}</div></div></a>`).join("")}</div>`;
  }
  function sectionPage(id) {
    const s = sec(id); if (!s) return notFound();
    const l = D.companies.filter((c) => c.section === id);
    return `<div class="page-head"><div><h1>${s.fav ? "⭐ " : ""}${esc(s.name)}</h1><p>${esc(SD[id] || "")} — ${l.length} société(s).</p></div></div>${cards(l)}`;
  }
  function favPage() {
    const mine = D.companies.filter((c) => FAV.has(c.id));
    const pri = D.companies.filter((c) => c.fav && !FAV.has(c.id));
    return `<div class="page-head"><div><h1>⭐ Favoris</h1><p>Vos favoris (étoile ★ sur chaque fiche) puis les rubriques prioritaires : bornes kiosk et TPE.</p></div></div>
    <div class="k-sec"><h2>Mes favoris</h2></div>${mine.length ? cards(mine) : `<div class="card" style="padding:18px">Aucun favori pour l'instant : cliquez sur ★ sur une société.</div>`}
    <div class="k-sec"><h2>Prioritaires : bornes kiosk &amp; TPE</h2></div>${cards(pri)}`;
  }
  function companyPage(id) {
    const c = byId[id]; if (!c) return notFound();
    const w = c.web || {}, prods = prodsOf(c), cts = D.contacts.filter((k) => k.company_id === c.id), A = c.article, IM = c.imgs || [];
    const links = c.websites.map((u) => `<a class="btn sm" href="${esc(/^https?:/i.test(u) ? u : "https://" + u)}" target="_blank" rel="noopener">🌐 ${esc(u.replace(/^https?:\/\//, ""))}</a>`).join(" ");
    const fig = (im) => `<figure class="k-fig"><img loading="lazy" src="${esc(im.src)}" alt="${esc(im.caption)}">${im.caption ? `<figcaption>${esc(im.caption)}</figcaption>` : ""}</figure>`;
    let body = "";
    if (A && A.sections && A.sections.length) {
      A.sections.forEach((s, i) => { body += `<h2 class="k-h2">${esc(s.h)}</h2><p class="k-p">${esc(s.p)}</p>`; if (IM[i + 1]) body += fig(IM[i + 1]); });
      for (let i = A.sections.length + 1; i < IM.length; i++) body += fig(IM[i]);
    } else {
      body = (w.about ? `<p class="k-p">${esc(w.about)}</p>` : "") + IM.slice(1).map(fig).join("");
    }
    return `<article class="k-blog">
    <div class="k-cover" style="${heroCss(c)}"><div class="k-cover-in"><span class="chip"><a href="#/s/${c.section}" style="color:inherit">${esc(c.section_name)}</a></span><h1>${esc(A && A.title ? A.title : c.name)}</h1><div class="k-by">${esc(c.name)} · <button class="btn sm" data-fav="${esc(c.id)}">${FAV.has(c.id) ? "★ Favori" : "☆ Favori"}</button></div></div></div>
    ${A && A.lead ? `<p class="k-lead">${esc(A.lead)}</p>` : ""}
    <div class="btns" style="margin:10px 0 4px">${links}</div>
    ${body}
    ${prods.length ? `<h2 class="k-h2">Produits et gammes (${prods.length})</h2>${prods.map((p) => `<div class="card k-prod">${p.imgsrc ? `<img class="k-pimg" loading="lazy" src="${esc(p.imgsrc)}" alt="">` : ""}<h4>${esc(p.name)}</h4>${p.description ? `<div>${esc(p.description)}</div>` : ""}${p.specs && Object.keys(p.specs).length ? `<div class="sp">${Object.entries(p.specs).map(([k, v]) => `<span class="chip"><b>${esc(k)}</b>&nbsp;${esc(v)}</span>`).join("")}</div>` : ""}${p.url ? `<div class="k-src"><a href="${esc(p.url)}" target="_blank" rel="noopener">Voir sur le site officiel</a></div>` : ""}</div>`).join("")}` : ""}
    ${w.address || (w.certifications || []).length ? `<div class="card" style="padding:14px 18px;margin:14px 0">${w.address ? `<div>📍 ${esc(w.address)}</div>` : ""}${(w.certifications || []).length ? `<div class="k-src">Certifications : ${esc(w.certifications.join(", "))}</div>` : ""}</div>` : ""}
    ${cts.length ? `<h2 class="k-h2">Contact (${cts.length})</h2><div class="k-grid">${cts.map(contactCard).join("")}</div>` : ""}
    <p class="k-src" style="margin-top:22px">Sources : catalogue papier remis par Khatib${(w.source_urls || []).length ? " + site officiel" : ""}${IM.length ? ". Images : site officiel de la société." : "."}</p>
    <details class="k-det" style="margin-top:14px"><summary>Documents sources : ${c.photos.length} page(s) du catalogue papier (photos originales)</summary>
      <div class="k-gal" style="margin-top:10px">${c.photos.map((p, i) => `<figure data-ph="${esc(c.id)}:${i}"><img loading="lazy" src="${thumb(p.file)}" alt=""><figcaption>${esc(p.topic)}</figcaption></figure>`).join("")}</div>
      ${c.photos.filter((p) => p.text && p.text.trim()).map((p) => `<details class="k-det"><summary>${esc(p.topic || p.file)}</summary><pre>${esc(p.text)}</pre></details>`).join("")}
    </details></article>`;
  }
  function contactsPage() {
    const secs = D.sections;
    return `<div class="page-head"><div><h1>Contacts</h1><p>${D.contacts.length} contacts relevés sur les cartes de visite et brochures.</p></div></div><div class="k-filter"><input id="ctq" placeholder="Filtrer (nom, société, pays, téléphone, email…)"></div><div id="ctl">${ctList("")}</div>`;
  }
  function ctList(q) {
    const t = norm(q).split(/\s+/).filter(Boolean);
    const L = D.contacts.filter((k) => { const h = norm([k.name, k.title, k.company, k.phones.join(" "), k.emails.join(" "), k.address, k.website, k.chat].join(" ")); return t.every((w) => h.includes(w)); });
    const order = Object.fromEntries(D.sections.map((s, i) => [s.id, i]));
    const groups = {};
    L.forEach((k) => { const c = byId[k.company_id]; const sid = c ? c.section : "x"; (groups[sid] = groups[sid] || []).push(k); });
    return Object.keys(groups).sort((a, b) => (order[a] ?? 99) - (order[b] ?? 99)).map((sid) => `<div class="k-sec"><h2>${esc((sec(sid) || { name: "Autres" }).name)}</h2><p>${groups[sid].length}</p></div><div class="k-grid">${groups[sid].map(contactCard).join("")}</div>`).join("") || "<div class=\"card\" style=\"padding:18px\">Aucun contact.</div>";
  }
  function searchPage(q) {
    const r = search(q);
    return `<div class="page-head"><div><h1>Recherche : « ${esc(q)} »</h1><p>${r.length} résultat(s).</p></div></div>${cards(r)}`;
  }
  const notFound = () => `<div class="card" style="padding:22px">Page introuvable. <a href="#/">Accueil</a></div>`;

  /* navigation */
  function renderNav(route) {
    const cur = route[0] === "s" ? route[1] : route[0] === "c" && byId[route[1]] ? byId[route[1]].section : "";
    const item = (href, label, cnt, cls, small) => `<a href="${href}" class="${cls || ""} ${location.hash === href ? "active" : ""}">${small ? `<span>${esc(label)}<small>${esc(small)}</small></span>` : esc(label)}${cnt != null ? `<span class="count">${cnt}</span>` : ""}</a>`;
    let h = item("#/", "🏠 Accueil") + item("#/fav", "⭐ Favoris", FAV.size || null) + item("#/contacts", "☎ Contacts", D.contacts.length);
    h += `<div class="nav-label">Prioritaires</div>`;
    h += item("#/s/kiosk", "Bornes kiosk", sec("kiosk").n, "nav-kiosk", "favori");
    h += item("#/s/tpe", "TPE & paiement", sec("tpe").n, "nav-tpe2", "favori");
    h += `<div class="nav-label">Rubriques</div>`;
    D.sections.filter((s) => !s.fav).forEach((s) => {
      h += item("#/s/" + s.id, s.name, s.n);
    });
    if (cur) {
      h += `<div class="nav-label">${esc((sec(cur) || {}).name)}</div><div class="sub">${D.companies.filter((c) => c.section === cur).map((c) => `<a href="#/c/${esc(c.id)}" class="${route[0] === "c" && route[1] === c.id ? "active" : ""}">${esc(c.name)}</a>`).join("")}</div>`;
    }
    $("#nav").innerHTML = h;
  }
  function crumbs(route) {
    let h = `<a href="#/">Accueil</a>`;
    if (route[0] === "s") h += `<span class="sep">/</span><b>${esc((sec(route[1]) || {}).name || "")}</b>`;
    else if (route[0] === "c" && byId[route[1]]) { const c = byId[route[1]]; h += `<span class="sep">/</span><a href="#/s/${c.section}">${esc(c.section_name)}</a><span class="sep">/</span><b>${esc(c.name)}</b>`; }
    else if (route[0] === "contacts") h += `<span class="sep">/</span><b>Contacts</b>`;
    else if (route[0] === "fav") h += `<span class="sep">/</span><b>Favoris</b>`;
    else if (route[0] === "q") h += `<span class="sep">/</span><b>Recherche</b>`;
    $("#crumbs").innerHTML = h;
  }
  function route() {
    const r = decodeURIComponent(location.hash.replace(/^#\/?/, "")).split("/");
    const v = $("#view");
    let html;
    if (r[0] === "s") html = sectionPage(r[1]);
    else if (r[0] === "c") html = companyPage(r[1]);
    else if (r[0] === "contacts") html = contactsPage();
    else if (r[0] === "fav") html = favPage();
    else if (r[0] === "q") html = searchPage(r.slice(1).join("/"));
    else html = home();
    v.innerHTML = html;
    renderNav(r); crumbs(r);
    window.scrollTo(0, 0); $("#sidebar").classList.remove("open"); $("#scrim").classList.remove("open");
    const ct = $("#ctq"); if (ct) ct.addEventListener("input", () => ($("#ctl").innerHTML = ctList(ct.value)));
  }

  /* lightbox */
  let gal = [], gi = 0;
  function showPh() {
    const p = gal[gi]; if (!p) return;
    $("#modalBox").innerHTML = `<img src="${full(p.file)}" alt=""><div class="cap">${esc(p.topic)} (${gi + 1}/${gal.length})</div>`;
    $("#modal").classList.add("open");
  }
  document.addEventListener("click", (e) => {
    const f = e.target.closest("[data-fav]");
    if (f) { e.preventDefault(); const id = f.dataset.fav; FAV.has(id) ? FAV.delete(id) : FAV.add(id); favSave(); route(); return; }
    const ph = e.target.closest("[data-ph]");
    if (ph) { const [id, i] = ph.dataset.ph.split(":"); gal = byId[id].photos; gi = +i; showPh(); return; }
    if (e.target.id === "modalClose" || e.target.id === "modal") $("#modal").classList.remove("open");
    if (e.target.id === "modalPrev") { gi = (gi - 1 + gal.length) % gal.length; showPh(); }
    if (e.target.id === "modalNext") { gi = (gi + 1) % gal.length; showPh(); }
  });
  document.addEventListener("keydown", (e) => {
    if (!$("#modal").classList.contains("open")) return;
    if (e.key === "Escape") $("#modal").classList.remove("open");
    if (e.key === "ArrowLeft") { gi = (gi - 1 + gal.length) % gal.length; showPh(); }
    if (e.key === "ArrowRight") { gi = (gi + 1) % gal.length; showPh(); }
  });

  /* assistant local (recherche dans les données, gratuit, sans serveur) */
  function botAnswer(q) {
    const n = norm(q);
    const link = (c) => `<a href="#/c/${esc(c.id)}">${esc(c.name)}</a>`;
    const list = (l, max) => `<ul>${l.slice(0, max || 8).map((c) => `<li>${link(c)} <span style="color:var(--muted)">(${esc(c.section_name)})</span></li>`).join("")}</ul>${l.length > (max || 8) ? `<small>… et ${l.length - (max || 8)} autres : utilisez la recherche.</small>` : ""}`;
    if (/^(salut|bonjour|salam|aslema|asslema|hello|hi|ahla|3aslema)/.test(n)) return "Aslema 👋 Je peux t'aider à trouver une société, un produit ou un contact. Essaie : « bornes kiosk », « TPE », « contact Trendit ».";
    if (/(combien|nombre|stat)/.test(n) && /(societe|photo|contact|produit|fournisseur)/.test(n)) return `Le site contient ${D.stats.photos} photos, ${D.stats.companies} sociétés, ${D.stats.products} produits/gammes et ${D.stats.contacts} contacts.`;
    const hits = search(q.replace(/\b(contact|contacts|telephone|tel|numero|mail|email|whatsapp|wechat|adresse|site|web|de|du|la|le|les|chez|moi|donne|montre|je|veux|cherche|ou|est)\b/gi, " "));
    const wantContact = /(contact|telephone|tel\b|numero|mail|email|whatsapp|wechat|adresse|nrmal|rakkam)/.test(n);
    if (/(kiosk|borne|kiosque|distributeur)/.test(n)) return "Bornes kiosk :" + list(D.companies.filter((c) => c.section === "kiosk"));
    if (/(tpe|pos|terminal|paiement|encaissement)/.test(n)) return "TPE & paiement :" + list(D.companies.filter((c) => c.section === "tpe"));
    if (/(imprimante|printer|ticket)/.test(n)) return "Imprimantes :" + list(D.companies.filter((c) => c.section === "print"));
    if (/(banque|bank)/.test(n)) return "Banques :" + list(D.companies.filter((c) => c.section === "banque"));
    if (/(atm|cash|change|depot)/.test(n)) return "Cash / ATM / change :" + list(D.companies.filter((c) => c.section === "cash"));
    if (/(ecran|affichage|signage|signaletique)/.test(n)) return "Affichage :" + list(D.companies.filter((c) => c.section === "affich"));
    if (hits.length && hits[0]._names && norm(q).split(/\s+/).some((w) => w.length > 2 && hits[0]._names.includes(w))) {
      const c = hits[0];
      if (wantContact) {
        const cts = D.contacts.filter((k) => k.company_id === c.id);
        return `Contacts de ${link(c)} :` + (cts.length ? `<ul>${cts.slice(0, 6).map((k) => `<li><b>${esc(k.name)}</b>${k.title ? " (" + esc(k.title) + ")" : ""}<br>${k.phones.map(esc).join(" / ")} ${k.emails.map(esc).join(" / ")}</li>`).join("")}</ul>` : " aucun contact relevé, voir la fiche (site web).");
      }
      const pr = prodsOf(c);
      return `${link(c)} — ${esc(c.section_name)}. ${c.photos.length} photo(s)${pr.length ? ", produits : " + esc(pr.slice(0, 5).map((p) => p.name).join(", ")) : ""}.${c.web && c.web.about ? "<br>" + esc(c.web.about.slice(0, 240)) + "…" : ""}`;
    }
    if (hits.length) return `J'ai trouvé ${hits.length} résultat(s) :` + list(hits, 6);
    return "Je n'ai rien trouvé. Essaie avec un nom de société, un modèle (ex. « F600 »), ou « bornes kiosk », « TPE », « imprimantes ».";
  }
  function initBot() {
    const msgs = $("#botMsgs");
    const add = (t, me) => { const d = document.createElement("div"); d.className = "bm " + (me ? "me" : "ai"); d[me ? "textContent" : "innerHTML"] = t; msgs.appendChild(d); msgs.scrollTop = msgs.scrollHeight; };
    add("Aslema 👋 Je suis l'assistant du site (gratuit, il cherche dans les catalogues). Pose-moi une question.");
    $("#botSugg").innerHTML = ["Bornes kiosk", "TPE", "Imprimantes", "Contact Trendit", "Combien de sociétés ?"].map((s) => `<button type="button">${s}</button>`).join("");
    $("#botSugg").onclick = (e) => { if (e.target.tagName === "BUTTON") { $("#botInput").value = e.target.textContent; $("#botForm").requestSubmit(); } };
    $("#botFab").hidden = false; $("#botFab").onclick = () => { $("#bot").hidden = !$("#bot").hidden; if (!$("#bot").hidden) $("#botInput").focus(); };
    $("#botClose").onclick = () => ($("#bot").hidden = true);
    $("#botForm").onsubmit = (e) => { e.preventDefault(); const q = $("#botInput").value.trim(); if (!q) return; add(q, true); $("#botInput").value = ""; setTimeout(() => add(botAnswer(q)), 150); };
    $("#bot").addEventListener("click", (e) => { if (e.target.closest("a")) $("#bot").hidden = window.innerWidth < 700; });
  }

  window.AKEED_START = function (data) {
    D = data; FAV = favLoad(); buildIndex();
    document.body.classList.remove("locked");
    $("#year").textContent = new Date().getFullYear();
    $("#gen").textContent = "Généré le " + D.generated;
    window.addEventListener("hashchange", route);
    let tm; $("#search").addEventListener("input", (e) => { clearTimeout(tm); tm = setTimeout(() => { const v = e.target.value.trim(); location.hash = v ? "#/q/" + encodeURIComponent(v) : "#/"; }, 300); });
    $("#menuBtn").onclick = () => { $("#sidebar").classList.toggle("open"); $("#scrim").classList.toggle("open"); };
    $("#scrim").onclick = () => { $("#sidebar").classList.remove("open"); $("#scrim").classList.remove("open"); };
    const th = () => { const d = document.documentElement; const dark = d.dataset.theme === "dark"; d.dataset.theme = dark ? "light" : "dark"; try { localStorage.kh_theme = d.dataset.theme; } catch (e) {} };
    $("#themeBtn").onclick = th;
    try { if (localStorage.kh_theme) document.documentElement.dataset.theme = localStorage.kh_theme; } catch (e) {}
    route(); initBot();
  };
})();
