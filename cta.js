// زرار «اطلبوا الدعوة دي» في معاينة القوالب بس، وعمره ما بيظهر للمعازيم (?t=)
(() => {
  const page = (location.pathname.split("/").pop() || "index").replace(/\.html$/, "") + ".html", qs = new URLSearchParams(location.search);
  if (qs.get("t")) return;
  const TPL = { "wedding-preview.html": "البوابة", "save-date.html": "احفظوا التاريخ", "lace.html": "ظرف الدانتيل", "roses.html": "ورد وشموع", "eng-velvet.html": "علبة الخاتم", "eng-sea.html": "غروب على البحر",
    "grad-arch.html": "قوس الورد", "grad-mirror.html": "البنت والمراية", "sea.html": "غوصة في حكايتكم", "tower.html": "البرج المسحور", "nile.html": "رحلة على النيل", "midnight.html": "قصر منتصف الليل",
    "nile-hero.html": "مركبنا", "tower-hero.html": "طالعين سوا", "cinderella.html": "سحر سندريلا" }, KEY = { "eng-ring": "خاتم وكروت", "bd-candles": "طفّي الشمع", "baby-book": "كتاب الحكاية" };
  const st = document.createElement("style");
  st.textContent = `.cta-tpl{position:fixed;top:54px;right:max(10px,calc(50% - 220px));z-index:99;font:800 14px Alexandria,Cairo,Tahoma,sans-serif;text-decoration:none;background:#F58A2C;color:#1E1F3F;border:2px solid #1E1F3F;border-radius:30px;padding:7px 14px}`;
  document.head.append(st);
  const a = (t, h, c) => { const x = document.createElement("a"); x.textContent = t; x.href = h; if (c) x.className = c; return x; };
  const order = n => "invitations.html?t=" + encodeURIComponent(n) + "#order";
  if (page === "templates-preview.html") {
    const b = a("اطلبوا الدعوة دي", "invitations.html#order", "cta-tpl"); document.body.append(b);
    const set = () => { const n = KEY[location.hash.slice(1).split("&")[0]] || KEY[qs.get("k")]; b.hidden = !n; b.style.display = n ? "" : "none"; if (n) b.href = order(n); };
    addEventListener("hashchange", set); set(); return;
  }
  if (TPL[page]) { document.body.append(a("اطلبوا الدعوة دي", order(TPL[page]), "cta-tpl")); return; }
})();
