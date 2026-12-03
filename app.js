(()=>{
const $app=document.getElementById('app');
const LS='ahzar.v1';
const D={names:['','',''],cats:['places'],time:3,spies:1,showCat:true,sound:true,scores:{},round:0};
let S=Object.assign({},D,JSON.parse(localStorage.getItem(LS)||'{}'));
const save=()=>localStorage.setItem(LS,JSON.stringify(S));
let G=null,timer=null,ac=null;
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const rnd=n=>Math.floor(Math.random()*n);
const shuffle=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=rnd(i+1);[a[i],a[j]]=[a[j],a[i]]}return a};
const ar=n=>String(n).replace(/\d/g,d=>'٠١٢٣٤٥٦٧٨٩'[d]);
function toast(m){const t=document.getElementById('toast');t.textContent=m;t.className='s';setTimeout(()=>t.className='',1800)}
function vib(p){try{S.sound&&navigator.vibrate&&navigator.vibrate(p)}catch(e){}}
function snd(type){if(!S.sound)return;try{ac=ac||new(window.AudioContext||window.webkitAudioContext)();if(ac.state==='suspended')ac.resume();const t=ac.currentTime;const tone=(f,d,ty='sine',v=.15,at=0)=>{const o=ac.createOscillator(),g=ac.createGain();o.type=ty;o.frequency.value=f;g.gain.setValueAtTime(v,t+at);g.gain.exponentialRampToValueAtTime(.001,t+at+d);o.connect(g);g.connect(ac.destination);o.start(t+at);o.stop(t+at+d)};
if(type==='tap')tone(520,.06,'sine',.1);else if(type==='word'){tone(440,.15,'triangle');tone(660,.2,'triangle',.15,.1)}else if(type==='spy'){tone(110,.5,'sawtooth',.2);tone(82,.6,'sawtooth',.2,.2)}else if(type==='win'){[523,659,784,1046].forEach((f,i)=>tone(f,.35,'triangle',.15,i*.12))}else if(type==='lose'){[392,330,262].forEach((f,i)=>tone(f,.4,'triangle',.15,i*.16))}else if(type==='end'){[880,880,880].forEach((f,i)=>tone(f,.15,'square',.1,i*.25))}}catch(e){}}
function wake(on){try{if(on&&navigator.wakeLock)navigator.wakeLock.request('screen').then(l=>G&&(G.wl=l)).catch(()=>{});else if(G&&G.wl){G.wl.release();G.wl=null}}catch(e){}}
function view(html,fn){$app.innerHTML='<div class="screen">'+html+'</div>';fn&&fn()}
const $=(s,r=document)=>r.querySelector(s);const $$=(s,r=document)=>[...r.querySelectorAll(s)];
function top(back){return `<div class="top"><button class="ibtn" id="b-home" aria-label="الرئيسية">${back||'🏠'}</button><span class="tag">الجولة ${ar(S.round+1)}</span><button class="ibtn" id="b-snd" aria-label="الصوت">${S.sound?'🔊':'🔇'}</button></div>`}
function bindTop(){const h=$('#b-home');if(h)h.onclick=()=>{if(confirm('الرجوع للرئيسية وإنهاء الجولة؟')){stopTimer();wake(false);home()}};const s=$('#b-snd');if(s)s.onclick=()=>{S.sound=!S.sound;save();s.textContent=S.sound?'🔊':'🔇'}}

