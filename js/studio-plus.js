(()=>{
const el=(h,p)=>{const d=document.createElement('div');d.innerHTML=h;const n=d.firstElementChild;p.append(n);return n};
const tabs=$('tabs'),main=$('image').parentNode,tour=$('tour');
for(const[k,i,n]of[['video','🎞️','فيديو'],['pack','📦','نشر'],['tools','🧰','أدوات']])el(`<button data-t="${k}"><i>${i}</i>${n}</button>`,tabs);
const sec=(id,h)=>{const s=el(`<section id="${id}" hidden>${h}</section>`,main);main.insertBefore(s,tour);return s};
// music
const au=new Audio('assets/audio/jingle.mp3');au.loop=true;au.volume=.4;const m=el('<button id="music" aria-label="الموسيقى">🔇</button>',main);
m.onclick=()=>au.paused?au.play().then(()=>m.textContent='🔊'):(au.pause(),m.textContent='🔇');
document.addEventListener('pointerdown',e=>{if(e.target!==m&&au.paused)m.onclick()},{once:true});
// ideas
for(const i of[['قصة شجرة الميلاد','منين جات هاد العادة؟','60s'],['علاش الثلج أبيض','وهو أصلا ما عندو لون','30s'],['أطول ليلة فالعام','علاش دجنبر مظلم؟','45s'],['حصيلة 2026 ديالك','3 حوايج تعلمتيهم','45s'],['أهداف 2027','كيفاش ما تنساهاش ففبراير','60s']])I.unshift(i);show(I);
// video
sec('video',`<div class="row"><label>ختار فيديو <input type="file" id="vf" accept="video/*"></label></div><canvas id="vc" width="720" height="1280"></canvas><div class="row"><button id="vp">شغل / وقف</button><button id="ve">صدّر الفيديو</button></div><div class="row"><label>من (ثانية) <input type="number" id="v0" value="0" min="0"></label><label>حتى <input type="number" id="v1" min="0"></label></div><div class="row"><input id="vt" placeholder="نص فوق الفيديو"><select id="vl"><option value="none">بلا فلتر</option><option value="grayscale(1)">أبيض وأسود</option><option value="sepia(.8)">قديم</option><option value="contrast(1.3) saturate(1.4)">سينمائي</option></select><select id="vs"><option value="720x1280">9:16</option><option value="720x720">1:1</option><option value="1280x720">16:9</option></select><label><input type="checkbox" id="vm"> بلا صوت</label></div><p id="vmsg"></p>`);
const v=document.createElement('video');v.playsInline=true;const c=$('vc'),g=c.getContext('2d');let rec;
$('vf').onchange=e=>{const f=e.target.files[0];if(!f)return;v.src=URL.createObjectURL(f);v.onloadedmetadata=()=>{$('v0').value=0;$('v1').value=v.duration.toFixed(1);v.currentTime=.01}};
$('vs').onchange=()=>[c.width,c.height]=$('vs').value.split('x').map(Number);
(function loop(){if(v.videoWidth){g.fillStyle='#000';g.fillRect(0,0,c.width,c.height);const k=Math.min(c.width/v.videoWidth,c.height/v.videoHeight),w=v.videoWidth*k,h=v.videoHeight*k;g.filter=$('vl').value;g.drawImage(v,(c.width-w)/2,(c.height-h)/2,w,h);g.filter='none';g.font='bold 56px K,system-ui';g.textAlign='center';g.lineWidth=8;g.strokeText($('vt').value,c.width/2,c.height*.85);g.fillStyle='#FFD21F';g.fillText($('vt').value,c.width/2,c.height*.85);if(!v.paused&&v.currentTime>=+$('v1').value){v.pause();rec?.state==='recording'&&rec.stop()}}requestAnimationFrame(loop)})();
const from=()=>{if(v.currentTime<+$('v0').value||v.currentTime>=+$('v1').value-.05)v.currentTime=+$('v0').value};
$('vp').onclick=()=>{if(v.paused){from();v.muted=$('vm').checked;v.play()}else v.pause()};
$('ve').onclick=async()=>{if(!v.videoWidth||!window.MediaRecorder){$('vmsg').textContent='ختار فيديو، وإلا المتصفح ما كيدعمش التصدير.';return}au.pause();m.textContent='🔇';v.pause();v.currentTime=+$('v0').value;v.muted=false;await v.play();const s=c.captureStream(30);if(!$('vm').checked)(v.captureStream?.().getAudioTracks()||[]).forEach(t=>s.addTrack(t));const parts=[];rec=new MediaRecorder(s);rec.ondataavailable=e=>parts.push(e.data);rec.onstop=()=>{save(new Blob(parts,{type:rec.mimeType}),'video.'+(rec.mimeType.includes('mp4')?'mp4':'webm'));$('vmsg').textContent='سالا التصدير.'};rec.start();$('vmsg').textContent='كنصدر، خلي الصفحة محلولة.'};
// image extras
const row=el('<div class="row"></div>',$('image'));
for(const s of['🎄','🎅','🎁','⛄','❄️','⭐','🔔','👑'])el(`<button>${s}</button>`,row).onclick=()=>add({t:s,s:220});
const btn=(n,f)=>el(`<button>${n}</button>`,row).onclick=f;
btn('كرر الطبقة',()=>sel&&add({...sel,x:sel.x+40,y:sel.y+40}));
btn('قالب Christmas',()=>{L=[];$('bg').value='#7a0f1f';add({t:'🎄',s:360,y:cv.height*.3});add({t:'Merry Christmas',f:'serif',s:110,y:cv.height*.55,g:30});add({t:'سنة سعيدة 2027',c:'#ffffff',s:80,y:cv.height*.66})});
btn('قالب إعلان',()=>{L=[];$('bg').value='#160B20';add({t:'جديد!',s:200,y:cv.height*.35,g:40});add({t:'كتب التفاصيل هنا',c:'#ffffff',s:70,y:cv.height*.55})});
btn('حفظ المشروع',()=>{try{localStorage.proj=JSON.stringify({bg:$('bg').value,size:$('size').value,L:L.filter(l=>!l.img)});alert('تحفظ النص والملصقات (بلا التصاور)')}catch{alert('ما تحفظش')}});
btn('رجع المشروع',()=>{const p=JSON.parse(get('proj')||'null');if(!p)return;$('size').value=p.size;resize();$('bg').value=p.bg;L=p.L;pick(null)});
// publish
sec('pack',`<div class="row"><input id="pt" placeholder="على شنو الفيديو؟"><button id="pg">صاوب الوصف</button></div><div id="po"></div>`);
$('pg').onclick=()=>{const t=$('pt').value.trim();if(!t)return;$('po').textContent='';[['الوصف',`فهاد الفيديو غادي نهضرو على ${t} بالدارجة وبطريقة ساهلة.`],['Caption',`${t} 👀 تفرج حتى للآخر`],['Hashtags',`#بالدارجة #المغرب #${t.replace(/\s+/g,'_')}`],['تعليق مثبت',`شنو بغيتونا نشرحو من بعد ${t}؟`],['Story',`فيديو جديد على ${t} 🔥`]].forEach(([a,b])=>card(a,b,$('po')))};
// tools
sec('tools',`<h2>مدة التعليق الصوتي</h2><div class="row"><input type="number" id="wn" placeholder="عدد الكلمات"><b id="wd"></b></div><h2>لائحة المونتاج</h2><div id="check"></div><h2>دفتر الأفكار</h2><textarea id="note"></textarea><h2>ألوان</h2><div class="row"><button id="pal">ألوان جداد</button></div><div class="row" id="sw"></div>`);
$('wn').oninput=()=>$('wd').textContent=Math.ceil($('wn').value/2.3)+' ثانية';
['الـHook فأول 3 ثواني','الصوت واضح','Subtitles','الغلاف','الوصف والـhashtags'].forEach((n,i)=>{const l=el(`<label><input type="checkbox"> ${n}</label>`,$('check')),b=l.firstChild;b.checked=get('ck'+i)==='1';b.onchange=()=>put('ck'+i,b.checked?'1':'0')});
$('note').value=get('note')||'';$('note').oninput=()=>put('note',$('note').value);
$('pal').onclick=()=>{$('sw').textContent='';const h=Math.random()*360;for(let i=0;i<5;i++){const col=`hsl(${h+i*47|0} 70% ${35+i*9}%)`,b=el('<button></button>',$('sw'));b.textContent='نسخ';b.style.background=col;b.onclick=()=>copy(col)}};$('pal').onclick();
})();
