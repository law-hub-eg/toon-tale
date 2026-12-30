const app = document.getElementById("world-app");
const mk = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; };
const go = (t, h, c = "btn") => { const a = mk("a", c, t); a.href = h; return a; };
const cover = w => {
  if (/^(https:\/\/|world-[\w-]+\.jpg$)/.test(w.cover_url || "")) { const i = mk("img", "cover"); i.src = w.cover_url; i.alt = w.name; return i; }
  const d = mk("div"); d.innerHTML = worldCover(w); const s = d.firstChild; s.classList.add("cover"); return s; // الرسم من الكود بس
};
const fits = (w, o) => !o || !w.occasions?.length || w.occasions.includes(o);
const chips = (items, current, pick) => {
  const box = mk("div", "chips");
  items.forEach(([v, t]) => { const b = mk("button", "", t); b.type = "button"; b.setAttribute("aria-pressed", v === current); b.onclick = () => pick(v); box.append(b); });
  return box;
};

function library(worlds) {
  let occ = "", prod = new URLSearchParams(location.search).get("p") || "";
  const draw = () => {
    const grid = mk("div", "grid");
    worlds.filter(w => fits(w, occ) && (!prod || w.products.includes(prod))).forEach(w => {
      const a = go("", `worlds.html?w=${encodeURIComponent(w.slug)}${occ ? "&o=" + encodeURIComponent(occ) : ""}`, "card world");
      a.append(cover(w), mk("h3", "", w.name), mk("p", "", w.tagline)); grid.append(a);
    });
    if (!grid.children.length) grid.append(mk("p", "c", "مفيش عالم متاح للاختيار ده."));
    app.replaceChildren(mk("h1", "c", "مكتبة العوالم الكرتونية"),
      mk("p", "c", "كل حكاية لها عالم.. وكل شخص له حكاية تستحق أن تُروى."),
      mk("p", "c", "المناسبة"), chips([["", "الكل"], ...OCCASIONS.map(o => [o, o])], occ, v => { occ = v; draw(); }),
      mk("p", "c", "المنتج"), chips([["", "الكل"], ...Object.entries(PRODUCTS).map(([k, p]) => [k, p.label])], prod, v => { prod = v; draw(); }),
      mk("br"), grid);
  };
  draw();
}

function page(w) {
  document.title = `${w.name} | TOON TALE`;
  let occ = new URLSearchParams(location.search).get("o") || "";
  const stage = mk("div", "stage"); stage.append(cover(w));
  for (let n = 0; n < 12; n++) { const d = mk("i"); d.style.left = (n * 8 + 4) + "%"; d.style.animationDelay = -(n * 1.7 % 7) + "s"; stage.append(d); }
  const out = [go("← كل العوالم", "worlds.html", "btn alt"), mk("h1", "c", w.name), mk("p", "c", w.tagline), stage, mk("p", "c", w.description)];
  const yt = (w.video_url || "").match(/(?:youtu\.be\/|v=|shorts\/)([\w-]{11})/);
  if (yt) { const f = mk("iframe", "frame"); f.src = "https://www.youtube-nocookie.com/embed/" + yt[1]; f.title = "معاينة " + w.name; f.allowFullscreen = true; out.push(f); }
  const occasions = w.occasions?.length ? w.occasions : OCCASIONS, box = mk("div"), prods = mk("div", "grid"), msg = mk("p", "c");
  msg.setAttribute("role", "status");
  const drawOcc = () => box.replaceChildren(chips(occasions.map(o => [o, o]), occ, v => { occ = v; msg.textContent = ""; drawOcc(); }));
  drawOcc();
  w.products.filter(k => PRODUCTS[k]).forEach(k => {
    const p = PRODUCTS[k], card = mk("div", "card c"), b = mk("button", "btn", "ابدئي تصميم تجربتك"); b.type = "button";
    b.onclick = () => {
      if (!occ) { msg.textContent = "اختاري المناسبة الأول 👆"; msg.scrollIntoView({ block: "center" }); return; }
      if (!linked()) { location.href = "https://wa.me/201114572182?text=" + encodeURIComponent(`طلب ${p.name}\nالعالم: ${w.name}\nالمناسبة: ${occ}`); return; }
      try { localStorage.setItem("toonDraft", JSON.stringify({ service: p.service, names: "", story: "", world: w.name, world_slug: w.slug, occasion: occ, product: p.name })); } catch (x) {}
      location.href = "account.html";
    };
    card.append(mk("h3", "", p.name), mk("p", "", p.label), mk("p", "", p.text), b); prods.append(card);
  });
  out.push(mk("h2", "", "المناسبة"), box, msg, mk("h2", "", "المنتجات في العالم ده"), prods);
  app.replaceChildren(...out);
}

loadWorlds().then(list => {
  const slug = new URLSearchParams(location.search).get("w"), w = slug && list.find(x => x.slug === slug);
  if (w) page(w); else library(list);
});