/* HOME */
function home(){
 view(`<div class="brand"><div class="logo">🕵️</div><h1>احزر السالفة</h1><p class="sub">الكل يعرف السالفة... إلا واحد!</p></div>
 <div class="card"><h2>اللاعبون <small id="pc"></small></h2><div id="pl"></div><button class="btn sec sm" id="add">+ إضافة لاعب</button></div>
 <div class="card"><h2>المواضيع <small>اختر موضوع أو أكثر</small></h2><div class="chips" id="cats"></div></div>
 <div class="card"><h2>الإعدادات</h2>
  <div class="row"><span>مدة النقاش</span><div class="seg" id="tm">${[2,3,5,8].map(m=>`<button data-v="${m}">${ar(m)} د</button>`).join('')}</div></div>
  <div class="row"><span>عدد الجواسيس</span><div class="seg" id="sp">${[1,2].map(m=>`<button data-v="${m}">${ar(m)}</button>`).join('')}</div></div>
  <div class="row"><span>الجاسوس يشوف اسم الموضوع</span><button class="sw" id="sc" aria-label="تبديل"></button></div></div>
 <button class="btn" id="go">ابدأ اللعبة ▶</button>
 <div style="display:flex;gap:10px;margin-top:12px"><button class="btn sec sm" id="how">كيف نلعب؟</button><button class="btn sec sm" id="sb">لوحة النقاط</button></div>`,()=>{
  const pl=$('#pl');
  const draw=()=>{pl.innerHTML=S.names.map((n,i)=>`<div class="prow"><span class="num">${ar(i+1)}</span><input type="text" maxlength="14" placeholder="اسم اللاعب ${ar(i+1)}" value="${esc(n)}" data-i="${i}" autocomplete="off">${S.names.length>3?`<button class="x" data-r="${i}" aria-label="حذف">✕</button>`:''}</div>`).join('');
   $('#pc').textContent=ar(S.names.length)+' لاعبين';$('#add').style.display=S.names.length>=12?'none':'block';
   $$('input',pl).forEach(e=>e.oninput=()=>{S.names[+e.dataset.i]=e.value;save()});
   $$('[data-r]',pl).forEach(b=>b.onclick=()=>{S.names.splice(+b.dataset.r,1);save();draw()})};
  draw();
  $('#add').onclick=()=>{S.names.push('');save();draw();snd('tap');const i=$$('input',pl);i[i.length-1].focus()};
  $('#cats').innerHTML=CATS.map(c=>`<button class="chip" data-id="${c.id}"><b>${c.icon}</b>${c.name}</button>`).join('')+`<button class="chip" data-id="all"><b>🎲</b>الكل</button>`;
  const markC=()=>$$('.chip').forEach(c=>c.classList.toggle('on',c.dataset.id==='all'?S.cats.length===CATS.length:S.cats.includes(c.dataset.id)));markC();
  $$('.chip').forEach(c=>c.onclick=()=>{snd('tap');const id=c.dataset.id;if(id==='all')S.cats=CATS.map(x=>x.id);else{S.cats=S.cats.includes(id)?S.cats.filter(x=>x!==id):[...S.cats,id];if(!S.cats.length)S.cats=[id]}save();markC()});
  const seg=(id,key)=>{const m=()=>$$('button',$(id)).forEach(b=>b.classList.toggle('on',+b.dataset.v===S[key]));m();$$('button',$(id)).forEach(b=>b.onclick=()=>{S[key]=+b.dataset.v;save();snd('tap');m()})};seg('#tm','time');seg('#sp','spies');
  const sw=()=>$('#sc').classList.toggle('on',S.showCat);sw();$('#sc').onclick=()=>{S.showCat=!S.showCat;save();sw();snd('tap')};
  $('#how').onclick=how;$('#sb').onclick=board;
  $('#go').onclick=()=>{snd('tap');start()};
 });}

