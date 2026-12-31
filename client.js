// دعوة العميل الحقيقية: اسم-القالب.html?t=الرابط_السري  (من غير t الصفحة بتفضل معاينة)
(() => {
  const token = new URLSearchParams(location.search).get("t");
  if (!token) return;
  const page = location.pathname.split("/").pop().replace(".html", "");
  const root = document.documentElement;
  root.style.visibility = "hidden"; // علشان الأسامي التجريبية ما تظهرش
  const URL_ = "https://dfifzgvgnshefhwjorob.supabase.co", KEY = "sb_publishable_aZXH2-hJscUyY7MxpWVqMg_QsoZjz55";
  const rpc = async (fn, body) => {
    const r = await fetch(`${URL_}/rest/v1/rpc/${fn}`, { method: "POST", headers: { apikey: KEY, "Content-Type": "application/json" }, body: JSON.stringify(body) });
    const t = await r.text(), j = t ? JSON.parse(t) : null;
    if (!r.ok) throw new Error(j?.message || "error");
    return j;
  };
  const ERR = { "phone required": "اكتبوا رقم الموبايل", "invalid phone": "رقم الموبايل مش صحيح", "too many companions": "عدد المرافقين أكبر من المسموح",
    "try later": "جربوا تاني بعد شوية", "invalid text": "اكتبوا من غير روابط أو رموز", duplicate: "التهنئة دي اتبعتت قبل كده", "invalid link": "الرابط متوقف" };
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
  const fail = text => { document.body.replaceChildren(Object.assign(document.createElement("p"), { textContent: text })); document.body.style.cssText = "display:grid;place-items:center;min-height:100vh;font-size:22px"; root.style.visibility = ""; };

  async function start() {
    const d = await rpc("get_invitation", { p_token: token });
    if (!d) return fail("الدعوة غير متاحة.");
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
    document.querySelector('a[href^="invitations.html"]')?.remove();
    const has = k => !Array.isArray(d.features) || d.features.includes(k);

    // تأكيد الحضور (بيتحفظ)
    const f = id("f"), msg = id("msg");
    if (!has("rsvp_log")) f.closest("section").hidden = true;
    else {
      const name = f.querySelector("[name=name]"), btn = f.querySelector("button");
      if (d.guest_name) name.value = d.guest_name;
      const phone = Object.assign(document.createElement("input"), { name: "phone", type: "tel", placeholder: "رقم الموبايل", maxLength: 20 });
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
        const r = await fetch(`${URL_}/functions/v1/guest-photos`, { method: "POST", headers: { apikey: KEY, "Content-Type": "application/json" }, body: JSON.stringify({ token }) });
        const list = r.ok ? await r.json() : [];
        if (list[0]) { if (page === "grad-arch") { slot.className = "photo"; } slot.src = list[0]; slot.hidden = false; }
      } catch (e) { /* تفضل الرسمة */ }
    }
    root.style.visibility = "";
  }
  start().catch(() => fail("تعذر فتح الدعوة، جربوا تاني."));
})();
