auth(async function render(user) {
  const members = q(await db.from("event_members").select("event_id").eq("user_id", user.id));
  const events = members.length ? q(await db.from("events").select("*").in("id", members.map(m => m.event_id))) : [];
  const [cl, code] = input("عندك كود دعوة من شريكك؟");
  const join = card(cl, button("قبول", async () => { q(await db.rpc("accept_partner", { p_code: code.value.trim() })); await render(user); }, "btn alt")), all = [];
  for (const ev of events) {
    const G = { inv: [], book: [], txt: [], ppl: [], pic: [], fun: [], say: [] }; let guests = [];
    const has = q(await db.rpc("event_features", { p_event: ev.id }));
    const bookOnly = has.includes("book") && !has.includes("template");
    if (has.includes("book")) G.book.push(await bookCard(ev, () => render(user)));
    const base = inviteUrl(ev, "-").slice(0, -1);
    const copy = t => { const s = el("span"), w = el("select"); w.setAttribute("aria-label", "رايحة لمين؟"); w.style.cssText = "width:auto;display:inline-block;margin:0 8px";
      [["", "لأي حد"], ["friend", "لصحابنا"], ["aunt", "لطنط"], ["boss", "للمدير"], ["kid", "للأطفال"], ["far", "للمسافرين"]].forEach(([v, x]) => { const o = el("option", "", x); o.value = v; w.append(o); });
      s.append(button("نسخ الرابط", async () => navigator.clipboard.writeText(base + t + (w.value ? "&w=" + w.value : "")), "btn alt"), w); return s; };
    const [a, welcome] = input("رسالة الترحيب", ev.welcome, "area"), [b, venue] = input("المكان", ev.venue), [c, map] = input("رابط الخريطة (https)", ev.map_url),
      [d, phone] = input("واتساب العروسين", ev.design?.phone, "tel"), [e, gift] = input("رابط إنستاباي (اختياري)", ev.gift?.url),
      [f, max] = input("أقصى مرافقين للرابط العام", ev.max_companions, "number"), [g, mod] = input("اسمح للإدارة بمراجعة التهاني", "", "checkbox");
    mod.checked = ev.admin_moderation; mod.style.width = "auto"; e.hidden = !has.includes("instapay");
    // محتوى الدعوة: حكايتنا والبرنامج ورقم الهدية ولعبة العروسين
    const x = ev.design?.extra || {}, parts = [], read = {};
    const add = (title, ...fields) => parts.push(el("h3", "", title), ...fields.map(f => Array.isArray(f) ? f[0] : f));
    if (has.includes("story")) {
      const rows = ["أول مقابلة", "الخطوبة", "كتب الكتاب"].map((t, i) => [
        input(`محطة ${i + 1}: العنوان`, x.story?.[i]?.t ?? "", "text"), input("التاريخ", x.story?.[i]?.d), input("جملة قصيرة (اختياري)", x.story?.[i]?.x)]);
      rows.forEach((r, i) => r[0][1].placeholder = ["أول مقابلة", "الخطوبة", "كتب الكتاب"][i]);
      add("حكايتنا", ...rows.map((r, i) => fold(r[0][1].value || ["أول مقابلة", "الخطوبة", "كتب الكتاب"][i], ...r.map(f => f[0]))));
      read.story = () => rows.map(([t, d, l]) => ({ t: t[1].value.trim(), d: d[1].value.trim(), x: l[1].value.trim() }));
    }
    if (has.includes("program")) {
      const p = input("كل فقرة في سطر، مثال: 8:00 استقبال المعازيم", x.program, "area");
      add("برنامج الليلة", p); read.program = () => p[1].value.trim();
    }
    if (has.includes("instapay")) {
      const g = input("رقم إنستاباي أو فودافون كاش (اختياري)", x.gift, "tel");
      add("رقم الهدية", g); read.gift = () => g[1].value.trim();
    }
    if (has.includes("quiz")) {
      const qs = [0, 1, 2, 3, 4, 5].map(i => [input(`سؤال ${i + 1}`, x.quiz?.[i]?.q), input("الإجابة الصح", x.quiz?.[i]?.o?.[0]),
        input("إجابة غلط", x.quiz?.[i]?.o?.[1]), input("إجابة غلط", x.quiz?.[i]?.o?.[2])]);
      add("لعبة: تعرفوا العروسين قد إيه؟", ...qs.map((r, i) => fold(r[0][1].value || `سؤال ${i + 1}`, ...r.map(f => f[0]))));
      read.quiz = () => qs.map(([q_, ...o]) => ({ q: q_[1].value.trim(), o: o.map(a => a[1].value.trim()) }));
    }
    if (parts.length) parts.push(el("p", "", "أي جزء تسيبوه فاضي مش هيظهر في الدعوة."), button("حفظ محتوى الدعوة", async () => {
      const extra = { ...x }; for (const k in read) extra[k] = read[k]();
      q(await db.from("events").update({ design: { ...ev.design, extra } }).eq("id", ev.id));
      await render(user); $("msg").textContent = "اتحفظ ✓";
    }));

    G.inv.push(card(el("h3", "", "بيانات الدعوة"), a, b, c, d, e, f, g, button("حفظ", async () => {
      if (gift.value && !gift.value.startsWith("https://")) throw new Error("رابط إنستاباي لازم يبدأ بـ https");
      const digits = phone.value.replace(/\D/g, "").replace(/^0(?=1)/, "20");
      q(await db.from("events").update({ welcome: welcome.value, venue: venue.value, map_url: map.value || null, design: { ...ev.design, phone: digits },
        gift: { url: gift.value }, gift_enabled: !!gift.value && has.includes("instapay"), max_companions: +max.value, admin_moderation: mod.checked }).eq("id", ev.id));
      await render(user);
    })));
    if (parts.length) G.txt.push(card(...parts));
    // مناسبة الدعوة وجملها الخاصة
    const ex = ev.design?.extra || {}, wd = ex.words || {}, [o1, oc] = select("الدعوة دي لإيه؟", OCCS, ex.occ || ""), [w1, m1] = input("جملة الدعوة (سيبوها فاضية لجملتنا الجاهزة)", wd.msg, "area"), [w2, m2] = input("جملة تانية (اختياري)", wd.wish), [w3, m3] = input("جملة الختام (اختياري)", wd.bye);
    [m1, m2, m3].forEach(f => f.maxLength = 160);
    G.txt.unshift(card(el("h3", "", "المناسبة وكلام الدعوة"), o1, w1, w2, w3, button("حفظ الكلام", async () => { q(await db.from("events").update({ design: { ...ev.design, extra: { ...ex, occ: oc.value, words: { msg: m1.value.trim(), wish: m2.value.trim(), bye: m3.value.trim() } } } }).eq("id", ev.id)); await render(user); })));
    G.fun.push(await funCard(ev, () => render(user), has.includes("quiz")));
    const st = db.storage.from("couple-photos"), files = q(await st.list(ev.id));
    const [fl, file] = input(`صور العروسين (${files.length})`, "", "file"); file.accept = "image/jpeg,image/png,image/webp";
    const photos = card(fl, button("رفع", async () => {
      const img = file.files[0]; if (!img) throw new Error("اختاري صورة");
      const free = Array.from({ length: 10 }, (_, i) => String(i + 1)).find(n => !files.some(x => x.name === n));
      if (!free) throw new Error("وصلتي للحد");
      const up = await st.upload(`${ev.id}/${free}`, img, { contentType: img.type });
      if (up.error) throw new Error(/row-level/i.test(up.error.message) ? "وصلتي لحد صور الباقة" : up.error.message);
      await render(user);
    }));
    for (const x of files) { const u = q(await st.createSignedUrl(`${ev.id}/${x.name}`, 600)), im = el("img"); im.src = u.signedUrl; im.alt = ""; im.style.width = "90px";
      photos.append(el("p"), im, button("مسح", async () => { q(await st.remove([`${ev.id}/${x.name}`])); await render(user); }, "btn alt")); }
    G.inv.push(photos);
    const rsvps = has.includes("rsvp_log") ? q(await db.from("rsvps").select("*").eq("event_id", ev.id)) : [];
    const wishes = has.includes("wishes") ? q(await db.from("wishes").select("*").eq("event_id", ev.id)) : [];
    if (has.includes("guest_links")) {
      guests = q(await db.from("guests").select("*").eq("event_id", ev.id));
      const [gn, name] = input("اسم المعزوم"), [gp, gphone] = input("موبايله", "", "tel"), [gm, gmax] = input("مرافقين مسموحين", 0, "number");
      G.ppl.push(card(el("h3", "", "لينك باسم كل معزوم"), gn, gp, gm, button("إضافة", async () => { q(await db.from("guests").insert({ event_id: ev.id, name: name.value, phone: gphone.value || null, max_companions: +gmax.value })); await render(user); }),
        ...guests.map(x => { const r = el("p", "", `${x.name} | ${x.opened_at ? "فتح الدعوة" : "لسه مفتحش"} | ${rsvps.some(y => y.guest_id === x.id) ? "رد" : "مردش"} `);
          r.append(copy(x.token), button("مسح", async () => { q(await db.from("guests").delete().eq("id", x.id)); await render(user); }, "btn alt")); return r; })));
    }
    if (has.includes("rsvp_log")) G.ppl.unshift(card(el("h3", "", `الحضور المتوقع: ${rsvps.filter(r => r.attending).reduce((s, r) => s + 1 + r.companions, 0)} | اعتذار: ${rsvps.filter(r => !r.attending).length}`),
      ...rsvps.map(r => el("p", "", `${r.name} | ${r.attending ? "حاضر +" + r.companions : "معتذر"} | ${r.phone || ""}`))));
    if (has.includes("wishes")) G.say.push(card(el("h3", "", "كلام من القلب"), ...wishes.map(w => { const r = el("p", "", `${w.name}: ${w.body} (${w.status}) `);
      [["approved", "نشر"], ["hidden", "إخفاء"]].forEach(([s, t]) => r.append(button(t, async () => { q(await db.from("wishes").update({ status: s }).eq("id", w.id)); await render(user); }, "btn alt")));
      r.append(button("حذف", async () => { q(await db.from("wishes").delete().eq("id", w.id)); await render(user); }, "btn alt")); return r; })));
    if (has.includes("export")) G.ppl.push(card(button("تصدير الردود والتهاني", async () => {
      const cell = v => `"${String(v ?? "").replace(/^[=+\-@]/, "'$&").replace(/"/g, '""')}"`;
      const rows = [["النوع", "الاسم", "الرد/الرسالة", "المرافقين", "الموبايل"], ...rsvps.map(r => ["حضور", r.name, r.attending ? "حاضر" : "معتذر", r.companions, r.phone]), ...wishes.map(w => ["تهنئة", w.name, w.body, "", ""])];
      const l = link("", URL.createObjectURL(new Blob(["\ufeff" + rows.map(r => r.map(cell).join(",")).join("\n")], { type: "text/csv" }))); l.download = "toon-tale.csv"; l.click();
    })));
    const [pl, mail] = input("إيميل أو موبايل خطيبك أو مراتك"), out = el("p");
    if (bookOnly) { G.inv = []; G.txt = []; G.ppl = []; G.fun = []; }
    G.inv.push(card(el("h3", "", "خطيبك أو مراتك (شخص واحد بس)"), pl, button("إنشاء كود دعوة", async () => {
      const to = asEmail(mail.value); if (!to.includes("@")) throw new Error("اكتبي إيميل أو رقم موبايل صحيح");
      out.textContent = "الكود (لشخص واحد، صالح 3 أيام): " + q(await db.rpc("invite_partner", { p_event: ev.id, p_email: to }));
    }, "btn alt"), out));
    // ألبوم صور المعازيم
    const ga = db.storage.from("guest-album"), got = await ga.list(String(ev.id), { limit: 200, sortBy: { column: "created_at", order: "desc" } }), shots = (got.data || []).filter(x => x.name.endsWith(".jpg")), on = ev.design?.album !== "off", wall = el("div", "wall");
    if (shots.length) { const us = (await ga.createSignedUrls(shots.map(x => `${ev.id}/${x.name}`), 3600)).data || [];
      const save = async (u, i) => { const b = await (await fetch(u)).blob(), l = link("", URL.createObjectURL(b)); l.download = `toon-tale-${i + 1}.jpg`; l.click(); setTimeout(() => URL.revokeObjectURL(l.href), 5000); };
      us.forEach((u, i) => { const f = el("figure"), im = el("img"); im.src = u.signedUrl; im.alt = `صورة ${i + 1} من المعازيم`; im.loading = "lazy"; f.append(im, button("تنزيل", () => save(u.signedUrl, i), "btn alt"), button("مسح", async () => { if (!confirm("نمسح الصورة دي خالص؟")) return; q(await ga.remove([`${ev.id}/${shots[i].name}`])); await render(user); }, "btn alt")); wall.append(f); });
      G.pic.push(card(el("h3", "", `${shots.length} صورة من المعازيم`), button("نزّلوا الكل", async () => { for (const [i, u] of us.entries()) { await save(u.signedUrl, i); await new Promise(r => setTimeout(r, 350)); } }), wall)); }
    else G.pic.push(card(el("h3", "", "ألبوم المعازيم"), el("p", "", on ? "يوم المناسبة هيظهر للمعازيم زرار «ابعتوا صوركم» جوه الدعوة، والصور هتتجمع هنا. محدش بيشوفها غيركم." : "الألبوم مقفول. المعازيم مش هيشوفوا زرار الصور.")));
    G.pic.push(button(on ? "اقفلوا الألبوم" : "افتحوا الألبوم", async () => { q(await db.from("events").update({ design: { ...ev.design, album: on ? "off" : "on" } }).eq("id", ev.id)); await render(user); }, "btn alt"));
    if (bookOnly) G.pic = [];
    // فوق: الدعوة والأرقام. تحت: تبويبات
    const yes = rsvps.filter(r => r.attending), left = guests.filter(x => !rsvps.some(y => y.guest_id === x.id)).length, days = ev.event_at ? Math.ceil((new Date(ev.event_at) - Date.now()) / 864e5) : null;
    const big = (n, t) => { const d = el("div", "big"); d.append(el("b", "", String(n)), el("span", "", t)); return d; }, nums = el("div", "bigs");
    if (has.includes("rsvp_log")) nums.append(big(yes.reduce((s, r) => s + 1 + r.companions, 0), "جايين"), big(rsvps.length - yes.length, "اعتذروا")); if (guests.length) nums.append(big(left, "لسه مردوش")); if (days > 0) nums.append(big(days, "يوم فاضل"));
    const see = link(bookOnly ? "شوفوا كتابكم" : "شوفوا دعوتكم", bookOnly ? bookUrl(ev) : inviteUrl(ev)); see.target = "_blank"; const top = card(el("h2", "", ev.names), ...(ev.is_active ? [nums, see, " ", bookOnly ? button("نسخ لينك الكتاب", () => navigator.clipboard.writeText(bookUrl(ev)), "btn alt") : copy(ev.public_token)] : [el("p", "", "الرابط بيتفعّل أول ما الدفع يتأكد. تقدروا تجهزوا المحتوى من دلوقتي.")])); top.classList.add("top");
    render.tabs = render.tabs || {};
    const list = [["book", "الكتاب"], ["inv", bookOnly ? "الشريك" : "الدعوة"], ["ppl", `المعازيم (${rsvps.length})`], ["txt", "الكلام والحكاية"], ["pic", `صور المعازيم (${shots.length})`], ["fun", "الألعاب"], ["say", `التهاني (${wishes.length})`]].map(([k, t]) => [k, t, G[k]]).filter(x => x[2].length);
    const tabs = tabsOf(list, render.tabs[ev.id], k => render.tabs[ev.id] = k), ready = [];
    // «دعوتكم جاهزة قد إيه»: كل حاجة بكارت، والضغطة بتودي لمكانها
    if (ev.is_active && !bookOnly) {
      const items = [];
      if (has.includes("story")) items.push(["حكايتنا", "أول مقابلة لحد الفرح", ttArt.story, "txt", (x.story || []).some(s => s && s.t)]);
      if (has.includes("program")) items.push(["برنامج الليلة", "الزفة والعشا بمواعيدهم", ttArt.program, "txt", !!x.program]);
      if (has.includes("quiz")) items.push(["لعبة العروسين", "المعازيم يعرفوكم قد إيه؟", ttArt.quiz, "txt", (x.quiz || []).some(s => s && s.q && s.o?.[0] && s.o.filter(Boolean).length > 1)]);
      if (has.includes("instapay")) items.push(["رقم الهدية", "للي حابب يبعت هديته", ttArt.gift, "txt", !!(x.gift || ev.gift?.url)]);
      const o = ev.order_id ? await db.from("orders").select("package_snapshot").eq("id", ev.order_id).maybeSingle() : {};
      if (files.length || o.data?.package_snapshot?.photo_limit > 0) items.push(["صوركم", "تظهر جوه الدعوة", ttArt.photos, "inv", files.length > 0]);
      if (items.length) ready.push(readyCard(items, tab => { tabs[0].querySelector(`[data-k="${tab}"]`)?.click(); tabs[0].scrollIntoView({ behavior: "smooth" }); }));
    }
    all.push(top, ...ready, ...tabs);
  }
  if (!$("cpcss")) { const st = el("style", "", `.bigs{display:grid;grid-template-columns:repeat(auto-fit,minmax(60px,1fr));gap:8px;margin:14px 0}.big{background:#fff;border:2.5px solid var(--navy);border-radius:18px;padding:10px 4px;text-align:center}.big b,.big span{margin:0!important;padding:0!important;min-height:0!important;display:block!important}.big b{font-size:30px;line-height:1.2}.big span{font-size:13px}.wall{display:grid;grid-template-columns:repeat(auto-fill,minmax(130px,1fr));gap:12px;margin-top:14px}.wall figure{margin:0;background:#fff;border:2px solid var(--navy);border-radius:14px;padding:8px;text-align:center}.wall img{width:100%;aspect-ratio:1;object-fit:cover;border-radius:8px}.card.top{background:var(--yellow);text-align:center}.card details{border-top:2px solid rgba(30,31,63,.15)}summary{cursor:pointer;padding:12px 0;font-weight:700}#app>.actions{display:flex;flex-wrap:wrap;gap:10px;justify-content:center;margin:0 0 18px}`); st.id = "cpcss"; document.head.append(st); }
  if (!events.length) all.push(card(el("h2", "", "لسه مفيش مناسبة"), el("p", "", "أول ما طلبكم يتأكد، دعوتكم وردود المعازيم هتظهر هنا."), link("اختاروا دعوة", "invitations.html")), join); else all.push(fold("معاك كود دعوة من شريكك؟", join));
  $("app").replaceChildren(...all);
});