function how(){view(`<div class="top"><button class="ibtn" id="bk">→</button><span></span><span></span></div><div class="card"><h2>كيف نلعب؟</h2><ol class="how">
<li>اكتبوا الأسماء (٣ لاعبين على الأقل) واختاروا الموضوع.</li>
<li>كل لاعب يستلم الجهاز ويشوف دوره بسرية: الكل يشوف <b>السالفة</b> إلا الجاسوس.</li>
<li>ابدأ النقاش: اسألوا بعض أسئلة عن السالفة بدون ما تكشفونها بالكامل.</li>
<li>الجاسوس يحاول يفهم السالفة ويتصرف كأنه يعرفها.</li>
<li>بعد النقاش كل واحد يصوت سراً على من يشك فيه.</li>
<li>إذا انكشف الجاسوس، له فرصة أخيرة يخمّن السالفة.</li></ol></div>
<div class="card"><h2>النقاط</h2><ol class="how"><li>الجاسوس انكشف وما عرف السالفة: كل اللاعبين +١</li><li>الجاسوس انكشف لكنه خمّن السالفة صح: الجاسوس +١</li><li>الجاسوس نجا: الجاسوس +٢</li></ol></div><button class="btn" id="bk2">فهمت</button>`,()=>{$('#bk').onclick=$('#bk2').onclick=home})}

function board(){const ent=Object.entries(S.scores).sort((a,b)=>b[1]-a[1]);
 view(`<div class="top"><button class="ibtn" id="bk">→</button><span></span><span></span></div><div class="card"><h2>لوحة النقاط <small>${ar(S.round)} جولة</small></h2>${ent.length?ent.map(([n,p],i)=>`<div class="score"><span>${['🥇','🥈','🥉'][i]||ar(i+1)}</span><span class="n">${esc(n)}</span><span class="p">${ar(p)}</span></div>`).join(''):'<p class="hint">ما فيه نقاط بعد. ابدأوا جولة!</p>'}</div>
 <button class="btn sec" id="rs">تصفير النقاط</button>`,()=>{$('#bk').onclick=home;$('#rs').onclick=()=>{if(confirm('تصفير كل النقاط؟')){S.scores={};S.round=0;save();board()}}})}

/* GAME */
function start(){
 const names=S.names.map((n,i)=>(n.trim()||'لاعب '+ar(i+1)));
 if(names.length<3)return toast('أقل عدد ٣ لاعبين');
 if(new Set(names).size!==names.length)return toast('الأسماء لازم تكون مختلفة');
 const spies=Math.min(S.spies,Math.floor((names.length-1)/2)||1);
 const pool=CATS.filter(c=>S.cats.includes(c.id));
 let last=localStorage.getItem('ahzar.last')||'';
 let cat=pool[rnd(pool.length)],ws=cat.words.filter(w=>w!==last),word=ws[rnd(ws.length)];
 localStorage.setItem('ahzar.last',word);
 const idx=shuffle(names.map((_,i)=>i));
 G={names,cat,word,spies:new Set(idx.slice(0,spies)),i:0,votes:[],left:S.time*60,total:S.time*60};
 wake(true);pass();
}
function prog(){return `<div class="progress">${G.names.map((_,i)=>`<i class="${i<G.i?'d':''}"></i>`).join('')}</div>`}
function pass(){
 if(G.i>=G.names.length)return discuss();
 view(top()+`<div class="center"><div class="hint">مرر الجهاز إلى</div><p class="big">${esc(G.names[G.i])}</p><div class="logo" style="margin:0 auto;width:64px;height:64px;font-size:34px">📱</div><p class="hint">تأكد أن ما أحد يطالع الشاشة غيرك</p></div>${prog()}<button class="btn" id="sh" style="margin-top:16px">أرني دوري 👁️</button>`,()=>{bindTop();$('#sh').onclick=role})}
function role(){
 const spy=G.spies.has(G.i);snd(spy?'spy':'word');vib(spy?[80,40,80]:30);
 view(top()+`<div class="center"><div class="hint">${esc(G.names[G.i])}</div>${spy?`<div class="spy">🕵️</div><p class="spyt">أنت الجاسوس!</p><p class="hint">اكتشف السالفة من كلامهم ولا تنكشف.${S.showCat?`<br><span class="catname">الموضوع: ${G.cat.icon} ${G.cat.name}</span>`:''}${G.spies.size>1?'<br>فيه جاسوس ثاني معك لكن ما تعرف مين.':''}</p>`:`<div class="hint">السالفة هي</div><div class="word">${esc(G.word)}</div><span class="catname">${G.cat.icon} ${G.cat.name}</span>`}</div><button class="btn sec" id="hd">أخفِ وسلّم الجهاز 🙈</button>`,()=>{bindTop();$('#hd').onclick=()=>{snd('tap');G.i++;pass()}})}

