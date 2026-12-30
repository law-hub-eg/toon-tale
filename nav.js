// ألوان الموقع الجديدة (صفحة الدعوة للمعازيم ما بتتغيرش)
if (!location.pathname.endsWith("invite.html")) { const l = document.createElement("link"); l.rel = "stylesheet"; l.href = "theme.css"; document.head.append(l); }
// لينك مكتبة العوالم في كل الصفحات العامة
{ const n = document.querySelector("header nav");
  if (n && !n.querySelector('a[href="worlds.html"]')) { const a = document.createElement("a"); a.href = "worlds.html"; a.textContent = "العوالم الكرتونية"; if (location.pathname.endsWith("worlds.html")) a.className = "active"; n.insertBefore(a, n.lastElementChild); } }
if (typeof SB_URL === "string" && SB_URL) {
  const n = document.querySelector("header nav");
  if (n) [["account.html","حسابي"],["policies.html","الشروط"]].forEach(([h,t]) => { const a = document.createElement("a"); a.href = h; a.textContent = t; n.append(a); });
}
if (typeof SB_URL === "string" && SB_URL) document.querySelectorAll("form[data-t] button.btn").forEach(b => b.textContent = "متابعة الطلب من حسابي");
