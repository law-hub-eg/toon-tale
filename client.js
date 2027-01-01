// ---------- كلام كل مناسبة: العنوان والجمل الخاصة. العميل يقدر يكتب كلامه هو من «مناسبتي»
window.ttWords = (() => {
  const B = {
    wed: { ev: "الفرح", tag: "دعوة فرح", big: "فرحنا", invite: "يسعدنا ندعوكم لفرحنا", msg: "بقلوب مليانة فرحة، بندعوكم تشاركونا أول ليلة في عمرنا الجديد.", wish: "ومن غيركم الفرحة ما تكملش.", btn: "هنتجوز", bye: "مستنيينكم في ليلة العمر", dua: "بارك الله لهما وبارك عليهما وجمع بينهما في خير" },
    kk: { ev: "كتب الكتاب", tag: "دعوة كتب كتاب", big: "كتب كتابنا", invite: "يسعدنا ندعوكم لكتب كتابنا", msg: "على سنة الله ورسوله، وبحضور أحبابنا، هنقول أحلى «قبلت» في حياتنا.", wish: "دعواتكم لينا بالبركة أغلى هدية.", btn: "هنكتب الكتاب", bye: "مستنيينكم تشهدوا على فرحتنا", dua: "بارك الله لهما وبارك عليهما وجمع بينهما في خير" },
    eng: { ev: "الخطوبة", tag: "دعوة خطوبة", big: "خطوبتنا", invite: "يسعدنا ندعوكم لخطوبتنا", msg: "قلنا «أيوه»، وعايزين أول ناس تفرح معانا تبقوا إنتو.", wish: "أول خطوة في الحكاية، ومكانكم فيها محفوظ.", btn: "هنتخطب", bye: "مستنيينكم وقت لبس الدبل", dua: "اللهم أتمّ لهما على خير" },
    hen: { ev: "الحنة", tag: "دعوة حنة", big: "ليلة الحنة", invite: "يسعدنا ندعوكم لليلة الحنة", msg: "زغاريد وطبلة وحنة على الإيدين، وآخر ليلة قبل الفستان الأبيض.", wish: "البسوا ألوان، وهاتوا معاكم الزغروطة.", btn: "يلا نتحنّى", bye: "مستنيينكم والحنة جاهزة", dua: "ربنا يتمّم لهم على خير" },
    ann: { ev: "عيد الجواز", tag: "دعوة عيد جواز", big: "عيد جوازنا", invite: "يسعدنا ندعوكم لعيد جوازنا", msg: "عدّت السنين، ولسه بنضحك على نفس الحاجات. تعالوا نحتفل سوا.", wish: "كنتم معانا في الأول، وعايزينكم معانا دلوقتي.", btn: "لسه مع بعض", bye: "مستنيينكم نحتفل بالعمر الحلو", dua: "ربنا يديم بينهم المودة والرحمة" },
    grad: { ev: "التخرج", tag: "دعوة تخرج", big: "تخرجي", invite: "يسعدني ويشرفني دعوتكم", msg: "سهر الليالي خلص، وجه وقت الفرحة. وإنتو السبب في كتير منها.", wish: "دعوة حلوة منكم هي أغلى شهادة.", btn: "اتخرجنا", bye: "نتقابل يوم رمي الكاب", dua: "ربنا يجعلها بداية كل خير" },
    bd: { ev: "عيد الميلاد", tag: "دعوة عيد ميلاد", big: "عيد ميلادي", invite: "تعالوا نطفّي الشمع سوا", msg: "تورتة وبلالين وضحك من القلب، وناقصنا إنتو بس.", wish: "كل سنة وإحنا متجمعين.", btn: "يلا نحتفل", bye: "مستنيينكم بالتورتة 🎂", dua: "عقبال ميت سنة في صحة وفرحة" },
    baby: { ev: "السبوع", tag: "دعوة سبوع", big: "السبوع", invite: "بفضل الله نوّر بيتنا", msg: "ضيف صغير وصل، وعايز يتعرف على أحبابه واحد واحد.", wish: "دعواتكم يكبر في عزّ وصحة.", btn: "شوفوا البيبي", bye: "ربنا يبارك فيه ويجعله من الصالحين 🤍", dua: "ربنا يبارك فيه ويحفظه" }
  };
  const page = location.pathname.split("/").pop().replace(".html", ""), qs = new URLSearchParams(location.search);
  const own = () => { const k = page === "templates-preview" ? qs.get("k") || location.hash.slice(1).split("&")[0] : page; return k === "roses" ? "kk" : /^eng/.test(k) ? "eng" : /^grad/.test(k) ? "grad" : /^bd/.test(k) ? "bd" : /^baby/.test(k) ? "baby" : "wed"; };
  let W = null, map = null;
  const swap = n => { const t = n.nodeValue.replace(/\s+/g, " ").trim(); if (t in map && map[t] !== t) n.nodeValue = map[t]; };
  const walk = r => { const w = document.createTreeWalker(r, 4); let n; while (n = w.nextNode()) if (!/SCRIPT|STYLE|TEXTAREA/.test(n.parentNode.nodeName)) swap(n); };
  const line = (t, c = "") => { const p = document.createElement("p"); p.className = "tw " + c; p.textContent = t; return p; };
  function run(occ, mine) {
    if (W) return; W = { ...(B[occ] || B[own()]) }; if (mine) for (const k of ["msg", "wish", "bye"]) if (String(mine[k] || "").trim()) W[k] = String(mine[k]).trim().slice(0, 160);
    window.ttOcc = B[occ] ? occ : own(); const from = t => t.replace("دعوة", W.tag);
    map = { "دعوة فرح": W.tag, "دعوة زفاف": W.tag, "دعوة خطوبة": W.tag, "دعوة عيد ميلاد": W.tag, "استقبال مولود جديد": W.tag, "حكاية قبل نص الليل": W.tag + " · قبل نص الليل", "دعوة من تحت البحر": from("دعوة من تحت البحر"), "دعوة من البرج المسحور": from("دعوة من البرج المسحور"), "دعوة على النيل": from("دعوة على النيل"), "دعوة من قصر منتصف الليل": from("دعوة من قصر منتصف الليل"),
      "يسعدنا ندعوكم لفرحنا": W.invite, "يسعدنا ويشرفنا حضوركم": W.invite, "أهلًا بيكم في حكايتنا": W.invite, "قلنا «أيوه» وعاوزينكم معانا": W.msg, "تعالوا نطفّي الشمع سوا": W.msg, "بفضل الله نوّر بيتنا": W.msg,
      "بقلوب مليانة فرحة، بندعوكم تشاركونا بداية حياتنا.": W.msg, "ومن غيركم الفرحة ما تكملش.": W.wish, "فرحتنا ما تكملش غير بيكم، مستنيينكم تشاركونا ليلة العمر.": W.msg + " " + W.wish, "باقي على الفرحة": "باقي على " + W.ev, "باقي على اليوم الكبير": "باقي على " + W.ev, "مكان الفرح": "مكان " + W.ev, "هنتجوز": W.btn,
      "مستنيينكم": W.bye, "مستنيينكم 🤍": W.bye, "مستنياكم 🤍": W.bye, "مستنيينكم بالتورتة 🎂": W.bye, "ربنا يبارك فيه ويجعله من الصالحين 🤍": W.bye, "بارك الله لهما وبارك عليهما وجمع بينهما في خير": W.dua, "والدعوة جاية قريب": W.ev + " قرّب.. والدعوة جاية", ...(page === "save-date" ? { "احفظوا التاريخ": "احفظوا تاريخ " + W.ev } : {}), "كتب كتابنا": W.big, "خطوبتنا": W.big, "معذرين": "معتذرين" };
    const st = document.createElement("style"); st.textContent = ".tw{max-width:19em;margin:10px auto!important;font-size:17px;line-height:1.8;text-wrap:balance}#cover h1::before{content:\"" + W.tag + "\"!important}html[lang=en] #cover h1::before{content:\"\"!important}"; if (page !== "wedding-preview") st.textContent = st.textContent.split("#cover")[0]; document.head.append(st);
    // القوالب اللي مفيهاش مكان للجمل: بنضيف لها
    const more = document.getElementById("more"), first = [...document.querySelectorAll("section p, .st p")].find(p => /^(يسعدنا ندعوكم لفرحنا|أهلًا بيكم في حكايتنا)$/.test(p.textContent.trim()));
    if (more && page !== "lace" && more.querySelector(".box")) { const s = document.createElement("section"), b = document.createElement("div"), h = document.createElement("h2"); b.className = "box"; h.textContent = W.big === "فرحنا" ? "كلمة من القلب" : W.big; b.append(h, line(W.msg), line(W.wish)); s.append(b); more.before(s); }
    else if (first) { const n = first.parentNode.querySelector(".name"); (n || first).after(line(W.msg)); }
    const again = document.getElementById("again"); if (again && page !== "wedding-preview") again.before(line(W.dua));
    walk(document.body); new MutationObserver(l => l.forEach(m => m.type === "characterData" ? swap(m.target) : m.addedNodes.forEach(x => x.nodeType === 3 ? swap(x) : x.nodeType === 1 && walk(x)))).observe(document.body, { subtree: true, childList: true, characterData: true });
  }
  const ready = f => document.readyState === "loading" ? document.addEventListener("DOMContentLoaded", f) : f();
  if (!qs.get("t")) ready(() => run(qs.get("o"))); // المعاينة. المعزوم الحقيقي: بعد ما بياناته توصل
  return { run: (o, m) => ready(() => run(o, m)), B };
})();
// دعوة العميل الحقيقية: اسم-القالب.html?t=الرابط_السري  (من غير t الصفحة بتفضل معاينة)
(() => {
  const query = new URLSearchParams(location.search), token = query.get("t");
  // ?me=1: معاينة بأسامي الزائر (من ستوديو الدعوات). البيانات على جهازه بس ومفيش حاجة بتتحفظ
  let mine = null; if (!token && query.has("me")) try { mine = JSON.parse(localStorage.getItem("ttInv")); } catch (e) {}
  if (!token && !mine?.names) return;
  const page = location.pathname.split("/").pop().replace(".html", "");
  const root = document.documentElement;
  root.style.visibility = "hidden"; // علشان الأسامي التجريبية ما تظهرش
  const story = !!document.getElementById("gn"); // قوالب الحكاية (قصر، نيل، بحر، برج)
  const URL_ = "https://dfifzgvgnshefhwjorob.supabase.co", KEY = "sb_publishable_aZXH2-hJscUyY7MxpWVqMg_QsoZjz55";
  const rpc = async (fn, body) => {
    if (mine) { if (fn === "get_invitation") return demo(); throw new Error("demo"); }
    const r = await fetch(`${URL_}/rest/v1/rpc/${fn}`, { method: "POST", headers: { apikey: KEY, "Content-Type": "application/json" }, body: JSON.stringify(body) });
    const t = await r.text(), j = t ? JSON.parse(t) : null;
    if (!r.ok) throw new Error(j?.message || "error");
    if (fn === "get_invitation") { info = j; bookToo(j); }
    if (fn === "submit_rsvp" && body.p_attending) setTimeout(() => { try { pass(info, body.p_name); } catch (e) {} }, 1100);
    return j;
  };
  let info = null;
  // الباقة فيها كتاب: لو كتاب بس نفتح الكتاب، ولو مع الدعوة نحط زرار له
  function bookToo(d) {
    const k = d?.features; if (!Array.isArray(k) || !k.includes("book")) return;
    const url = "book.html?t=" + encodeURIComponent(token);
    if (!k.includes("template")) return location.replace(url);
    const add = () => { if (document.getElementById("ttbook")) return; const a = Object.assign(document.createElement("a"), { id: "ttbook", href: url, textContent: "كتاب حكايتنا" });
      a.style.cssText = "position:fixed;left:12px;bottom:calc(58px + env(safe-area-inset-bottom,0px));z-index:60;background:#F5C842;color:#20264B;border:2px solid #20264B;border-radius:99px;padding:8px 16px;font:800 14px Cairo,Tahoma,sans-serif;text-decoration:none;box-shadow:0 4px 14px #0006";
      document.body.append(a); };
    document.readyState === "loading" ? addEventListener("DOMContentLoaded", add) : add();
  }
  // كارت الحضور: بعد «هحضر» يطلع للمعزوم تذكرة باسمه ينزّلها ستوري
  function pass(d, who) {
    if (!d || document.getElementById("ttpass")) return;
    const host = document.createElement("div"); host.id = "ttpass"; const r = host.attachShadow({ mode: "open" });
    r.innerHTML = `<style>:host{position:fixed;inset:0;z-index:2147483000}.b{position:absolute;inset:0;background:radial-gradient(circle at 50% 40%,#4b2fa3f2,#120b2bf7);display:flex;flex-direction:column;align-items:center;justify-content:center;gap:16px;padding:16px;direction:rtl;font-family:Alexandria,Cairo,Tahoma,sans-serif;perspective:1100px;overflow:hidden}
      .c{height:min(68vh,620px);aspect-ratio:9/16;animation:in 1.1s cubic-bezier(.2,1.2,.3,1) both;transform-style:preserve-3d}canvas.k{width:100%;height:100%;border-radius:22px;display:block;box-shadow:0 24px 70px #0009,0 0 60px #ffcb4f55}.fx{position:absolute;inset:0;width:100%;height:100%;pointer-events:none}
      .a{display:flex;flex-wrap:wrap;gap:10px;justify-content:center;position:relative}button,a{font:800 15px Alexandria,Cairo,Tahoma,sans-serif;border:2px solid #1E1F3F;border-radius:99px;padding:12px 20px;background:#FFCB4F;color:#1E1F3F;cursor:pointer;text-decoration:none}.s{background:#F9F5EE}@keyframes in{from{transform:rotateY(200deg) scale(.3);opacity:0}}@media(prefers-reduced-motion:reduce){.c{animation:none}.fx{display:none}}</style>
      <div class="b" role="dialog" aria-modal="true" aria-label="كارت حضورك"><canvas class="fx"></canvas><div class="c"><canvas class="k" width="1080" height="1920" role="img"></canvas></div><div class="a"><button class="g">نزّلوها ستوري</button><button class="s x">تمام</button></div></div>`;
    document.body.append(host);
    const k = r.querySelector(".k"), g = k.getContext("2d"), F = "Alexandria,Cairo,Tahoma,sans-serif", close = () => { host.remove(); removeEventListener("keydown", esc); }, esc = e => { if (e.key === "Escape") close(); };
    r.querySelector(".x").onclick = close; addEventListener("keydown", esc); r.querySelector(".g").focus({ preventScroll: true });
    k.setAttribute("aria-label", `كارت حضور ${who} في مناسبة ${d.names}`);
    const fit = (t, y, max, size, w, c) => { do { g.font = `${w} ${size}px ${F}`; size -= 4; } while (g.measureText(t).width > max && size > 26); g.fillStyle = c; g.fillText(t, 540, y); };
    const draw = () => {
      const bg = g.createLinearGradient(0, 0, 300, 1920); bg.addColorStop(0, "#7B5CD6"); bg.addColorStop(.55, "#39258f"); bg.addColorStop(1, "#1E1F3F"); g.fillStyle = bg; g.fillRect(0, 0, 1080, 1920);
      g.save(); g.translate(540, 760); g.fillStyle = "#FFCB4F14"; for (let i = 0; i < 18; i++) { g.rotate(Math.PI / 9); g.beginPath(); g.moveTo(0, 0); g.lineTo(-110, -1700); g.lineTo(110, -1700); g.fill(); } g.restore();
      for (let i = 0; i < 90; i++) { const x = (i * 397) % 1080, y = (i * 811) % 1920; g.fillStyle = ["#FFCB4F", "#F58A2C", "#FF8FA3", "#fff"][i % 4] + "aa"; g.beginPath(); g.arc(x, y, 2 + i % 5, 0, 7); g.fill(); }
      // جسم التذكرة
      g.save(); g.shadowColor = "#0008"; g.shadowBlur = 60; g.shadowOffsetY = 24; g.fillStyle = "#FFF9EC"; g.beginPath(); const X = 90, Y = 300, W = 900, H = 1240, cut = Y + 880, q = 44;
      g.moveTo(X + 50, Y); g.lineTo(X + W - 50, Y); g.quadraticCurveTo(X + W, Y, X + W, Y + 50); g.lineTo(X + W, cut - q); g.arc(X + W, cut, q, -Math.PI / 2, Math.PI / 2, true); g.lineTo(X + W, Y + H - 50); g.quadraticCurveTo(X + W, Y + H, X + W - 50, Y + H); g.lineTo(X + 50, Y + H); g.quadraticCurveTo(X, Y + H, X, Y + H - 50); g.lineTo(X, cut + q); g.arc(X, cut, q, Math.PI / 2, -Math.PI / 2, true); g.lineTo(X, Y + 50); g.quadraticCurveTo(X, Y, X + 50, Y); g.fill(); g.restore();
      g.strokeStyle = "#1E1F3F55"; g.lineWidth = 5; g.setLineDash([18, 16]); g.beginPath(); g.moveTo(X + 70, cut); g.lineTo(X + W - 70, cut); g.stroke(); g.setLineDash([]);
      g.textAlign = "center"; g.direction = "rtl";
      g.fillStyle = "#F58A2C"; g.beginPath(); g.roundRect(330, 262, 420, 92, 46); g.fill(); fit("تذكرة حضور", 326, 380, 48, 800, "#1E1F3F");
      fit("أنا جاي.. واحجزولي مكان", 490, 780, 54, 700, "#7B5CD6"); fit(String(who).trim().slice(0, 40), 660, 780, 130, 900, "#1E1F3F");
      const s = 1.5; g.save(); g.translate(540, 770); g.scale(s, s); g.fillStyle = "#E8505B"; g.beginPath(); g.moveTo(0, 50); g.bezierCurveTo(-80, 0, -55, -55, 0, -18); g.bezierCurveTo(55, -55, 80, 0, 0, 50); g.fill(); g.restore();
      fit("مع", 920, 300, 44, 600, "#1E1F3F"); fit(String(d.names), 1060, 780, 104, 900, "#F58A2C");
      const at = d.event_at && new Date(d.event_at); if (at && !isNaN(at)) fit(at.toLocaleDateString("ar-EG", { weekday: "long", day: "numeric", month: "long", timeZone: "Africa/Cairo" }), 1300, 780, 62, 800, "#1E1F3F");
      if (d.venue) fit(String(d.venue), at ? 1400 : 1340, 780, 48, 600, "#1E1F3Fcc"); g.font = `900 46px Montserrat,${F}`; g.direction = "ltr"; g.fillStyle = "#FFF9EC"; g.fillText("TOON TALE", 540, 1700);
    };
    draw(); document.fonts?.ready.then(draw);
    r.querySelector(".g").onclick = () => k.toBlob(async b => { const f = new File([b], "my-ticket.jpg", { type: "image/jpeg" });
      if (navigator.canShare?.({ files: [f] })) return navigator.share({ files: [f] }).catch(() => {}); const a = document.createElement("a"); a.href = URL.createObjectURL(b); a.download = f.name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 4000); }, "image/jpeg", .92);
    const at = d.event_at && new Date(d.event_at); if (at && !isNaN(at) && at > Date.now()) { const z = x => x.toISOString().replace(/[-:]|\.\d+/g, ""), a = document.createElement("a"); a.className = "s"; a.target = "_blank"; a.rel = "noopener"; a.textContent = "فكّروني بالميعاد"; a.href = `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${encodeURIComponent(d.names)}&dates=${z(at)}/${z(new Date(+at + 144e5))}&location=${encodeURIComponent(d.venue || "")}`; r.querySelector(".g").after(a); }
    if (matchMedia("(prefers-reduced-motion:reduce)").matches) return;
    const fx = r.querySelector(".fx"), h = fx.getContext("2d"); fx.width = innerWidth; fx.height = innerHeight; const P = Array.from({ length: 110 }, (_, i) => ({ x: innerWidth / 2, y: innerHeight * .45, a: Math.random() * 6.3, v: 3 + Math.random() * 11, c: ["#FFCB4F", "#F58A2C", "#FF8FA3", "#8ED1FC", "#fff"][i % 5], s: 5 + Math.random() * 7 })); let n = 0;
    (function go() { if (!host.isConnected || n++ > 230) return h.clearRect(0, 0, fx.width, fx.height); h.clearRect(0, 0, fx.width, fx.height); P.forEach(p => { p.x += Math.cos(p.a) * p.v; p.y += Math.sin(p.a) * p.v + n * .035; p.v *= .97; h.save(); h.translate(p.x, p.y); h.rotate(n * .08 + p.a); h.fillStyle = p.c; h.globalAlpha = Math.max(0, 1 - n / 230); h.fillRect(-p.s / 2, -p.s / 4, p.s, p.s / 2); h.restore(); }); requestAnimationFrame(go); })();
  }
  const ERR = { "phone required": "اكتبوا رقم الموبايل", "invalid phone": "رقم الموبايل مش صحيح", "too many companions": "عدد المرافقين أكبر من المسموح",
    "try later": "جربوا تاني بعد شوية", "invalid text": "اكتبوا من غير روابط أو رموز", duplicate: "التهنئة دي اتبعتت قبل كده", "invalid link": "الرابط متوقف", demo: "دي معاينة بأساميكم، مفيش حاجة بتتحفظ." };
  const why = e => ERR[e.message] || "محصلش إرسال، جربوا تاني";
  const SAMPLE = {
    "eng-velvet": { names: "أحمد و منى", when: "الخميس ٢٢ أبريل · ٨ مساءً", place: "قاعة الياسمين" },
    "eng-sea": { names: "عمر و سلمى", when: "الجمعة ٧ مايو · وقت الغروب", place: "شاطئ اللؤلؤة" },
    "save-date": { names: "كريم و ليلى", num: "10 . 09 . 2027" },
    lace: { names: "أحمد و منى", num: "21 . 06 . 2027" },
    roses: { names: "يوسف و مريم", when: "الخميس ١٨ مارس · ٨ مساءً" },
    "grad-arch": { names: "سارة أحمد" },
    "grad-mirror": { names: "سارة أحمد", line: "١٥ يوليو · ٧ مساءً · قاعة النيل" },
  }[page];
  const id = x => document.getElementById(x);
  const demo = () => { const n = String(mine.names).slice(0, 60), [a, b] = n.split(/\s+و\s+/); let pic = ""; try { pic = localStorage.getItem("ttInvPhoto") || ""; } catch (e) {}
    return { names: n, event_at: mine.at || null, venue: String(mine.venue || "").slice(0, 80), max_companions: 3, wishes: [], photos: pic ? [1] : [],
      extra: { story: [{ t: "أول مقابلة", d: "حكايتكم هنا", x: "" }, { t: "الخطوبة", d: "تاريخكم هنا", x: "" }, { t: "كتب الكتاب", d: "تاريخكم هنا", x: "" }], program: "8:00 استقبال المعازيم\n9:00 الزفة\n10:30 العشا",
        quiz: b ? [{ q: "مين فيهم بيتأخر دايمًا؟", o: ["الاتنين", a, b] }, { q: "مين قال «بحبك» الأول؟", o: [a, b, "لسه محدش قالها"] }] : [] } }; };
  const guestPhotos = async () => mine ? { ok: true, json: async () => [localStorage.getItem("ttInvPhoto")].filter(Boolean) } : fetch(`${URL_}/functions/v1/bright-service`, { method: "POST", headers: { apikey: KEY, "Content-Type": "application/json" }, body: JSON.stringify({ token }) });
  const fail = text => { document.body.replaceChildren(Object.assign(document.createElement("p"), { textContent: text })); document.body.style.cssText = "display:grid;place-items:center;min-height:100vh;font-size:22px"; root.style.visibility = ""; };

  // حكايتنا والبرنامج واللعبة ورقم الهدية: من بيانات العميل، والقسم اللي ملوش بيانات بيختفي
  const off = e => {
    if (!e || e.dataset.off) return;
    e.dataset.off = "1"; e.hidden = true;
    if (typeof secs !== "undefined" && secs.includes(e)) secs.splice(secs.indexOf(e), 1);
  };
  const mk = (tag, props, ...kids) => { const e = Object.assign(document.createElement(tag), props || {}); e.append(...kids); return e; };
  const sec = q => document.querySelector(q)?.closest("section, .st");
  const giftNum = d => feature(d, "instapay") ? (d.extra?.gift || "").trim() : "";
  const story3 = d => feature(d, "story") ? (d.extra?.story || []).filter(x => x && x.t && x.t.trim()).slice(0, 3) : [];
  const program = d => feature(d, "program") ? (d.extra?.program || "").split("\n").map(x => x.trim()).filter(Boolean).slice(0, 8) : [];
  const questions = d => feature(d, "quiz") ? (d.extra?.quiz || []).filter(x => x && x.q && x.o?.[0] && x.o.filter(Boolean).length > 1).slice(0, 3) : [];

  function fillStory(list) {
    const pops = [...document.querySelectorAll(".pop")], wins = [...(id("wins")?.children || [])];
    const h = [...document.querySelectorAll("#app h2")].find(x => x.textContent.trim() === "حكايتنا");
    const box = pops[0]?.closest("section") || id("wins")?.closest("section") || h?.closest("section, .st");
    if (!box) return;
    if (!list.length) return off(box);
    const items = pops.length ? pops : wins.length ? wins : [...box.querySelectorAll("p")];
    items.forEach((it, i) => {
      const x = list[i];
      if (!x) return void it.remove();
      const t = x.t.trim(), date = (x.d || "").trim(), line = (x.x || "").trim();
      if (pops.length) it.dataset.t = [t, date, line].map(v => v.replaceAll("|", " ")).join("|");
      else if (wins.length) {
        const c = it.querySelector(".in2"), [b, a, z] = c.lastElementChild.children;
        b.textContent = t; a.textContent = date; z.textContent = line; c.querySelector("img").alt = t;
      } else {
        const img = it.querySelector("img"); img.alt = t;
        it.replaceChildren(img, mk("br"), mk("b", { textContent: t }), date ? " — " + date : "", ...(line ? [mk("br"), line] : []));
      }
    });
  }

  function fillProgram(lines) {
    const ol = id("prog");
    if (!ol) return;
    const box = ol.closest(".box") || ol, whole = ol.closest("section, .st");
    if (!lines.length) {
      if (whole.querySelector('a[href*="google.com/maps"]')) { box.previousElementSibling.hidden = true; box.style.display = "none"; }
      else off(whole);
      return;
    }
    const sea = !!ol.querySelector("li span");
    ol.replaceChildren(...lines.map(l => {
      const [, time = "", what = l] = l.match(/^([0-9٠-٩]{1,2}(?:[:.][0-9٠-٩]{2})?)\s*[-–:]?\s*(.+)$/) || [];
      return sea ? mk("li", null, mk("i", { textContent: "✶" }), mk("span", null, mk("b", { textContent: time }), " " + what))
        : mk("li", null, mk("b", { textContent: time }), what);
    }));
  }

  function fillGift(d) {
    const g = id("gift");
    if (!g) return;
    const num = giftNum(d), url = /^https:\/\//.test(d.gift || "") ? d.gift : "";
    const whole = g.closest("section, .st");
    if (!num && !url) {
      if (!whole.querySelector("#wf")) return off(whole);
      const btn = whole.querySelector("#chest"); btn.previousElementSibling.hidden = true; btn.style.display = "none"; g.style.display = "none";
      return;
    }
    const span = g.querySelector('span[dir="ltr"]');
    span.textContent = num; span.hidden = !num;
    if (url) g.append(mk("a", { className: "b", href: url, target: "_blank", rel: "noopener", textContent: "هدية عبر إنستاباي" }));
  }

  function fillQuiz(list) {
    const G = id("game");
    if (!G) return;
    if (!list.length) return off(G.closest("section, .st"));
    let n = 0, score = 0;
    const fx = x => { if (typeof burst === "function") burst(x); };
    (function ask() {
      if (n >= list.length) {
        G.replaceChildren(mk("h2", { textContent: `${score.toLocaleString("ar-EG")} من ${list.length.toLocaleString("ar-EG")}` }),
          mk("p", { textContent: score === list.length ? "إنتوا من العيلة أكيد! 🏆" : score ? "مش بطّال.. قرّبوا منهم أكتر" : "تعالوا الفرح واتعرفوا عليهم 😄" }),
          mk("button", { type: "button", textContent: "العبوا تاني", onclick: () => { n = score = 0; ask(); } }));
        return;
      }
      const x = list[n], answers = x.o.filter(Boolean), right = answers[0]; // الإجابة الصح هي الأولى في لوحة العروسين
      let done = false;
      const buttons = [...answers].sort(() => Math.random() - .5).map(text => mk("button", { type: "button", textContent: text }));
      buttons.forEach(b => b.onclick = () => {
        if (done) return; done = true;
        buttons.find(y => y.textContent === right).className = "ok";
        if (b.textContent === right) { score++; fx(b); } else b.className = "no";
        setTimeout(() => { n++; ask(); }, 1100);
      });
      G.replaceChildren(mk("b", { textContent: x.q }), ...buttons);
    })();
  }

  async function startStory(d) {
    if (document.readyState === "loading") await new Promise(r => document.addEventListener("DOMContentLoaded", r));
    const at = d.event_at ? new Date(d.event_at) : null, z = { timeZone: "Africa/Cairo" };
    const fmt = o => at ? at.toLocaleString("ar-EG", { ...z, ...o }) : "";
    const time = fmt({ hour: "numeric", minute: "2-digit" }), venue = d.venue || "";
    document.querySelectorAll(".name").forEach(n => { n.textContent = d.names; if (d.names.length > 16) n.style.fontSize = "26px"; });
    document.title = d.names + " | TOON TALE";

    const when = id("when");
    if (at) {
      window.EVENT_AT = d.event_at;
      const h = when.querySelector("h2");
      if (h) { h.textContent = fmt({ weekday: "long", day: "numeric", month: "long", year: "numeric" }); h.nextElementSibling.textContent = "الساعة " + time; }
      else when.textContent = fmt({ weekday: "long" }) + "، الساعة " + time;
      const vals = [fmt({ day: "numeric" }), fmt({ month: "long" }), fmt({ year: "numeric" })];
      document.querySelectorAll(".lan").forEach((l, i) => l.dataset.v = vals[i] + "|" + l.dataset.v.split("|")[1]);
    } else { off(when.closest("section, .st")); }

    const map = document.querySelector('a[href*="google.com/maps"]');
    if (map) {
      const p = map.previousElementSibling, h = p.previousElementSibling;
      h.textContent = venue; p.textContent = "";
      map.href = /^https:\/\//.test(d.map_url || "") ? d.map_url : "https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent(venue);
    }
    id("say")?.remove && (id("say").style.display = "none");
    if (!mine) document.querySelector('a[href^="invitations.html"]')?.remove();
    const has = k => !Array.isArray(d.features) || d.features.includes(k);

    fillStory(story3(d));
    fillProgram(program(d));
    fillGift(d);
    fillQuiz(questions(d));
    if (typeof mark === "function") mark();

    // تأكيد الحضور
    const f = id("rsvp"), msg = id("rn");
    if (!has("rsvp_log")) f.closest("section, .st").hidden = true;
    else {
      const name = id("gn"), btn = f.querySelector("[type=submit]"), comp = id("comp");
      if (d.guest_name) name.value = d.guest_name;
      const phone = Object.assign(document.createElement("input"), { type: "tel", placeholder: "رقم الموبايل (اختياري)", maxLength: 20 });
      phone.setAttribute("aria-label", "رقم الموبايل"); name.after(phone);
      f.querySelector("textarea")?.remove();
      const max = +d.max_companions || 0;
      if (!max) comp.style.display = "none";
      else if (comp.tagName === "SELECT") comp.replaceChildren(...Array.from({ length: max + 1 }, (_, i) => new Option(i ? "معايا " + i.toLocaleString("ar-EG") : "لوحدي", i)));
      else { comp.max = max; comp.placeholder = `عدد المرافقين (لحد ${max})`; }
      f.onsubmit = async e => {
        e.preventDefault();
        const yes = id("yes").ariaPressed === "true", no = id("no").ariaPressed === "true";
        if (!name.value.trim()) return void (msg.textContent = "اكتبوا اسمكم الأول");
        if (!yes && !no) return void (msg.textContent = "اختاروا ردكم");
        btn.disabled = true; msg.textContent = "...";
        try {
          await rpc("submit_rsvp", { p_token: token, p_name: name.value, p_phone: phone.value, p_attending: yes, p_companions: yes && max ? +comp.value || 0 : 0 });
          msg.textContent = yes ? "ردكم وصل ✓ في انتظاركم" : "ردكم وصل ✓ هنفتقدكم";
          if (typeof sendFx === "function") sendFx();
        } catch (x) { msg.textContent = why(x); }
        btn.disabled = false;
      };
    }

    // التهاني
    const wf = id("wf"), list = id("wishes");
    if (!has("wishes")) wf.closest("section, .st").hidden = true;
    else {
      const note = document.createElement("p"); note.setAttribute("role", "status"); wf.after(note);
      const wt = id("wt"), btn = wf.querySelector("[type=submit]");
      const wn = Object.assign(document.createElement("input"), { placeholder: "اسمكم", maxLength: 40 });
      wn.setAttribute("aria-label", "اسمكم"); wt.before(wn);
      if (d.guest_name) wn.value = d.guest_name;
      list.replaceChildren(...(d.wishes || []).map(w => Object.assign(document.createElement("span"), { textContent: w.name + ": " + w.body })));
      wf.onsubmit = async e => {
        e.preventDefault();
        if (!wn.value.trim() || !wt.value.trim()) return void (note.textContent = "اكتبوا اسمكم وتهنئتكم");
        btn.disabled = true; note.textContent = "...";
        try { await rpc("submit_wish", { p_token: token, p_name: wn.value, p_body: wt.value }); note.textContent = "تهنئتكم وصلت ✓"; wt.value = ""; }
        catch (x) { note.textContent = why(x); }
        btn.disabled = false;
      };
    }

    // صورة العميل مكان الرسمة
    if (d.photos?.length) {
      try {
        const r = await guestPhotos();
        const ph = r.ok ? await r.json() : [];
        if (ph.length) document.querySelectorAll('img[alt="العروسين"]').forEach(i => photoRow(i, ph));
      } catch (e) { /* تفضل الرسمة */ }
    }
    root.style.visibility = "";
  }

  // كل صور العروسين كاملة من غير قص، والضغطة بتكبر الصورة
  function photoRow(old, list) {
    if (!document.getElementById("ttpicscss")) {
      const s = document.createElement("style"); s.id = "ttpicscss";
      s.textContent = ".ttpics{display:flex;gap:12px;align-items:center;justify-content:safe center;align-self:stretch;max-width:100%;overflow-x:auto;padding:10px 6px;flex:none}.ttpics button{flex:none;width:auto;min-width:0;min-height:0;margin:0;padding:5px 5px 14px;background:#fff;border:0;border-radius:6px;box-shadow:0 8px 20px #0008;transform:rotate(var(--r));cursor:zoom-in}.ttpics button img{display:block;height:auto;width:auto;max-height:var(--h);max-width:var(--w);margin:0;border:0;border-radius:2px;object-fit:contain;animation:none;opacity:1}#ttzoom{position:fixed;inset:0;z-index:2147483600;background:#0d0820f2;display:flex;align-items:center;justify-content:center;padding:16px;cursor:zoom-out}#ttzoom img{max-width:100%;max-height:100%;border-radius:10px}";
      document.head.append(s);
    }
    const row = document.createElement("div"); row.className = "ttpics";
    const across = Math.min(list.length, 3);
    row.style.setProperty("--h", across === 1 ? "230px" : across === 2 ? "200px" : "180px");
    row.style.setProperty("--w", `calc((min(100vw, 440px) - ${40 + across * 22}px) / ${across})`);
    list.forEach((u, n) => {
      const b = document.createElement("button"), im = document.createElement("img");
      b.type = "button"; b.setAttribute("aria-label", "كبّروا الصورة " + (n + 1)); b.style.setProperty("--r", [-4, 2, -2, 4][n % 4] + "deg");
      im.src = u; im.alt = "العروسين"; b.append(im); row.append(b);
      b.onclick = () => {
        const z = document.createElement("div"), big = document.createElement("img"), shut = () => { z.remove(); removeEventListener("keydown", esc); }, esc = e => { if (e.key === "Escape") shut(); };
        z.id = "ttzoom"; big.src = u; big.alt = "العروسين"; z.append(big); z.onclick = shut; addEventListener("keydown", esc); document.body.append(z);
      };
    });
    old.replaceWith(row);
  }

  // دعوة البوابة (wedding-preview) وقوالب الخاتم والشمع والكتاب (templates-preview)
  const ready = () => document.readyState === "loading" ? new Promise(r => document.addEventListener("DOMContentLoaded", r)) : Promise.resolve();
  const feature = (d, k) => !Array.isArray(d.features) || d.features.includes(k);
  const phoneInput = () => { const i = Object.assign(document.createElement("input"), { type: "tel", placeholder: "رقم الموبايل (اختياري)", maxLength: 20 }); i.setAttribute("aria-label", "رقم الموبايل"); return i; };
  async function send(d, name, yes, phone, comp, note) {
    if (!name.trim()) return void (note.textContent = "اكتبوا اسمكم الأول");
    if (yes === null) return void (note.textContent = "اختاروا ردكم");
    note.textContent = "...";
    try {
      await rpc("submit_rsvp", { p_token: token, p_name: name, p_phone: phone, p_attending: yes, p_companions: yes && d.max_companions > 0 ? comp || 0 : 0 });
      note.textContent = yes ? "ردكم وصل ✓ في انتظاركم" : "ردكم وصل ✓ هنفتقدكم";
    } catch (x) { note.textContent = why(x); }
  }

  async function startGate(d) {
    await ready();
    const [groom, ...rest] = d.names.split(/\s+(?:و|&)\s+/), bride = rest.join(" و ");
    cfg = { ...cfg, groom, bride, date: d.event_at || cfg.date, venue: d.venue || "", address: "", map: d.map_url || "",
      story: story3(d).map(x => [(x.d || "").trim() || "♡", x.t, x.x || ""].join(" - ")).join("\n"), program: program(d).join("\n"),
      gift: !!giftNum(d), payInsta: true, payVf: true, phone: giftNum(d), maxComp: +d.max_companions || 0 };
    render();
    if (!bride) { document.querySelectorAll('[data-t="names"]').forEach(e => e.textContent = d.names); const a = document.querySelector("#hero .a"); a.hidden = a.nextElementSibling.hidden = true; }
    document.title = d.names + " | TOON TALE";
    id("story").closest("section").hidden = !cfg.story;
    if (!mine) document.querySelector('#bar a')?.remove();
    if (!d.event_at) { id("datesec").hidden = id("counts").hidden = true; }

    const f = id("rsvp"), name = id("g-name"), phone = phoneInput();
    if (!feature(d, "rsvp_log")) { f.closest("section").hidden = true; id("toRsvp").hidden = true; }
    name.closest("label").after(phone);
    id("g-msg").closest("label").hidden = true;
    if (d.guest_name) name.value = id("w-name").value = d.guest_name;
    f.onsubmit = e => { e.preventDefault(); send(d, name.value, answer, phone.value, +id("g-comp").value, id("r-note")); };

    if (!feature(d, "wishes")) id("wishsec").hidden = true;
    wishRows = (d.wishes || []).map(w => ({ name: w.name, text: w.body })); drawWishes();
    id("wishf").onsubmit = async e => {
      e.preventDefault();
      const n = id("w-note"), btn = id("w-send");
      if (!id("w-name").value.trim() || !id("w-text").value.trim()) return void (n.textContent = "اكتبوا اسمكم وتهنئتكم");
      btn.disabled = true; n.textContent = "...";
      try { await rpc("submit_wish", { p_token: token, p_name: id("w-name").value, p_body: id("w-text").value }); n.textContent = "تهنئتكم وصلت ✓"; id("w-text").value = ""; }
      catch (x) { n.textContent = why(x); }
      btn.disabled = false;
    };
    root.style.visibility = "";
  }

  async function startCards(d) {
    await ready();
    const t = TEMPLATES.find(x => x.id === new URLSearchParams(location.search).get("k"));
    if (!t) return fail("الدعوة غير متاحة.");
    let photo = "";
    if (d.photos?.length) {
      try {
        const r = await guestPhotos();
        if (r.ok) photo = (await r.json())[0] || "";
      } catch (e) { /* من غير صورة */ }
    }
    t.title = t.who = () => d.names;
    window.INV = { max: +d.max_companions || 0, map: /^https:\/\//.test(d.map_url || "") ? d.map_url : "", phone: phoneInput,
      send: (name, yes, phone, comp, note) => send(d, name, yes, phone, comp, note) };
    open(t);
    Object.assign(D, { venue: d.venue || "", date: d.event_at || "", photo });
    D.features = { photos: !!photo, countdown: !!d.event_at && t.features.countdown, map: true, rsvp: feature(d, "rsvp_log"), companions: d.max_companions > 0, gift: false, music: true };
    render(true);
    id("back").hidden = !mine; id("custom").hidden = true;
    id("music").hidden = false;
    document.title = d.names + " | TOON TALE";
    root.style.visibility = "";
  }

  // «ضيفوها للتقويم» و«شاركوا الدعوة»
  function guestTools(d) {
    const bar = mk("div", { id: "tt-tools" });
    bar.style.cssText = "position:fixed;z-index:60;bottom:calc(10px + env(safe-area-inset-bottom,0px));left:50%;transform:translateX(-50%);display:flex;gap:8px;white-space:nowrap";
    const pill = (text, onclick) => { const b = mk("button", { type: "button", textContent: text, onclick }); b.style.cssText = "width:auto;margin:0;font:700 13px Alexandria,Tahoma,sans-serif;padding:7px 14px;border-radius:99px;border:1px solid #0003;background:#fffd;color:#1E1F3F;cursor:pointer"; return b; };
    if (d.event_at) bar.append(pill("ضيفوها للتقويم", () => {
      const f = t => new Date(t).toISOString().replace(/[-:]|\.\d{3}/g, ""), esc = v => String(v || "").replace(/[\\;,]/g, "\\$&").replace(/\n/g, " ");
      const ics = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//TOON TALE//AR", "BEGIN:VEVENT", "UID:" + token + "@toontale", "DTSTAMP:" + f(Date.now()), "DTSTART:" + f(d.event_at),
        "DTEND:" + f(+new Date(d.event_at) + 3 * 36e5), "SUMMARY:" + esc(d.names), "LOCATION:" + esc(d.venue), "END:VEVENT", "END:VCALENDAR"].join("\r\n");
      const a = mk("a", { href: URL.createObjectURL(new Blob([ics], { type: "text/calendar" })), download: "invitation.ics" }); document.body.append(a); a.click(); a.remove();
    }));
    // اللينك الشخصي للمعزوم مايتشاركش
    if (!d.guest_name) bar.append(pill("شاركوا الدعوة", async e => {
      const b = e.currentTarget;
      try { if (navigator.share) await navigator.share({ title: d.names, url: location.href }); else { await navigator.clipboard.writeText(location.href); b.textContent = "اللينك اتنسخ ✓"; } } catch (x) {}
    }));
    if (bar.children.length) document.body.append(bar);
    // ألبوم الصور: من يوم المناسبة ولحد أسبوعين بعدها (database-album-alerts.sql)
    const ev = d.event_at ? +new Date(d.event_at) : 0;
    if (!ev || (Date.now() > ev - 864e5 && Date.now() < ev + 14 * 864e5)) rpc("album_open", { p_token: token }).then(k => {
      if (!k) return; const b = pill("📸 ابعتوا صوركم", () => album(k, d)); b.style.background = "#FFCB4F"; b.style.color = "#1E1F3F"; if (Date.now() > ev - 36e5 * 6) bar.replaceChildren(...[...bar.children].filter(x => !/للتقويم/.test(x.textContent))); bar.prepend(b); if (!bar.isConnected) document.body.append(bar);
    }).catch(() => {});
  }
  const shrink = f => new Promise((ok, no) => { const i = new Image(), u = URL.createObjectURL(f); i.onload = () => { const s = Math.min(1, 1600 / Math.max(i.width, i.height)), c = document.createElement("canvas"); c.width = i.width * s; c.height = i.height * s; c.getContext("2d").drawImage(i, 0, 0, c.width, c.height); URL.revokeObjectURL(u); c.toBlob(b => b ? ok(b) : no(new Error("photo")), "image/jpeg", .82); }; i.onerror = () => { URL.revokeObjectURL(u); no(new Error("photo")); }; i.src = u; });
  function album(key, d) {
    const host = mk("div", { id: "ttalbum" }), r = host.attachShadow({ mode: "open" });
    r.innerHTML = `<style>.b{position:fixed;inset:0;z-index:2147483000;background:radial-gradient(circle at 50% 20%,#4b2fa3f5,#120b2bfa);overflow:auto;display:flex;flex-direction:column;align-items:center;gap:16px;padding:40px 16px;direction:rtl;text-align:center;font-family:Alexandria,Cairo,Tahoma,sans-serif;color:#fff}h2{margin:0;font-size:27px;color:#FFCB4F}p{margin:0;font-size:16px;line-height:1.7;max-width:340px}
      .w{display:flex;flex-wrap:wrap;justify-content:center;gap:14px;padding:8px;min-height:170px}.p{background:#fff;padding:8px 8px 30px;width:124px;box-shadow:0 10px 26px #0008;animation:d .7s cubic-bezier(.2,1.4,.4,1) both;transform:rotate(var(--r))}.p img{width:100%;height:124px;object-fit:cover;display:block}.p.w8 img{opacity:.35}@keyframes d{from{transform:translateY(-60px) rotate(20deg) scale(.5);opacity:0}}
      label,button{font:800 17px Alexandria,Cairo,Tahoma,sans-serif;border:2px solid #1E1F3F;border-radius:99px;padding:14px 26px;background:#FFCB4F;color:#1E1F3F;cursor:pointer}label:focus-within{outline:3px solid #fff}button{background:#F9F5EE;font-size:15px;padding:10px 22px}input{position:absolute;opacity:0;width:1px;height:1px}@media(prefers-reduced-motion:reduce){.p{animation:none}}</style>
      <div class="b" role="dialog" aria-modal="true" aria-label="ابعتوا صوركم"><h2>الفرحة من عينيكم 📸</h2><p class="t"></p><div class="w"></div><label>اختاروا الصور<input type="file" accept="image/*" multiple></label><p class="m" role="status">الصور بتوصل لأصحاب المناسبة بس.</p><button class="x">رجوع للدعوة</button></div>`;
    document.body.append(host); const q = x => r.querySelector(x), f = q("input"), m = q(".m");
    q(".t").textContent = `صوّرتوا حاجة حلوة؟ ابعتوها لـ ${d.names} تفضل معاهم.`; const close = () => { host.remove(); removeEventListener("keydown", esc); }, esc = e => { if (e.key === "Escape") close(); }; q(".x").onclick = close; addEventListener("keydown", esc); f.focus({ preventScroll: true });
    f.onchange = async () => {
      const fs = [...f.files].slice(0, 20); let ok = 0, bad = 0; f.disabled = true;
      for (const x of fs) { m.textContent = `بنبعت ${ok + bad + 1} من ${fs.length}...`; let c;
        try { const b = await shrink(x), i = mk("img", { src: URL.createObjectURL(b), alt: "" }); c = mk("div", { className: "p w8" }); c.style.setProperty("--r", (Math.random() * 12 - 6).toFixed(1) + "deg"); c.append(i); q(".w").append(c);
          const id4 = crypto.randomUUID(), a = await fetch(`${URL_}/storage/v1/object/guest-album/${key}/${id4}.jpg`, { method: "POST", headers: { apikey: KEY, "Content-Type": "image/jpeg" }, body: b }); if (!a.ok) throw new Error("up"); c.className = "p"; ok++; } catch (e) { c?.remove(); bad++; } }
      f.disabled = false; f.value = ""; m.textContent = ok ? `وصلت ${ok === 1 ? "صورة" : ok + " صور"} ✓ شكرًا ليكم${bad ? `. و${bad} ما اتبعتش، جربوهم تاني` : ""}` : "الصور ما اتبعتتش. جربوا تاني بعد شوية.";
    };
  }

  // علامة المعاينة، وجوه موبايل الستوديو بنخفي الزراير الزيادة
  function demoMark() {
    const s = document.createElement("style"), m = mk("div", { textContent: "معاينة · TOON TALE" });
    s.textContent = self !== top ? '#ttlang,.cta-tpl,a[href^="invitations.html"],#back{display:none!important}' : "";
    m.style.cssText = "position:fixed;z-index:70;bottom:calc(8px + env(safe-area-inset-bottom,0px));left:50%;transform:translateX(-50%);font:700 12px Alexandria,Tahoma,sans-serif;padding:4px 14px;border-radius:99px;background:#1E1F3Fcc;color:#fff;pointer-events:none;white-space:nowrap";
    document.head.append(s); document.body.append(m);
  }

  async function start() {
    const d = await rpc("get_invitation", { p_token: token });
    if (!d) return fail("الدعوة غير متاحة.");
    if (!mine) window.ttWords.run(d.extra?.occ, d.extra?.words);
    ready().then(() => mine ? demoMark() : guestTools(d));
    if (story) return startStory(d);
    if (page === "wedding-preview") return startGate(d);
    if (page === "templates-preview") return startCards(d);
    const at = d.event_at ? new Date(d.event_at) : null, z = { timeZone: "Africa/Cairo" };
    const fmt = o => at ? at.toLocaleString("ar-EG", { ...z, ...o }) : "";
    const day = fmt({ weekday: "long", day: "numeric", month: "long" }), time = fmt({ hour: "numeric", minute: "2-digit" });
    const when = [day, time].filter(Boolean).join(" · "), venue = d.venue || "";
    const full = [fmt({ weekday: "long", day: "numeric", month: "long", year: "numeric" }), time].filter(Boolean).join(" · ");
    const num = at ? at.toLocaleDateString("en-GB", z).split("/").join(" . ") : "";

    // الأسامي والميعاد والمكان فوق
    document.querySelectorAll("#hero .t").forEach(p => {
      const x = p.textContent.trim();
      if (x === SAMPLE?.names) { p.textContent = d.names; if (d.names.length > 16) p.style.fontSize = "5cqw"; }
      else if (x === SAMPLE?.when) p.textContent = when;
      else if (x === SAMPLE?.place) p.textContent = venue;
      else if (x === SAMPLE?.num) p.textContent = num;
      else if (x === SAMPLE?.line) p.textContent = [when, venue].filter(Boolean).join(" · ");
      else if (x === "Class of 2027" && at) p.textContent = "Class of " + at.getFullYear();
    });
    if (page === "grad-arch") {
      const vals = [fmt({ day: "numeric", month: "long" }), time, venue];
      const spans = [...document.querySelectorAll("#hero span")].filter(x => x.querySelector("svg"));
      spans.forEach((x, i) => x.lastChild.textContent = vals[i] ?? "");
    }
    document.title = d.names + " | TOON TALE";

    // العداد والميعاد والمكان تحت
    if (at) { const old = id("count"), box = old.cloneNode(false); old.replaceWith(box); countdown(box, d.event_at); }
    else id("count").closest("section").hidden = true;
    const h = [...document.querySelectorAll("section h2")].find(x => x.textContent.trim() === "الميعاد والمكان");
    if (h) {
      const p = h.nextElementSibling; p.replaceChildren(full, document.createElement("br"), venue);
      const map = p.nextElementSibling;
      if (map?.tagName === "A") map.href = /^https:\/\//.test(d.map_url || "") ? d.map_url : "https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent(venue);
    }
    if (page === "save-date") id("seal")?.addEventListener("click", () => setTimeout(() => { id("pm").textContent = "اتختم.. مستنيينكم"; }));

    // حاجات المعاينة تختفي
    id("pic")?.closest("section")?.setAttribute("hidden", "");
    if (!mine) document.querySelector('a[href^="invitations.html"]')?.remove();
    const has = k => !Array.isArray(d.features) || d.features.includes(k);

    // تأكيد الحضور (بيتحفظ)
    const f = id("f"), msg = id("msg");
    if (!has("rsvp_log")) f.closest("section").hidden = true;
    else {
      const name = f.querySelector("[name=name]"), btn = f.querySelector("button");
      if (d.guest_name) name.value = d.guest_name;
      const phone = Object.assign(document.createElement("input"), { name: "phone", type: "tel", placeholder: "رقم الموبايل (اختياري)", maxLength: 20 });
      phone.setAttribute("aria-label", "رقم الموبايل"); name.after(phone);
      let comp = null;
      if (d.max_companions > 0) {
        comp = Object.assign(document.createElement("input"), { type: "number", min: 0, max: d.max_companions, placeholder: `عدد المرافقين (لحد ${d.max_companions})` });
        comp.setAttribute("aria-label", "عدد المرافقين"); phone.after(comp);
      }
      f.onsubmit = async e => {
        e.preventDefault();
        const go = f.querySelector("[name=go]:checked");
        if (!name.value.trim()) return void (msg.textContent = "اكتبوا اسمكم الأول");
        if (!go) return void (msg.textContent = "اختاروا ردكم");
        btn.disabled = true; msg.textContent = "...";
        try {
          await rpc("submit_rsvp", { p_token: token, p_name: name.value, p_phone: phone.value, p_attending: go.value === "yes", p_companions: +(comp?.value || 0) });
          msg.textContent = go.value === "yes" ? "ردكم وصل ✓ في انتظاركم" : "ردكم وصل ✓ هنفتقدكم";
        } catch (x) { msg.textContent = why(x); }
        btn.disabled = false;
      };
    }

    // التهاني (بتتحفظ، وبتظهر هنا بعد موافقة العروسين)
    const wf = id("wf"), words = id("words");
    if (!has("wishes")) wf.closest("section").hidden = true;
    else {
      const note = document.createElement("p"); note.setAttribute("role", "status"); wf.after(note);
      const wn = id("wn"), wt = id("wt"), btn = wf.querySelector("button");
      if (d.guest_name) wn.value = d.guest_name;
      words.replaceChildren(...(d.wishes || []).map(w => {
        const p = document.createElement("p"), b = document.createElement("b"); b.textContent = w.name + ": "; p.append(b, w.body); return p;
      }));
      wf.onsubmit = async e => {
        e.preventDefault();
        if (!wn.value.trim() || !wt.value.trim()) return void (note.textContent = "اكتبوا اسمكم وتهنئتكم");
        btn.disabled = true; note.textContent = "...";
        try { await rpc("submit_wish", { p_token: token, p_name: wn.value, p_body: wt.value }); note.textContent = "تهنئتكم وصلت ✓"; wt.value = ""; }
        catch (x) { note.textContent = why(x); }
        btn.disabled = false;
      };
    }

    // صورة العميل من لوحة العروسين (لو موجودة)
    const slot = id(page === "grad-arch" ? "girl" : "mine");
    if (slot && d.photos?.length) {
      try {
        const r = await guestPhotos();
        const list = r.ok ? await r.json() : [];
        if (list[0]) { if (page === "grad-arch") { slot.className = "photo"; } slot.src = list[0]; slot.hidden = false; }
      } catch (e) { /* تفضل الرسمة */ }
    }
    root.style.visibility = "";
  }
  start().catch(() => fail("تعذر فتح الدعوة، جربوا تاني."));
})();
// المعاينة: زرار «اطلبوا الدعوة دي». الألعاب: في المعاينة، وعند المعازيم لو العميل مفعّلها
(() => { const add = f => { const s = document.createElement("script"); s.src = f; document.head.append(s); }; if (!new URLSearchParams(location.search).get("t")) add("cta.js"); add("games.js"); })();
