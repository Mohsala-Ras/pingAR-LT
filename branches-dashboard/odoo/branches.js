{
const $=id=>document.getElementById(id);
const STAGES=[["proposed","مقترح"],["verify","التفاوض"],["eval","تقييم اللجنة"],["ok","معتمد"],["rej","مرفوض"]];
const SID={3356:"proposed",3357:"verify",3358:"eval",3359:"ok",3361:"rej"};
const SKEY={"مقترح":"proposed","التحقق":"verify","التقييم":"eval","معتمد":"ok","معتمد بشرط التفاوض":"neg","مرفوض":"rej"};
const SC={proposed:["var(--s1)"],verify:["var(--s1)"],eval:["var(--s1)"],ok:["var(--good)","var(--goodtx)"],neg:["var(--warn)","var(--warntx)"],rej:["var(--crit)","var(--crittx)"]};
const STN={complex:"مجمع",mall:"مول",street:"على الشارع"};
const BRN={rasees:"رسيس",beluar:"بلوار",maroom:"مروم",waya:"وايا"};
const RN={sales:"مدير المبيعات",fin:"المدير المالي",ceo:"الرئيس التنفيذي",vp:"نائب الرئيس التنفيذي"};
const CLS={A:["ممتاز","حركة عالية، منافسة مقبولة، إيجار مناسب"],B:["جيد","فيه ملاحظة: إيجار عالي أو منافسين كثير، يحتاج تفاوض"],C:["ضعيف","موقع احتياطي، يُرفض غالباً"]};
const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const fmt=x=>x==null?"—":Number(x).toLocaleString("en-US");
const sh=x=>x==null?"—":x>=1e6?(x/1e6).toFixed(1)+" م":Math.round(x/1000)+" ألف";
const MON=["يناير","فبراير","مارس","أبريل","مايو","يونيو","يوليو","أغسطس","سبتمبر","أكتوبر","نوفمبر","ديسمبر"];
const dy=d=>d?`<bdi>${d.getDate()} ${MON[d.getMonth()]} ${d.getFullYear()}</bdi>`:"—";
const dd=d=>d?`<bdi>${d.getDate()} ${MON[d.getMonth()]}</bdi>`:"—";
const B=x=>`<bdi>${esc(x)}</bdi>`;
const pd=s=>{if(!s)return null;const [y,m,d]=s.split("-").map(Number);return new Date(y,m-1,d)};
const now=new Date();now.setHours(0,0,0,0);
const days=(a,b)=>Math.round((a-b)/864e5);
const add=(d,n)=>{const x=new Date(d);x.setDate(x.getDate()+n);return x};
let D=null,PR=[],BR=[],ME={role:"viewer"},city="",stF="",stageF="",openI=-1,sortK="rank",sortD=1,rejOpen=0,acted={},busy=0;

const pill=k=>{const s=STAGES.find(x=>x[0]==k)||["","—"],c=SC[k]||["var(--idle)"];const ic=k=="ok"?"✓":k=="rej"?"✕":k=="neg"?"!":"";return `<span class="pill" style="--c:${c[0]};${c[1]?"--t:"+c[1]:""}">${ic||"<i></i>"} ${s[1]}</span>`};

const P=22,TPL=23;
function rpc(model,method,args,kw){return fetch("/web/dataset/call_kw/"+model+"/"+method,{method:"POST",credentials:"same-origin",headers:{"Content-Type":"application/json"},body:JSON.stringify({jsonrpc:"2.0",method:"call",id:Date.now(),params:{model,method,args,kwargs:kw||{}}})}).then(r=>r.json()).then(j=>{if(j.error){const m=(j.error.data&&j.error.data.message)||j.error.message;if(/Session|expired/i.test(m))location.href="/web/login?redirect=/branches";throw new Error(m)}return j.result})}
const d10=s=>s?String(s).slice(0,10):"";
const PF=["x_br_site_type","x_br_brand","x_br_pm_ok","x_br_appr_final","name","stage_id","create_date","date_last_stage_update","x_br_city","x_br_site","x_br_area","x_br_class","x_br_phase","x_br_comp_count","x_br_competitors","x_br_grace","x_br_map_url","x_br_rent_requested","x_br_rent_per_m2","x_br_vat","x_br_rent_target","x_br_rent_final","x_br_score","x_br_reason","x_br_appr_ceo","x_br_appr_vp","x_br_appr_sales","x_br_appr_fin","x_br_sales_forecast","x_br_cost_monthly","x_br_sales_note","x_br_fin_note"];
let LAST=null;
async function fetchAll(){
 const si=await fetch("/web/session/get_session_info",{method:"POST",credentials:"same-origin",headers:{"Content-Type":"application/json"},body:JSON.stringify({jsonrpc:"2.0",method:"call",params:{}})}).then(r=>r.json()).then(j=>j.result||{});
 if(!si.uid){location.href="/web/login?redirect=/branches";throw 0}
 const pj=(await rpc("project.project","read",[[P],["x_br_approver_ceo","x_br_approver_vp","x_br_approver_sales","x_br_approver_fin"]]))[0]||{};
 const role=["ceo","vp","sales","fin"].find(r=>(pj["x_br_approver_"+r]||[]).includes(si.uid))||"viewer";
 const props=await rpc("project.task","search_read",[[["project_id","=",P],["x_br_pm_ok","=",true]]],{fields:PF,order:"create_date desc"});
 const ids=props.map(p=>p.id),img={},MED={};
 if(ids.length)(await rpc("ir.attachment","search_read",[[["res_model","=","project.task"],["res_id","in",ids],"|",["mimetype","like","image/"],["mimetype","like","video/"]]],{fields:["id","res_id","mimetype"],order:"id"})).forEach(a=>{const v=/^video/.test(a.mimetype||"");if(!v&&!img[a.res_id])img[a.res_id]=a.id;(MED[a.res_id]=MED[a.res_id]||[]).push({id:a.id,v})});
 const f=v=>v===false?null:v;
 const proposals=props.map(p=>({stype:STN[p.x_br_site_type]||"",brand:BRN[p.x_br_brand]||"",id:p.id,name:p.name,stage:p.stage_id?p.stage_id[1]:"",stage_id:p.stage_id?p.stage_id[0]:0,apf:p.x_br_appr_final||"",created:d10(p.create_date),stage_since:d10(p.date_last_stage_update),city:p.x_br_city||"",site:p.x_br_site||"",area:p.x_br_area||null,cls:p.x_br_class||"",phase:f(p.x_br_phase),comp:f(p.x_br_comp_count),competitors:p.x_br_competitors||"",grace:p.x_br_grace||"",map:p.x_br_map_url||"",rent:p.x_br_rent_requested||null,rent_m2:p.x_br_rent_per_m2||null,target:p.x_br_rent_target||null,final:p.x_br_rent_final||null,reason:p.x_br_reason||"",fc:p.x_br_sales_forecast||null,cost:p.x_br_cost_monthly||null,snote:p.x_br_sales_note||"",fnote:p.x_br_fin_note||"",ap:{ceo:p.x_br_appr_ceo||"",vp:p.x_br_appr_vp||"",sales:p.x_br_appr_sales||"",fin:p.x_br_appr_fin||""},img:img[p.id]||null,media:MED[p.id]||[]}));
 let steps=[];try{steps=await rpc("project.task","search_read",[[["x_br_step","=",true],["project_id","!=",TPL],["project_id.is_template","=",false]]],{fields:["project_id","parent_id","name","sequence","date_deadline","x_br_done_date","x_br_planned_days","stage_id","date_last_stage_update","description"],order:"project_id, sequence, id"})}catch(e){}
 const br={};
 steps.forEach(s=>{const own=s.parent_id||s.project_id,pid=(s.parent_id?"t":"p")+own[0];br[pid]=br[pid]||{id:pid,tid:s.parent_id?own[0]:0,name:own[1],steps:[]};
  const st=s.stage_id?s.stage_id[1]:"",done=s.x_br_done_date||(["منجزة","Done","Completed"].includes(st)?d10(s.date_last_stage_update):null);
  const tx=String(s.description||"").replace(/<[^>]*>/g," "),m=tx.match(/المسؤول:\s*([^·]+)/);
  br[pid].steps.push({name:s.name.replace(/^\d+\.\s*/,""),days:s.x_br_planned_days||null,due:s.date_deadline?d10(s.date_deadline):null,done:done||null,owner:m?m[1].trim():""})});
 const KF=["x_br_status","x_br_contract_start","x_br_contract_end","x_br_contract_months","x_br_rent_annual","x_br_contract_total","x_br_area"];const tids=Object.values(br).filter(b=>b.tid).map(b=>b.tid);if(tids.length){try{(await rpc("project.task","read",[tids,KF])).forEach(t=>{if(br["t"+t.id])br["t"+t.id].k=t})}catch(e){}}
 const bids=Object.values(br).filter(b=>!b.tid).map(b=>+String(b.id).slice(1));if(bids.length){try{(await rpc("project.project","read",[bids,["x_br_status","x_br_contract_start","x_br_contract_end","x_br_contract_months","x_br_rent_annual","x_br_contract_total","x_br_area"]])).forEach(p=>{if(br["p"+p.id])br["p"+p.id].k=p})}catch(e){}}
 let cl=[];try{cl=await rpc("project.task","search_read",[[["x_br_close_step","=",true],["project_id.is_template","=",false]]],{fields:["parent_id","name","sequence","date_deadline","stage_id","date_last_stage_update","user_ids"],order:"parent_id, sequence, id"})}catch(e){}
 const cb={};cl.forEach(s=>{if(!s.parent_id)return;const k=s.parent_id[0];cb[k]=cb[k]||{name:s.parent_id[1],steps:[]};const st=s.stage_id?s.stage_id[0]:0;cb[k].steps.push({name:s.name.replace(/^\d+\.\s*/,"").replace(/\s*\(.*\)$/,""),due:s.date_deadline?d10(s.date_deadline):null,done:st==3368?d10(s.date_last_stage_update):null})});
 return {ok:true,at:new Date().toISOString(),me:{name:si.name,role,uid:si.uid},proposals,branches:Object.values(br),closing:Object.values(cb)};
}
function load(){return fetchAll().then(d=>{LAST=d;set(d)}).catch(e=>{if(!e)return;if(LAST){set({...LAST,ok:false})}else warn("تعذر تحميل البيانات من أودو. تأكد من الاتصال واضغط «تحديث».")})}
function warn(t){const w=$("warn");w.hidden=!t;w.textContent=t||""}
function set(d){
 D=d;ME=d.me||ME;{const ol=document.getElementById("odooLink");if(ol){ol.hidden=!!RN[ME.role];ol.style.display=RN[ME.role]?"none":""}}
 warn(d.ok?"":"تعذر التحديث من أودو، والمعروض آخر بيانات ناجحة"+(d.at?" ("+new Date(d.at).toLocaleString("en-GB")+")":"")+".");
 PR=(d.proposals||[]).map(p=>{const created=pd(p.created),since=pd(p.stage_since),k=SID[p.stage_id]||SKEY[p.stage]||"proposed";
  return {...p,k,age:created?days(now,created):0,decided:["ok","neg","rej"].includes(k)&&created&&since?days(since,created):null,label:(p.site||p.name),rank:p.cls?p.cls+(p.phase||9):"Z"}});
 BR=(d.branches||[]).map(b=>{const steps=b.steps.map((s,i)=>{const due=pd(s.due),done=pd(s.done);return {i,name:s.name,short:s.name.split(" ").slice(0,2).join(" "),days:s.days,owner:s.owner,due,done,delay:due?(done?Math.max(0,days(done,due)):(due<now?days(now,due):0)):0}});
  const cur=steps.findIndex(x=>!x.done),last=steps[steps.length-1];
  return {...b,steps,cur,lateNow:cur>=0&&steps[cur].due&&steps[cur].due<now,end:last?last.due:null,slip:steps.reduce((a,x)=>a+x.delay,0)}});
 const cities=[...new Set(PR.map(p=>p.city).filter(Boolean))];
 const sel=$("fCity"),v=sel.value;sel.innerHTML=`<option value="">كل المدن</option>`+cities.map(c=>`<option>${esc(c)}</option>`).join("");sel.value=cities.includes(v)?v:"";city=sel.value;
 draw();drawAppr();drawClose();
}

function draw(){
 $("clr").hidden=!(city||stF||stageF);
 const all=BR.filter(b=>!city||b.name.includes(city));
 const ss=all.filter(s=>!stF||(stF=="late"?s.lateNow:!s.lateNow));
 const prC=PR.filter(p=>!city||p.city==city),pr=prC.filter(p=>!stageF||p.k==stageF);
 const pending=prC.filter(p=>["proposed","verify","eval"].includes(p.k));
 const fin=prC.filter(p=>p.k=="ok");
 const req=fin.reduce((a,p)=>a+(p.rent||0),0),sav=fin.reduce((a,p)=>a+((p.rent&&(p.final||p.target))?p.rent-(p.final||p.target):0),0);
 const late=all.filter(s=>s.lateNow),waitAp=prC.filter(p=>p.k=="eval");
 const at=D&&D.at?new Date(D.at):null;
 $("meta").innerHTML=`إدارة المشاريع · آخر تحديث ${at?dd(at)+" "+B(at.toLocaleTimeString("en-GB",{hour:"2-digit",minute:"2-digit"})):"—"} · المصدر: أودو، مشروع «الفروع المقترحة» ومشاريع تشغيل الفروع`;
 $("foot").textContent=`أنت داخل باسم ${ME.name||""} (${ME.role=="viewer"?"مشاهدة فقط":RN[ME.role]||""}). البيانات تتحدث من أودو كل دقيقتين، والإدخال والتعديل في أودو.`;
 const ins=$("insight");ins.hidden=false;
 if(late.length){const s=late.sort((a,b)=>b.slip-a.slip)[0],st=s.steps[s.cur],ld=days(now,st.due);
  ins.className="insight";ins.innerHTML=`<span class="ic">⚠</span><div><b>${esc(s.name)} متأخر ${B(ld)} يوم في «${esc(st.name)}»</b>${st.owner?`، تابع مع ${esc(st.owner)} اليوم`:""}.${waitAp.length?` و${B(waitAp.length)} مواقع بانتظار الاعتماد.`:""}</div>`;
 }else if(waitAp.length){const o=[...waitAp].sort((a,b)=>b.age-a.age)[0];ins.className="insight";ins.style.borderInlineStartColor="var(--warn)";ins.innerHTML=`<span class="ic">!</span><div><b>${B(waitAp.length)} مواقع بانتظار الاعتماد</b>، أقدمها «${esc(o.label)}» من ${B(o.age)} يوم.</div>`}
 else{ins.className="insight ok";ins.style.borderInlineStartColor="";ins.innerHTML=`<span class="ic">✓</span><div><b>${all.length?"كل الفروع تحت التشغيل ماشية على الخطة.":"لا توجد فروع تحت التشغيل حالياً."}</b> ${B(pending.length)} مواقع قيد الدراسة.</div>`}
 const K=[["مواقع مقترحة",B(prC.length),`${B(pending.length)} قيد الدراسة`],["بانتظار اللجنة",B(waitAp.length),"في مرحلة التقييم"],["مواقع معتمدة",B(fin.length),`من ${B(prC.length)} · ${B(prC.length?Math.round(fin.length/prC.length*100):0)}%`],["فروع تحت التشغيل",B(all.length),`${B(all.length-late.length)} على الخطة · ${B(late.length)} متأخر`],["التوفير السنوي من التفاوض",`${B(sh(sav))}<small>ر.س</small>`,`${B(req?Math.round(sav/req*100):0)}% من الإيجار المطلوب`]];
 $("kpis").innerHTML=K.map(k=>`<div class="kpi"><div class="l">${k[0]}</div><div class="v">${k[1]}</div><div class="d">${k[2]}</div></div>`).join("");
 // metro
 const NST=Math.max(7,...BR.map(b=>b.steps.length));
 $("axis").innerHTML=(BR[0]?BR[0].steps.map(s=>`<span>${esc(s.short)}${s.days?`<em>${B(s.days)} يوم</em>`:""}</span>`).join(""):"");
 $("metro").innerHTML=ss.length?ss.map(s=>{const bi=BR.indexOf(s),n=s.steps.length||1;
  const st=s.steps.map((x,j)=>`<span class="st ${x.done?"d":""} ${j==s.cur?"c":""} ${(!x.done&&x.due&&x.due<now)||(x.done&&x.delay)?"l":""}" title="${esc(x.name)}"></span>`).join("");
  const cur=s.cur<0?null:s.steps[s.cur];
  const K=s.k||{},stp=K.x_br_status?`<span class="pill" style="--c:var(--s1)">${esc(K.x_br_status)}</span> `:"";
  const nw=stp+(cur?`الحالية: ${esc(cur.short)} · ${s.lateNow?`<span class="pill" style="--c:var(--crit);--t:var(--crittx)">✕ متأخرة ${B(days(now,cur.due))} يوم</span>`:`<span class="pill" style="--c:var(--good);--t:var(--goodtx)">✓ على الخطة</span>`}`:`<span class="pill" style="--c:var(--good);--t:var(--goodtx)">✓ اكتملت الخطوات</span>`);
  const kt=K.x_br_contract_start||K.x_br_rent_annual?`<p class="sub" style="margin:0 0 8px">العقد: ${dy(pd(K.x_br_contract_start))} إلى ${dy(pd(K.x_br_contract_end))}${K.x_br_contract_months?` (${B(K.x_br_contract_months)} شهر)`:""}${K.x_br_area?` · ${B(K.x_br_area)} م²`:""}${K.x_br_rent_annual?` · الإيجار السنوي ${B(sh(K.x_br_rent_annual))} ر.س`:""}${K.x_br_contract_total?` · إجمالي العقد ${B(sh(K.x_br_contract_total))} ر.س`:""}</p>`:"";
  const det=openI==bi?`<div class="detail">${kt}<div class="scroll"><table><thead><tr><th>الخطوة</th><th>المسؤول</th><th class="n">المدة</th><th class="n">المخطط</th><th class="n">الإنجاز</th></tr></thead><tbody>${s.steps.map((x,j)=>`<tr><td>${B(j+1)}. ${esc(x.name)}</td><td>${esc(x.owner)||"—"}</td><td class="n">${x.days?B(x.days)+" يوم":"—"}</td><td class="n">${dd(x.due)}</td><td class="n">${x.done?(x.delay?`<span class="pill" style="--c:var(--crit);--t:var(--crittx)">${dd(x.done)} · +${B(x.delay)}</span>`:`<span class="pill" style="--c:var(--good);--t:var(--goodtx)">✓ ${dd(x.done)}</span>`):x.due&&x.due<now?`<span class="pill" style="--c:var(--crit);--t:var(--crittx)">✕ متأخرة</span>`:j==s.cur?`<span class="pill" style="--c:var(--s1)"><i></i> جارية</span>`:"—"}</td></tr>`).join("")}</tbody></table></div></div>`:"";
  const left=s.end?days(s.end,now):null;
  return `<div class="metro" data-i="${bi}" tabindex="0" role="button" aria-expanded="${openI==bi}"><div class="nm">${esc(s.name)}<div class="now">${nw}</div></div><div class="track" style="grid-template-columns:repeat(${n},minmax(0,1fr))"><i class="fill" style="width:${(s.cur<0?n-1:Math.max(0,s.cur))/(n-1||1)*(100-100/n)}%;inset-inline-start:${50/n}%"></i>${st}</div><div class="due"><b>${dd(s.end)}</b>${left==null?"":left>=0?`باقي ${B(left)} يوم`:`متأخر ${B(-left)} يوم`}</div>${det}</div>`}).join(""):`<p class="sub" style="padding:16px 0">${BR.length?"لا توجد فروع تطابق الفلتر.":"لا توجد فروع تحت التشغيل بعد. لما يُعتمد موقع، تنزل بطاقته تلقائياً في مشروع «تنفيذ الفروع الجديدة» وتظهر هنا."}</p>`;
 document.querySelectorAll(".metro").forEach(m=>{const t=()=>{const i=+m.dataset.i;openI=openI==i?-1:i;draw()};m.onclick=e=>{if(!e.target.closest(".detail"))t()};m.onkeydown=e=>{if(e.key=="Enter"||e.key==" "){e.preventDefault();t()}}});
 // funnel
 const cnt=STAGES.map(s=>prC.filter(p=>p.k==s[0]).length),mx=Math.max(1,...cnt);
 $("funnel").innerHTML=STAGES.map((s,i)=>`<div class="bar ${stageF==s[0]?"on":""}" data-s="${s[0]}"><span>${s[1]}</span><div class="tr"><i style="width:${cnt[i]/mx*100}%;${cnt[i]?"":"display:none"}"></i></div><em>${B(cnt[i])}</em></div>`).join("");
 document.querySelectorAll("#funnel .bar").forEach(b=>b.onclick=()=>{stageF=stageF==b.dataset.s?"":b.dataset.s;draw()});
 const dec=prC.filter(p=>p.decided!=null),avg=dec.length?Math.round(dec.reduce((a,p)=>a+p.decided,0)/dec.length):0;
 $("cycle").innerHTML=dec.length?`<b style="font-size:24px;color:var(--ink);font-weight:600">${B(avg)}</b> يوم من تقديم الموقع إلى القرار، على ${B(dec.length)} مواقع.`:"لا توجد قرارات بعد.";
 // heatmap
 const lv=d=>d<=0?"var(--h0)":d==1?"var(--h1)":d==2?"var(--h2)":d==3?"var(--h3)":"var(--h4)";
 const hdr=BR[0]?BR[0].steps:[];
 $("hm").style.gridTemplateColumns=`110px repeat(${hdr.length||7},minmax(0,1fr))`;
 $("hm").innerHTML=`<div></div>`+hdr.map(s=>`<div class="hd">${esc(s.short)}</div>`).join("")+(all.length?all.map(s=>`<div class="rl">${esc(s.name)}</div>`+s.steps.map(x=>{const pend=!x.done&&(!x.due||x.due>=now);return `<div class="cl" style="background:${pend?"transparent;border:1px dashed var(--bd2)":lv(x.delay)};color:${x.delay>=3?"#fff":"var(--ink)"}" title="${esc(x.name)}">${pend?"":x.delay?B("+"+x.delay):"✓"}</div>`}).join("")).join(""):`<div class="sub" style="grid-column:1/-1">لا توجد فروع تحت التشغيل.</div>`);
 // actions
 const A=[];
 all.forEach(s=>{if(s.lateNow){const st=s.steps[s.cur];A.push([3,`<span class="pill" style="--c:var(--crit);--t:var(--crittx)">✕ حرج</span>`,`إنهاء «${esc(st.name)}»، ${esc(s.name)}`,`${esc(st.owner||"")} · متأخرة ${B(days(now,st.due))} يوم`])}
  else if(s.cur>=0&&s.steps[s.cur].due&&days(s.steps[s.cur].due,now)<=1)A.push([2,`<span class="pill" style="--c:var(--warn);--t:var(--warntx)">! تنبيه</span>`,`«${esc(s.steps[s.cur].name)}»، ${esc(s.name)} مستحقة قريب`,`${esc(s.steps[s.cur].owner||"")} · ${dd(s.steps[s.cur].due)}`])});
 waitAp.forEach(p=>{const miss=Object.keys(RN).filter(k=>p.ap[k]!="approved"&&p.ap[k]!="rejected").map(k=>RN[k]);if(miss.length)A.push([2,`<span class="pill" style="--c:var(--warn);--t:var(--warntx)">! اعتماد</span>`,`«${esc(p.label)}»، ${esc(p.city)}`,`بانتظار: ${esc(miss.join("، "))} · من ${B(p.age)} يوم`])});
 prC.filter(p=>p.k=="neg").forEach(p=>A.push([2,`<span class="pill" style="--c:var(--warn);--t:var(--warntx)">! تفاوض</span>`,`إغلاق التفاوض على «${esc(p.label)}»، ${esc(p.city)}`,`المستهدف ${B(fmt(p.target))} مقابل ${B(fmt(p.rent))} مطلوب`]));
 prC.filter(p=>["proposed","verify"].includes(p.k)&&p.age>=7).forEach(p=>A.push([1,`<span class="pill" style="--c:var(--s1)"><i></i> متابعة</span>`,`«${esc(p.label)}»، ${esc(p.city)}`,`في مرحلة ${STAGES.find(s=>s[0]==p.k)[1]} من ${B(p.age)} يوم`]));
 $("acts").innerHTML=A.length?A.sort((a,b)=>b[0]-a[0]).slice(0,8).map(a=>`<li>${a[1]}<span>${a[2]}</span><span class="who">${a[3]}</span></li>`).join(""):`<li><span class="pill" style="--c:var(--good);--t:var(--goodtx)">✓</span><span>لا توجد إجراءات مطلوبة.</span></li>`;
 // table
 const COLS=[["الموقع","label"],["النوع","stype"],["البراند","brand"],["المدينة","city"],["التصنيف","rank"],["المساحة م²","area",1],["المطلوب","rent",1],["المستهدف","target",1],["النهائي","final",1],["المنافسين","comp",1],["المرحلة","k"],["عمر الطلب","age",1],["ملاحظة","reason"]];
 const data=[...pr].sort((a,b)=>{const x=a[sortK],y=b[sortK];if(x==null||x==="")return 1;if(y==null||y==="")return -1;return (x>y?1:x<y?-1:0)*sortD});
 $("tblTitle").textContent=stageF?`المواقع المقترحة: ${STAGES.find(s=>s[0]==stageF)[1]}`:"المواقع المقترحة";
 $("th").innerHTML=COLS.map(c=>`<th class="${c[2]?"n":""}" data-k="${c[1]}">${c[0]}${sortK==c[1]?(sortD>0?" ↑":" ↓"):""}</th>`).join("");
 document.querySelectorAll("#th th").forEach(t=>t.onclick=()=>{const k=t.dataset.k;sortD=sortK==k?-sortD:-1;sortK=k;draw()});
 const mR=Math.max(1,...pr.map(p=>p.rent||0));
 $("tb").innerHTML=data.length?data.map(p=>`<tr><td data-l="الموقع">${esc(p.label)}${p.media&&p.media.length?` <span class="gm gc" role="button" tabindex="0" data-l="${p.media.map(m=>m.id+(m.v?"v":"")).join(",")}" title="الصور والفيديو">📷 ${B(p.media.length)}</span>`:""}${p.map?` <a href="${esc(p.map)}" target="_blank" rel="noopener" style="font-size:12px">الخريطة</a>`:""}</td><td data-l="النوع">${esc(p.stype)||"—"}</td><td data-l="البراند">${esc(p.brand)||"—"}</td><td data-l="المدينة">${esc(p.city)||"—"}</td><td data-l="التصنيف" title="${p.cls?esc(CLS[p.cls][1])+(p.phase?" · الأولوية "+p.phase:""):""}">${p.cls?B(p.cls+(p.phase||""))+" "+CLS[p.cls][0]:"—"}</td><td data-l="المساحة م²" class="n">${p.area?B(p.area):"—"}</td><td data-l="المطلوب" class="n ib">${p.rent?`<span class="b" style="width:calc(${(p.rent/mR*100).toFixed(1)}% - 12px)"></span>`:""}${p.rent?B(fmt(p.rent)):"—"}</td><td data-l="المستهدف" class="n">${p.target?B(fmt(p.target)):"—"}</td><td data-l="النهائي" class="n">${p.final?B(fmt(p.final)):"—"}</td><td data-l="المنافسين" class="n">${p.comp==null?"—":p.comp=="0"?"لا يوجد":p.comp=="5"?"5+":B(p.comp)}</td><td data-l="المرحلة">${pill(p.k)}</td><td data-l="عمر الطلب" class="n">${B(p.age)} يوم</td><td data-l="ملاحظة" style="color:var(--mut)">${esc(p.reason)||"—"}</td></tr>`).join(""):`<tr><td colspan="13" class="sub" style="padding:16px 10px">${PR.length?"لا توجد مواقع تطابق الفلتر.":"لا توجد مواقع بعد. أضف أول موقع في مشروع «الفروع المقترحة» في أودو."}</td></tr>`;
 const tr=pr.reduce((a,p)=>a+(p.rent||0),0);
 $("tf").innerHTML=pr.length?`<tr><td>الإجمالي</td><td></td><td></td><td>${B(pr.length)} مواقع</td><td></td><td class="n">${B(fmt(pr.reduce((a,p)=>a+(p.area||0),0)))}</td><td class="n">${B(fmt(tr))}</td><td colspan="6"></td></tr>`:"";
}

function drawClose(){const el=$("closeList"),cd=$("closeCard");if(!el||!cd)return;const L=(LAST&&LAST.closing)||[];cd.hidden=!L.length;cd.style.display=L.length?"":"none";if(!L.length)return;const now=new Date();now.setHours(0,0,0,0);
 el.innerHTML=`<div class="scroll"><table><thead><tr><th>الفرع</th><th>الخطوة الحالية</th><th class="n">المنجز</th><th class="n">موعدها</th><th class="n">نهاية الإغلاق</th></tr></thead><tbody>${L.map(b=>{const n=b.steps.length,dn=b.steps.filter(x=>x.done).length,cur=b.steps.find(x=>!x.done),due=cur&&cur.due?pd(cur.due):null,late=due&&due<now,end=b.steps.length?b.steps[b.steps.length-1].due:null;
 return `<tr><td>${esc(b.name)}</td><td>${cur?esc(cur.name):`<span class="pill" style="--c:var(--good);--t:var(--goodtx)">✓ اكتمل الإغلاق</span>`}</td><td class="n">${B(dn)}/${B(n)}</td><td class="n">${cur?(late?`<span class="pill" style="--c:var(--crit);--t:var(--crittx)">✕ متأخرة ${B(days(now,due))} يوم</span>`:dd(due)):"—"}</td><td class="n">${dd(pd(end))}</td></tr>`}).join("")}</tbody></table></div>`}
function GAL(M){if(!M||!M.length)return "";const l=M.map(m=>m.id+(m.v?"v":"")).join(",");return `<div class="gal">${M.slice(0,6).map((m,i)=>`<span class="gm" role="button" tabindex="0" data-l="${l}" data-i="${i}" title="${m.v?"فيديو":"صورة"}">${m.v?`<b>▶</b>`:`<img src="/web/image/${m.id}/160x160" loading="lazy" alt="">`}</span>`).join("")}${M.length>6?`<span class="gm" role="button" tabindex="0" data-l="${l}" data-i="6"><b>+${M.length-6}</b></span>`:""}</div>`}
(function(){const st=document.createElement("style");st.textContent=`.gal{display:flex;gap:6px;flex-wrap:wrap;margin:8px 0}.gm{display:inline-flex;align-items:center;justify-content:center;cursor:pointer}.gal .gm{width:56px;height:56px;border-radius:8px;overflow:hidden;background:#ccc}.gal .gm img{width:100%;height:100%;object-fit:cover}.gal .gm b{font-size:18px;color:#fff;background:#0007;width:100%;height:100%;display:flex;align-items:center;justify-content:center}.gc{font-size:12px;padding:1px 6px;border-radius:10px;background:#eee;color:#333}#lbx{position:fixed;inset:0;background:#000d;z-index:9999;display:flex;align-items:center;justify-content:center}#lbx img,#lbx video{max-width:92vw;max-height:84vh;border-radius:6px}#lbx button{position:absolute;background:#fff3;color:#fff;border:0;font-size:28px;width:48px;height:48px;border-radius:24px;cursor:pointer}#lbx .x{top:16px;inset-inline-end:16px}#lbx .p{inset-inline-start:16px}#lbx .n{inset-inline-end:16px}#lbx .c{position:absolute;bottom:16px;color:#fff;font-size:14px}`;document.head.appendChild(st);
const open=(L,i)=>{let k=i;const o=document.createElement("div");o.id="lbx";o.setAttribute("role","dialog");const kd=e=>{if(e.key=="Escape")close()};const close=()=>{o.remove();document.removeEventListener("keydown",kd)};const show=()=>{const t=L[k],v=/v$/.test(t),id=parseInt(t);o.innerHTML=`${v?`<video src="/web/content/${id}" controls autoplay playsinline></video>`:`<img src="/web/image/${id}" alt="">`}<button class="x" aria-label="إغلاق">×</button>${L.length>1?`<button class="p" aria-label="السابق">›</button><button class="n" aria-label="التالي">‹</button>`:""}<span class="c"><bdi dir="ltr">${k+1} / ${L.length}</bdi></span>`;o.querySelector(".x").onclick=close;const p=o.querySelector(".p"),n=o.querySelector(".n");if(p){p.onclick=e=>{e.stopPropagation();k=(k-1+L.length)%L.length;show()};n.onclick=e=>{e.stopPropagation();k=(k+1)%L.length;show()}}};o.onclick=e=>{if(e.target==o)close()};document.addEventListener("keydown",kd);show();document.body.appendChild(o)};
const h=e=>{const g=e.target.closest&&e.target.closest(".gm");if(!g)return;if(e.type=="keydown"&&e.key!="Enter"&&e.key!=" ")return;e.preventDefault();e.stopPropagation();open(g.dataset.l.split(","),+(g.dataset.i||0))};document.addEventListener("click",h,true);document.addEventListener("keydown",h,true)})();

function drawAppr(){
 const role=ME.role,card=$("apprCard");
 if(!RN[role]){card.hidden=true;return}
 card.hidden=false;
 const isFinal=p=>role=="ceo"&&p.k=="neg"&&p.apf!="approved"&&p.apf!="rejected";
 const turn=p=>role=="sales"?true:role=="fin"?p.ap.sales=="approved":(p.ap.sales=="approved"&&p.ap.fin=="approved");
 const mine=p=>(p.k=="eval"&&turn(p)&&!(p.ap[role]=="approved"||p.ap[role]=="rejected"))||isFinal(p);
 const L=PR.filter(p=>mine(p)||acted[p.id]);
 $("apprTitle").innerHTML=`بانتظار اعتمادك <span class="sub" style="font-weight:400">${B(PR.filter(mine).length)} مواقع</span>`;
 $("apprWho").textContent=`تعتمد بصفة: ${RN[role]}`;
 $("apprList").innerHTML=L.length?L.map(a=>{
  const sig=Object.keys(RN).map(k=>{const v=a.ap[k];return `<span class="pill" style="--c:${v=="approved"?"var(--good)":v=="rejected"?"var(--crit)":"var(--idle)"};${v=="approved"?"--t:var(--goodtx)":v=="rejected"?"--t:var(--crittx)":""}">${v=="approved"?"✓":v=="rejected"?"✕":"<i></i>"} ${RN[k]}</span>`}).join("");
  const st=a.ap[role],ac=acted[a.id];
  const foot=ac?`<div class="done" style="background:color-mix(in srgb,${ac.d=="approved"?"var(--good)":"var(--crit)"} 12%,transparent);color:${ac.d=="approved"?"var(--goodtx)":"var(--crittx)"}">${ac.d=="approved"?"✓ اعتمدته":"✕ رفضته"} · انحفظ في أودو${a.k=="ok"?" · معتمد نهائياً، وانفتح مشروع تشغيل الفرع":a.k=="neg"?" · اكتمل الاعتماد المبدئي، والموقع الحين في التفاوض":""}</div>`
   :ac===0?"":rejOpen==a.id?`<div class="rej"><textarea id="rr${a.id}" placeholder="سبب الرفض (إلزامي)"></textarea><div class="btns" style="padding:0"><button class="no" data-x="send" data-i="${a.id}">تأكيد الرفض</button><button data-x="cancel">إلغاء</button></div></div>`
   :`<div class="btns"><button class="ok" data-x="ok" data-i="${a.id}" ${busy?"disabled":""}>✓ اعتماد</button><button class="no" data-x="rej" data-i="${a.id}">✕ رفض</button></div>`;
  const facts=`<div>الإيجار السنوي<b>${B(sh(a.final||a.rent))}</b></div>${a.fc?`<div>المبيعات المتوقعة شهرياً<b>${B(sh(a.fc))}</b></div>`:""}${a.cost?`<div>التكاليف الشهرية<b>${B(sh(a.cost))}</b></div>`:""}<div>المساحة<b>${a.area?B(a.area)+" م²":"—"}</b></div><div>سعر إيجار المتر<b>${a.rent_m2?B(fmt(a.rent_m2))+" ر.س":"—"}</b></div><div>المنافسين<b>${a.comp==null?"—":a.comp=="0"?"لا يوجد":a.comp=="5"?"5+":B(a.comp)}</b></div>`;
  const fin=isFinal(a)||(acted[a.id]&&acted[a.id].f);
  return `<div class="acard"><div class="ph" style="${a.img?`background-image:url('/web/image/${a.img}')`:""}">${a.cls?`<span title="${esc(CLS[a.cls][1])}">${a.cls}${a.phase||""} · ${CLS[a.cls][0]}</span>`:""}</div><div class="bd"><div class="t">${a.brand?`<span class="pill" style="--c:var(--brandIn)">${esc(a.brand)}</span> `:""}${fin?`<span class="pill" style="--c:var(--brandIn)">اعتماد نهائي</span> `:""}${esc(a.city)}: ${esc(a.label)}</div>${fin?`<div class="sub">${a.final?`الإيجار بعد التفاوض <b>${B(fmt(a.final))}</b> بدل ${B(fmt(a.rent))}`:`بانتظار مدير المشاريع يكتب الإيجار النهائي بعد التفاوض`}</div>`:""}<div class="facts">${facts}</div>${GAL(a.media)}${a.stype?`<div class="sub">نوع الموقع: ${esc(a.stype)}</div>`:""}${a.competitors?`<div class="sub">المنافسين: ${esc(a.competitors)}</div>`:""}${a.grace?`<div class="sub">فترة السماح: ${esc(a.grace)}${a.map?` · <a href="${esc(a.map)}" target="_blank" rel="noopener">الخريطة</a>`:""}</div>`:""}${a.snote?`<div class="sub">رأي المبيعات: ${esc(a.snote)}</div>`:""}${a.fnote?`<div class="sub">رأي المالية: ${esc(a.fnote)}</div>`:""}<div class="sig">${sig}</div>${!ac&&rejOpen!=a.id&&(role=="sales"||role=="fin")?`<div class="rej" style="margin-top:8px"><input type="number" min="0" id="nv${a.id}" placeholder="${role=="sales"?"المبيعات المتوقعة شهرياً (ر.س)":"التكاليف الشهرية المتوقعة (ر.س)"}" style="width:100%;padding:8px;border:1px solid var(--bd2);border-radius:8px;margin-bottom:6px"><textarea id="nt${a.id}" placeholder="${role=="sales"?"رأي المبيعات (اختياري)":"رأي المالية: هل الفرع مجدي مقابل الإيجار؟ (اختياري)"}"></textarea></div>`:""}<div class="err" id="er${a.id}"></div></div>${foot}</div>`}).join(""):`<p class="sub">لا توجد مواقع بانتظار اعتمادك.</p>`;
 {const R=PR.filter(p=>p.k=="rej"&&p.reason).sort((x,y)=>String(y.stage_since||"").localeCompare(String(x.stage_since||""))).slice(0,10);
  if(R.length)$("apprList").insertAdjacentHTML("beforeend",`<div style="grid-column:1/-1;border:1px solid var(--bd2);border-radius:12px;padding:12px 14px"><b>مواقع رفضتها اللجنة</b> <span class="sub">آخر ${B(R.length)}</span>${R.map(r=>`<div style="padding:8px 0;border-top:1px solid var(--bd2);margin-top:8px"><span class="pill" style="--c:var(--crit);--t:var(--crittx)">✕ مرفوض</span> <b>${esc(r.city)}: ${esc(r.label)}</b>${r.stage_since?` <span class="sub">${dd(pd(r.stage_since))}</span>`:""}<div class="sub" style="white-space:pre-line;margin-top:4px">${esc(r.reason)}</div></div>`).join("")}</div>`)}
 document.querySelectorAll("#apprList button").forEach(b=>b.onclick=()=>{const id=+b.dataset.i,x=b.dataset.x;
  if(x=="rej"){rejOpen=id;drawAppr();const t=$("rr"+id);if(t)t.focus();return}
  if(x=="cancel"){rejOpen=0;drawAppr();return}
  let reason="";if(x=="send"){reason=$("rr"+id).value.trim();if(!reason){$("rr"+id).focus();return}}
  decide(id,x=="ok"?"approved":"rejected",reason)});
}
function decide(id,d,reason){
 const p=PR.find(x=>x.id==id),fin=ME.role=="ceo"&&p&&p.k=="neg";
 const f=fin?"x_br_appr_final":{ceo:"x_br_appr_ceo",vp:"x_br_appr_vp",sales:"x_br_appr_sales",fin:"x_br_appr_fin"}[ME.role];
 if(fin&&d=="approved"&&!p.final){const el=$("er"+id);if(el)el.textContent="ما فيه إيجار نهائي بعد. ناصر يكتبه بعد التفاوض.";return}
 const vals={[f]:d};
 if(d=="approved"&&(ME.role=="sales"||ME.role=="fin")){const nv=$("nv"+id),nt=$("nt"+id),v=nv?+nv.value:0;if(!v){const el=$("er"+id);if(el)el.textContent=ME.role=="sales"?"اكتب المبيعات المتوقعة شهرياً قبل الاعتماد.":"اكتب التكاليف الشهرية المتوقعة قبل الاعتماد.";return}vals[ME.role=="sales"?"x_br_sales_forecast":"x_br_cost_monthly"]=v;if(nt&&nt.value.trim())vals[ME.role=="sales"?"x_br_sales_note":"x_br_fin_note"]=nt.value.trim().slice(0,300)}
 if(d=="rejected")vals.x_br_reason=((p&&p.reason)?p.reason+"\n":"")+RN[ME.role]+" (رفض): "+reason.slice(0,500);
 busy=1;rpc("project.task","write",[[id],vals]).then(()=>{acted[id]={d,f:fin};rejOpen=0;busy=0;return load()})
 .catch(e=>{busy=0;drawAppr();const el=$("er"+id);if(el)el.textContent=(e&&e.message)||"تعذر الحفظ"});
}
$("fCity").onchange=e=>{city=e.target.value;openI=-1;draw()};
document.querySelectorAll("#fState button").forEach(b=>b.onclick=()=>{stF=b.dataset.v;document.querySelectorAll("#fState button").forEach(x=>x.classList.toggle("on",x==b));draw()});
$("clr").onclick=()=>{city="";stF="";stageF="";$("fCity").value="";document.querySelectorAll("#fState button").forEach((x,i)=>x.classList.toggle("on",i==0));draw()};
$("insight").hidden=true;
$("refresh").onclick=()=>load();
load();
setInterval(()=>{if(!document.hidden&&!busy&&!rejOpen)load()},120000);

(async()=>{try{const si=await fetch("/web/session/get_session_info",{method:"POST",credentials:"same-origin",headers:{"Content-Type":"application/json"},body:JSON.stringify({jsonrpc:"2.0",method:"call",params:{}})}).then(r=>r.json()).then(j=>j.result||{});if(!si.uid)return;const u=await rpc("res.users","read",[[si.uid]],{fields:["group_ids"]});const g=(u[0]||{}).group_ids||[];if([102,103,84,85].some(x=>g.includes(x))){const a=document.getElementById("purLink");if(a){a.hidden=false;a.style.display=""}}}catch(e){}})();
}
