(()=>{
const tabs=S$('tabs'),main=S$('image').parentNode;
const b=document.createElement('button');b.dataset.t='vo';b.innerHTML='<i>🎙️</i>فويس';tabs.prepend(b);
const s=document.createElement('section');s.id='vo';s.hidden=true;main.insertBefore(s,S$('tour'));
s.innerHTML='<h2>ختار فكرة وخود الفويس أوفر</h2><div class="row"><select id="vi"></select></div><p id="vn"></p><textarea id="vx" dir="rtl"></textarea><div class="row"><button id="vcp">📋 كوبي</button><a href="https://elevenlabs.io" target="_blank" rel="noopener">حل ElevenLabs</a><button id="vgo">صاوب بيه الفيديو</button></div>';
const sel=S$('vi'),x=S$('vx');
const group=(label,list)=>{const g=document.createElement('optgroup');g.label=label;list.forEach(k=>g.append(new Option(k)));sel.append(g)};
group('✅ النص واجد',Object.keys(VO));group('✍️ أفكار أخرى (كتاخد prompt)',I.map(i=>i[0]).filter(t=>!VO[t]));
const prompt=t=>`كتب ليا فويس أوفر بالدارجة المغربية بالحروف العربية على: «${t}». دقيقة ونص، تقريباً ميتين وعشرين كلمة. جمل قصار، ماشي الفصحى. بدا بـhook قوي، استعمل معلومات صحيحة، وسالي بسؤال للمشاهد. عطيني غير النص.`;
const load=()=>{const ready=VO[sel.value];x.value=ready||prompt(sel.value);S$('vn').textContent=ready?'هذا النص ديال الفويس أوفر:':'هاد الفكرة ما عندهاش نص واجد. كوبي هاد الطلب وعطيه لـAI يكتبو ليك.';S$('vgo').hidden=!ready};
sel.onchange=load;load();
S$('vcp').onclick=async()=>{try{await navigator.clipboard.writeText(x.value)}catch{x.select();document.execCommand('copy')}S$('vcp').textContent='✅ تكوبا';setTimeout(()=>S$('vcp').textContent='📋 كوبي',1500)};
S$('vgo').onclick=()=>{S$('ms').value=x.value.match(/[^.؟!]+[.؟!]*/g).map(t=>t.trim()).filter(Boolean).join('\n');tab('make')};
tab('vo');
})();
