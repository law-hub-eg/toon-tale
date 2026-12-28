// الباقات والأسعار من قاعدة البيانات فقط
(async () => {
  if (typeof SB_URL !== "string" || !SB_URL) return;
  const r = await fetch(`${SB_URL}/rest/v1/packages?select=name,price,photo_limit,features&service=eq.invitation_template&published=eq.true&order=sort`, { headers: { apikey: SB_KEY } });
  const rows = r.ok ? await r.json() : [], box = document.getElementById("packs"); if (!rows.length) return;
  box.replaceChildren(...rows.map(p => { const c = document.createElement("div"); c.className = "card";
    [["h3", p.name], ["h2", `${p.price} ج.م`], ["p", `${p.photo_limit} صور للعروسين`], ["p", (p.features || []).map(f => f.label).join("، ")]].forEach(([t, x]) => { const e = document.createElement(t); e.textContent = x; c.append(e); });
    return c; }));
})().catch(() => {});
