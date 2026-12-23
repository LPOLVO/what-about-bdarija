(()=>{const sel=S$('f');for(const [n,file,w,sub] of PACK.fonts){new FontFace(n,`url(assets/pack/fonts/${file})`,{weight:String(w),...(sub==='arabic'?{unicodeRange:'U+0600-06FF,U+0750-077F,U+FB50-FDFF,U+FE70-FEFF'}:{})}).load().then(f=>{document.fonts.add(f);if(![...sel.options].some(o=>o.value===`"${n}"`)){const o=new Option(n,`"${n}"`);o.style.fontFamily=n;sel.add(o)}draw()}).catch(()=>{})}
const b=document.createElement('select');b.add(new Option('خلفية من المكتبة',''));PACK.bg.forEach(n=>b.add(new Option(n,n)));S$('bgc').parentNode.after(b);
b.onchange=()=>{if(!b.value){bgImg=null;return draw()}const i=new Image;i.onload=()=>{bgImg=i;draw()};i.src='assets/pack/bg/'+b.value};
S$('bgc').addEventListener('input',()=>{bgImg=null;b.value='';draw()});
const a=document.createElement('a');a.href='library.html';a.textContent='المكتبة: خلفيات، أصوات، overlays';S$('tabs').before(a)})();