// الألعاب والمفاجآت: تشغيل، جايزة، أسئلة العميل، والنتايج
// رسومات الكروت (مرسومة SVG، من غير أي ملفات صور)
const ttArt = (() => {
  const spark = (x, y, r, c = "#fff3c4") => `<path d="M${x} ${y - r}Q${x} ${y} ${x + r} ${y}Q${x} ${y} ${x} ${y + r}Q${x} ${y} ${x - r} ${y}Q${x} ${y} ${x} ${y - r}Z" fill="${c}"/>`;
  const grad = (id, ...c) => `<linearGradient id="${id}" x1="0" y1="0" x2="1" y2="1">${c.map((v, i) => `<stop offset="${i / (c.length - 1)}" stop-color="${v}"/>`).join("")}</linearGradient>`;
  const heart = (x, y, s, f) => `<path transform="translate(${x} ${y}) scale(${s})" d="M0 9C-14 0-16-9-9-13C-4-15-1-12 0-8C1-12 4-15 9-13C16-9 14 0 0 9Z" fill="${f}"/>`;
  const rose = (x, y, s) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-6 6Q-22 8-24 20Q-10 22-3 9ZM7 5Q24 2 28 13Q15 20 5 9Z" fill="#4f9a78"/><circle r="12" fill="#d9557e"/><path d="M-11-2Q-6-13 5-11Q14-8 11 3Q6 13-5 10Q-12 6-11-2Z" fill="#ee7fa0"/><path d="M-6 0Q-4-8 4-6Q9-3 6 3Q2 8-3 5Q-6 3-6 0Z" fill="#f8a7bd"/><path d="M-2 0Q0-4 3-2Q4 2 0 2" fill="none" stroke="#b83a62" stroke-width="1.4" stroke-linecap="round"/></g>`;
  const frame = (body, top, bottom) => "data:image/svg+xml;charset=utf-8," + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 128"><defs><radialGradient id="bg" cx=".5" cy=".45" r=".75"><stop offset="0" stop-color="${top}"/><stop offset="1" stop-color="${bottom}"/></radialGradient>${grad("g", "#fff6cf", "#e9b44c", "#ffe7a3", "#b47a1f")}${grad("p", "#ffd9e5", "#e4668f")}${grad("v", "#a98bff", "#4b2a9e")}${grad("w", "#fffdf6", "#efdcc0")}</defs><rect width="200" height="128" fill="url(#bg)"/><circle cx="100" cy="66" r="54" fill="#ffe6a0" opacity=".1"/><circle cx="100" cy="66" r="38" fill="#ffe6a0" opacity=".1"/>${body}${spark(24, 24, 8)}${spark(176, 34, 10)}${spark(160, 104, 6)}${spark(38, 96, 5)}${spark(150, 16, 4)}${spark(58, 14, 3)}</svg>`);
  return {
    // كتاب حكاية مفتوح طالع منه قلوب
    story: frame(`<ellipse cx="100" cy="112" rx="72" ry="7" fill="#000" opacity=".3"/><path d="M28 56Q64 44 100 60Q136 44 172 56L172 108Q136 98 100 114Q64 98 28 108Z" fill="url(#g)"/><path d="M34 52Q68 38 99 56L99 106Q68 90 34 101Z" fill="url(#w)"/><path d="M166 52Q132 38 101 56L101 106Q132 90 166 101Z" fill="url(#w)"/><path d="M100 56V108" stroke="#b47a1f" stroke-width="2"/><g stroke="#c9a46a" stroke-width="2" fill="none" stroke-linecap="round"><path d="M43 62Q64 54 90 66M43 72Q64 64 90 76M43 82Q64 74 90 86M110 66Q136 54 157 62"/></g>${heart(134, 80, 1, "url(#p)")}<path d="M100 108L100 124L105 119L110 124L108 106Z" fill="#d9557e"/>${heart(100, 34, 1.15, "url(#p)")}${heart(76, 24, .6, "#ff9dbb")}${heart(126, 20, .75, "#ffc1d4")}`, "#5a3a8c", "#1b0f36"),
    // ساعة مذهبة وحواليها ورد
    program: frame(`<circle cx="100" cy="66" r="46" fill="url(#g)"/><circle cx="100" cy="66" r="39" fill="#22134a"/><circle cx="100" cy="66" r="35" fill="none" stroke="url(#g)" stroke-width="1"/>${Array.from({ length: 12 }, (_, i) => `<path d="M100 33V${i % 3 ? 37 : 41}" stroke="#ffe6a0" stroke-width="${i % 3 ? 1.6 : 3}" transform="rotate(${i * 30} 100 66)"/>`).join("")}<path d="M100 66L84 53" stroke="url(#g)" stroke-width="5" stroke-linecap="round"/><path d="M100 66L100 40" stroke="#fff3c4" stroke-width="3" stroke-linecap="round"/><circle cx="100" cy="66" r="5" fill="url(#g)"/><path d="M92 20Q100 6 108 20" fill="none" stroke="url(#g)" stroke-width="5"/>${rose(54, 98, 1.15)}${rose(146, 96, .95)}${rose(68, 112, .65)}`, "#3b4f9c", "#131436"),
    // كاس البطل وعليه قلب
    quiz: frame(`<ellipse cx="100" cy="116" rx="46" ry="6" fill="#000" opacity=".3"/><path d="M68 36Q40 34 44 52Q49 70 76 72M132 36Q160 34 156 52Q151 70 124 72" fill="none" stroke="url(#g)" stroke-width="7" stroke-linecap="round"/><path d="M66 28H134Q134 78 100 86Q66 78 66 28Z" fill="url(#g)"/><ellipse cx="100" cy="28" rx="34" ry="6" fill="#fff3c4"/><ellipse cx="100" cy="28" rx="27" ry="3.5" fill="#b47a1f"/><path d="M93 84H107L111 100H89Z" fill="url(#g)"/><rect x="74" y="99" width="52" height="15" rx="4" fill="url(#v)" stroke="url(#g)" stroke-width="2.5"/>${heart(100, 55, 1.35, "url(#p)")}<path d="M76 38Q77 60 88 72" fill="none" stroke="#fff" stroke-width="3" opacity=".7" stroke-linecap="round"/><g font-family="Georgia,serif" font-weight="700" fill="#fff3c4"><text x="28" y="66" font-size="30" transform="rotate(-14 34 58)">?</text><text x="162" y="80" font-size="36" transform="rotate(14 168 70)">?</text></g>`, "#7a3f8f", "#241040"),
    // علبة هدية بفيونكة
    gift: frame(`<ellipse cx="100" cy="116" rx="58" ry="7" fill="#000" opacity=".3"/><rect x="60" y="62" width="80" height="52" rx="5" fill="url(#p)"/><rect x="52" y="46" width="96" height="20" rx="5" fill="url(#p)"/><rect x="60" y="66" width="80" height="6" fill="#000" opacity=".18"/><rect x="91" y="46" width="18" height="68" fill="url(#g)"/><path d="M100 46C78 8 46 24 66 40Q78 48 100 46ZM100 46C122 8 154 24 134 40Q122 48 100 46Z" fill="url(#g)"/><path d="M96 40C84 24 66 26 73 36Q82 42 96 40ZM104 40C116 24 134 26 127 36Q118 42 104 40Z" fill="#a9741f"/><circle cx="100" cy="44" r="8" fill="url(#g)" stroke="#a9741f"/><g fill="#fff" opacity=".65"><circle cx="72" cy="80" r="2.5"/><circle cx="80" cy="98" r="2.5"/><circle cx="124" cy="82" r="2.5"/><circle cx="130" cy="102" r="2.5"/></g>${heart(34, 58, .7, "#ff9dbb")}${heart(170, 68, .9, "#ffc1d4")}`, "#2f6f7a", "#0f2433"),
    // برواز دهبي فيه العريس والعروسة
    photos: frame(`<ellipse cx="100" cy="64" rx="47" ry="58" fill="url(#g)"/><ellipse cx="100" cy="64" rx="39" ry="50" fill="#fbe3d6"/><ellipse cx="100" cy="64" rx="43" ry="54" fill="none" stroke="#fff6cf" stroke-width="2" stroke-dasharray="1 7" stroke-linecap="round"/><path d="M99 112Q100 82 116 78Q134 84 132 103Q118 114 99 112Z" fill="#22134a"/><path d="M112 78L117 92L122 78Z" fill="#fff"/><circle cx="117" cy="62" r="13" fill="#c98d6a"/><path d="M104 60Q102 45 118 46Q133 47 130 63Q126 52 104 60Z" fill="#2b1a14"/><path d="M68 103Q66 72 84 44Q102 52 99 84L103 113Q82 115 68 103Z" fill="#fff" opacity=".85"/><path d="M68 103Q72 80 85 78Q99 82 101 113Q82 114 68 103Z" fill="url(#w)"/><circle cx="85" cy="66" r="12" fill="#e3ad8b"/><path d="M73 66Q70 50 86 52Q99 53 98 68Q91 57 73 66Z" fill="#3a2218"/><path d="M76 52L80 44L85 50L90 43L94 53Z" fill="url(#g)"/><g fill="none" stroke="#3a2218" stroke-width="1.6" stroke-linecap="round"><path d="M78 65q3 3 6 0M88 65q3 3 6 0M109 61q3 3 6 0M120 61q3 3 6 0M82 72q5 4 10 0M113 68q5 4 10 0"/></g><g fill="#e4668f" opacity=".45"><circle cx="77" cy="71" r="2.6"/><circle cx="96" cy="70" r="2.6"/></g>${rose(62, 106, 1)}${rose(140, 106, .85)}${heart(101, 30, .65, "url(#p)")}`, "#8c3556", "#2a0f24")
  };
})();
// كارت «دعوتكم جاهزة قد إيه»
function readyCard(items, go) {
  if (!$("ttreadycss")) { const s = el("style", "", `.ttready{position:relative;overflow:hidden;margin-bottom:16px;padding:22px 14px;border-radius:30px;border:2px solid #d9a441;color:#fff;text-align:center;background:linear-gradient(#140d24d9,#241445f2),url(cinderella-carriage.jpg) center 30%/cover;box-shadow:0 14px 34px #140d2466,inset 0 0 0 5px #ffd27a22}
.ttready h3,.ttready p{margin:0;color:#fff}.ttready h3{color:#ffe6a0;font-size:23px;margin:12px 0 4px}.ttready p{font-size:15px;opacity:.9}
.ttready .ring{width:112px;height:112px;margin:auto;border-radius:50%;display:grid;place-items:center;background:conic-gradient(#ffd27a calc(var(--p)*1%),#ffffff26 0);box-shadow:0 0 30px #ffd27a77;animation:ttglow 2.2s ease-in-out infinite}
.ttready .ring b{width:90px;height:90px;border-radius:50%;background:#1c1138;display:grid;place-items:center;font-size:27px;color:#ffe6a0}
.ttready .tiles{display:flex;flex-wrap:wrap;justify-content:center;gap:12px;margin-top:18px}
.ttready button.tile{position:relative;flex:0 1 calc(50% - 6px);min-width:0;margin:0;padding:0 0 12px;display:flex;flex-direction:column;align-items:center;gap:4px;overflow:hidden;border-radius:20px;border:2px solid #ffd27a;background:#ffffff14;color:#fff;box-shadow:0 8px 20px #0007;cursor:pointer;font:inherit;transition:transform .2s}
.ttready button.tile:last-child:nth-child(odd){flex-basis:100%}.ttready button.tile:last-child:nth-child(odd) img{aspect-ratio:200/100;object-fit:contain;background:#3d1430}
.ttready button.tile:hover{transform:translateY(-4px)}.ttready .tile img{width:100%;height:auto;aspect-ratio:200/128;margin:0 0 6px;display:block;border:0;border-radius:0}
.ttready .tile b{font-size:17px;color:#ffe6a0}.ttready .tile span{font-size:12px;line-height:1.5;padding:0 6px;opacity:.9}
.ttready .tile em{font-style:normal;font-weight:700;font-size:13px;margin-top:6px;padding:4px 16px;border-radius:99px;background:linear-gradient(135deg,#fff3c4,#e2ad4a);color:#241445}
.ttready .tile.done{border-color:#7fe0a0}.ttready .tile.done em{background:#7fe0a0}.ttready .tile.done img{filter:none}
.ttready i.sp{position:absolute;width:10px;height:10px;background:#ffe6a0;clip-path:polygon(50% 0,62% 38%,100% 50%,62% 62%,50% 100%,38% 62%,0 50%,38% 38%);animation:tttw 2.4s ease-in-out infinite;pointer-events:none}
@keyframes ttglow{50%{box-shadow:0 0 52px #ffd27acc}}@keyframes tttw{0%,100%{opacity:0;transform:scale(.4)}50%{opacity:1;transform:scale(1.3)}}
@media (prefers-reduced-motion:reduce){.ttready .ring,.ttready i.sp{animation:none}}`); s.id = "ttreadycss"; document.head.append(s); }
  const done = items.filter(i => i[4]).length, left = items.length - done, ar = n => n.toLocaleString("ar-EG"), box = el("div", "ttready");
  const ring = el("div", "ring"); ring.style.setProperty("--p", Math.round(done / items.length * 100)); ring.append(el("b", "", `${ar(done)}/${ar(items.length)}`));
  const tiles = el("div", "tiles");
  items.forEach(([title, line, art, tab, ok]) => { const b = el("button", ok ? "tile done" : "tile"); b.type = "button"; const im = el("img"); im.src = art; im.alt = ""; b.append(im, el("b", "", title), el("span", "", line), el("em", "", ok ? "✓ جاهزة" : "ضيفوها")); b.onclick = () => go(tab); tiles.append(b); });
  box.append(ring, el("h3", "", left ? (done ? "دعوتكم قربت تبقى تحفة" : "يلا نخلي دعوتكم مبهرة") : "دعوتكم كاملة ومبهرة"), el("p", "", left ? (left === 1 ? "فاضل حاجة واحدة بس" : `فاضل ${ar(left)} حاجات`) + " عشان المعازيم يشوفوها كاملة" : "ابعتوها للمعازيم وانتوا مطمنين"), tiles);
  [[8, 6], [86, 10], [16, 24], [80, 27], [92, 3]].forEach(([l, tp], n) => { const s = el("i", "sp"); s.style.cssText = `left:${l}%;top:${tp}%;animation-delay:${n * .45}s`; box.append(s); });
  return box;
}
async function funCard(ev, again, quiz) {
  const g = ev.design?.game || {}, [ol, on] = input("الألعاب والمفاجآت شغالة للمعازيم", "", "checkbox"), [pl, prize] = input("جايزة الأول (اختياري)", g.prize);
  on.checked = g.on !== false; on.style.width = "auto"; prize.maxLength = 60; prize.placeholder = "مثلًا: أول حتة من التورتة";
  const box = el("details"), rows = Array.from({ length: 8 }, (_, i) => {
    const x = g.qs?.[i] || {}, [ql, qq] = input(`السؤال ${i + 1}`, x.q), as = [0, 1, 2].map(k => input(`اختيار ${k + 1}`, x.a?.[k])), [kl, ok] = select("الإجابة الصح", [[0, "اختيار 1"], [1, "اختيار 2"], [2, "اختيار 3"]], x.ok ?? 0), [rl, r] = input("تعليق مضحك بعد الإجابة (اختياري)", x.r);
    [qq, r, ...as.map(a => a[1])].forEach(f => f.maxLength = 80); box.append(ql, ...as.map(a => a[0]), kl, rl, el("hr")); return { qq, as, ok, r }; });
  box.prepend(el("summary", "", `أسئلة «مين يعرفنا أكتر؟» (${g.qs?.length || 0})`), el("p", "", "اكتبوا 3 أسئلة على الأقل، والأحسن 5 أو أكتر. اللعبة بتختار 5 كل مرة."));
  const c = card(el("h3", "", "الألعاب والمفاجآت"), ol, pl, quiz ? el("p", "", "لعبة «مين يعرفنا أكتر؟» بتاخد الأسئلة من «تعرفوا العروسين قد إيه؟» فوق. اكتبوا 3 على الأقل.") : box, button("حفظ الألعاب", async () => {
    const qs = rows.filter(x => x.qq.value.trim()).map((x, i) => { const a = x.as.map(y => y[1].value.trim()), k = +x.ok.value; if (a.filter(Boolean).length < 2 || !a[k]) throw new Error(`السؤال ${i + 1}: محتاج اختيارين على الأقل، والإجابة الصح تكون مكتوبة`); const keep = a.map((t, j) => ({ t, j })).filter(z => z.t); return { q: x.qq.value.trim(), a: keep.map(z => z.t), ok: keep.findIndex(z => z.j === k), r: x.r.value.trim() }; });
    if (qs.length && qs.length < 3) throw new Error("اكتبي 3 أسئلة على الأقل، أو امسحيهم كلهم");
    q(await db.from("events").update({ design: { ...ev.design, game: { on: on.checked, prize: prize.value.trim(), qs: quiz ? g.qs || [] : qs } } }).eq("id", ev.id)); await again(); }));
  const r = await db.rpc("couple_fun", { p_event: String(ev.id) }); if (r.error) { c.append(el("p", "", "النتايج هتظهر هنا أول ما ملف قاعدة البيانات يتشغّل.")); return c; }
  const d = r.data, del = (x, t) => { const p = el("p", "", t + " "); p.append(button("مسح", async () => { q(await db.rpc("delete_fun", { p_id: x.id })); await again(); }, "btn alt")); return p; };
  const list = (t, a) => { const b = el("details"); b.append(el("summary", "", t), ...a); return b; };
  c.append(list(`أبطال اللعبة (${d.scores.length})`, d.scores.map(x => del(x, `${x.n}: ${x.s}`))), list(`الفوانيس (${d.lanterns.length})`, d.lanterns.map(x => del(x, x.n))),
    d.ready ? list(`كبسولة الزمن اتفتحت (${d.capsule.length})`, d.capsule.map(x => del(x, `${x.n}: ${x.b}`))) : el("p", "", `كبسولة الزمن: ${d.capsule_count} رسالة مقفولة${d.opens_at ? "، وهتتفتح " + new Date(d.opens_at).toLocaleDateString("ar-EG", { day: "numeric", month: "long", year: "numeric" }) : ""}.`));
  return c;
}

