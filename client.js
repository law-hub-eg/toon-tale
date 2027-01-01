// دعوة العميل الحقيقية: اسم-القالب.html?t=الرابط_السري  (من غير t الصفحة بتفضل معاينة)
(() => {
  const token = new URLSearchParams(location.search).get("t");
  if (!token) return;
  const page = location.pathname.split("/").pop().replace(".html", "");
  const root = document.documentElement;
  root.style.visibility = "hidden"; // علشان الأسامي التجريبية ما تظهرش
  const story = !!document.getElementById("gn"); // قوالب الحكاية (قصر، نيل، بحر، برج)
  if (story) {
    // الأقسام اللي فيها بيانات تجريبية بس ما تظهرش للمعازيم
    const off = e => { if (e) { e.dataset.off = "1"; e.hidden = true; } };
    const sec = q => document.querySelector(q)?.closest("section, .st");
    ["#game", "#wins", ".pop"].forEach(q => off(sec(q)));
    document.querySelectorAll("#app h2").forEach(h => { if (h.textContent.trim() === "حكايتنا") off(h.closest("section, .st")); });
    const prog = document.getElementById("prog"), ps = prog?.closest("section, .st");
    if (ps?.querySelector('a[href*="google.com/maps"]')) { const box = prog.closest(".box") || prog; box.previousElementSibling.style.display = "none"; box.style.display = "none"; }
    else off(ps);
    const gift = document.getElementById("gift"), gs = gift?.closest("section, .st");
    if (gs?.querySelector("#wf")) {
      const btn = gs.querySelector("#chest"); btn.previousElementSibling.style.display = "none"; btn.style.display = "none"; gift.style.display = "none";
    } else off(gs);
  }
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
    } else { const x = when.closest("section, .st"); x.dataset.off = "1"; x.hidden = true; }

    const map = document.querySelector('a[href*="google.com/maps"]');
    if (map) {
      const p = map.previousElementSibling, h = p.previousElementSibling;
      h.textContent = venue; p.textContent = "";
      map.href = /^https:\/\//.test(d.map_url || "") ? d.map_url : "https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent(venue);
    }
    id("say")?.remove && (id("say").style.display = "none");
    document.querySelector('a[href^="invitations.html"]')?.remove();
    const has = k => !Array.isArray(d.features) || d.features.includes(k);

    // تأكيد الحضور
    const f = id("rsvp"), msg = id("rn");
    if (!has("rsvp_log")) f.closest("section, .st").hidden = true;
    else {
      const name = id("gn"), btn = f.querySelector("[type=submit]"), comp = id("comp");
      if (d.guest_name) name.value = d.guest_name;
      const phone = Object.assign(document.createElement("input"), { type: "tel", placeholder: "رقم الموبايل", maxLength: 20 });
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
        const r = await fetch(`${URL_}/functions/v1/guest-photos`, { method: "POST", headers: { apikey: KEY, "Content-Type": "application/json" }, body: JSON.stringify({ token }) });
        const ph = r.ok ? await r.json() : [];
        if (ph[0]) document.querySelectorAll('img[alt="العروسين"]').forEach(i => { i.src = ph[0]; i.style.objectFit = "cover"; });
      } catch (e) { /* تفضل الرسمة */ }
    }
    root.style.visibility = "";
  }

  // دعوة البوابة (wedding-preview) وقوالب الخاتم والشمع والكتاب (templates-preview)
  const ready = () => document.readyState === "loading" ? new Promise(r => document.addEventListener("DOMContentLoaded", r)) : Promise.resolve();
  const feature = (d, k) => !Array.isArray(d.features) || d.features.includes(k);
  const phoneInput = () => { const i = Object.assign(document.createElement("input"), { type: "tel", placeholder: "رقم الموبايل", maxLength: 20 }); i.setAttribute("aria-label", "رقم الموبايل"); return i; };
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
    cfg = { ...cfg, groom, bride, date: d.event_at || cfg.date, venue: d.venue || "", address: "", map: d.map_url || "", story: "", program: "", gift: false, phone: "", maxComp: +d.max_companions || 0 };
    render();
    if (!bride) { document.querySelectorAll('[data-t="names"]').forEach(e => e.textContent = d.names); const a = document.querySelector("#hero .a"); a.hidden = a.nextElementSibling.hidden = true; }
    document.title = d.names + " | TOON TALE";
    id("story").closest("section").hidden = true;
    document.querySelector('#bar a')?.remove();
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
        const r = await fetch(`${URL_}/functions/v1/guest-photos`, { method: "POST", headers: { apikey: KEY, "Content-Type": "application/json" }, body: JSON.stringify({ token }) });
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
    id("back").hidden = id("custom").hidden = true;
    id("music").hidden = false;
    document.title = d.names + " | TOON TALE";
    root.style.visibility = "";
  }

  async function start() {
    const d = await rpc("get_invitation", { p_token: token });
    if (!d) return fail("الدعوة غير متاحة.");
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
