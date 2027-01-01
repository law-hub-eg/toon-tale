// مشترك بين الحساب ولوحة الإدارة. الإعدادات في invites.js
const db = SB_URL && window.supabase ? supabase.createClient(SB_URL, SB_KEY) : null;
const STATUS = {new:"طلب جديد",awaiting_contact:"قيد المراجعة",awaiting_payment:"بانتظار الدفع",
  payment_review:"مراجعة الدفع",paid:"مدفوع ومؤكد",in_progress:"قيد التنفيذ",awaiting_review:"بانتظار مراجعتك",
  needs_changes:"قيد التعديل",ready:"جاهز للتسليم",completed:"تم التسليم",cancelled:"ملغي"};
const SERVICE = {animation:"فيديو أنيميشن",invitation_template:"دعوة بقالب",invitation_custom:"دعوة مخصوصة",addon:"إضافة"};
const q = r => { if (r.error) throw r.error; return r.data; };
const say = t => { const m = $("msg"); m.textContent = t; // الرسالة ثابتة تحت الشاشة عشان تبان جنب أي زرار
  m.style.cssText = "position:fixed;bottom:16px;left:16px;right:16px;z-index:99;margin:0;padding:12px;border-radius:14px;text-align:center;background:#19182D;color:#FFD65A"; m.style.pointerEvents = "none"; m.hidden = !t; clearTimeout(say.t); if (t !== "...") say.t = setTimeout(() => m.hidden = true, 6000); };
const ERRORS = { "no confirmed payment": "لسه مفيش دفع متأكد. استخدمي زرار تأكيد الدفع.",
  "row-level security": "مش مسموح بالعملية دي للحساب ده.", "event needs a paid": "لازم الطلب يكون مدفوع الأول.",
  "Invalid login credentials": "الإيميل أو الباسورد غلط.", "already registered": "الحساب ده موجود. دوسي «عندي حساب».", "order is locked": "الطلب اتقفل ومينفعش يتعدل.", "not allowed": "العملية دي مش مسموحة.",
  "already has partner": "فيه شريك داخل بالفعل. الدعوة لشخصين بس.", "two members": "فيه شريك داخل بالفعل. الدعوة لشخصين بس.", "invalid invite": "الكود غلط أو خلص وقته أو مش على نفس الإيميل/الرقم." };
const arabic = m => Object.entries(ERRORS).find(([k]) => m.includes(k))?.[1] || m;
const guard = f => async e => { e?.preventDefault(); say("..."); try { await f(e); say("تم ✓"); } catch (x) { say("حصل خطأ: " + arabic(x.message)); } };
const button = (t, f, c = "btn") => { const b = el("button", c, t); b.type = "button"; b.onclick = guard(f); return b; };
const input = (label, value = "", type = "text") => {
  const l = el("label", "", label), i = el(type === "area" ? "textarea" : "input");
  if (type !== "area") i.type = type; i.value = value ?? ""; l.append(i); return [l, i]; };
const select = (label, pairs, value) => {
  const l = el("label", "", label), s = el("select");
  pairs.forEach(([v, t]) => { const o = el("option", "", t); o.value = v; s.append(o); });
  if (value != null) s.value = value; l.append(s); return [l, s]; };