function fmt(s){return String(Math.floor(s/60)).padStart(2,'0')+':'+String(s%60).padStart(2,'0')}
function stopTimer(){clearInterval(timer);timer=null}
function discuss(){
 const first=G.names[rnd(G.names.length)];
 view(top()+`<div class="center"><h2 style="font-size:28px;margin:0">💬 وقت النقاش</h2><p class="hint">يبدأ بالسؤال: <b style="color:var(--gold)">${esc(first)}</b><br>اسألوا بعض أسئلة غامضة لكشف الجاسوس</p>
 <div class="ring"><svg width="210" height="210" viewBox="0 0 210 210"><circle cx="105" cy="105" r="96" fill="none" stroke="#ffffff22" stroke-width="10"/><circle id="arc" cx="105" cy="105" r="96" fill="none" stroke="url(#g)" stroke-width="10" stroke-linecap="round" stroke-dasharray="603.2" stroke-dashoffset="0"/><defs><linearGradient id="g"><stop offset="0" stop-color="#ff4f8b"/><stop offset="1" stop-color="#ffc83d"/></linearGradient></defs></svg><div class="t" id="td">${fmt(G.left)}</div></div>
 <div style="display:flex;gap:10px"><button class="ibtn" id="pp" style="width:60px;height:60px;font-size:24px">⏸</button><button class="btn" id="vote">إنهاء النقاش والتصويت ⚖️</button></div></div>`,()=>{
  bindTop();let run=true;const upd=()=>{$('#td').textContent=fmt(G.left);$('#arc').style.strokeDashoffset=603.2*(1-G.left/G.total);$('#td').style.color=G.left<=15?'var(--red)':''};upd();
  const tick=()=>{if(!run)return;G.left--;upd();if(G.left<=10&&G.left>0)snd('tap');if(G.left<=0){stopTimer();snd('end');vib([200,100,200]);toast('انتهى الوقت!');setTimeout(()=>{G.vi=0;G.votes=[];voteScreen()},900)}};
  stopTimer();timer=setInterval(tick,1000);
  $('#pp').onclick=()=>{run=!run;$('#pp').textContent=run?'⏸':'▶'};
  $('#vote').onclick=()=>{stopTimer();snd('tap');G.vi=0;G.votes=[];voteScreen()};
 })}
function voteScreen(){
 if(G.vi>=G.names.length)return tally();
 let pick=-1;
 view(top()+`<div class="center" style="gap:12px"><div class="hint">التصويت السري: مرر الجهاز إلى</div><p class="big" style="font-size:36px">${esc(G.names[G.vi])}</p><div class="hint">من تشك أنه الجاسوس؟</div>
 <div class="vgrid">${G.names.map((n,i)=>i===G.vi?'':`<button class="vbtn" data-i="${i}">${esc(n)}</button>`).join('')}</div></div>${prog2()}<button class="btn" id="ok" disabled style="margin-top:14px">تأكيد التصويت ✔️</button>`,()=>{
  bindTop();$$('.vbtn').forEach(b=>b.onclick=()=>{snd('tap');pick=+b.dataset.i;$$('.vbtn').forEach(x=>x.classList.toggle('on',x===b));$('#ok').disabled=false});
  $('#ok').onclick=()=>{G.votes.push(pick);G.vi++;voteScreen()}})}
