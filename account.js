// المرحلة 1: الطلبات المدفوعة متوقفة مؤقتًا. للتشغيل تاني: false
const ORDERS_PAUSED = false;
// تسجيل الطلب في تيك توك، من غير أي بيانات شخصية
const track = row => { try { window.ttq?.track("PlaceAnOrder", { content_type: "product", content_id: row.service, content_name: SERVICE[row.service], currency: "EGP" }); } catch (x) {} };
auth(async function render(user) {
  if (q(await db.from("blocked_users").select("user_id").eq("user_id", user.id)).length) { $("app").textContent = "الحساب متوقف. كلمينا على واتساب 01114572182."; return; }
  const updates = q(await db.from("order_updates").select("*").order("created_at"));
  const [orders, links, settings, profile] = await Promise.all([
    db.from("orders").select("*,payments(status,created_at)").eq("customer_id", user.id).order("created_at", { ascending: false }).then(q),
    db.from("template_packages").select("invitation_templates(id,name,code),packages(id,name,price,photo_limit,published,features)").then(q),
    db.from("settings").select("key,value").then(q),
    db.from("profiles").select("*").eq("id", user.id).maybeSingle().then(q)]);
  const animPacks = q(await db.from("packages").select("id,name,price").eq("service", "animation").eq("published", true));
  let auto; try { auto = JSON.parse(localStorage.getItem("toonDraft")); } catch (x) {}
  if (auto?.auto && !ORDERS_PAUSED) {
    auto.auto = false; localStorage.setItem("toonDraft", JSON.stringify(auto)); // مرة واحدة بس
    try {
      q(await db.from("profiles").upsert({ id: user.id, full_name: auto.name || profile?.full_name, phone: auto.phone || profile?.phone }));
      let row;
      if (auto.service === "animation") {
        const price = { 1: 1000, 2: 2000, 3: 2700, 4: 3600, 5: 4200 }[auto.minutes];
        row = { service: "animation", package_id: animPacks.find(p => +p.price === price)?.id || null,
          details: { names: auto.names, date: "", story: auto.story, kind: auto.kind, moments: auto.moments, minutes: auto.minutes } };
      } else {
        const plan = String(auto.plan || "400"), type = plan === "book" ? "book" : plan.endsWith("+book") ? "both" : "inv";
        const sorted = links.filter(x => x.invitation_templates && x.packages && x.packages.published !== false && kindOf(x.packages) === type).sort((a, b) => a.packages.price - b.packages.price);
        const x = sorted[plan.startsWith("700") ? sorted.length - 1 : 0]; if (!x) throw new Error(type === "inv" ? "مفيش قالب متاح" : "الكتاب لسه مش متاح، اختاري دعوة بس أو كلمينا");
        row = { service: "invitation_template", template_id: x.invitation_templates.id, package_id: x.packages.id,
          details: { names: auto.names, date: String(auto.date || "").slice(0, 10), time: auto.time || "", venue: auto.venue, story: auto.story, occasion: auto.occasion } };
      }
      const made = q(await db.from("orders").insert(row).select("id").single()); localStorage.removeItem("toonDraft"); track(row);
      localStorage.removeItem("toonForm:invitations"); localStorage.removeItem("toonForm:video");
      let sent = 0; const pics = await ttPhotos.get();
      for (const [i, img] of pics.entries()) { const r = await db.storage.from("order-files").upload(`${user.id}/${made.id}/${i + 1}`, img, { contentType: img.type }); if (!r.error) sent++; }
      await ttPhotos.clear();
      await render(user); $("app").prepend(card(el("h2", "", "طلبك اتسجل ✨"), el("p", "", pics.length ? `اترفع ${sent} من ${pics.length} صور.` : "لو عندك صور، ارفعيها من «رفع الصور» تحت طلبك."))); return;
    } catch (x) { say("الطلب لسه متسجلش: " + arabic(x.message)); }
  }
  try { localStorage.setItem("toonMe", JSON.stringify({ name: profile?.full_name || auto?.name || "", phone: profile?.phone || auto?.phone || "" })); } catch (x) {}
  const events = orders.length ? q(await db.from("events").select("order_id,public_token,is_active,design").in("order_id", orders.map(o => o.id))) : [];
  const pay = settings.find(s => s.key === "payment_info")?.value;
  const [n, name] = input("الاسم", profile?.full_name), [ph, phone] = input("الموبايل", profile?.phone || user.user_metadata?.phone, "tel");
  const me = card(el("h2", "", "بياناتي"), n, ph, button("حفظ", async () =>
    q(await db.from("profiles").upsert({ id: user.id, full_name: name.value, phone: phone.value }))));

  const opts = links.filter(x => x.invitation_templates && x.packages);
  const want = new URLSearchParams(location.search), pick = opts.findIndex(x => x.invitation_templates.id === want.get("tpl") && x.packages.id === want.get("pack"));
  const custom = q(await db.from("packages").select("id,name,price").eq("service", "invitation_custom").eq("published", true));
  const [sv, service] = select("الخدمة", [["animation", SERVICE.animation], ["invitation_template", "دعوة بقالب"], ...(custom.length ? [["invitation_custom", "دعوة مخصوصة"]] : [])], pick < 0 && !want.get("product") ? null : "invitation_template");
  // التصميم بأساميه الحقيقية، والباقة لوحدها
  const packs = opts.map((x, i) => [i, `${x.packages.name} - ${x.packages.price} ج.م`, x.packages.id, kindOf(x.packages)]).filter((x, i, a) => a.findIndex(y => y[2] === x[2]) === i);
  const [co, combo] = select("الباقة", packs, pick < 0 ? null : packs.find(p => p[2] === opts[pick].packages.id)?.[0]);
  // تحبوا إيه؟ دعوة، كتاب، ولا الاتنين. بيظهر بس لما باقات الكتاب تبقى موجودة
  const hasBook = packs.some(p => p[3] !== "inv");
  const asked = pick >= 0 ? kindOf(opts[pick].packages) : ["book", "both"].includes(want.get("product")) ? want.get("product") : "inv";
  const [pd, product] = select("تحبوا إيه؟", [["inv", "دعوة"], ["book", "كتاب حكايتنا"], ["both", "دعوة + كتاب"]], asked);
  const fill = () => { const old = combo.value, list = packs.filter(p => p[3] === (hasBook ? product.value : "inv"));
    combo.replaceChildren(...list.map(p => { const o = el("option", "", p[1]); o.value = p[0]; return o; })); if (list.some(p => String(p[0]) === old)) combo.value = old; };
  fill();
  const [dl, look] = select("تصميم الدعوة", Object.keys(TPL_BY_NAME).map(n => [n, n]));
  const see = link("شوفوا التصميم ده", "#", "btn alt"); see.target = "_blank"; const seeUrl = () => { const k = TPL_BY_NAME[look.value]; const b = hasBook && product.value === "book"; see.href = b ? "book.html" : /^(eng-ring|bd-candles|baby-book)$/.test(k) ? "templates-preview.html#" + k : k + ".html"; dl.firstChild.textContent = b ? "شكل الكتاب" : "تصميم الدعوة"; see.textContent = b ? "جربوا الكتاب" : "شوفوا التصميم ده"; }; look.onchange = seeUrl; seeUrl();
  const [cu, level] = select("مستوى التصميم المخصوص", custom.map(p => [p.id, `${p.name} - ${p.price} ج.م`]));
  const [ap, anim] = select("باقة الفيديو", [["", "محتاج عرض سعر"], ...animPacks.map(p => [p.id, `${p.name} - ${p.price ?? "عرض سعر"}`])]);
  const [du, dur] = select("مدة الفيديو (دقائق)", [1, 2, 3, 4, 5].map(x => [x, x]));
  const [nm, names] = input("الأسماء"), [dt, date] = input("تاريخ المناسبة", "", "date"), [vn, venue] = input("المكان"), [tm, time] = input("الساعة", "", "time"), [st, story] = input("القصة أو الملاحظات", "", "area");
  const extra = detailInputs({}, ["kind", "moments", "order", "music"]);
  const toggle = () => { const a = service.value === "animation"; extra.forEach(x => x.l.hidden = !a); co.hidden = dl.hidden = see.hidden = service.value !== "invitation_template"; pd.hidden = co.hidden || !hasBook; see.style.display = see.hidden ? "none" : ""; cu.hidden = service.value !== "invitation_custom"; vn.hidden = a; ap.hidden = du.hidden = !a; };
  service.onchange = () => { toggle(); seeUrl(); }; toggle();
  product.onchange = () => { fill(); seeUrl(); }; seeUrl();
  const form = card(el("h2", "", "طلب جديد"), sv, pd, dl, see, co, cu, ap, du, nm, dt, tm, vn, st, ...extra.map(x => x.l), button("إرسال الطلب", async () => {
    if (!names.value.trim()) throw new Error("اكتبي الأسماء");
    const row = { service: service.value, details: { names: names.value, date: date.value, time: time.value, story: story.value } };
    if (row.service === "animation") { row.package_id = anim.value || null; row.details = readDetails(row.details, extra); row.details.minutes = +dur.value; }
    else if (row.service === "invitation_custom") { row.package_id = level.value; row.details.venue = venue.value; }
    else { const x = opts[combo.value]; if (!x) throw new Error("مفيش قالب متاح");
      row.template_id = x.invitation_templates.id; row.package_id = x.packages.id; row.details.venue = venue.value;
      const note = story.value.replace(/القالب: [^|\n]*(\s*\|\s*)?/, "").trim(); row.details.story = `القالب: ${look.value}${note ? " | " + note : ""}`; }
    if (draft?.world) Object.assign(row.details, { world: draft.world, world_slug: draft.world_slug, occasion: draft.occasion, product: draft.product });
    q(await db.from("orders").insert(row)); track(row); try { localStorage.removeItem("toonDraft"); localStorage.removeItem("toonNew"); } catch (x) {} await render(user);
    $("app").prepend(el("p", "", "طلبك وصل ✨"));
  }));

  let draft; try { draft = JSON.parse(localStorage.getItem("toonDraft")); } catch (x) {}
  if (draft) { service.value = draft.service; if (!service.value) service.value = "invitation_template"; toggle(); names.value = draft.names; story.value = draft.story || ""; { const n = Object.keys(TPL_BY_NAME).find(n => TPL_BY_NAME[n] === orderTpl({ story: draft.story })); if (n) { look.value = n; seeUrl(); } } date.value = draft.date || ""; venue.value = draft.venue || "";
    form.prepend(el("p", "", "بياناتك اتنقلت. راجعيها ودوسي «إرسال الطلب» تحت.")); }
  if (draft?.world) form.prepend(card(el("p", "", `العالم: ${draft.world} | المناسبة: ${draft.occasion} | المنتج: ${draft.product}`),
    button("إلغاء اختيار العالم", async () => { localStorage.removeItem("toonDraft"); await render(user); }, "btn alt")));
  // الإيقاف المؤقت على العملاء بس، حساب الإدارة يقدر يعمل طلب تجريبي
  const paused = ORDERS_PAUSED && !(await db.rpc("am_i_admin")).data;
  const list = orders.map(o => {
    const c = card(el("h3", "", `${o.package_snapshot && kindOf(o.package_snapshot) !== "inv" ? (kindOf(o.package_snapshot) === "book" ? "كتاب حكايتنا" : "دعوة + كتاب حكايتنا") : SERVICE[o.service]} — ${STATUS[o.status]}`),
      el("p", "", `${o.details.names || ""} | ${o.package_snapshot?.name || ""} | السعر: ${o.price ?? "لسه متحددش"}`));
    if (o.payments?.some(p => p.status === "rejected") && o.status === "awaiting_payment") c.append(el("p", "", "الإثبات السابق اترفض. ارفعي إثبات جديد."));
    // واتساب للدفع والمتابعة، ورقم الطلب مكتوب في الرسالة
    if (["new", "awaiting_contact", "awaiting_payment"].includes(o.status)) { const w = link("كمّلوا على واتساب", wa(SHOP, `طلب رقم ${o.id.slice(0, 8)}\n${SERVICE[o.service]}\nالأسماء: ${o.details.names || "-"}\nعايزين نكمل الدفع والتفاصيل.`)); w.target = "_blank"; w.rel = "noopener"; c.append(el("p", "", `رقم الطلب: ${o.id.slice(0, 8)}`), w); }
    if (!paused && o.status === "awaiting_payment" && o.price != null) {
      if (o.service === "animation") c.append(el("p", "", `المطلوب دلوقتي 50%: ${Math.ceil(o.price / 2)} ج.م، والباقي قبل التسليم.`));
      const [f, file] = input("صورة إثبات الدفع (أقل من 2 ميجا)", "", "file"); file.accept = "image/jpeg,image/png,image/webp";
      const box = el("p", "", pay || "رقم التحويل هيوصلك على واتساب."); box.style.cssText = "white-space:pre-line;font-weight:800;background:#FFCB4F;color:#1E1F3F;border-radius:14px;padding:12px";
      c.append(box, ...(pay ? [el("p", "", "حوّلوا على البيانات دي بس. رقم الواتساب للكلام والمتابعة، مش للتحويل.")] : []), f, button("رفع الإثبات", async () => {
        const img = file.files[0]; if (!img) throw new Error("اختاري صورة");
        for (let i = 1; i <= 5; i++) {
          const path = `${user.id}/${o.id}/${i}`, up = await db.storage.from("payment-proofs").upload(path, img, { contentType: img.type });
          if (up.error) { if (/exist|duplicate/i.test(up.error.message)) continue; throw up.error; }
          q(await db.from("payments").insert({ order_id: o.id, proof_path: path })); return render(user);
        }
        throw new Error("وصلتي للحد الأقصى، كلمينا");
      }));
    }
    updates.filter(u => u.order_id === o.id).forEach(u => c.append(el("p", "", `${new Date(u.created_at).toLocaleDateString("ar-EG")}: ${u.message}`)));
    const info = Object.entries(o.details).filter(([k, v]) => v && !["world_slug"].includes(k)).map(([k, v]) => `${FIELDS[k] || k}: ${v}`);
    const more = el("details"); more.append(el("summary", "", "تفاصيل الطلب"), ...info.map(t => { const p = el("p", "", noFilm(t)); p.style.whiteSpace = "pre-line"; return p; })); c.append(more);
    if (filmLink(o)) c.append(filmLink(o));
    const ev = events.find(e => e.order_id === o.id);
    const kind = kindOf(o.package_snapshot);
    if (ev?.is_active && kind !== "inv") {
      const read = link("افتحي كتابكم", bookUrl(ev)); read.target = "_blank";
      c.append(el("p", "", "صوركم وكلامكم وصوتكم بتضيفوهم من «مناسبتي» ← الكتاب"), read, " ", button("نسخ لينك الكتاب", () => navigator.clipboard.writeText(bookUrl(ev)), "btn alt"), " ", link("تجهيز الكتاب", "couple.html", "btn alt"));
    }
    if (ev?.is_active && kind !== "book") {
      const url = inviteUrl(ev); c.append(el("p", "", `التصميم: ${Object.keys(TPL_BY_NAME).find(n => TPL_BY_NAME[n] === tplOf(ev)) || ""}`));
      const open = link("افتحي دعوتك", url); open.target = "_blank";
      c.append(open, " ", button("نسخ لينك الدعوة", () => navigator.clipboard.writeText(url), "btn alt"), " ", link("مناسبتي (الردود والمحتوى)", "couple.html", "btn alt"));
    }
    if (o.delivery_url?.startsWith("https://")) { const d = link("مشاهدة الشغل", o.delivery_url); d.target = "_blank"; d.rel = "noopener"; c.append(d); }
    if (o.status === "awaiting_review") {
      const [l, t] = input(`ملاحظات التعديل (استخدمتي ${o.revisions_used || 0} من 2)`, "", "area");
      const send = ok => async () => { q(await db.rpc("review_order", { p_order: o.id, p_approve: ok, p_note: t.value })); await render(user); };
      c.append(l, button("اعتماد الشغل", send(true)), button("طلب تعديل", send(false), "btn alt"));
    }
    if (["new", "awaiting_contact", "awaiting_payment"].includes(o.status)) {
      const fields = detailInputs(o.details, keysFor(o));
      const box = el("details"); box.append(el("summary", "", "تعديل بيانات الطلب (بيلغي السعر لو اتحدد)"), ...fields.map(f => f.l),
        button("حفظ التعديل", async () => { q(await db.from("orders").update({ details: readDetails(o.details, fields) }).eq("id", o.id)); await render(user); }, "btn alt"));
      c.append(box);
    }
    const [rl, refs] = input("صور مرجعية (لحد 10، كل صورة أقل من 2 ميجا)", "", "file"); refs.multiple = true; refs.accept = "image/jpeg,image/png,image/webp";
    if (!["completed", "cancelled"].includes(o.status)) c.append(rl, button("رفع الصور", async () => {
      const st = db.storage.from("order-files"), dir = `${user.id}/${o.id}`, used = q(await st.list(dir)).map(x => x.name);
      const free = Array.from({ length: 10 }, (_, i) => String(i + 1)).filter(n => !used.includes(n));
      if (refs.files.length > free.length) throw new Error(`المتاح ${free.length} صور بس`);
      for (const [i, img] of [...refs.files].entries()) { const r = await st.upload(`${dir}/${free[i]}`, img, { contentType: img.type }); if (r.error) throw r.error; }
    }, "btn alt"));
    return c;
  });
  const pausedNote = card(el("h2", "", "قيد التجهيز"), el("p", "", "استقبال الطلبات الجديدة والدفع متوقف مؤقتًا لحد ما نخلص التجهيز. للاستفسار كلمينا على واتساب 01114572182."));
  [sv, nm, dt, tm, vn, st].forEach((l, i) => { const f = l.querySelector("input,select,textarea"); f.name = ["service", "names", "date", "time", "venue", "story"][i]; });
  if (!draft) ttKeep(form, "toonNew"); toggle();
  // أقسام الحساب
  const panes = { orders: [...(list.length ? list : [el("p", "", "مفيش طلبات لسه.")])], new: [paused ? pausedNote : form], me: [me] };
  const tabs = el("div", "actions"), body = el("div");
  const show = k => { render.tab = k; body.replaceChildren(...panes[k]); [...tabs.children].forEach(b => b.className = b.dataset.k === k ? "btn" : "btn alt"); };
  [["orders", `طلباتي (${list.length})`], ["new", "طلب جديد"], ["me", "بياناتي"]].forEach(([k, t]) => { const b = el("button", "btn alt", t); b.type = "button"; b.dataset.k = k; b.onclick = () => show(k); tabs.append(b); });
  $("app").replaceChildren(tabs, body);
  show(draft ? "new" : render.tab || (want.get("product") && "new") || (list.length ? "orders" : "new"));
});
