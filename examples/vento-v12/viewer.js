(() => {
'use strict';
const el = id => document.getElementById(id);
const params=new URLSearchParams(location.search);
const TAU=2*Math.PI,D=Math.PI/180;
const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
const order=[1,12,5,8,3,10,6,7,2,11,4,9];
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
const state={angle:.22,az:.84,el:.35,zoom:1,ex:0,cut:true,part:'all',rpm:1800,ar:params.get('lang')==='ar',tour:false,time:0};
let running=!reduced,mode='cut',gpu=null,dirty=true,old=0,frames=0,slow=0;
const tr=(en,ar)=>state.ar?ar:en;
const text=(id,en,ar)=>el(id).textContent=tr(en,ar);
const press=(btn,value)=>btn.setAttribute('aria-pressed',String(value));
const tabs=[...document.querySelectorAll('[data-mode]')];
const labels={
 all:['Overview','نظرة عامة','Two banks of six cylinders share one crankshaft. The banks sit 60° apart. Select a part to see its position and function.','صفّان من ست أسطوانات بزاوية ٦٠ درجة بينهما، يديران عمود مرفق واحدًا. اختر قطعة لتشاهد موقعها ووظيفتها.'],
 piston:['Piston','المكبس','Gas pressure pushes the piston down the bore. The rings seal the chamber and help transfer heat to the cylinder wall.','يدفع ضغط الغاز المكبس داخل الأسطوانة. تحبس الحلقات الضغط وتنقل جزءًا من الحرارة إلى جدار الأسطوانة.'],
 rod:['Connecting rod','ذراع التوصيل','The small end pivots on the piston pin. The big end follows the crankpin in a circle, transferring force to the shaft.','يدور الطرف الصغير حول بنز المكبس، ويتبع الطرف الكبير حركة محور المرفق الدائرية لينقل القوة إلى العمود.'],
 crank:['Crankshaft','عمود المرفق','Each of six crankpins carries two connecting rods. Their changing leverage converts piston force into torque.','تحمل كل واحدة من نقاط الارتكاز الست ذراعي توصيل. يتغير ذراع العزم مع الدوران فتتحول قوة المكبس إلى عزم دوران.'],
 valve:['Valves','الصمامات','Intake valves admit air and exhaust valves let burnt gases out. The camshafts turn once per two crankshaft revolutions.','تفتح صمامات السحب لدخول الهواء وصمامات العادم لطرد الغازات. يدور عمود الكامات مرة واحدة كل دورتين لعمود المرفق.'],
 intake:['Intake stacks','مداخل الهواء','The flared inlets guide air into each runner. A separate passage feeds each cylinder through its intake valve.','توجّه الفتحات المتسعة الهواء إلى مجاري السحب. لكل أسطوانة مجرى يمر فيه الهواء عبر صمام السحب.'],
 plug:['Spark plug','شمعة الإشعال','A spark starts combustion near the top of the compression stroke. The glow illustrates timing, not measured cylinder pressure.','تبدأ الشرارة الاحتراق قرب نهاية شوط الضغط. يوضّح الوهج توقيت الاشتعال، ولا يقيس الضغط داخل الأسطوانة.']
};
const stages=[
 ['Power','القدرة','Burning gases expand and force the piston down.','تتمدّد الغازات المحترقة وتدفع المكبس إلى الأسفل.'],
 ['Exhaust','العادم','The rising piston pushes spent gases out through the exhaust valve.','يصعد المكبس ويدفع الغازات المحترقة عبر صمام العادم.'],
 ['Intake','السحب','The descending piston draws a new charge through the intake valve.','يهبط المكبس فتدخل شحنة جديدة عبر صمام السحب.'],
 ['Compression','الضغط','The piston rises with both valves shut, compressing the charge before ignition.','يصعد المكبس مع إغلاق الصمامين لضغط الشحنة قبل الإشعال.']
];
function markPart(){
 for(const b of el('parts').children)press(b,b.dataset.key===state.part);
 const line=labels[state.part];text('details',...line.slice(2));text('caption',...line);el('caption').hidden=state.part==='all';
}
function controls(){
 text('play',running?'Pause':'Play',running?'إيقاف':'تشغيل');
 for(const b of tabs)press(b,b.dataset.mode===mode);
 el('rpm').disabled=state.tour;el('rpm').min=state.tour?0:600;el('rpm').value=state.rpm;
 text('speed',state.tour?'Film speed profile':'Engine speed · 1/40 time',state.tour?'سرعة العرض التلقائي':'سرعة المحرك · إبطاء ٤٠ مرة');
 text('format',gpu?'WebGL 2':'Mechanical diagram',gpu?'WebGL 2':'رسم ميكانيكي');
 el('diagram').hidden=!gpu;
 text('diagram','Use diagram','عرض مبسّط');
 markPart();dirty=true;
}
function choose(next){
 mode=next;state.tour=mode==='tour';state.ex=mode==='exploded'?1:0;
 state.cut=mode==='cut'||mode==='exploded';state.part='all';
 if(state.tour){state.time=0;running=true}
 if(state.ex)running=false;
 controls();
}
function manual(){if(state.tour)choose('cut');dirty=true}
function seek(deg){
 manual();running=false;
 state.angle=(deg%720)*D;controls();
}
function setPart(key){
 if(key!=='all'&&(state.tour||!state.cut))choose('cut');
 if(key==='crank'||key==='plug')choose('exploded');
 state.part=key;
 controls();
}
function reset(){
 if(state.tour)choose('cut');
 Object.assign(state,{az:.84,el:.35,zoom:1});
 dirty=true;
}
function list(id,items,click){
 el(id).replaceChildren(...items.map(([key,title,a11y])=>{
  const b=document.createElement('button');
  b.textContent=title;b.dataset.key=key;
  if(a11y)b.setAttribute('aria-label',a11y);
  b.onclick=()=>click(key);
  return b;
 }));
}
function translate(){
 const a=state.ar;
 document.documentElement.lang=a?'ar':'en';document.documentElement.dir=a?'rtl':'ltr';
 text('back','Husain AlFadhli · Portfolio','حسين الفضلي · المشاريع');
 el('back').href=(location.protocol==='file:'?'https://husain-alfadhli.hkfaaf.chatgpt.site/':'./')+(a?'?lang=ar':'')+'#projects';
 text('project','Mechanical study','دراسة ميكانيكية');
 text('lang','العربية','English');el('lang').lang=a?'en':'ar';
 text('drag','Drag to rotate · Pinch or scroll to zoom','اسحب للتدوير وقرّب بإصبعين أو بعجلة الفأرة');
 text('component','Engine components','أجزاء المحرك');
 text('cycle','Cylinder 1 · Four strokes','الأسطوانة ١ · الأشواط الأربعة');
 text('ignition','Firing order','ترتيب الإشعال');text('step','Next spark','الشرارة التالية');
 text('explain2','Select a cylinder to stop at ignition. A 720° cycle has 12 evenly spaced events, one every 60°.','اختر أسطوانة للتوقف عند لحظة إشعالها. في كل ٧٢٠ درجة تحدث ١٢ شرارة بفاصل ٦٠ درجة.');
 text('by','Husain AlFadhli · AI-assisted Three.js visualisation. Illustrative geometry and timing.','حسين الفضلي · نموذج تعليمي بتقنية Three.js وبمساعدة الذكاء الاصطناعي. الأبعاد والتوقيت للتوضيح.');
 text('source','Source and method','الكود وطريقة العمل');
 for(const [id,en,ar] of [['zo','Zoom out','تصغير'],['zi','Zoom in','تكبير'],['reset','Reset camera','إعادة الكاميرا'],['modes','Display mode','وضع العرض'],['stage','V12. Use arrow keys to rotate and + or − to zoom.','محرك V12. استخدم الأسهم للتدوير وعلامتي الجمع والطرح للتقريب.'],['crank','Crank angle in degrees','زاوية عمود المرفق بالدرجات']]){
   el(id).setAttribute('aria-label',tr(en,ar));if(id==='zi'||id==='zo'||id==='reset')el(id).title=tr(en,ar);
 }
 tabs.forEach((b,i)=>b.textContent=tr(['Cutaway','Complete','Exploded','Film · 54s'][i],['مقطع','كامل','تفكيك','عرض ٥٤ ث'][i]));
 list('parts',Object.entries(labels).map(([k,v])=>[k,tr(...v)]),setPart);
 list('strokes',stages.map((v,i)=>[i,tr(...v)]),i=>seek(i*180+90));
 list('pulses',order.map((n,i)=>[i,n,tr('Cylinder ','الأسطوانة ')+n]),i=>seek(i*60));
 controls();
}
el('diagram').onclick=fallback;
el('lang').onclick=()=>{state.ar=!state.ar;translate()};
el('reset').onclick=reset;
el('step').onclick=()=>seek((Math.floor(state.angle/D/60+1e-6)+1)*60);
el('play').onclick=()=>{running=!running;controls()};
el('rpm').oninput=e=>{state.rpm=+e.target.value;dirty=true};
el('crank').oninput=e=>seek(+e.target.value);
tabs.forEach(b=>b.onclick=()=>choose(b.dataset.mode));
const stage=el('stage'),touches=new Map();
function pinch(){const [a,b]=touches.values();return Math.hypot(a.x-b.x,a.y-b.y)||1}
function zoom(scale){manual();state.zoom=clamp(state.zoom*scale,.58,2.85);dirty=true}
function turn(x,y){manual();state.az-=x;state.el=clamp(state.el+y,-.35,1.42);dirty=true}
el('zi').onclick=()=>zoom(1.18);el('zo').onclick=()=>zoom(1/1.18);
stage.addEventListener('wheel',e=>{e.preventDefault();zoom(Math.exp(-.0014*e.deltaY))},{passive:false});
stage.onpointerdown=e=>{
 if(e.target.closest('button'))return;
 stage.setPointerCapture(e.pointerId);touches.set(e.pointerId,{x:e.clientX,y:e.clientY});
};
stage.onpointermove=e=>{
 const p=touches.get(e.pointerId);if(!p)return;
 const gap=touches.size===2?pinch():0,dx=e.clientX-p.x,dy=e.clientY-p.y;
 p.x=e.clientX;p.y=e.clientY;
 if(gap)zoom(pinch()/gap);else if(dx||dy)turn(dx*.009,dy*.006);
};
stage.onlostpointercapture=stage.onpointercancel=stage.onpointerup=e=>touches.delete(e.pointerId);
stage.onkeydown=e=>{
 if(e.target!==stage)return;
 const action={ArrowRight:()=>turn(.15,0),ArrowLeft:()=>turn(-.15,0),ArrowUp:()=>turn(0,.12),ArrowDown:()=>turn(0,-.12),'+':()=>zoom(1.1),'=':()=>zoom(1.1),'-':()=>zoom(.9),' ':()=>el('play').click(),Home:reset}[e.key];
 if(action){e.preventDefault();action()}
};
function display(rpm){
 if(state.tour)el('rpm').value=Math.round(rpm/100)*100;
 const degree=Math.floor(state.angle/D+.00001)%720;
 const i=Math.floor(degree/180);
 el('number').textContent=(Math.round(rpm/10)*10).toLocaleString('en-US');
 el('angle').textContent=degree+'°';el('crank').value=degree;
 if(el('explain').textContent!==tr(...stages[i].slice(2)))text('explain',...stages[i].slice(2));
 for(const [id,n] of [['pulses',Math.floor(degree/60)],['strokes',i]]){
   const children=el(id).children;
   if(children[n].getAttribute('aria-pressed')!=='true')Array.from(children).forEach((b,j)=>press(b,n===j));
 }
}
function fallback(){
 gpu=null;el('film').hidden=true;el('drawing').hidden=false;
 controls();
}
function render(dt){
 if(running){
  if(state.tour)state.time=(state.time+dt)%54;
  else state.angle=(state.angle+dt*TAU*state.rpm/(60*40))%(2*TAU);
 }
 let rpm=state.rpm;
 if(gpu){
  try{
   const pose=gpu.render(state);
   state.angle=pose.angle%(2*TAU);rpm=pose.rpm;
  }catch(error){console.warn('WebGL renderer unavailable',error);fallback()}
 }
 if(!gpu){
  let pose=state;
  if(state.tour){
    const t=state.time,active=clamp(t-6,0,42);
    rpm=t>6&&t<48?1600+700*Math.sin(active*TAU/14):0;
    state.angle=TAU/(60*40)*(1600*active+700*14/TAU*(1-Math.cos(active*TAU/14)))%(2*TAU);
    pose={...state,az:.84+TAU*t/54,el:.35+.2*Math.sin(TAU*t/27),zoom:1,ex:clamp(1-Math.min(t,54-t)/6,0,1),cut:t>9&&t<45};
  }
  window.drawV12Diagram(el('drawing'),pose);
 }
 el('status').hidden=true;display(rpm);
}
function loop(now){
 const dt=old?Math.min((now-old)/1000,.25):0;old=now;
 if(dirty||running){
  dirty=false;render(dt);
  if(gpu&&dt>0&&running&&frames<55){frames++;if(dt>.052)slow++;if(frames===28&&slow>18)gpu.quality(.7)}
 }
 requestAnimationFrame(loop);
}
new ResizeObserver(()=>{dirty=true}).observe(stage);
document.addEventListener('visibilitychange',()=>{old=0;dirty=true});
el('film').addEventListener('webglcontextlost',event=>{event.preventDefault();fallback()});
if(params.get('view')!=='diagram'){
 try{gpu=window.makeVento()}catch(error){console.warn('Starting diagram',error)}
}
translate();if(!gpu)fallback();requestAnimationFrame(loop);
})();
