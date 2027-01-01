const TPLS = [["invite", "التصميم القديم"], ["save-date", "احفظوا التاريخ"], ["lace", "ظرف الدانتيل"], ["roses", "ورد وشموع"], ["eng-velvet", "علبة الخاتم"], ["eng-sea", "غروب على البحر"], ["grad-arch", "قوس الورد"], ["grad-mirror", "البنت والمراية"], ["wedding-preview", "بوابة الزفاف"], ["eng-ring", "خاتم وكروت (خطوبة)"], ["bd-candles", "طفّي الشمع (عيد ميلاد)"], ["baby-book", "كتاب الحكاية (مولود)"], ["cinderella", "سحر سندريلا"], ["midnight", "قصر منتصف الليل"], ["nile", "مراكبي على النيل"], ["nile-hero", "النيل مع العريس"], ["sea", "تحت البحر"], ["tower", "البرج المسحور"], ["tower-hero", "البرج مع العريس"]];
let tab = "orders";
auth(async function render() {
  if (!q(await db.rpc("am_i_admin"))) { $("app").textContent = "الحساب ده مش إدارة."; return; }
  const redraw = () => render();
  const tabs = el("div", "actions");
  [["orders", "الطلبات"], ["reports", "التقارير"], ["packages", "الباقات والأسعار"], ["templates", "القوالب"], ["worlds", "العوالم"], ["customers", "العملاء"], ["content", "المحتوى"], ["pages", "الصفحات والصور"], ["settings", "الإعدادات"]]
    .forEach(([k, t]) => tabs.append(button(t, async () => { tab = k; await redraw(); }, k === tab ? "btn" : "btn alt")));
  const views = {
    async reports() {
      const orders = q(await db.from("orders").select("*,payments(status)"));
      const paid = o => o.payments.some(p => p.status === "confirmed") || ["paid", "in_progress", "awaiting_review", "needs_changes", "ready", "completed"].includes(o.status);
      const money = list => list.filter(o => paid(o) && o.status !== "cancelled").reduce((s, o) => s + (+o.price || 0), 0);
      const block = (title, groups) => card(el("h2", "", title), ...Object.entries(groups).map(([k, v]) => el("p", "", `${k}: ${v.length} طلب | ${money(v)} ج.م`)));
      const by = key => orders.reduce((m, o) => ((m[key(o)] ||= []).push(o), m), {});
      const done = orders.filter(o => paid(o) && o.status !== "cancelled").length;
      return [card(el("h2", "", "الملخص"), el("p", "", `كل الطلبات: ${orders.length}`), el("p", "", `طلبات اتأكدت: ${done} (${orders.length ? Math.round(done / orders.length * 100) : 0}%)`), el("p", "", `المبيعات المؤكدة: ${money(orders)} ج.م`)),
        block("حسب الخدمة", by(o => SERVICE[o.service])), block("حسب الحالة", by(o => STATUS[o.status])), block("حسب الشهر", by(o => String(o.created_at).slice(0, 7)))];
    },
    async orders() {
      const [orders, people] = await Promise.all([
        db.from("orders").select("*,payments(*)").order("created_at", { ascending: false }).then(q),
        db.from("profiles").select("*").then(q)]);
      const head = card(el("p", "", `كل الطلبات: ${orders.length} | جديدة: ${orders.filter(o => o.status === "new").length} | دفع للمراجعة: ${orders.filter(o => o.status === "payment_review").length} | مؤكد: ${orders.reduce((s, o) => s + (o.payments.some(p => p.status === "confirmed") ? +o.price : 0), 0)} ج.م`));
      const events = q(await db.from("events").select("*"));
      const notes = q(await db.from("order_notes").select("*"));
      const logs = (await db.from("order_log").select("*").order("at")).data || []; // لو الجدول لسه متعملش، القايمة بتبقى فاضية
      const [fs, find] = input("بحث (اسم، موبايل، رقم الطلب)", ""), [ft, filter] = select("الحالة", [["", "الكل"], ...Object.entries(STATUS)], "");
      const apply = () => cards.forEach(c => c.hidden = !(c.textContent.includes(find.value.trim()) && (!filter.value || c.dataset.status === filter.value)));
      find.oninput = apply; filter.onchange = apply;
      const cards = orders.map(o => {
        const who = people.find(p => p.id === o.customer_id);
        const [pl, price] = input("السعر", o.price, "number"), [sl, status] = select("الحالة", Object.entries(STATUS), o.status);
        const c = card(el("h3", "", `${SERVICE[o.service]} — ${who?.full_name || "عميل"} ${who?.phone || ""}`),
          el("p", "", `رقم الطلب: ${o.id.slice(0, 8)} | ${o.package_snapshot?.name || ""}`),
          el("p", "", Object.entries(o.details).filter(([k, v]) => v && k !== "world_slug").map(([k, v]) => `${FIELDS[k] || k}: ${noFilm(v)}`).join(" | ")), filmLink(o), pl, sl,
          button("حفظ", async () => { q(await db.from("orders").update({ price: price.value === "" ? null : +price.value, status: status.value }).eq("id", o.id)); await redraw(); }));
        o.payments.forEach(p => {
          const row = el("p", "", `إثبات: ${p.status} `);
          row.append(button("عرض", async () => { const u = q(await db.storage.from("payment-proofs").createSignedUrl(p.proof_path, 120)); window.open(u.signedUrl, "_blank"); }, "btn alt"));
          if (p.status === "pending") [["confirmed", "تأكيد"], ["rejected", "رفض"]].forEach(([s, t]) => row.append(" ", button(t, async () => {
            if (!confirm(t + " الدفع؟")) return; q(await db.from("payments").update({ status: s }).eq("id", p.id)); await redraw(); })));
          c.append(row);
        });
        if (o.service.startsWith("invitation")) {
          const ev = events.find(x => x.order_id === o.id);
          if (ev?.is_active) {
            const url = () => new URL((t => /^(eng-ring|bd-candles|baby-book)$/.test(t) ? `templates-preview.html?k=${t}&t=` : `${t}.html?t=`)(ev.design?.tpl || "invite") + ev.public_token, location.href).href;
            const [tl, tpl] = select("قالب الدعوة", TPLS, ev.design?.tpl || "invite");
            const [l, i] = input("لينك الدعوة (ابعتيه للعميلة)", url()); i.readOnly = true; i.dir = "ltr";
            tpl.onchange = async () => { q(await db.from("events").update({ design: { ...ev.design, tpl: tpl.value } }).eq("id", ev.id)); await redraw(); };
            const [ol2, occ2] = select(`الدعوة دي لإيه؟${o.details.occasion ? " (العميل طلب: " + o.details.occasion + ")" : ""}`, OCCS, ev.design?.extra?.occ || "");
            occ2.onchange = async () => { q(await db.from("events").update({ design: { ...ev.design, extra: { ...ev.design?.extra, occ: occ2.value } } }).eq("id", ev.id)); await redraw(); };
            c.append(tl, ol2);
            c.append(l, button("نسخ اللينك", async () => navigator.clipboard.writeText(i.value)));
          } else if (!ev && o.status !== "cancelled") c.append(button("تأكيد الدفع وعمل لينك الدعوة", async () => {
            if (!confirm("متأكدة إن الفلوس وصلت؟ هيتعمل لينك الدعوة ويتفعّل.")) return;
            q(await db.rpc("admin_activate", { p_order: o.id })); await redraw(); }));
          if (ev?.is_active) c.append(link("فتح صفحة المعزوم", (t => /^(eng-ring|bd-candles|baby-book)$/.test(t) ? `templates-preview.html?k=${t}&t=` : `${t}.html?t=`)(ev.design?.tpl || "invite") + ev.public_token, "btn alt"));
          if (ev) c.append(el("p", "", `المناسبة: ${ev.names} | ${ev.is_active ? "مفعلة" : "متوقفة"}`),
            button(ev.is_active ? "إيقاف الرابط" : "تفعيل الرابط", async () => { q(await db.from("events").update({ is_active: !ev.is_active }).eq("id", ev.id)); await redraw(); }, "btn alt"));
          else if (["paid", "in_progress", "awaiting_review", "needs_changes", "ready", "completed"].includes(o.status)) {
            const [a, names] = input("أسماء العروسين", o.details.names), [b, date] = input("موعد المناسبة", o.details.date ? o.details.date + "T20:00" : "", "datetime-local"), [v, venue] = input("المكان", o.details.venue);
            c.append(a, b, v, button("إنشاء المناسبة", async () => { q(await db.from("events").insert({ order_id: o.id, names: names.value, event_at: localISO(date.value), venue: venue.value })); await redraw(); }));
          }
        }
        c.dataset.status = o.status;
        const fields = detailInputs(o.details, keysFor(o)), box = el("details");
        box.append(el("summary", "", "تعديل بيانات الطلب"), ...fields.map(f => f.l), button("حفظ البيانات", async () => { q(await db.from("orders").update({ details: readDetails(o.details, fields) }).eq("id", o.id)); await redraw(); }, "btn alt"));
        const [dl, delivery] = input("رابط التسليم (https)", o.delivery_url), [ul, update] = input("تحديث يظهر للعميل", "", "area");
        c.append(box, dl, button("حفظ رابط التسليم", async () => { q(await db.from("orders").update({ delivery_url: delivery.value || null }).eq("id", o.id)); await redraw(); }, "btn alt"),
          ul, button("إرسال التحديث", async () => { q(await db.from("order_updates").insert({ order_id: o.id, message: update.value })); await redraw(); }, "btn alt"));
        const mine = logs.filter(l => l.order_id === o.id);
        if (mine.length) { const h = el("details"); h.append(el("summary", "", `سجل التغييرات (${mine.length})`), ...mine.map(l => el("p", "", `${new Date(l.at).toLocaleString("ar-EG")} — ${l.by_admin ? "الإدارة" : "العميل"}: ${l.what}`))); c.append(h); }
        notes.filter(n => n.order_id === o.id).forEach(n => c.append(el("p", "", "ملاحظة: " + n.note)));
        const [nl, note] = input("ملاحظة داخلية"), [ml, message] = input("رسالة للعميل", `مرحبًا ${who?.full_name || ""} ❤️ طلبك في TOON TALE حالته: ${STATUS[o.status]}`, "area");
        c.append(nl, button("إضافة ملاحظة", async () => { q(await db.from("order_notes").insert({ order_id: o.id, note: note.value })); await redraw(); }, "btn alt"), ml,
          button("فتح واتساب", async () => { const n = (who?.phone || "").replace(/\D/g, "").replace(/^0(?=1)/, "20"); if (!n) throw new Error("العميل ملوش رقم"); window.open(`https://wa.me/${n}?text=${encodeURIComponent(message.value)}`, "_blank"); }, "btn alt"),
          button("صور الطلب", async () => { const st = db.storage.from("order-files"), dir = `${o.customer_id}/${o.id}`, list = q(await st.list(dir)); if (!list.length) throw new Error("مفيش صور");
            for (const f of list) { const u = q(await st.createSignedUrl(`${dir}/${f.name}`, 300)), im = el("img"); im.src = u.signedUrl; im.alt = ""; im.style.width = "110px"; c.append(im); } }, "btn alt"));
        return c;
      });
      return [head, card(fs, ft), ...cards];
    },
    async packages() {
      const rows = q(await db.from("packages").select("*").order("sort"));
      return [...rows, { service: "animation", name: "", price: null, photo_limit: 0, features: [], published: false }].map(p => {
        const [a, sv] = select("الخدمة", Object.entries(SERVICE), p.service), [b, name] = input("الاسم", p.name), [c, price] = input("السعر", p.price, "number"),
          [d, limit] = input("عدد صور العروسين (0-10)", p.photo_limit, "number"), [f, pub] = select("الحالة", [["false", "مسودة"], ["true", "منشورة"]], String(p.published));
        sv.disabled = !!p.id;
        const feats = Object.entries(FEATURES).map(([k, t]) => { const [l, x] = input(t, "", "checkbox"); x.style.width = "auto"; x.checked = p.features.some(f => f.key === k); return { k, t, l, x }; });
        const e = el("div"); e.append(el("b", "", "المميزات"), ...feats.map(f => f.l));
        return card(el("h3", "", p.id ? p.name : "باقة جديدة"), a, b, c, d, e, f, button("حفظ", async () => {
          const row = { service: sv.value, name: name.value.trim(), price: price.value === "" ? null : +price.value, photo_limit: +limit.value, published: pub.value === "true",
            features: feats.filter(f => f.x.checked).map(f => ({ key: f.k, label: f.t })) };
          if (!row.name || (row.published && row.price == null)) throw new Error("الاسم والسعر مطلوبين للنشر");
          q(p.id ? await db.from("packages").update(row).eq("id", p.id) : await db.from("packages").insert(row)); await redraw();
        }));
      });
    },
    async templates() {
      const [rows, packs, links] = await Promise.all([db.from("invitation_templates").select("*").order("sort").then(q),
        db.from("packages").select("id,name").eq("service", "invitation_template").then(q), db.from("template_packages").select("*").then(q)]);
      return [...rows, { code: "", name: "", description: "", category: "", opener: "file", status: "draft", sort: rows.length + 1, config: { frames: [] } }].map(t => {
        const [a, code] = input("الرقم", t.code), [b, name] = input("الاسم", t.name), [c, desc] = input("الوصف", t.description), [d, cat] = input("التصنيف", t.category),
          [e, op] = select("شكل الفتح", [["print", "بصمة"], ["file", "ملف"], ["lamp", "مصباح"], ["phone", "مكالمة"]], t.opener),
          [f, st] = select("الحالة", [["draft", "مسودة/مخفي"], ["published", "منشور"], ["archived", "مؤرشف"]], t.status),
          [g, files] = input("صور معاينة جديدة (تستبدل القديمة)", "", "file"); files.multiple = true; files.accept = "image/*";
        const boxes = packs.map(p => { const [l, x] = input(p.name, "", "checkbox"); x.checked = links.some(k => k.template_id === t.id && k.package_id === p.id); x.style.width = "auto"; return { l, x, p }; });
        return card(el("h3", "", t.id ? t.name : "قالب جديد"), a, b, c, d, e, f, g, el("b", "", "الباقات المتاحة"), ...boxes.map(x => x.l), button("حفظ", async () => {
          if (!name.value.trim() || !code.value.trim()) throw new Error("الرقم والاسم مطلوبين");
          let frames = t.config.frames || [];
          if (files.files.length) { frames = [];
            for (const img of files.files) { const path = `${crypto.randomUUID()}`; q(await db.storage.from("template-media").upload(path, img, { contentType: img.type }));
              frames.push(db.storage.from("template-media").getPublicUrl(path).data.publicUrl); } }
          if (st.value === "published" && (!frames.length || !boxes.some(x => x.x.checked))) throw new Error("النشر محتاج صورة وباقة");
          const row = { code: code.value.trim(), name: name.value.trim(), description: desc.value, category: cat.value, opener: op.value, sort: t.sort, config: { ...t.config, frames } };
          const saved = q(t.id ? await db.from("invitation_templates").update(row).eq("id", t.id).select().single() : await db.from("invitation_templates").insert(row).select().single());
          for (const x of boxes) q(x.x.checked ? await db.from("template_packages").upsert({ template_id: saved.id, package_id: x.p.id }, { ignoreDuplicates: true })
            : await db.from("template_packages").delete().eq("template_id", saved.id).eq("package_id", x.p.id));
          q(await db.from("invitation_templates").update({ status: st.value }).eq("id", saved.id)); await redraw();
        }));
      });
    },
    async content() {
      const rows = q(await db.from("content_items").select("*").order("sort"));
      return [...rows, { kind: "portfolio", title: "", body: "", url: "", published: false, sort: rows.length + 1 }].map(x => {
        const [a, kind] = select("النوع", [["portfolio", "عمل منفذ"], ["review", "رأي عميل"], ["faq", "سؤال شائع"]], x.kind), [b, title] = input("العنوان / الاسم / السؤال", x.title),
          [c, body] = input("النص", x.body, "area"), [d, url] = input("رابط https (اختياري)", x.url), [e, pub] = select("الحالة", [["false", "مسودة"], ["true", "منشور"]], String(x.published));
        const box = card(a, b, c, d, e, button("حفظ", async () => { const row = { kind: kind.value, title: title.value.trim(), body: body.value, url: url.value || null, published: pub.value === "true", sort: x.sort };
          if (!row.title) throw new Error("العنوان مطلوب"); q(x.id ? await db.from("content_items").update(row).eq("id", x.id) : await db.from("content_items").insert(row)); await redraw(); }));
        if (x.id) box.append(button("حذف", async () => { if (!confirm("حذف؟")) return; q(await db.from("content_items").delete().eq("id", x.id)); await redraw(); }, "btn alt"));
        return box;
      });
    },
    async pages() {
      const rows = q(await db.from("settings").select("*")), val = k => rows.find(r => r.key === k)?.value || "";
      const save = async (key, value) => q(await db.from("settings").upsert({ key, value }));
      const imgs = IMAGE_KEYS.map(([k, t]) => { const [l, f] = input(t, "", "file"); f.accept = "image/png,image/jpeg,image/webp";
        const c = card(l, button("رفع", async () => { const img = f.files[0]; if (!img) throw new Error("اختاري صورة"); const path = crypto.randomUUID();
          q(await db.storage.from("template-media").upload(path, img, { contentType: img.type })); await save("img:" + k, db.storage.from("template-media").getPublicUrl(path).data.publicUrl); await redraw(); }));
        if (val("img:" + k)) { const i = el("img"); i.src = val("img:" + k); i.alt = ""; i.style.width = "90px"; c.append(i, button("إزالة", async () => { await save("img:" + k, ""); await redraw(); }, "btn alt")); }
        return c; });
      const texts = CONTENT_KEYS.map(([k, page, def]) => { const [l, i] = input(page, val("c:" + k) || def, "area");
        return card(l, button("حفظ", async () => save("c:" + k, i.value === def ? "" : i.value))); });
      return [el("h2", "", "الصور وشخصية تالي"), ...imgs, el("h2", "", "نصوص الصفحات"), ...texts];
    },
    async worlds() {
      const r = await db.from("worlds").select("*").order("sort");
      if (r.error) return [card(el("p", "", "جدول العوالم لسه متعملش. شغلي ملف 10_worlds.sql في Supabase."))];
      const boxes = (title, pairs, chosen) => { const d = el("details"); d.append(el("summary", "", title));
        const list = pairs.map(([v, t]) => { const l = el("label"), x = el("input"); x.type = "checkbox"; x.style.width = "auto"; x.checked = chosen.includes(v); l.append(x, " " + t); d.append(l); return [v, x]; });
        return [d, () => list.filter(([, x]) => x.checked).map(([v]) => v)]; };
      const [nl, newName] = input("اسم عالم جديد");
      const add = card(el("h2", "", "إضافة عالم"), nl, button("إضافة (بيبدأ مخفي)", async () => {
        if (!newName.value.trim()) throw new Error("اكتبي الاسم");
        q(await db.from("worlds").insert({ slug: "w-" + Date.now().toString(36), name: newName.value.trim(), sort: r.data.length })); await redraw(); }));
      return [add, ...r.data.map(w => {
        const [a, name] = input("الاسم", w.name), [b, tag] = input("جملة قصيرة", w.tagline), [c, desc] = input("الوصف", w.description, "area"),
          [d, video] = input("لينك فيديو يوتيوب (اختياري)", w.video_url), [e, sort] = input("الترتيب", w.sort, "number"),
          [f, file] = input("غلاف جديد (أقل من 1 ميجا)", "", "file");
        file.accept = "image/jpeg,image/png,image/webp";
        const [ob, occ] = boxes("المناسبات (لو سبتيها فاضية يبقى كلها)", OCCASIONS.map(o => [o, o]), w.occasions);
        const [pb, prods] = boxes("المنتجات", Object.entries(PRODUCTS).map(([k, p]) => [k, p.name]), w.products);
        const save = extra => async () => { const row = { name: name.value, tagline: tag.value, description: desc.value, video_url: video.value.trim() || null, sort: +sort.value || 0, occasions: occ(), products: prods(), ...extra };
          if (file.files[0]) { const path = crypto.randomUUID(); q(await db.storage.from("template-media").upload(path, file.files[0], { contentType: file.files[0].type })); row.cover_url = db.storage.from("template-media").getPublicUrl(path).data.publicUrl; }
          q(await db.from("worlds").update(row).eq("slug", w.slug)); await redraw(); };
        return card(el("h3", "", `${w.name} — ${w.published ? "ظاهر" : "مخفي"}`), a, b, c, d, e, f, ob, pb,
          button("حفظ", save({})), button(w.published ? "إخفاء" : "نشر", save({ published: !w.published }), "btn alt"),
          button("حذف", async () => { if (!confirm("حذف العالم نهائيًا؟ مفيش استرجاع.")) return; q(await db.from("worlds").delete().eq("slug", w.slug)); await redraw(); }, "btn alt"));
      })];
    },
    async customers() {
      const [people, orders] = await Promise.all([db.from("profiles").select("*").then(q), db.from("orders").select("customer_id").then(q)]);
      const blocked = q(await db.from("blocked_users").select("*"));
      return people.map(p => { const off = blocked.some(b => b.user_id === p.id);
        return card(el("p", "", `${p.full_name || "-"} | ${p.phone || "-"} | طلبات: ${orders.filter(o => o.customer_id === p.id).length} | ${off ? "متوقف" : "نشط"}`),
          button(off ? "تفعيل الحساب" : "تعطيل الحساب", async () => { if (!off && !confirm("تعطيل الحساب؟")) return;
            q(off ? await db.from("blocked_users").delete().eq("user_id", p.id) : await db.from("blocked_users").insert({ user_id: p.id })); await redraw(); }, "btn alt")); });
    },
    async settings() {
      const rows = q(await db.from("settings").select("*"));
      return [["payment_info", "بيانات التحويل (بتظهر للعميل وقت الدفع، غير رقم الواتساب)"], ["terms", "الشروط"], ["privacy", "الخصوصية"], ["refunds", "الاسترجاع"]].map(([k, t]) => {
        const [l, x] = input(t, rows.find(r => r.key === k)?.value, "area"); x.rows = 8;
        return card(l, button("حفظ", async () => q(await db.from("settings").upsert({ key: k, value: x.value }))));
      });
    }
  };
  $("app").replaceChildren(tabs, ...await views[tab]());
});
