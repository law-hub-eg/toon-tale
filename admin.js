const TPLS = [["save-date", "احفظوا التاريخ"], ["lace", "ظرف الدانتيل"], ["roses", "ورد وشموع"], ["eng-velvet", "علبة الخاتم"], ["eng-sea", "غروب على البحر"], ["grad-arch", "قوس الورد"], ["grad-mirror", "البنت والمراية"], ["wedding-preview", "البوابة"], ["eng-ring", "خاتم وكروت (خطوبة)"], ["bd-candles", "طفّي الشمع (عيد ميلاد)"], ["baby-book", "كتاب الحكاية (مولود)"], ["cinderella", "سحر سندريلا"], ["midnight", "قصر منتصف الليل"], ["nile", "رحلة على النيل"], ["nile-hero", "مركبنا (نيل بشخصياتكم)"], ["sea", "غوصة في حكايتكم (تحت البحر)"], ["tower", "البرج المسحور"], ["tower-hero", "طالعين سوا (برج بشخصياتكم)"]];
let tab = "orders";
auth(async function render() {
  if (!q(await db.rpc("am_i_admin"))) { $("app").textContent = "الحساب ده مش إدارة."; return; }
  const redraw = () => render();
  if (!$("adcss")) { const st = el("style", "", `.step{border:2.5px dashed var(--navy);border-radius:18px;padding:14px;margin:12px 0;background:#fff}.step.mine{border-style:solid;background:var(--yellow)}.step b{display:block;font-size:18px;margin-bottom:10px}.step .row .btn{margin:0!important}.step .row{display:flex;flex-wrap:wrap;gap:10px}.chip{display:inline-block;font-size:13px;font-weight:700;margin-inline-start:8px;padding:2px 12px;border-radius:99px;background:var(--lav)}.card details{margin:10px 0}summary{cursor:pointer;padding:8px 0;font-weight:700}#newo{position:fixed;top:12px;left:50%;transform:translateX(-50%);z-index:98}#app>.actions{display:flex;flex-wrap:wrap;gap:10px;justify-content:center;margin-bottom:18px}`); st.id = "adcss"; document.head.append(st);
    // كل دقيقة بنشوف لو فيه طلب أو إثبات دفع جديد واللوحة مفتوحة
    let last = null; const look = async () => { const a = await db.from("orders").select("id").order("created_at", { ascending: false }).limit(1), b = await db.from("payments").select("id").eq("status", "pending"); if (a.error || b.error) return;
      const key = (a.data[0]?.id || "") + "|" + b.data.map(x => x.id).sort().join(); if (last !== null && key !== last && !$("newo")) { document.title = "🔔 جديد | TOON TALE"; const n = el("button", "btn", "فيه جديد 🔔 دوسي للتحديث"); n.id = "newo"; n.type = "button"; n.onclick = () => { n.remove(); document.title = "لوحة الإدارة | TOON TALE"; tab = "orders"; redraw(); }; document.body.append(n); } last = key; };
    look(); setInterval(() => look().catch(() => {}), 60000); }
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
      let pick = () => true; const apply = () => cards.forEach(c => c.hidden = !(pick(c) && c.textContent.includes(find.value.trim()) && (!filter.value || c.dataset.status === filter.value)));
      find.oninput = apply; filter.onchange = apply;
      // الخطوة الجاية لكل طلب: حاجة واحدة واضحة، والباقي جوه «كل التفاصيل»
      const eventOf = async o => q(await db.from("events").select("*").eq("order_id", o.id).maybeSingle());
      const activate = async o => { let ev = await eventOf(o); if (!ev?.is_active) { q(await db.rpc("admin_activate", { p_order: o.id })); ev = await eventOf(o); } if (!ev) return;
        await matchOrder(o, ev); };
      // الدعوة تبقى على القالب والمناسبة اللي العميل اختارهم
      const matchOrder = async (o, ev) => { const x = ev.design?.extra || {}; q(await db.from("events").update({ design: { ...ev.design, tpl: orderTpl(o.details) || tplOf(ev), extra: { ...x, occ: x.occ || orderOcc(o.details) } } }).eq("id", ev.id)); };
      const tplName = k => TPLS.find(t => t[0] === k)?.[1] || k;
      const chat = (who, text) => { const n = (who?.phone || "").replace(/\D/g, "").replace(/^0(?=1)/, "20"); if (!n) throw new Error("العميل ملوش رقم"); window.open(`https://wa.me/${n}?text=${encodeURIComponent(text)}`, "_blank"); };
      const ask = o => o.service === "animation" ? `السعر ${o.price} ج.م، والمطلوب دلوقتي 50%: ${Math.ceil(o.price / 2)} ج.م` : `السعر ${o.price} ج.م`;
      const setTo = (o, x) => async () => { q(await db.from("orders").update(x).eq("id", o.id)); await redraw(); };
      // إلغاء الطلب بيقفل الدعوة، وبعده بس يظهر المسح النهائي (database-delete-orders.sql)
      const cancel = async o => { const ev = events.find(x => x.order_id === o.id); if (!confirm(ev?.is_active ? "نلغي الطلب؟ لينك الدعوة هيتقفل عند المعازيم." : "نلغي الطلب؟")) return;
        q(await db.from("orders").update({ status: "cancelled" }).eq("id", o.id)); if (ev?.is_active) q(await db.from("events").update({ is_active: false }).eq("id", ev.id)); await redraw(); };
      const wipe = async o => { const ev = events.find(x => x.order_id === o.id);
        const r = await db.rpc("admin_delete_order", { p_order: o.id }); if (r.error) throw new Error(/find the function|schema cache/i.test(r.error.message) ? "لازم تشغّلي ملف database-delete-orders.sql في Supabase الأول" : r.error.message);
        const dirs = [["order-files", `${o.customer_id}/${o.id}`], ["payment-proofs", `${o.customer_id}/${o.id}`], ...(ev ? [["couple-photos", String(ev.id)], ["guest-album", String(ev.id)]] : [])]; let left = false;
        for (const [b, d] of dirs) { const st = db.storage.from(b), l = await st.list(d, { limit: 1000 }), n = (l.data || []).map(x => `${d}/${x.name}`); if (n.length && (await st.remove(n)).error) left = true; }
        return left; };
      const wiped = left => left ? alert("الطلب اتمسح، بس فيه صور ما اتمسحتش من التخزين.") : 0;
      const dead = orders.filter(o => o.status === "cancelled"), paidOne = o => o.payments.some(p => p.status === "confirmed");
      const nextStep = (o, who, ev) => {
        if (o.status === "cancelled") return { dead: 1, title: "الطلب ملغي", k: [button("امسحيه نهائي", async () => { if (!confirm(`نمسح طلب ${who?.full_name || "العميل"}${o.details.names ? " (" + o.details.names + ")" : ""} نهائي؟\nهيتمسح معاه الدعوة والردود والصور، ومش هيرجع تاني.${paidOne(o) ? "\n\nخدي بالك: الطلب ده مدفوع، وهيختفي من الحسابات." : ""}`)) return; const l = await wipe(o); await redraw(); wiped(l); }),
          button("رجّعيه", async () => { q(await db.from("orders").update({ status: paidOne(o) ? "paid" : "new" }).eq("id", o.id)); await redraw(); }, "btn alt")] };
        const inv = o.service.startsWith("invitation"), isBook = kindOf(o.package_snapshot) === "book", proof = o.payments.find(p => p.status === "pending"), hi = `أهلًا ${who?.full_name || ""} ❤️ `, B = (mine, title, ...k) => ({ mine, title, k });
        if (["completed", "cancelled"].includes(o.status)) return null;
        if (proof) return B(1, "العميل بعت إثبات الدفع. راجعيه", button("شوفي الإثبات", async () => { const u = q(await db.storage.from("payment-proofs").createSignedUrl(proof.proof_path, 120)); window.open(u.signedUrl, "_blank"); }, "btn alt"),
          button("الفلوس وصلت ✓", async () => { if (!confirm("متأكدة إن الفلوس وصلت؟")) return; q(await db.from("payments").update({ status: "confirmed" }).eq("id", proof.id)); if (inv && !ev?.is_active) await activate(o); await redraw(); }),
          button("مش مظبوط", async () => { if (!confirm("ترفضي الإثبات؟")) return; q(await db.from("payments").update({ status: "rejected" }).eq("id", proof.id)); await redraw(); }, "btn alt"));
        if (inv && ev?.is_active && orderTpl(o.details) && orderTpl(o.details) !== tplOf(ev) && !ev.design?.extra?.tplok) return B(1, `العميل طالب «${tplName(orderTpl(o.details))}» والدعوة مفتوحة على «${tplName(tplOf(ev))}»`,
          button("خليها زي ما طلب", async () => { await matchOrder(o, ev); await redraw(); }), button("سيبيها كده", async () => { q(await db.from("events").update({ design: { ...ev.design, extra: { ...ev.design?.extra, tplok: true } } }).eq("id", ev.id)); await redraw(); }, "btn alt"));
        if (inv && ev?.is_active) return B(1, isBook ? "الكتاب جاهز. ابعتيه وقفّلي الطلب" : "الدعوة جاهزة. ابعتيها وقفّلي الطلب", button("ابعتي اللينك واتساب", async () => chat(who, `${hi}${isBook ? "كتابكم جاهز 🎉 ضيفوا صوركم وصوتكم من «مناسبتي»" : "دعوتكم جاهزة 🎉"}\n${isBook ? bookUrl(ev) : inviteUrl(ev)}\n\nوالردود والمعازيم والألعاب من هنا:\n${new URL("couple.html", location.href).href}`)),
          link(isBook ? "شوفيه الأول" : "شوفيها الأول", isBook ? bookUrl(ev) : inviteUrl(ev), "btn alt"), button("خلصت ✓", setTo(o, { status: "completed" }), "btn alt"));
        if (o.price == null) { const [l, i] = input("السعر بالجنيه", "", "number"); i.min = 1;
          return B(1, "حددي السعر علشان العميل يدفع", l, button("حفظ السعر", async () => { if (!(+i.value > 0)) throw new Error("اكتبي السعر"); await setTo(o, { price: +i.value, status: "awaiting_payment" })(); })); }
        if (["new", "awaiting_contact"].includes(o.status)) return B(1, `طلب جديد بـ ${o.price} ج.م. كلّميه وافتحيله الدفع`, button("كلّميه واتساب", async () => chat(who, `${hi}طلبك وصل TOON TALE ✨ ${ask(o)}، ورقم التحويل هتلاقيه في حسابك على الموقع.`), "btn alt"),
          button("افتحي الدفع", setTo(o, { status: "awaiting_payment" })));
        if (["awaiting_payment", "payment_review"].includes(o.status)) return B(0, "مستنيين العميل يدفع", button("فكّريه واتساب", async () => chat(who, `${hi}مستنيين التحويل علشان نبدأ. ${ask(o)}، وارفعي صورة الإثبات من حسابك على الموقع.`), "btn alt"),
          ...(inv ? [button("دفع بره الموقع؟ اعملي الدعوة", async () => { if (!confirm("متأكدة إن الفلوس وصلت؟ هيتعمل لينك الدعوة ويتفعّل.")) return; await activate(o); await redraw(); }, "btn alt")] : []));
        if (inv) return B(1, "الدفع متأكد. اعملي لينك الدعوة", button("اعملي الدعوة", async () => { await activate(o); await redraw(); }));
        if (o.status === "paid") return B(1, "الدفع متأكد. ابدأي الفيديو", button("بدأت الشغل", setTo(o, { status: "in_progress" })));
        if (["in_progress", "needs_changes"].includes(o.status)) { const [l, i] = input("لينك الفيديو (https)", o.delivery_url || "", "url"); i.dir = "ltr";
          return B(1, o.status === "needs_changes" ? "العميل طالب تعديل. ابعتي النسخة الجديدة" : "الفيديو في الشغل. لما يخلص حطي لينكه", l, button("ابعتيه للعميل يراجعه", async () => { if (!/^https:\/\//.test(i.value.trim())) throw new Error("اللينك لازم يبدأ بـ https"); await setTo(o, { delivery_url: i.value.trim(), status: "awaiting_review" })(); })); }
        if (o.status === "awaiting_review") return B(0, "مستنيين رأي العميل في الفيديو", button("فكّريه واتساب", async () => chat(who, `${hi}الفيديو جاهز للمراجعة في حسابك على الموقع.`), "btn alt"));
        return B(1, "العميل وافق. سلّمي الفيديو وقفّلي الطلب", button("خلصت ✓", setTo(o, { status: "completed" }))); };
      const cards = orders.map(o => {
        const who = people.find(p => p.id === o.customer_id);
        const [pl, price] = input("السعر", o.price, "number"), [sl, status] = select("الحالة", Object.entries(STATUS), o.status);
        const c = card(el("h3", "", `${SERVICE[o.service]} — ${who?.full_name || "عميل"} ${who?.phone || ""}`),
          el("p", "", `رقم الطلب: ${o.id.slice(0, 8)} | ${o.package_snapshot?.name || ""}${o.details.names ? " | " + o.details.names : ""}`),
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
            const url = () => inviteUrl(ev);
            const [tl, tpl] = select("قالب الدعوة", TPLS, tplOf(ev));
            const [l, i] = input("لينك الدعوة (ابعتيه للعميلة)", url()); i.readOnly = true; i.dir = "ltr";
            tpl.onchange = async () => { q(await db.from("events").update({ design: { ...ev.design, tpl: tpl.value } }).eq("id", ev.id)); await redraw(); };
            const [ol2, occ2] = select(`الدعوة دي لإيه؟${o.details.occasion ? " (العميل طلب: " + o.details.occasion + ")" : ""}`, OCCS, ev.design?.extra?.occ || "");
            occ2.onchange = async () => { q(await db.from("events").update({ design: { ...ev.design, extra: { ...ev.design?.extra, occ: occ2.value } } }).eq("id", ev.id)); await redraw(); };
            c.append(tl, ol2);
            c.append(l, button("نسخ اللينك", async () => navigator.clipboard.writeText(i.value)));
          } else if (!ev && o.status !== "cancelled") c.append(button("تأكيد الدفع وعمل لينك الدعوة", async () => {
            if (!confirm("متأكدة إن الفلوس وصلت؟ هيتعمل لينك الدعوة ويتفعّل.")) return;
            await activate(o); await redraw(); }));
          if (ev?.is_active) c.append(link("فتح صفحة المعزوم", inviteUrl(ev), "btn alt"));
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
        // ترتيب الكارت: العنوان، الخطوة الجاية، والباقي مطوي
        const kids = [...c.children], step = nextStep(o, who, events.find(x => x.order_id === o.id)), rest = fold("كل التفاصيل والأدوات", ...kids.slice(2));
        kids[0].append(el("small", "", STATUS[o.status])); kids[0].querySelector("small").className = "chip";
        if (step) { const b = el("div", "step" + (step.mine ? " mine" : "")), row = el("div", "row"); b.append(el("b", "", step.title), ...step.k.filter(x => x.tagName === "LABEL"), row); row.append(...step.k.filter(x => x.tagName !== "LABEL")); c.append(b); }
        c.append(rest); c.dataset.act = step ? (step.dead ? "dead" : step.mine ? "me" : "wait") : "done";
        if (o.status !== "cancelled") rest.append(el("p"), button("إلغاء الطلب", () => cancel(o), "btn alt"));
        return c;
      });
      const rank = { me: 0, wait: 1, done: 2, dead: 3 }, count = k => cards.filter(c => c.dataset.act === k).length, chips = el("div", "actions");
      cards.sort((a, b) => rank[a.dataset.act] - rank[b.dataset.act]);
      const all = card(el("h3", "", `${dead.length} طلبات ملغية`), button("امسحيهم كلهم نهائي", async () => { const n = dead.filter(paidOne).length;
        if (prompt(`هيتمسح ${dead.length} طلب ملغي بدعواتهم وصورهم، ومش هيرجعوا تاني.${n ? ` منهم ${n} مدفوع.` : ""}\nاكتبي: امسح`)?.trim() !== "امسح") return; let l = false; for (const o of dead) l = await wipe(o) || l; await redraw(); wiped(l); })); all.hidden = true;
      let only = ""; [["", `الكل (${cards.length})`], ["me", `محتاج منك (${count("me")})`], ["wait", `مستنيين العميل (${count("wait")})`], ["done", `خلص (${count("done")})`], ["dead", `ملغي (${count("dead")})`]].forEach(([k, t]) => { const b = el("button", k ? "btn alt" : "btn", t); b.type = "button";
        b.onclick = () => { only = k; [...chips.children].forEach(x => x.className = x === b ? "btn" : "btn alt"); all.hidden = k !== "dead" || dead.length < 2; apply(); }; chips.append(b); });
      pick = c => !only || c.dataset.act === only;
      return [chips, all, fold("بحث وأرقام", head, card(fs, ft)), ...(cards.length ? cards : [el("p", "", "مفيش طلبات لسه.")])];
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
            features: [...p.features.filter(f => !feats.some(x => x.k === f.key)), ...feats.filter(f => f.x.checked).map(f => ({ key: f.k, label: f.t }))] };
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