const card = (...kids) => { const c = el("div", "card"); c.append(...kids); c.style.marginBottom = "16px"; return c; };
// الدخول برقم الموبايل من غير رسايل مدفوعة: الرقم بيتحول لاسم دخول داخلي
const PHONE_DOMAIN = "@phone.toon-tale.esraasoltan0102625.workers.dev";
const asPhone = v => { let p = String(v).replace(/[٠-٩]/g, d => "٠١٢٣٤٥٦٧٨٩".indexOf(d)).replace(/[\s-]/g, "").replace(/^(\+|00)?20(?=1)/, "0"); return /^01[0125]\d{8}$/.test(p) ? p : ""; };
const asEmail = v => asPhone(v) ? asPhone(v) + PHONE_DOMAIN : String(v).trim();
async function auth(render) {
  if (!db) { $("app").textContent = "الصفحة دي لسه متربطتش بقاعدة البيانات."; return; }
  const draw = async () => {
    const user = (await db.auth.getSession()).data.session?.user;
    // صفحة الإدارة مبتظهرش لأي حد غير الإدارة: لا فورم دخول ولا عنوان، بترجعه للرئيسية
    if (/\/admin(\.html)?$/.test(location.pathname)) {
      if (!user || (await db.rpc("am_i_admin")).data !== true) return location.replace("index.html");
      $("gate")?.remove();
    }
    $("out").hidden = !user;
    if (user) {
      if (!$("links")) {
        const n = el("div", "actions"); n.id = "links";
        const pages = [["account.html", "حسابي"], ["couple.html", "مناسبتي"], ["index.html", "الموقع"]];
        if ((await db.rpc("am_i_admin")).data) pages.push(["admin.html", "الإدارة"]);
        pages.forEach(([h, t]) => n.append(link(t, h, "btn alt")));
        $("app").before(n);
      }
      return render(user).catch(x => say(x.message));
    }
    let draft; try { draft = JSON.parse(localStorage.getItem("toonDraft")); } catch (x) {}
    // اللي عمل حساب قبل كده على الجهاز ده يشوف "دخول"، والجديد يشوف "حساب جديد"
    let known; try { known = localStorage.getItem("ttHasAccount"); } catch (x) {}
    const remember = () => { try { localStorage.setItem("ttHasAccount", "1"); } catch (x) {} };
    const back = location.href.split(/[?#]/)[0];
    const [n, name] = input("الاسم", draft?.name), [m, mail] = input("الإيميل أو رقم الموبايل", draft?.phone || ""), [p, pass] = input("الباسورد", "", "password");
    const box = el("div"), tabs = el("div", "actions"); tabs.style.cssText = "justify-content:center;margin:0 0 8px";
    const show = isNew => {
      const tab = (t, on) => { const b = el("button", on === isNew ? "btn" : "btn alt", t); b.type = "button"; b.onclick = () => { say(""); show(on); }; return b; };
      tabs.replaceChildren(tab("حساب جديد", true), tab("عندي حساب", false));
      p.firstChild.textContent = isNew ? "اختاري باسورد (8 حروف على الأقل)" : "الباسورد";
      pass.autocomplete = isNew ? "new-password" : "current-password";
      const actions = el("div", "actions"); actions.style.justifyContent = "center";
      if (isNew) actions.append(button("اعملي الحساب", async () => {
        if (!mail.value.trim()) throw new Error("اكتبي الإيميل أو رقم الموبايل");
        if (pass.value.length < 8) throw new Error("الباسورد قصيرة");
        const made = q(await db.auth.signUp({ email: asEmail(mail.value), password: pass.value, options: { data: { full_name: name.value, phone: asPhone(mail.value) }, emailRedirectTo: back } }));
        if (made?.session) { remember(); return draw(); }
        alert(asPhone(mail.value) ? "الدخول برقم الموبايل لسه مش متفعل. استخدمي الإيميل." : "افتحي إيميلك لتأكيد الحساب ثم سجلي الدخول"); remember(); show(false); }));
      else actions.append(button("دخول", async () => { q(await db.auth.signInWithPassword({ email: asEmail(mail.value), password: pass.value })); remember(); draw(); }),
        button("نسيت الباسورد", async () => { if (!mail.value) throw new Error("اكتبي الإيميل");
          if (asPhone(mail.value)) throw new Error("حساب الموبايل: كلمينا على واتساب 01114572182 لتغيير الباسورد");
          q(await db.auth.resetPasswordForEmail(mail.value.trim(), { redirectTo: back })); alert("لو الإيميل مسجل هيوصلك رابط"); }, "btn alt"));
      box.replaceChildren(...(isNew ? [n] : []), m, p, actions);
    };
    $("app").replaceChildren(card(tabs, ...(draft?.auto ? [el("p", "", "بياناتك اتحفظت. اعملي حساب أو ادخلي، والطلب هيتسجل لوحده.")] : []), box));
    show(!known);
  };
  draw();
  db.auth.onAuthStateChange?.(async event => {
    if (event !== "PASSWORD_RECOVERY") return;
    const [l, i] = input("الباسورد الجديدة (8 حروف على الأقل)", "", "password");
    $("app").replaceChildren(card(l, button("حفظ الباسورد", async () => { if (i.value.length < 8) throw new Error("قصيرة"); q(await db.auth.updateUser({ password: i.value })); location.reload(); })));
  });
  $("out").onclick = async () => { await db.auth.signOut(); location.reload(); };
}
const FEATURES = {link:"رابط خاص",template:"القالب وحركة الفتح",details:"بيانات المناسبة والخريطة",countdown:"عداد تنازلي",
  wa_rsvp:"تأكيد الحضور على واتساب",instapay:"رابط إنستاباي الخاص بكم",rsvp_log:"سجل الحضور",wishes:"كلام من القلب",
  guest_links:"رابط لكل معزوم",export:"تصدير الردود والتهاني",story:"حكايتنا",program:"برنامج الليلة",quiz:"لعبة تعرفوا العروسين",book:"كتاب حكايتنا"};
// نوع الباقة: دعوة، أو كتاب، أو الاتنين
const kindOf = p => { const k = (p?.features || []).map(f => f.key || f); return !k.includes("book") ? "inv" : k.includes("template") ? "both" : "book"; };
const bookUrl = ev => new URL("book.html?t=" + ev.public_token, location.href).href;
const localISO = v => v ? new Date(v).toISOString() : null;
const FIELDS = {world:"العالم",product:"المنتج",occasion:"المناسبة",names:"أسماء الشخصيات",date:"تاريخ المناسبة",venue:"المكان",time:"الساعة",kind:"نوع الفيديو",minutes:"المدة بالدقائق",
  story:"القصة أو الملاحظات",moments:"أهم المواقف",order:"ترتيب الأحداث",music:"الموسيقى (اختيارية)"};
const AREA = ["story","moments","order"];
const detailInputs = (details, keys) => keys.map(k => { const [l, i] = input(FIELDS[k] || k, details[k], AREA.includes(k) ? "area" : "text"); return { k, l, i }; });
const readDetails = (details, fields) => ({ ...details, ...Object.fromEntries(fields.map(f => [f.k, f.i.value])) });
const keysFor = o => o.service === "animation" ? ["names","kind","minutes","story","moments","order","music","date"] : ["names","date","time","venue","story"];
// لينك الفيلم اللي العميل صممه في صفحة MOTION
const filmLink = o => { const m = String(o.details?.story || "").match(/#f=([\w-]+)/); if (!m) return ""; const a = link("افتح تصميم الفيلم", "video.html#f=" + m[1], "btn alt"); a.target = "_blank"; return a; };
const noFilm = v => String(v).replace(/\n?لينك الفيلم: \S+/, "");
// المناسبات اللي الدعوة بتتكتب لها
const OCCS = [["", "حسب التصميم"], ["wed", "فرح"], ["kk", "كتب كتاب"], ["eng", "خطوبة"], ["hen", "حنة"], ["ann", "عيد جواز"], ["grad", "تخرج"], ["bd", "عيد ميلاد"], ["baby", "سبوع"]];
// القالب والمناسبة من كلام الطلب نفسه («القالب: كتب كتاب - ورد وشموع»)
const TPL_BY_NAME = { "سحر سندريلا": "cinderella", "البوابة": "wedding-preview", "خاتم وكروت": "eng-ring", "طفّي الشمع": "bd-candles", "كتاب الحكاية": "baby-book", "احفظوا التاريخ": "save-date",
  "ظرف الدانتيل": "lace", "ورد وشموع": "roses", "علبة الخاتم": "eng-velvet", "غروب على البحر": "eng-sea", "قوس الورد": "grad-arch", "البنت والمراية": "grad-mirror", "غوصة في حكايتكم": "sea",
  "البرج المسحور": "tower", "رحلة على النيل": "nile", "قصر منتصف الليل": "midnight", "مركبنا": "nile-hero", "طالعين سوا": "tower-hero" };
const orderTpl = d => { const m = String(d?.story || "").match(/القالب: ([^|\n]+)/), n = m && m[1].split(" - ").pop().trim(); return TPL_BY_NAME[n] || ""; };
const orderOcc = d => { const t = String(d?.occasion || ""); return (/كتب/.test(t) ? "kk" : /خطوب/.test(t) ? "eng" : /حن[ةه]/.test(t) ? "hen" : /عيد جواز/.test(t) ? "ann" : /تخرج/.test(t) ? "grad" : /عيد ميلاد/.test(t) ? "bd" : /مولود|سبوع/.test(t) ? "baby" : /زفاف|فرح/.test(t) ? "wed" : ""); };
const tplOf = ev => { const t = ev?.design?.tpl; return !t || t === "invite" ? "wedding-preview" : t; };
const inviteUrl = (ev, token) => new URL((t => /^(eng-ring|bd-candles|baby-book)$/.test(t) ? `templates-preview.html?k=${t}&t=` : `${t}.html?t=`)(tplOf(ev)) + (token || ev.public_token), location.href).href;
// تبويبات صغيرة: [[مفتاح، اسم، عناصر]]
const tabsOf = (list, now, save) => { const bar = el("div", "actions"), body = el("div"), show = k => { save(k); body.replaceChildren(...list.find(x => x[0] === k)[2]); [...bar.children].forEach(b => { const on = b.dataset.k === k; b.className = on ? "btn" : "btn alt"; b.setAttribute("aria-pressed", on); }); };
  list.forEach(([k, t]) => { const b = el("button", "btn alt", t); b.type = "button"; b.dataset.k = k; b.onclick = () => show(k); bar.append(b); });
  show(list.some(x => x[0] === now) ? now : list[0][0]); return [bar, body]; };
const fold = (title, ...kids) => { const d = el("details"); d.append(el("summary", "", title), ...kids); return d; };
// الصور الكبيرة بتتصغر لوحدها قبل الرفع
(() => {
  if (!db) return;
  const MAX = { "couple-photos": 1000000, "order-files": 2000000, "payment-proofs": 2000000 };
  const fit = async (file, max) => {
    if (!file?.type?.startsWith("image/") || file.size <= max) return file;
    const img = new Image(), url = URL.createObjectURL(file);
    img.src = url; await img.decode(); URL.revokeObjectURL(url);
    for (let side = 1600; side >= 600; side -= 250) {
      const k = Math.min(1, side / Math.max(img.width, img.height)), c = document.createElement("canvas");
      c.width = Math.round(img.width * k); c.height = Math.round(img.height * k);
      const x = c.getContext("2d"); x.fillStyle = "#fff"; x.fillRect(0, 0, c.width, c.height); x.drawImage(img, 0, 0, c.width, c.height);
      const small = await new Promise(ok => c.toBlob(ok, "image/jpeg", 0.82));
      if (small && small.size <= max) return small;
    }
    return file;
  };
  Object.defineProperty(db, "storage", { value: db.storage });
  const from = db.storage.from.bind(db.storage);
  db.storage.from = bucket => {
    const s = from(bucket), max = MAX[bucket];
    if (max) { const up = s.upload.bind(s); s.upload = async (path, file, o) => { const f = await fit(file, max); return up(path, f, { ...o, contentType: f.type }); }; }
    return s;
  };
})();
