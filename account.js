// المرحلة 1: الطلبات المدفوعة متوقفة مؤقتًا. للتشغيل تاني: false
const ORDERS_PAUSED = true;
auth(async function render(user) {
  if (q(await db.from("blocked_users").select("user_id").eq("user_id", user.id)).length) { $("app").textContent = "الحساب متوقف. كلمينا على واتساب 01114572182."; return; }
  const updates = q(await db.from("order_updates").select("*").order("created_at"));
  const [orders, links, settings, profile] = await Promise.all([
    db.from("orders").select("*,payments(status,created_at)").eq("customer_id", user.id).order("created_at", { ascending: false }).then(q),
    db.from("template_packages").select("invitation_templates(id,name,code),packages(id,name,price,photo_limit)").then(q),
    db.from("settings").select("key,value").then(q),
    db.from("profiles").select("*").eq("id", user.id).maybeSingle().then(q)]);
  const animPacks = q(await db.from("packages").select("id,name,price").eq("service", "animation").eq("published", true));
  const pay = settings.find(s => s.key === "payment_info")?.value;
  const [n, name] = input("الاسم", profile?.full_name), [ph, phone] = input("الموبايل", profile?.phone, "tel");
  const me = card(el("h2", "", "بياناتي"), n, ph, button("حفظ", async () =>
    q(await db.from("profiles").upsert({ id: user.id, full_name: name.value, phone: phone.value }))));

  const opts = links.filter(x => x.invitation_templates && x.packages);
  const want = new URLSearchParams(location.search), pick = opts.findIndex(x => x.invitation_templates.id === want.get("tpl") && x.packages.id === want.get("pack"));
  const custom = q(await db.from("packages").select("id,name,price").eq("service", "invitation_custom").eq("published", true));
  const [sv, service] = select("الخدمة", [["animation", SERVICE.animation], ["invitation_template", "دعوة بقالب"], ...(custom.length ? [["invitation_custom", "دعوة مخصوصة"]] : [])], pick < 0 ? null : "invitation_template");
  const [co, combo] = select("القالب والباقة", opts.map((x, i) => [i, `${x.invitation_templates.name} | ${x.packages.name} ${x.packages.price} ج.م`]), pick < 0 ? null : pick);
  const [cu, level] = select("مستوى التصميم المخصوص", custom.map(p => [p.id, `${p.name} - ${p.price} ج.م`]));
  const [ap, anim] = select("باقة الفيديو", [["", "محتاج عرض سعر"], ...animPacks.map(p => [p.id, `${p.name} - ${p.price ?? "عرض سعر"}`])]);
  const [du, dur] = select("مدة الفيديو (دقائق)", [1, 2, 3, 4, 5].map(x => [x, x]));
  const [nm, names] = input("الأسماء"), [dt, date] = input("تاريخ المناسبة", "", "date"), [vn, venue] = input("المكان"), [st, story] = input("القصة أو الملاحظات", "", "area");
  const extra = detailInputs({}, ["kind", "moments", "order", "music"]);
  const toggle = () => { const a = service.value === "animation"; extra.forEach(x => x.l.hidden = !a); co.hidden = service.value !== "invitation_template"; cu.hidden = service.value !== "invitation_custom"; vn.hidden = a; ap.hidden = du.hidden = !a; };
  service.onchange = toggle; toggle();
  const form = card(el("h2", "", "طلب جديد"), sv, co, cu, ap, du, nm, dt, vn, st, ...extra.map(x => x.l), button("إرسال الطلب", async () => {
    if (!names.value.trim()) throw new Error("اكتبي الأسماء");
    const row = { service: service.value, details: { names: names.value, date: date.value, story: story.value } };
    if (row.service === "animation") { row.package_id = anim.value || null; row.details = readDetails(row.details, extra); row.details.minutes = +dur.value; }
    else if (row.service === "invitation_custom") { row.package_id = level.value; row.details.venue = venue.value; }
    else { const x = opts[combo.value]; if (!x) throw new Error("مفيش قالب متاح");
      row.template_id = x.invitation_templates.id; row.package_id = x.packages.id; row.details.venue = venue.value; }
    if (draft?.world) Object.assign(row.details, { world: draft.world, world_slug: draft.world_slug, occasion: draft.occasion, product: draft.product });
    q(await db.from("orders").insert(row)); try { localStorage.removeItem("toonDraft"); } catch (x) {} await render(user);
    const tali = q(await db.from("settings").select("value").eq("key", "img:mascot.success"))[0]?.value;
    if (tali?.startsWith("https://")) { const i = el("img"); i.src = tali; i.alt = "تالي"; i.style.width = "140px"; $("app").prepend(i, el("p", "", "طلبك وصل ✨")); }
  }));

  let draft; try { draft = JSON.parse(localStorage.getItem("toonDraft")); } catch (x) {}
  if (draft) { service.value = draft.service; if (!service.value) service.value = "invitation_template"; toggle(); names.value = draft.names; story.value = draft.story || ""; date.value = draft.date || ""; venue.value = draft.venue || "";
    form.prepend(el("p", "", "بياناتك اتنقلت. راجعيها ودوسي «إرسال الطلب» تحت.")); }
  if (draft?.world) form.prepend(card(el("p", "", `العالم: ${draft.world} | المناسبة: ${draft.occasion} | المنتج: ${draft.product}`),
    button("إلغاء اختيار العالم", async () => { localStorage.removeItem("toonDraft"); await render(user); }, "btn alt")));
  // الإيقاف المؤقت على العملاء بس، حساب الإدارة يقدر يعمل طلب تجريبي
  const paused = ORDERS_PAUSED && !(await db.rpc("am_i_admin")).data;
  const list = orders.map(o => {
    const c = card(el("h3", "", `${SERVICE[o.service]} — ${STATUS[o.status]}`),
      el("p", "", `${o.details.names || ""} | ${o.package_snapshot?.name || ""} | السعر: ${o.price ?? "لسه متحددش"}`));
    if (o.payments?.some(p => p.status === "rejected") && o.status === "awaiting_payment") c.append(el("p", "", "الإثبات السابق اترفض. ارفعي إثبات جديد."));
    if (!paused && o.status === "awaiting_payment" && o.price != null) {
      const [f, file] = input("صورة إثبات الدفع (أقل من 2 ميجا)", "", "file"); file.accept = "image/jpeg,image/png,image/webp";
      c.append(el("p", "", pay || "بيانات الدفع هتتبعتلك من الإدارة."), f, button("رفع الإثبات", async () => {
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
  $("app").replaceChildren(me, paused ? pausedNote : form, el("h2", "", "طلباتي"), ...(list.length ? list : [el("p", "", "مفيش طلبات لسه.")]));
});
