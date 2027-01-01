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
// زرار الطلب الثابت + «اطلب ده» تحت كل قالب (الطلب بيتسجل جوه الموقع)
if (/(invitations|templates|video|worlds|gallery)(\.html)?$/.test(location.pathname)) {
  const st = document.createElement("style");
  st.textContent = ".fab{position:fixed;z-index:50;bottom:calc(14px + env(safe-area-inset-bottom,0px));right:16px;background:#FFCB4F;color:#1E1F3F;font-weight:900;padding:13px 24px;border-radius:99px;box-shadow:0 8px 24px #0005;text-decoration:none}.lr .it{display:flex;flex-direction:column;gap:10px;width:calc(50% - 8px);min-width:0;max-width:240px}.lr .it>a:first-child{width:100%;flex:1}.lr .it>a.ord{width:100%;flex:0;display:block;box-shadow:none;border:0;padding:10px;text-align:center;border-radius:99px;background:#FFCB4F;color:#1E1F3F!important;font-weight:900;text-decoration:none}body{padding-bottom:76px}";
  document.head.append(st);
  const f = document.createElement("a"); f.className = "fab"; f.textContent = "اطلب دلوقتي";
  f.href = document.getElementById("order") ? "#order" : "invitations.html#order";
  document.body.append(f);
  document.querySelectorAll(".lib a[data-o]").forEach(a => {
    let w = a.closest(".it");
    if (!w) { w = document.createElement("div"); w.className = "it"; a.replaceWith(w); w.append(a); }
    const o = w.querySelector('a[href*="wa.me"]') || w.appendChild(document.createElement("a"));
    const name = a.querySelector("b")?.textContent || "";
    o.className = "ord"; o.textContent = "اطلب ده"; o.href = "account.html"; o.removeAttribute("target");
    o.onclick = () => { try { localStorage.setItem("toonDraft", JSON.stringify({ service: "invitation_template", names: "", story: "القالب: " + name })); } catch (x) {} };
  });
  document.querySelectorAll('a[href*="wa.me/201114572182?text"]').forEach(a => {
    const t = a.closest(".card")?.querySelector("h3")?.textContent || "";
    a.href = "account.html"; a.removeAttribute("target");
    a.onclick = () => { try { localStorage.setItem("toonDraft", JSON.stringify({ service: "animation", names: "", story: "باقة فيديو: " + t })); } catch (x) {} };
  });
}

// العربي والإنجليزي
if (!location.pathname.endsWith("admin.html")) { const s = document.createElement("script"); s.src = "i18n.js"; document.head.append(s); }
