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
    all.push(top, ...tabsOf(list, render.tabs[ev.id], k => render.tabs[ev.id] = k));
  }
  if (!$("cpcss")) { const st = el("style", "", `.bigs{display:grid;grid-template-columns:repeat(auto-fit,minmax(60px,1fr));gap:8px;margin:14px 0}.big{background:#fff;border:2.5px solid var(--navy);border-radius:18px;padding:10px 4px;text-align:center}.big b,.big span{margin:0!important;padding:0!important;min-height:0!important;display:block!important}.big b{font-size:30px;line-height:1.2}.big span{font-size:13px}.wall{display:grid;grid-template-columns:repeat(auto-fill,minmax(130px,1fr));gap:12px;margin-top:14px}.wall figure{margin:0;background:#fff;border:2px solid var(--navy);border-radius:14px;padding:8px;text-align:center}.wall img{width:100%;aspect-ratio:1;object-fit:cover;border-radius:8px}.card.top{background:var(--yellow);text-align:center}.card details{border-top:2px solid rgba(30,31,63,.15)}summary{cursor:pointer;padding:12px 0;font-weight:700}#app>.actions{display:flex;flex-wrap:wrap;gap:10px;justify-content:center;margin:0 0 18px}`); st.id = "cpcss"; document.head.append(st); }
  if (!events.length) all.push(card(el("h2", "", "لسه مفيش مناسبة"), el("p", "", "أول ما طلبكم يتأكد، دعوتكم وردود المعازيم هتظهر هنا."), link("اختاروا دعوة", "invitations.html")), join); else all.push(fold("معاك كود دعوة من شريكك؟", join));
  $("app").replaceChildren(...all);
});

// الألعاب والمفاجآت: تشغيل، جايزة، أسئلة العميل، والنتايج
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
