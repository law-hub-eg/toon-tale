// بيانات العوالم الأصلية وأغلفتها. بعد تشغيل 10_worlds.sql بتتقرا من القاعدة وتتعدل من الإدارة
const OCCASIONS = ["زفاف","خطوبة","عيد ميلاد","صداقة","هدايا الأصدقاء","أطفال","تخرج","ذكرى زواج","مناسبة عائلية","هدية شخصية","مفاجأة خاصة"];
const PRODUCTS = {
  movie: { name: "Story Movie", label: "فيلم أنيميشن لحكايتك", text: "فيديو كرتون من دقيقة لخمس دقايق يحكي قصتك، بتعليق صوتي بالذكاء الاصطناعي، وفيه جولتين تعديل.", service: "animation" },
  invite: { name: "Royal Invitation", label: "دعوة رقمية على عالمك", text: "دعوة مخصوصة بأجواء العالم اللي اخترتيه. بنتفق معاكي على التفاصيل والسعر قبل التنفيذ.", service: "invitation_custom" }
};
const COVERS = { midnight: "world-midnight.jpg", rose: "world-tower.jpg", nubia: "world-nile.jpg", deep: "world-deep.jpg" };
const WORLD_LIST = [
  ["midnight","مملكة منتصف الليل","الساعة دقت 12.. والحكاية بدأت","قصور وساعات سحرية وحفلة ملكية تحت النجوم.","#1B1F4B","#6C63C7","clock"],
  ["rose","البرج المسحور","حكاية بتبدأ من الشباك","برج قديم مغطى بالزهور وغابة وغروب دافي.","#4A1530","#B83B5E","rose"],
  ["lanterns","سماء الفوانيس","كل فانوس أمنية","ليلة مليانة فوانيس منورة ومغامرة فوق السطوح.","#14213D","#E07A3F","lanterns"],
  ["deep","مملكة الأعماق","حكاية تحت الموج","شعاب ملونة وفقاعات وكائنات بحرية من خيالنا.","#023E58","#12A5A0","sea"],
  ["swan","عالم البجعة البيضاء","هدوء البحيرة وسحرها","بحيرة وقصر بعيد وبجعة بيضا وقت الغروب.","#3D4E78","#E8A6B8","swan"],
  ["lost","المملكة المفقودة","رحلة تدوري فيها على حكايتك","قصور قديمة وخرايط وتلج وذكريات بترجع.","#22324A","#8AA9C9","palace"],
  ["sleeping","القصر النائم","سر مستني اللي يصحيه","غابة مسحورة وورد متسلق على قصر هادي.","#1E3A2F","#6A9F6F","forest"],
  ["lamp","عالم المصباح السحري","امنياتك أوامر","أسواق شرقية ومصابيح ورمال دهبية.","#3B1F5E","#D99A2B","lamp"],
  ["warriors","عالم المحاربات","الشجاعة ليها حكاية","جبال وأعلام وبطلة من خيالنا بتحمي اللي بتحبهم.","#5A1E1E","#D9653B","mountain"],
  ["dancing","عالم الممالك الراقصة","الفرح ليه إيقاع","قاعة ملكية وشرايط وأزياء خيالية واحتفال.","#4B2067","#F07BA6","dance"],
  ["nubia","حكاية على النيل","مركب وغروب وحكايتكم","بيوت ملونة وفلوكة ونخل وشمس مصرية دافية.","#0B5C8C","#F2A93B","nile"],
  ["mushroom","قرية الفطر السحرية","قرية صغيرة وحكايات كبيرة","بيوت فطر ملونة وغابة مليانة مفاجآت.","#24523B","#E4572E","mushroom"]
].map(([slug,name,tagline,description,color1,color2,motif],sort) => ({slug,name,tagline,description,color1,color2,motif,sort,cover_url:COVERS[slug]||null,video_url:null,occasions:[],products:["movie","invite"],published:slug in COVERS}));
// العالم اللي من غير صورة بيفضل مستخبي لحد ما صورته تجهز

