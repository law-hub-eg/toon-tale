auth(async function render(user) {
  const members = q(await db.from("event_members").select("event_id").eq("user_id", user.id));
  const events = members.length ? q(await db.from("events").select("*").in("id", members.map(m => m.event_id))) : [];
  const [cl, code] = input("عندك كود دعوة من شريكك؟");
  const nodes = [card(cl, button("قبول", async () => { q(await db.rpc("accept_partner", { p_code: code.value.trim() })); await render(user); }, "btn alt"))];
  for (const ev of events) {
    const has = q(await db.rpc("event_features", { p_event: ev.id }));
    const base = location.href.replace(/couple(\.html)?([?#].*)?$/, (t => /^(eng-ring|bd-candles|baby-book)$/.test(t) ? `templates-preview.html?k=${t}&t=` : `${t}.html?t=`)(ev.design?.tpl || "invite"));
    const copy = t => { const s = el("span"), w = el("select"); w.setAttribute("aria-label", "رايحة لمين؟"); w.style.cssText = "width:auto;display:inline-block;margin:0 8px";
      [["", "لأي حد"], ["friend", "لصحابنا"], ["aunt", "لطنط"], ["boss", "للمدير"], ["kid", "للأطفال"], ["far", "للمسافرين"]].forEach(([v, x]) => { const o = el("option", "", x); o.value = v; w.append(o); });
      s.append(button("نسخ الرابط", async () => navigator.clipboard.writeText(base + t + (w.value ? "&w=" + w.value : "")), "btn alt"), w); return s; };
    const [a, welcome] = input("رسالة الترحيب", ev.welcome, "area"), [b, venue] = input("المكان", ev.venue), [c, map] = input("رابط الخريطة (https)", ev.map_url),
      [d, phone] = input("واتساب العروسين", ev.design?.phone, "tel"), [e, gift] = input("رابط إنستاباي (اختياري)", ev.gift?.url),
      [f, max] = input("أقصى مرافقين للرابط العام", ev.max_companions, "number"), [g, mod] = input("اسمح للإدارة بمراجعة التهاني", "", "checkbox");
    mod.checked = ev.admin_moderation; mod.style.width = "auto"; e.hidden = !has.includes("instapay");
    // محتوى الدعوة: حكايتنا والبرنامج ورقم الهدية ولعبة العروسين
    const x = ev.design?.extra || {}, parts = [], read = {};
    const add = (title, ...fields) => parts.push(el("h3", "", title), ...fields.map(f => f[0]));
    if (has.includes("story")) {
      const rows = ["أول مقابلة", "الخطوبة", "كتب الكتاب"].map((t, i) => [
        input(`محطة ${i + 1}: العنوان`, x.story?.[i]?.t ?? "", "text"), input("التاريخ", x.story?.[i]?.d), input("جملة قصيرة (اختياري)", x.story?.[i]?.x)]);
      rows.forEach((r, i) => r[0][1].placeholder = ["أول مقابلة", "الخطوبة", "كتب الكتاب"][i]);
      add("حكايتنا", ...rows.flat());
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
      add("لعبة: تعرفوا العروسين قد إيه؟", ...qs.flat());
      read.quiz = () => qs.map(([q_, ...o]) => ({ q: q_[1].value.trim(), o: o.map(a => a[1].value.trim()) }));
    }
    if (parts.length) parts.push(el("p", "", "أي جزء تسيبوه فاضي مش هيظهر في الدعوة."), button("حفظ محتوى الدعوة", async () => {
      const extra = { ...x }; for (const k in read) extra[k] = read[k]();
      q(await db.from("events").update({ design: { ...ev.design, extra } }).eq("id", ev.id));
      await render(user); $("msg").textContent = "اتحفظ ✓";
    }));

    nodes.push(el("h2", "", ev.names), card(el("p", "", ev.is_active ? "الدعوة مفعلة" : "لسه متفعلتش من الإدارة"), copy(ev.public_token), a, b, c, d, e, f, g, button("حفظ", async () => {
      if (gift.value && !gift.value.startsWith("https://")) throw new Error("رابط إنستاباي لازم يبدأ بـ https");
      const digits = phone.value.replace(/\D/g, "").replace(/^0(?=1)/, "20");
      q(await db.from("events").update({ welcome: welcome.value, venue: venue.value, map_url: map.value || null, design: { ...ev.design, phone: digits },
        gift: { url: gift.value }, gift_enabled: !!gift.value && has.includes("instapay"), max_companions: +max.value, admin_moderation: mod.checked }).eq("id", ev.id));
      await render(user);
    })));
    if (parts.length) nodes.push(card(...parts));
    // مناسبة الدعوة وجملها الخاصة
    const ex = ev.design?.extra || {}, wd = ex.words || {}, [o1, oc] = select("الدعوة دي لإيه؟", OCCS, ex.occ || ""), [w1, m1] = input("جملة الدعوة (سيبوها فاضية لجملتنا الجاهزة)", wd.msg, "area"), [w2, m2] = input("جملة تانية (اختياري)", wd.wish), [w3, m3] = input("جملة الختام (اختياري)", wd.bye);
    [m1, m2, m3].forEach(f => f.maxLength = 160);
    nodes.push(card(el("h3", "", "المناسبة وكلام الدعوة"), o1, w1, w2, w3, button("حفظ الكلام", async () => { q(await db.from("events").update({ design: { ...ev.design, extra: { ...ex, occ: oc.value, words: { msg: m1.value.trim(), wish: m2.value.trim(), bye: m3.value.trim() } } } }).eq("id", ev.id)); await render(user); })));
    nodes.push(await funCard(ev, () => render(user), has.includes("quiz")));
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
    nodes.push(photos);
    const rsvps = has.includes("rsvp_log") ? q(await db.from("rsvps").select("*").eq("event_id", ev.id)) : [];
    const wishes = has.includes("wishes") ? q(await db.from("wishes").select("*").eq("event_id", ev.id)) : [];
    if (has.includes("guest_links")) {
      const guests = q(await db.from("guests").select("*").eq("event_id", ev.id));
      const [gn, name] = input("اسم المعزوم"), [gp, gphone] = input("موبايله", "", "tel"), [gm, gmax] = input("مرافقين مسموحين", 0, "number");
      nodes.push(card(el("h3", "", "المعازيم"), gn, gp, gm, button("إضافة", async () => { q(await db.from("guests").insert({ event_id: ev.id, name: name.value, phone: gphone.value || null, max_companions: +gmax.value })); await render(user); }),
        ...guests.map(x => { const r = el("p", "", `${x.name} | ${x.opened_at ? "فتح الدعوة" : "لسه مفتحش"} | ${rsvps.some(y => y.guest_id === x.id) ? "رد" : "مردش"} `);
          r.append(copy(x.token), button("مسح", async () => { q(await db.from("guests").delete().eq("id", x.id)); await render(user); }, "btn alt")); return r; })));
    }
    if (has.includes("rsvp_log")) nodes.push(card(el("h3", "", `الحضور المتوقع: ${rsvps.filter(r => r.attending).reduce((s, r) => s + 1 + r.companions, 0)} | اعتذار: ${rsvps.filter(r => !r.attending).length}`),
      ...rsvps.map(r => el("p", "", `${r.name} | ${r.attending ? "حاضر +" + r.companions : "معتذر"} | ${r.phone || ""}`))));
    if (has.includes("wishes")) nodes.push(card(el("h3", "", "كلام من القلب"), ...wishes.map(w => { const r = el("p", "", `${w.name}: ${w.body} (${w.status}) `);
      [["approved", "نشر"], ["hidden", "إخفاء"]].forEach(([s, t]) => r.append(button(t, async () => { q(await db.from("wishes").update({ status: s }).eq("id", w.id)); await render(user); }, "btn alt")));
      r.append(button("حذف", async () => { q(await db.from("wishes").delete().eq("id", w.id)); await render(user); }, "btn alt")); return r; })));
    if (has.includes("export")) nodes.push(card(button("تصدير الردود والتهاني", async () => {
      const cell = v => `"${String(v ?? "").replace(/^[=+\-@]/, "'$&").replace(/"/g, '""')}"`;
      const rows = [["النوع", "الاسم", "الرد/الرسالة", "المرافقين", "الموبايل"], ...rsvps.map(r => ["حضور", r.name, r.attending ? "حاضر" : "معتذر", r.companions, r.phone]), ...wishes.map(w => ["تهنئة", w.name, w.body, "", ""])];
      const l = link("", URL.createObjectURL(new Blob(["\ufeff" + rows.map(r => r.map(cell).join(",")).join("\n")], { type: "text/csv" }))); l.download = "toon-tale.csv"; l.click();
    })));
    const [pl, mail] = input("إيميل الشريك (لصاحب الطلب)", "", "email"), out = el("p");
    nodes.push(card(pl, button("إنشاء كود دعوة", async () => { out.textContent = "الكود: " + q(await db.rpc("invite_partner", { p_event: ev.id, p_email: mail.value })); }, "btn alt"), out));
  }
  if (!events.length) nodes.push(el("p", "", "مفيش مناسبة على حسابك لسه."));
  $("app").replaceChildren(...nodes);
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
