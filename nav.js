// الهوية المعتمدة وشريط التنقل الموحد (صفحة الدعوة للمعازيم ما بتتغيرش)
if (!location.pathname.endsWith("invite.html")) {
  const add = h => { const l = document.createElement("link"); l.rel = "stylesheet"; l.href = h; document.head.append(l); };
  add("https://fonts.googleapis.com/css2?family=Alexandria:wght@400;700;900&family=Montserrat:wght@900&display=swap"); add("theme.css");
  const page = location.pathname.split("/").pop();
  const sec = /invitations|template/.test(page) ? "invites" : /worlds/.test(page) ? "worlds" : /video/.test(page) ? "motion" : "";
  if (sec) document.body.dataset.sec = sec;
  const n = document.querySelector("header nav");
  if (n && !document.body.classList.contains("pkg")) {
    const on = sec || "";
    const items = [["index.html", "الرئيسية", ""], ["invitations.html", "INVITES", "invites"], ["video.html", "MOTION", "motion"], ["#contact", "تواصلوا معنا", null]];
    if (!document.getElementById("contact")) items[3][0] = "index.html#contact";
    if (typeof SB_URL === "string" && SB_URL) items.push(["account.html", "حسابي", null, "acc"]);
    n.replaceChildren(...items.map(([h, t, k, c]) => { const a = document.createElement("a"); a.href = h; a.textContent = t; a.className = c || (k && k === on ? "active" : ""); return a; }));
  }
}
if (typeof SB_URL === "string" && SB_URL) document.querySelectorAll("form[data-t] button.btn").forEach(b => b.textContent = "متابعة الطلب من حسابي");
// المرحلة 1: ملاحظة «قيد التجهيز» في صفحات الطلب. تتشال لما الطلبات ترجع
if (/(invitations|video|template|templates|worlds)\.html$/.test(location.pathname)) {
  const p = document.createElement("p"); p.setAttribute("role", "status");
  p.textContent = "قيد التجهيز: استقبال الطلبات المدفوعة متوقف مؤقتًا.";
  p.style.cssText = "margin:0;padding:10px 16px;text-align:center;font-weight:700;background:#FFCB4F;color:#1E1F3F";
  document.body.prepend(p);
}

// العربي والإنجليزي
if (!location.pathname.endsWith("admin.html")) { const s = document.createElement("script"); s.src = "i18n.js"; document.head.append(s); }