// كتاب حكايتنا: الشكل والاسم والكلمتين والصوت والصور والرسالة المقفولة
async function bookCard(ev, again) {
  const a = await db.from("books").select("*").eq("event_id", ev.id).maybeSingle(), m = await db.from("book_media").select("slot,data").eq("event_id", ev.id);
  if (a.error || m.error) return card(el("p", "", "الكتاب لسه متجهزش في قاعدة البيانات."));
  const b = a.data || {}, media = Object.fromEntries(m.data.map(x => [x.slot, x.data]));
  const put = async (slot, data) => {
    if (data.length > 690000) throw new Error("الملف كبير. التسجيل يكون أقل من دقيقة");
    q(await db.from("book_media").upsert({ event_id: ev.id, slot, data })); await again(); };
  const drop = slot => async () => { q(await db.from("book_media").delete().eq("event_id", ev.id).eq("slot", slot)); await again(); };
  const readUrl = f => new Promise((res, rej) => { const r = new FileReader(); r.onload = () => res(r.result); r.onerror = rej; r.readAsDataURL(f); });
  const shrink = async f => { const im = new Image(); im.src = await readUrl(f); await im.decode(); const k = Math.min(1, 900 / Math.max(im.width, im.height)), c = document.createElement("canvas");
    c.width = Math.round(im.width * k); c.height = Math.round(im.height * k); c.getContext("2d").drawImage(im, 0, 0, c.width, c.height); return c.toDataURL("image/jpeg", .78); };
  const [sl, style] = select("شكل الكتاب", Object.entries(TPL_BY_NAME).map(([n, k]) => [k, n]), b.style || tplOf(ev));
  const [tl, title] = input("اسم الكتاب", b.title || ev.names), [al, wa_] = input("الكلمة الأولى (مثلًا: كلمة العريس)", b.word_a, "area"), [bl, wb] = input("الكلمة التانية (مثلًا: كلمة العروسة)", b.word_b, "area");
  const [cl, cap] = input("رسالة للمستقبل (اختياري): محدش يقراها في الكتاب قبل اليوم اللي تختاروه", b.capsule, "area"), [dl, day] = input("تتفتح يوم", b.capsule_date, "date");
  title.maxLength = 40; wa_.maxLength = wb.maxLength = 220; cap.maxLength = 300;
  const voice = (slot, label) => {
    const box = el("div"); box.append(el("b", "", label));
    if (media[slot]) { const p = el("audio"); p.controls = true; p.src = media[slot]; p.style.cssText = "display:block;width:100%"; box.append(p, button("مسح الصوت", drop(slot), "btn alt")); return box; }
    let rec; const go = el("button", "btn", "سجّلوا بصوتكم"); go.type = "button";
    go.onclick = async () => {
      if (rec) return rec.stop();
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true }), parts = []; rec = new MediaRecorder(stream, { audioBitsPerSecond: 32000 });
        rec.ondataavailable = e => parts.push(e.data);
        rec.onstop = guard(async () => { stream.getTracks().forEach(x => x.stop()); const type = rec.mimeType; rec = null; await put(slot, await readUrl(new Blob(parts, { type }))); });
        rec.start(); go.textContent = "وقّفوا التسجيل واحفظوا"; const mine = rec; setTimeout(() => { if (rec === mine) mine.stop(); }, 60000);
      } catch (x) { rec = null; say("التسجيل مش متاح هنا. سجلوا من مسجل الموبايل وارفعوا الملف"); }
    };
    const [fl, file] = input("أو ارفعوا تسجيل (أقل من دقيقة)", "", "file"); file.accept = "audio/*"; file.onchange = guard(async () => { if (file.files[0]) await put(slot, await readUrl(file.files[0])); });
    box.append(el("p"), go, fl); return box;
  };
  const used = [1, 2, 3, 4, 5, 6].filter(n => media["p" + n]);
  const [pl, pics] = input(`صور الكتاب (${used.length} من 6). أول صورة بتبقى على الغلاف`, "", "file"); pics.multiple = true; pics.accept = "image/*";
  pics.onchange = guard(async () => {
    const free = [1, 2, 3, 4, 5, 6].filter(n => !media["p" + n]); if (!free.length) throw new Error("وصلتوا لـ 6 صور. امسحوا واحدة الأول");
    for (const [i, f] of [...pics.files].slice(0, free.length).entries()) q(await db.from("book_media").upsert({ event_id: ev.id, slot: "p" + free[i], data: await shrink(f) }));
    await again(); });
  const thumbs = el("div"); thumbs.style.cssText = "display:flex;flex-wrap:wrap;gap:10px";
  used.forEach(n => { const d = el("div"), im = el("img"); im.src = media["p" + n]; im.alt = ""; im.style.cssText = "width:90px;display:block"; d.append(im, button("مسح", drop("p" + n), "btn alt")); thumbs.append(d); });
  const see = link("شوفوا الكتاب", bookUrl(ev), "btn alt"); see.target = "_blank";
  return card(el("h3", "", "كتاب حكايتنا"), sl, tl, al, voice("va", "صوت الكلمة الأولى"), bl, voice("vb", "صوت الكلمة التانية"), cl, dl,
    button("حفظ الكتاب", async () => {
      if (cap.value.trim() && !day.value) throw new Error("اختاروا يوم فتح الرسالة");
      q(await db.from("books").upsert({ event_id: ev.id, style: style.value, title: title.value.trim(), word_a: wa_.value.trim(), word_b: wb.value.trim(), capsule: cap.value.trim(), capsule_date: day.value || null })); await again(); }),
    el("p", "", "دوسوا «حفظ الكتاب» قبل ما ترفعوا صور أو صوت، علشان الكلام اللي كتبتوه ما يضيعش."), pl, thumbs, ...(ev.is_active ? [el("p"), see] : []));
}
