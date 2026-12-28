(async () => {
  if (!SB_URL) return;
  const { data } = await supabase.createClient(SB_URL, SB_KEY).from("settings").select("key,value").in("key", ["terms","privacy","refunds"]);
  const rows = (data || []).filter(r => r.value.trim()); if (!rows.length) return;
  const box = document.getElementById("app"); box.replaceChildren();
  const names = { terms: "شروط الاستخدام", privacy: "الخصوصية", refunds: "الدفع والاسترجاع" };
  rows.forEach(r => { const h = document.createElement("h2"), p = document.createElement("div"); h.textContent = names[r.key]; p.className = "card"; p.style.whiteSpace = "pre-line"; p.textContent = r.value; box.append(h, p); });
})();