function worldCover(w) {
  const p = (d, f) => `<path d="${d}" fill="${f}"/>`, c = (x, y, r, f) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${f}"/>`;
  const line = d => `<path d="${d}" fill="none" stroke="#FFF9F2" stroke-width="5" stroke-linecap="round"/>`;
  const castle = f => p("M110 260V170h20v-40l20-30 20 30v40h20V120l10-35 10 35v50h20v-40l20-30 20 30v40h20v90z", f);
  const M = {
    clock: castle("#0F1130") + c(200,75,42,"#FFF3C4") + `<path d="M200 75V45M200 75h22" stroke="#19182D" stroke-width="6" stroke-linecap="round"/>`,
    rose: c(200,135,62,"#E63950") + c(200,135,40,"#C1263C") + line("M185 135q15-28 34-6t-12 28q-34 2-28-30") + p("M196 195h9v70h-9zM196 235q-45-5-55-35 40-5 55 35zM205 220q45-5 55-35-40-5-55 35z","#2F7D4F"),
    lanterns: [[90,90,1],[190,55,1.3],[300,100,1],[145,170,.8],[260,185,.8]].map(([x,y,s]) => `<g transform="translate(${x} ${y}) scale(${s})">${p("M-18-24h36l8 44h-52z","#FFD65A")}${p("M-14 20h28v8h-28z","#FF704A")}</g>`).join("") + p("M0 260q100-40 200 0t200-10v50H0z","#0B1428"),
    sea: [[70,210,10],[95,150,6],[330,100,14],[305,170,7],[200,70,9]].map(([x,y,r]) => c(x,y,r,"#BDF3F0")).join("") + p("M150 140q50-50 100 0-50 50-100 0zM150 140l-35-28v56z","#FFD65A") + c(225,132,5,"#19182D") + p("M40 300q0-90 25-80t5-40q35 30 15 60t30 20v40zM300 300q-10-70 20-60t10-45q40 35 15 65t20 40z","#FF704A"),
    swan: c(200,90,36,"#FFE9B0") + p("M0 210h400v90H0z","#2C3A63") + p("M150 215q-10-50 45-45 20-5 15-35t20-35q22 2 15 20l22 8-25 4q-15 5-5 30t35 12l30-22q-5 70-70 70z","#FFFFFF") + line("M80 250h90M230 265h100"),
    palace: castle("#E6EEF7") + p("M0 260q200-50 400 0v40H0z","#FFFFFF") + [[50,60],[90,130],[330,50],[350,150],[210,40]].map(([x,y]) => c(x,y,4,"#FFFFFF")).join(""),
    forest: [40,90,310,360].map(x => p(`M${x} 90l45 170h-90z`,"#10251D")).join("") + castle("#CFE3C8") + [[125,210],[180,180],[260,230],[230,160]].map(([x,y]) => c(x,y,9,"#E86A8A")).join(""),
    lamp: p("M120 190q10-50 80-50 40 0 55 25l65-30q-15 50-60 65-20 30-60 30-60 0-80-40zM155 240h90l15 22h-120z","#FFD65A") + `<path d="M120 190q-50-30-10-45t40 30" fill="none" stroke="#FFD65A" stroke-width="10"/>` + line("M320 120q-30-25 0-45t-5-45") + c(80,60,4,"#FFF") + c(160,45,6,"#FFF"),
    mountain: c(285,85,40,"#FFD65A") + p("M0 270l110-160 80 110 60-80 150 150v10H0z","#2B1010") + p("M110 110V40h8v70zM118 42l60 16-60 22z","#FFF9F2"),
    dance: [[80,"#FFD65A"],[200,"#FFF9F2"],[320,"#7BE0D6"]].map(([x,f]) => c(x,110,18,f) + p(`M${x} 128q-10 45-48 110h96q-38-65-48-110z`,f)).join("") + line("M20 70q80-55 170 0t190-10"),
    nile: c(320,75,38,"#FFE08A") + p("M30 190v-60q30-35 60 0v60zM100 190v-80q35-40 70 0v80z","#FFF9F2") + p("M45 190v-30q14-18 28 0v30z","#2E9E8F") + p("M120 190v-38q14-18 28 0v38z","#E4572E") + p("M0 190h400v110H0z","#0E7FB8") + p("M215 235h120q-15 30-60 30t-60-30z","#5A3217") + p("M265 228V110q60 45 65 100z","#FFFFFF"),
    mushroom: [[110,150,1.2],[260,175,1],[340,215,.6]].map(([x,y,s]) => `<g transform="translate(${x} ${y}) scale(${s})">${p("M-35 0h70v75h-70z","#FFF4DF")}${p("M-75 8q0-85 75-85t75 85z","#E4572E")}${c(-30,-30,11,"#FFF")}${c(22,-45,8,"#FFF")}${c(40,-12,9,"#FFF")}${p("M-12 75v-30q12-20 24 0v30z","#7A4B2A")}</g>`).join("") + p("M0 260q200-30 400 0v40H0z","#1C3B2A")
  };
  const id = "g-" + w.slug;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 300" role="img" aria-label="غلاف عالم"><defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${/^#[0-9a-f]{6}$/i.test(w.color1) ? w.color1 : "#19182D"}"/><stop offset="1" stop-color="${/^#[0-9a-f]{6}$/i.test(w.color2) ? w.color2 : "#7657FF"}"/></linearGradient></defs><rect width="400" height="300" fill="url(#${id})"/>${M[w.motif] || M.clock}</svg>`;
}
const linked = () => typeof SB_URL === "string" && SB_URL;
async function loadWorlds() {
  if (linked()) try {
    const r = await fetch(`${SB_URL}/rest/v1/worlds?select=*&published=eq.true&order=sort`, { headers: { apikey: SB_KEY } });
    if (r.ok) return await r.json();
  } catch (x) {}
  return WORLD_LIST.filter(w => w.published); // لحد ما ملف 10 يتشغل
}
