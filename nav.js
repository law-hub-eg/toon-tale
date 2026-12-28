if (typeof SB_URL === "string" && SB_URL) {
  const n = document.querySelector("header nav");
  if (n) [["account.html","حسابي"],["policies.html","الشروط"]].forEach(([h,t]) => { const a = document.createElement("a"); a.href = h; a.textContent = t; n.append(a); });
}
