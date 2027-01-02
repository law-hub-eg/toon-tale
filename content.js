// يعرض المحتوى المنشور من لوحة الإدارة في الرئيسية
(async () => {
  if (typeof SB_URL !== "string" || !SB_URL) return;
  const r = await fetch(`${SB_URL}/rest/v1/content_items?select=kind,title,body,url&published=eq.true&order=sort`, { headers: { apikey: SB_KEY } });
  if (!r.ok) return;
  const s = await fetch(`${SB_URL}/rest/v1/settings?select=key,value&or=(key.like.c:*,key.like.img:*)`, { headers: { apikey: SB_KEY } });
  const set = Object.fromEntries((s.ok ? await s.json() : []).map(x => [x.key, x.value]));
  document.querySelectorAll("[data-c]").forEach(e => { if (set["c:" + e.dataset.c]) e.textContent = set["c:" + e.dataset.c]; });
  const page = (location.pathname.split("/").pop() || "index").replace(/\.html$/, "") + ".html";
  if (page !== "index.html") return;
  const rows = await r.json(), main = document.querySelector("main"), end = document.querySelector(".ns2") || document.getElementById("contact");
  [["portfolio", "من أعمالنا"], ["review", "آراء عملائنا"], ["faq", "أسئلة تانية"]].forEach(([kind, title]) => {
    const list = rows.filter(x => x.kind === kind); if (!list.length) return;
    const s = document.createElement("section"), h = document.createElement("h2"), g = document.createElement("div"); h.textContent = title; g.className = "grid"; s.className = "ns added";
    list.forEach(x => { const c = document.createElement("div"), t = document.createElement("h3"), p = document.createElement("p"); c.className = "card"; t.textContent = x.title; p.textContent = x.body; c.append(t, p);
      if (x.url?.startsWith("https://")) { const a = document.createElement("a"); a.href = x.url; a.target = "_blank"; a.rel = "noopener"; a.textContent = "شاهد"; c.append(a); } g.append(c); });
    s.append(h, g); main.insertBefore(s, end);
  });
})().catch(() => {});
