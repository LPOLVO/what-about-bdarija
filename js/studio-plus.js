(()=>{
const el=(h,p)=>{const d=document.createElement('div');d.innerHTML=h;const n=d.firstElementChild;p.append(n);return n};
const tabs=S$('tabs'),main=S$('image').parentNode,tour=S$('tour');
for(const[k,i,n]of[['video','🎞️','فيديو'],['pack','📦','نشر'],['tools','🧰','أدوات']])el(`<button data-t="${k}"><i>${i}</i>${n}</button>`,tabs);
const sec=(id,h)=>{const s=el(`<section id="${id}" hidden>${h}</section>`,main);main.insertBefore(s,tour);return s};
// video
sec('video',`<div class="row"><label>ختار فيديو <input type="file" id="vf" accept="video/*"></label></div><canvas id="vc" width="720" height="1280"></canvas><div class="row"><button id="vp">شغل / وقف</button><button id="ve">صدّر الفيديو</button></div><div class="row"><label>من (ثانية) <input type="number" id="v0" value="0" min="0"></label><label>حتى <input type="number" id="v1" min="0"></label></div><div class="row"><input id="vt" placeholder="نص فوق الفيديو"><select id="vl"><option value="none">بلا فلتر</option><option value="grayscale(1)">أبيض وأسود</option><option value="sepia(.8)">قديم</option><option value="contrast(1.3) saturate(1.4)">سينمائي</option></select><select id="vs"><option value="720x1280">9:16</option><option value="720x720">1:1</option><option value="1280x720">16:9</option></select><label><input type="checkbox" id="vm"> بلا صوت</label></div><p id="vmsg"></p>`);
const v=document.createElement('video');v.playsInline=true;const c=S$('vc'),g=c.getContext('2d');let rec;
S$('vf').onchange=e=>{const f=e.target.files[0];if(!f)return;v.src=URL.createObjectURL(f);v.onloadedmetadata=()=>{S$('v0').value=0;S$('v1').value=v.duration.toFixed(1);v.currentTime=.01}};
S$('vs').onchange=()=>[c.width,c.height]=S$('vs').value.split('x').map(Number);
(function loop(){if(v.videoWidth){g.fillStyle='#000';g.fillRect(0,0,c.width,c.height);const k=Math.min(c.width/v.videoWidth,c.height/v.videoHeight),w=v.videoWidth*k,h=v.videoHeight*k;g.filter=S$('vl').value;g.drawImage(v,(c.width-w)/2,(c.height-h)/2,w,h);g.filter='none';g.font='bold 56px K,system-ui';g.textAlign='center';g.lineWidth=8;g.strokeText(S$('vt').value,c.width/2,c.height*.85);g.fillStyle='#FFD21F';g.fillText(S$('vt').value,c.width/2,c.height*.85);if(!v.paused&&v.currentTime>=+S$('v1').value){v.pause();rec?.state==='recording'&&rec.stop()}}requestAnimationFrame(loop)})();
const from=()=>{if(v.currentTime<+S$('v0').value||v.currentTime>=+S$('v1').value-.05)v.currentTime=+S$('v0').value};
S$('vp').onclick=()=>{if(v.paused){from();v.muted=S$('vm').checked;v.play()}else v.pause()};
S$('ve').onclick=async()=>{if(!v.videoWidth||!window.MediaRecorder){S$('vmsg').textContent='ختار فيديو، وإلا المتصفح ما كيدعمش التصدير.';return}v.pause();v.currentTime=+S$('v0').value;v.muted=false;await v.play();const s=c.captureStream(30);if(!S$('vm').checked)(v.captureStream?.().getAudioTracks()||[]).forEach(t=>s.addTrack(t));const parts=[];rec=new MediaRecorder(s);rec.ondataavailable=e=>parts.push(e.data);rec.onstop=()=>{save(new Blob(parts,{type:rec.mimeType}),'video.'+(rec.mimeType.includes('mp4')?'mp4':'webm'));S$('vmsg').textContent='سالا التصدير.'};rec.start();S$('vmsg').textContent='كنصدر، خلي الصفحة محلولة.'};
// image extras
const row=el('<div class="row"></div>',S$('image'));
for(const s of['👑','🔥','⭐','✅','❓','💡','🎬','😱'])el(`<button>${s}</button>`,row).onclick=()=>add({t:s,s:220});
const btn=(n,f)=>el(`<button>${n}</button>`,row).onclick=f;
btn('كرر الطبقة',()=>sel&&add({...sel,x:sel.x+40,y:sel.y+40}));
const undo=[];const snap=()=>{const s=L.map(l=>({...l}));undo.push(s);undo.length>30&&undo.shift()};cv.addEventListener('pointerdown',snap,true);S$('image').addEventListener('pointerdown',e=>e.target!==cv&&e.target.textContent!=='تراجع'&&snap(),true);
btn('تراجع',()=>{if(undo.length){L=undo.pop();pick(null)}});
btn('قالب اقتباس',()=>{L=[];S$('bgc').value='#160B20';add({t:'“',s:400,y:cv.height*.25});add({t:'كتب الاقتباس هنا',c:'#ffffff',s:80,y:cv.height*.5});add({t:'What About Bdarija',s:50,y:cv.height*.85})});
btn('قالب إعلان',()=>{L=[];S$('bgc').value='#160B20';add({t:'جديد!',s:200,y:cv.height*.35,g:40});add({t:'كتب التفاصيل هنا',c:'#ffffff',s:70,y:cv.height*.55})});
btn('حفظ المشروع',()=>{try{localStorage.proj=JSON.stringify({bg:S$('bgc').value,size:S$('size').value,L:L.filter(l=>!l.img)});alert('تحفظ النص والملصقات (بلا التصاور)')}catch{alert('ما تحفظش')}});
btn('رجع المشروع',()=>{const p=JSON.parse(get('proj')||'null');if(!p)return;S$('size').value=p.size;resize();S$('bgc').value=p.bg;L=p.L;pick(null)});
// publish
sec('pack',`<div class="row"><input id="pt" placeholder="على شنو الفيديو؟"><button id="pg">صاوب الوصف</button></div><div id="po"></div>`);
S$('pg').onclick=()=>{const t=S$('pt').value.trim();if(!t)return;S$('po').textContent='';[['الوصف',`فهاد الفيديو غادي نهضرو على ${t} بالدارجة وبطريقة ساهلة.`],['Caption',`${t} 👀 تفرج حتى للآخر`],['Hashtags',`#بالدارجة #المغرب #${t.replace(/\s+/g,'_')}`],['تعليق مثبت',`شنو بغيتونا نشرحو من بعد ${t}؟`],['Story',`فيديو جديد على ${t} 🔥`]].forEach(([a,b])=>card(a,b,S$('po')))};
// tools
sec('tools',`<h2>مدة التعليق الصوتي</h2><div class="row"><input type="number" id="wn" placeholder="عدد الكلمات"><b id="wd"></b></div><h2>لائحة المونتاج</h2><div id="check"></div><h2>دفتر الأفكار</h2><textarea id="note"></textarea><h2>ألوان</h2><div class="row"><button id="pal">ألوان جداد</button></div><div class="row" id="sw"></div>`);
S$('wn').oninput=()=>S$('wd').textContent=Math.ceil(S$('wn').value/2.3)+' ثانية';
['الـHook فأول 3 ثواني','الصوت واضح','Subtitles','الغلاف','الوصف والـhashtags'].forEach((n,i)=>{const l=el(`<label><input type="checkbox"> ${n}</label>`,S$('check')),b=l.firstChild;b.checked=get('ck'+i)==='1';b.onchange=()=>put('ck'+i,b.checked?'1':'0')});
S$('note').value=get('note')||'';S$('note').oninput=()=>put('note',S$('note').value);
S$('pal').onclick=()=>{S$('sw').textContent='';const h=Math.random()*360;for(let i=0;i<5;i++){const col=`hsl(${h+i*47|0} 70% ${35+i*9}%)`,b=el('<button></button>',S$('sw'));b.textContent='نسخ';b.style.background=col;b.onclick=()=>copy(col)}};S$('pal').onclick();
})();
