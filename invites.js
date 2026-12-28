const SHOP = "201114572182";
// قوالب مؤقتة لحد ربط القاعدة. مفيش أسعار هنا: الأسعار من القاعدة فقط
const LOCAL = [
 ["T01","ختم البصمة","حط صباعك واستنى الختم","تفاعلي","print",[1137,1174,1306]],
 ["T02","الملف السري","دعوة جوه ملف بيتفتح","مرح","file",[1685,1953,3405]],
 ["T03","المصباح السحري","امسحي المصباح والدعوة تظهر","خيالي","lamp",[3406,3759,4855]],
 ["T04","المكالمة","دعوة بتبدأ بمكالمة","مرح","phone",[4866,5748,5816]]
].map(([code,name,description,category,opener,f])=>({id:code,code,name,description,category,opener,
  config:{frames:f.map(n=>`videoframe_${n}.png`)},template_packages:[]}));
async function loadTemplates(){
  if(!SB_URL) return {list:LOCAL,db:false};
  const r=await fetch(`${SB_URL}/rest/v1/invitation_templates?select=id,code,name,description,category,opener,config,template_packages(packages(id,name,price,photo_limit,features))&status=eq.published&order=sort`,{headers:{apikey:SB_KEY}});
  if(!r.ok) throw new Error("تعذر تحميل القوالب");
  return {list:await r.json(),db:true};
}
const $=id=>document.getElementById(id);
const el=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e};
const link=(t,h,c="btn")=>{const a=el("a",c,t);a.href=h;return a};
const wa=(n,t)=>`https://wa.me/${n}?text=${encodeURIComponent(t)}`;
