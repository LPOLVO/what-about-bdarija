(()=>{
const h=(s,p)=>{const d=document.createElement('div');d.innerHTML=s;const n=d.firstElementChild;p.append(n);return n};
const tabs=S$('tabs'),main=S$('image').parentNode;
for(const[k,i,n]of[['make','✨','صانع'],['cam','🎤','كاميرا'],['plan','🗓️','خطة']]){const b=h(`<button data-t="${k}"><i>${i}</i>${n}</button>`,tabs);if(k==='make')tabs.prepend(b)}
const sec=(k,s)=>main.insertBefore(h(`<section id="${k}" hidden>${s}</section>`,main),S$('tour'));
const rec=(stream,done)=>{const r=new MediaRecorder(stream),p=[];r.ondataavailable=e=>p.push(e.data);r.onstop=()=>done(new Blob(p,{type:r.mimeType}));r.start();return r};
const ext=b=>b.type.includes('mp4')?'mp4':'webm';
sec('make',`<h2>صاوب فيديو كامل</h2><p>1. كتب السكريبت، كل جملة فسطر.</p><textarea id="ms"></textarea><p>2. زيد تصاور ولا مقاطع (اختياري)</p><input type="file" id="mf" multiple accept="image/*,video/*"><p>3. سجل الفويس أوفر بصوتك</p><div class="row"><button id="mr">سجل الصوت</button><button id="ml">سمع النص</button><audio id="mv" controls hidden></audio></div><label>ولا دخل MP3 ديال ElevenLabs <input type="file" id="mu" accept="audio/*"></label><div class="row"><label><input type="checkbox" id="mm" checked> موسيقى</label><select id="mc"><option value="#FFD21F">Subtitles صفرين</option><option value="#ffffff">بيضين</option><option value="#25d0ff">زرقين</option></select></div><button id="mg">صاوب الفيديو</button><canvas id="mcv" width="720" height="1280"></canvas><div id="mo"></div>`);
let media=[],voice=null,vrec;
S$('mf').onchange=e=>media=[...e.target.files].map(f=>{const v=f.type.startsWith('video');const el=v?Object.assign(document.createElement('video'),{muted:true,loop:true,playsInline:true}):new Image;el.src=URL.createObjectURL(f);return el});
window.setVoice=b=>{voice=b;S$('mv').src=URL.createObjectURL(b);S$('mv').hidden=false};
S$('mr').onclick=async()=>{if(vrec?.state==='recording'){vrec.stop();S$('mr').textContent='عاود سجل';return}try{const s=await navigator.mediaDevices.getUserMedia({audio:true});vrec=rec(s,b=>{s.getTracks().forEach(t=>t.stop());voice=b;S$('mv').src=URL.createObjectURL(b);S$('mv').hidden=false});S$('mr').textContent='حبس التسجيل'}catch{alert('خاصك تعطي الإذن للميكرو')}};
S$('mu').onchange=e=>{const f=e.target.files[0];if(!f)return;voice=f;S$('mv').src=URL.createObjectURL(f);S$('mv').hidden=false};
S$('ml').onclick=()=>{const u=new SpeechSynthesisUtterance(S$('ms').value);u.lang='ar';speechSynthesis.cancel();speechSynthesis.speak(u)};
const c=S$('mcv'),g=c.getContext('2d'),bgs=PACK.bg.map(n=>{const i=new Image;i.dataset.src='assets/pack/bg/'+n;return i});
function cover(m,z){const w=m.videoWidth||m.naturalWidth,hh=m.videoHeight||m.naturalHeight;if(!w)return;const k=Math.max(720/w,1280/hh)*z;g.drawImage(m,360-w*k/2,640-hh*k/2,w*k,hh*k)}
function caption(t){g.font='900 62px Cairo,sans-serif';g.textAlign='center';g.direction='rtl';const lines=[''];for(const w of t.split(' ')){const l=lines.at(-1),n=l?l+' '+w:w;if(g.measureText(n).width>640&&l)lines.push(w);else lines[lines.length-1]=n}lines.forEach((l,i)=>{const y=920+i*86;g.lineWidth=12;g.strokeStyle='#000';g.strokeText(l,360,y);g.fillStyle=S$('mc').value;g.fillText(l,360,y)})}
S$('mg').onclick=async()=>{const lines=S$('ms').value.split('\n').map(s=>s.trim()).filter(Boolean);if(!lines.length||!window.MediaRecorder)return alert('كتب السكريبت أولا');const btn=S$('mg');btn.disabled=true;btn.textContent='كنصاوب، خلي الصفحة محلولة';
const ac=new AudioContext,out=ac.createMediaStreamDestination(),src=[];let total=lines.join(' ').split(/\s+/).length/2.3+lines.length*.5;
const play=(buf,vol,loop)=>{const s=ac.createBufferSource(),v=ac.createGain();s.buffer=buf;s.loop=loop;v.gain.value=vol;s.connect(v).connect(out);src.push(s);return s};
const load=async b=>ac.decodeAudioData(await b.arrayBuffer());
try{if(voice){const b=await load(voice);total=b.duration;play(b,1)}if(S$('mm').checked)play(await load(await(await fetch('assets/audio/music.mp3')).blob()),voice?.2:.8,true)}catch{}
const pics=media.length?media:bgs.map(i=>(i.src=i.dataset.src,i));await Promise.all(pics.map(m=>m.tagName==='VIDEO'?m.play().catch(()=>{}):m.decode().catch(()=>{})));
const len=lines.map(l=>l.length+10),sum=len.reduce((a,b)=>a+b);
const stream=c.captureStream(30);if(src.length)out.stream.getAudioTracks().forEach(t=>stream.addTrack(t));
const r=rec(stream,b=>{save(b,'video.'+ext(b));btn.disabled=false;btn.textContent='صاوب الفيديو';pics.forEach(m=>m.pause?.());ac.close();result(lines)});
await ac.resume();src.forEach(s=>s.start());const t0=performance.now();
(function f(){const t=(performance.now()-t0)/1000;let i=0,a=0;while(i<lines.length-1&&t>a+len[i]/sum*total){a+=len[i]/sum*total;i++}const d=len[i]/sum*total,p=(t-a)/d;g.fillStyle='#080510';g.fillRect(0,0,720,1280);g.globalAlpha=Math.min(1,(t-a)*3);cover(pics[i%pics.length],1+p*.08);g.globalAlpha=1;caption(lines[i]);if(t<total)requestAnimationFrame(f);else r.stop()})()};
function result(lines){const o=S$('mo');o.textContent='';const t=lines[0],tags='#بالدارجة #المغرب #fyp '+t.split(/\s+/).filter(w=>w.length>3).slice(0,4).map(w=>'#'+w.replace(/[^\p{L}\p{N}]/gu,'')).join(' ');h('<h2>✅ الفيديو واجد!</h2>',o);card('العنوان',t,o);card('الوصف',lines.slice(0,3).join(' '),o);card('Tags',tags,o);h('<p><b>الفيديو كامل سالا. للصوت: دير النص فـElevenLabs 🎙️</b></p>',o)}
// camera + teleprompter
sec('cam',`<h2>Teleprompter</h2><video id="kv" playsinline muted style="width:100%;border-radius:18px;transform:scaleX(-1)"></video><div id="tp" style="height:170px;overflow:auto;font-size:26px;white-space:pre-wrap;background:#000a;padding:12px;border-radius:14px"></div><div class="row"><button id="ko">حل الكاميرا</button><button id="kr">سجل</button><label>السرعة <input type="range" id="ks" min="1" max="6" value="2"></label></div>`);
let cam,kr,timer;
S$('ko').onclick=async()=>{S$('tp').textContent=S$('ms').value||S$('txt').value;try{cam=await navigator.mediaDevices.getUserMedia({video:{facingMode:'user'},audio:true});S$('kv').srcObject=cam;S$('kv').play()}catch{alert('خاصك تعطي الإذن للكاميرا')}};
S$('kr').onclick=()=>{if(kr?.state==='recording'){kr.stop();clearInterval(timer);S$('kr').textContent='سجل';return}if(!cam)return alert('حل الكاميرا أولا');kr=rec(cam,b=>save(b,'camera.'+ext(b)));const t=S$('tp');t.scrollTop=0;let y=0;timer=setInterval(()=>t.scrollTop=y+=S$('ks').value/4,50/2);S$('kr').textContent='حبس ونزّل'};
// planner
sec('plan',`<h2>خطة المحتوى</h2><div class="row"><input id="pn" placeholder="شنو غادي تنشر"><input type="date" id="pd"><button id="pa">زيد</button></div><div id="pl"></div>`);
let plan=JSON.parse(get('plan')||'[]');
function drawPlan(){const p=S$('pl');p.textContent='';plan.forEach((x,i)=>{const a=h('<article><b></b><div></div><button>تقويم التليفون</button> <button>مسح</button></article>',p);a.children[0].textContent=x.n;a.children[1].textContent=x.d;a.children[2].onclick=()=>{const d=x.d.replaceAll('-','');save(new Blob([`BEGIN:VCALENDAR\r\nVERSION:2.0\r\nPRODID:-//wab//AR\r\nBEGIN:VEVENT\r\nUID:${d}${i}@wab\r\nDTSTAMP:${d}T000000Z\r\nDTSTART;VALUE=DATE:${d}\r\nSUMMARY:${x.n}\r\nBEGIN:VALARM\r\nTRIGGER:PT9H\r\nACTION:DISPLAY\r\nDESCRIPTION:${x.n}\r\nEND:VALARM\r\nEND:VEVENT\r\nEND:VCALENDAR`],{type:'text/calendar'}),'plan.ics')};a.children[3].onclick=()=>{plan.splice(i,1);put('plan',JSON.stringify(plan));drawPlan()}})}
S$('pa').onclick=()=>{const n=S$('pn').value.trim(),d=S$('pd').value;if(!n||!d)return;plan.push({n,d});plan.sort((a,b)=>a.d.localeCompare(b.d));put('plan',JSON.stringify(plan));drawPlan()};drawPlan();
// 20 templates
const img=S$('image'),tr=h('<div class="row"><select id="tm"><option value="">20 قالب جاهز</option></select></div>',img);img.prepend(tr);
const kinds={'خبر':['عاجل','تفاصيل الخبر'],'اقتباس':['“','كتب الاقتباس'],'سؤال':['واش عرفتي؟','المعلومة هنا'],'إعلان':['جديد!','التفاصيل'],'Thumbnail':['الصدمة 😱','شوف للآخر']},cols={'بنفسجي':'#2a0f4a','أسود':'#080510','أحمر':'#5a0f1a','أزرق':'#0b2450'};
for(const k in kinds)for(const n in cols)S$('tm').add(new Option(k+' '+n,k+'|'+n));
S$('tm').onchange=()=>{const[k,n]=S$('tm').value.split('|');if(!k)return;L=[];S$('bgc').value=cols[n];add({t:kinds[k][0],s:140,y:cv.height*.35,g:30});add({t:kinds[k][1],c:'#ffffff',s:70,y:cv.height*.6})};
// projects with images
const db=new Promise((ok,no)=>{const q=indexedDB.open('wab',1);q.onupgradeneeded=()=>q.result.createObjectStore('p');q.onsuccess=()=>ok(q.result);q.onerror=no});
const run=async(m,f)=>{const s=(await db).transaction('p',m).objectStore('p');return new Promise(ok=>{const q=f(s);q.onsuccess=()=>ok(q.result)})};
const pr=h('<div class="row"><button>حفظ بالتصاور</button><select><option value="">مشاريعي</option></select><button>مسح المشروع</button></div>',img),[sv,ls,rm]=pr.children;
const list=async()=>{const k=await run('readonly',s=>s.getAllKeys());ls.length=1;k.forEach(n=>ls.add(new Option(n)))};
sv.onclick=async()=>{const n=prompt('سمية المشروع');if(!n)return;const data=L.map(l=>{if(!l.img)return{...l};const t=document.createElement('canvas');t.width=l.img.width;t.height=l.img.height;t.getContext('2d').drawImage(l.img,0,0);return{...l,img:t.toDataURL()}});await run('readwrite',s=>s.put({L:data,bg:S$('bgc').value,size:S$('size').value},n));list()};
ls.onchange=async()=>{if(!ls.value)return;const p=await run('readonly',s=>s.get(ls.value));S$('size').value=p.size;resize();S$('bgc').value=p.bg;L=await Promise.all(p.L.map(async l=>{if(!l.img)return l;const i=new Image;i.src=l.img;await i.decode();return{...l,img:i}}));pick(null)};
rm.onclick=async()=>{if(ls.value&&confirm('تمسح المشروع؟')){await run('readwrite',s=>s.delete(ls.value));list()}};list();
// ideas + favourites
const more={'علوم':'علاش كنتثاوبو|كيفاش كيطير الطيارة|علاش الحديد كيصدي|كيفاش كتخدم اللقاحات|علاش كاين المد والجزر','تاريخ':'قصة وليلي|شكون هو ابن بطوطة|كيفاش تبنات الأهرامات|تاريخ الدرهم المغربي|قصة طريق القوافل','مغرب':'سر زيت أركان|حكاية الكسكس|موسم الورود فقلعة مكونة|ألوان شفشاون|الحلقة فجامع الفنا','تقنية':'كيفاش كيخدم Wi-Fi|شنو هو الـcloud|علاش البطارية كتضعاف|كيفاش تحمي الـpassword|شنو كيوقع فاش تمسح ملف','نفسية':'علاش كنأجلو الخدمة|سر العادات|علاش المقارنة كتعيي|كيفاش تركز|تأثير الموسيقى على المزاج','فضاء':'شنو وسط الثقب الأسود|علاش القمر كيتبدل|واش كاين الما فالمريخ|شحال بعيدة أقرب نجمة|كيفاش كيهبط الصاروخ'};
for(const k in more)for(const t of more[k].split('|'))I.push([t,k,'45s']);show(I);
const fav=()=>JSON.parse(get('fav')||'[]');
S$('list').addEventListener('dblclick',e=>{const a=e.target.closest('article');if(!a)return;const t=a.firstChild.textContent,f=fav();put('fav',JSON.stringify(f.includes(t)?f.filter(x=>x!==t):[...f,t]));a.style.borderColor=f.includes(t)?'':'#FFD21F'});
h('<button>⭐ المفضلة (ضغط جوج على الفكرة)</button>',S$('ideas').firstElementChild).onclick=()=>show(I.filter(i=>fav().includes(i[0])));
if('serviceWorker'in navigator)navigator.serviceWorker.register('sw.js').catch(()=>{});
tab('make');
})();