function prog2(){return `<div class="progress">${G.names.map((_,i)=>`<i class="${i<G.vi?'d':''}"></i>`).join('')}</div>`}
function tally(){
 const c=G.names.map(()=>0);G.votes.forEach(v=>c[v]++);const mx=Math.max(...c);const top=c.map((v,i)=>v===mx?i:-1).filter(i=>i>=0);
 G.counts=c;G.accused=top.length===1?top[0]:-1;
 view(`<div class="brand" style="margin-bottom:10px"><h1 style="font-size:28px">⚖️ نتيجة التصويت</h1></div><div class="card">${G.names.map((n,i)=>`<div class="score"><span class="n">${esc(n)}</span><div class="bar"><i style="width:${mx?c[i]/mx*100:0}%"></i></div><span class="p">${ar(c[i])}</span></div>`).join('')}</div>
 <div class="res ${G.accused>=0?'bad':'good'}"><div class="l">${G.accused>=0?'الأكثر أصواتاً':'تعادل!'}</div><div class="v">${G.accused>=0?esc(G.names[G.accused]):'ما انكشف أحد'}</div></div><div style="flex:1"></div><button class="btn" id="nx">اكشف الحقيقة 🎭</button>`,()=>{$('#nx').onclick=()=>{snd('tap');if(G.accused>=0&&G.spies.has(G.accused))spyGuess();else finish(false,false)}})}
function spyGuess(){
 const opts=shuffle([G.word,...shuffle(G.cat.words.filter(w=>w!==G.word)).slice(0,7)]);
 view(`<div class="center"><div class="spy" style="font-size:64px">🕵️</div><h2 style="font-size:26px;margin:0">انكشفت يا ${esc(G.names[G.accused])}!</h2><p class="hint">آخر فرصة: خمّن السالفة وتفوز بنقطة.<br>الباقين: لا تلمحون له!</p><div class="guess">${opts.map(w=>`<button class="vbtn" data-w="${esc(w)}">${esc(w)}</button>`).join('')}</div></div>`,()=>{
  $$('.vbtn').forEach(b=>b.onclick=()=>{const ok=b.dataset.w===G.word;finish(true,ok)})})}
function finish(caught,guessed){
 const spyWin=!caught||guessed;let msg;
 const sp=[...G.spies].map(i=>G.names[i]);
 G.names.forEach(n=>S.scores[n]=S.scores[n]||0);
 if(!caught){sp.forEach(n=>S.scores[n]+=2);msg='الجاسوس نجا بنفسه! 😈'}
 else if(guessed){sp.forEach(n=>S.scores[n]+=1);msg='انكشف لكنه خمّن السالفة صح!'}
 else{G.names.forEach(n=>{if(!sp.includes(n))S.scores[n]+=1});msg='انكشف الجاسوس وفاز الباقين! 🎉'}
 S.round++;save();wake(false);snd(spyWin?'lose':'win');vib([60,40,60]);
 const ent=Object.entries(S.scores).sort((a,b)=>b[1]-a[1]);
 view(`<div class="brand" style="margin:0 0 10px"><h1 style="font-size:26px">${msg}</h1></div>
 <div class="res bad"><div class="l">${sp.length>1?'الجواسيس كانوا':'الجاسوس كان'}</div><div class="v">${sp.map(esc).join(' و ')}</div></div>
 <div class="res good"><div class="l">السالفة كانت</div><div class="v">${esc(G.word)}</div></div>
 <div class="card"><h2>النقاط</h2>${ent.slice(0,6).map(([n,p],i)=>`<div class="score"><span>${['🥇','🥈','🥉'][i]||ar(i+1)}</span><span class="n">${esc(n)}</span><span class="p">${ar(p)}</span></div>`).join('')}</div>
 <div style="flex:1"></div><button class="btn" id="ag">جولة جديدة 🔄</button><button class="btn sec sm" id="hm" style="margin-top:10px">الرئيسية</button>`,()=>{$('#ag').onclick=()=>{snd('tap');start()};$('#hm').onclick=home})}

home();
if('serviceWorker' in navigator&&location.protocol.startsWith('http'))navigator.serviceWorker.register('sw.js').catch(()=>{});
window.__dbg={home,start,G:()=>G,fns:{pass,role,discuss,voteScreen,tally,spyGuess,finish,board,how}};
})();
