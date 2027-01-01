const db = SB_URL && window.supabase ? supabase.createClient(SB_URL, SB_KEY, { auth: { persistSession: false } }) : null;
const token = window.PREVIEW_TOKEN || new URLSearchParams(location.search).get("t");
const box = $("app");
(async () => {
  if (!db || !token) { box.textContent = "الرابط غير مكتمل."; return; }
  const { data: d, error } = await db.rpc("get_invitation", { p_token: token });
  if (error || !d) { box.textContent = "الدعوة غير متاحة."; return; }
  const has = k => d.features.includes(k);
  const seal = el("button", "seal", { print: "اضغط مطولاً", file: "افتح الملف", lamp: "امسح المصباح", phone: "رد 📞" }[d.opener]);
  seal.type = "button";
  if (d.opener === "print") { let h; seal.onpointerdown = () => h = setTimeout(open_, 900); seal.onpointerup = seal.onpointerleave = seal.onpointercancel = () => clearTimeout(h); seal.onkeydown = e => e.key === "Enter" && open_(); seal.oncontextmenu = e => e.preventDefault(); }
  else seal.onclick = open_;
  box.replaceChildren(el("h2", "", d.names), seal);
  async function open_() {
    const w = [el("h1", "", d.names), el("p", "", d.welcome || "")];
    if (d.photos.length) { const r = await db.functions.invoke("guest-photos", { body: { token } }); (r.data || []).forEach(u => { const i = el("img"); i.src = u; i.alt = ""; w.push(i); }); }
    else if (d.frames[0]) { const i = el("img"); i.src = d.frames[0]; i.alt = ""; w.push(i); }
    if (d.event_at) { const c = el("h3"); w.push(el("p", "", new Date(d.event_at).toLocaleString("ar-EG", { dateStyle: "full", timeStyle: "short" })), c);
      const tick = () => { const ms = new Date(d.event_at) - Date.now(); c.textContent = ms > 0 ? `باقي ${Math.floor(ms / 864e5)} يوم و${Math.floor(ms / 36e5 % 24)} ساعة و${Math.floor(ms / 6e4 % 60)} دقيقة` : ""; };
      if (has("countdown")) { tick(); setInterval(tick, 30000); } }
    w.push(el("p", "", d.venue || ""));
    const out = (t, h) => { const a = link(t, h, "btn alt"); a.target = "_blank"; a.rel = "noopener"; return a; };
    if (d.map_url) w.push(out("الخريطة", d.map_url));
    if (d.gift?.startsWith("https://")) w.push(out("هدية عبر إنستاباي", d.gift));
    const field = (label, type = "text") => { const l = el("label", "", label), i = el(type === "area" ? "textarea" : "input"); if (type !== "area") i.type = type; l.append(i); return [l, i]; };
    const send = (title, fn, note) => { const b = el("button", "btn", title); b.type = "button"; b.onclick = async () => { b.disabled = true; note.textContent = "...";
      const { error } = await fn(); note.textContent = error ? "محصلش إرسال، راجع البيانات وحاول تاني" : "وصل ✓"; b.disabled = false; }; return b; };
    const [nl, name] = field("اسمك"); name.value = d.guest_name || "";
    if (has("rsvp_log")) { const [pl, phone] = field("موبايلك (اختياري)", "tel"), [cl, comp] = field(`مرافقين (أقصى ${d.max_companions})`, "number"), note = el("p"); comp.value = 0;
      const rs = yes => () => db.rpc("submit_rsvp", { p_token: token, p_name: name.value, p_phone: phone.value, p_attending: yes, p_companions: +comp.value });
      w.push(el("h2", "", "هتحضر؟"), nl, pl, cl, send("هحضر", rs(true), note), send("معتذر", rs(false), note), note); }
    else if (has("wa_rsvp") && d.phone) w.push(out("تأكيد الحضور على واتساب", `https://wa.me/${d.phone}?text=${encodeURIComponent("أكيد جاي فرح " + d.names)}`));
    if (has("wishes")) { const [ml, msg] = field("تهنئتك", "area"), [wl, who] = field("اسمك على التهنئة"), note = el("p"); who.value = d.guest_name || ""; msg.maxLength = 500;
      w.push(el("h2", "", "كلام من القلب"), wl, ml, send("ابعت", () => db.rpc("submit_wish", { p_token: token, p_name: who.value, p_body: msg.value }), note), note,
        ...d.wishes.map(x => el("p", "", `${x.name}: ${x.body}`))); }
    if (d.event_at) { const cal = el("button", "btn alt", "ضيفوها للتقويم"); cal.type = "button"; cal.onclick = () => {
      const f = t => new Date(t).toISOString().replace(/[-:]|\.\d{3}/g, ""), esc = v => String(v || "").replace(/[\\;,]/g, "\\$&").replace(/\n/g, " ");
      const ics = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//TOON TALE//AR", "BEGIN:VEVENT", "UID:" + token + "@toontale", "DTSTAMP:" + f(Date.now()), "DTSTART:" + f(d.event_at), "DTEND:" + f(+new Date(d.event_at) + 3 * 36e5), "SUMMARY:" + esc(d.names), "LOCATION:" + esc(d.venue), "END:VEVENT", "END:VCALENDAR"].join("\r\n");
      const a = el("a"); a.href = URL.createObjectURL(new Blob([ics], { type: "text/calendar" })); a.download = "invitation.ics"; document.body.append(a); a.click(); a.remove(); }; w.push(cal); }
    if (!d.guest_name) { const sh = el("button", "btn alt", "شاركوا الدعوة"); sh.type = "button"; sh.onclick = async () => { try { if (navigator.share) await navigator.share({ title: d.names, url: location.href }); else { await navigator.clipboard.writeText(location.href); sh.textContent = "اللينك اتنسخ ✓"; } } catch (x) {} }; w.push(sh); }
    box.replaceChildren(...w);
  }
})();
