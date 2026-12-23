(() => {
  const $ = id => document.getElementById(id), c = $("ed"), g = c.getContext("2d");
  let layers = [], sel = null, past = [], future = [];
  const snap = () => ({ w: c.width, h: c.height, layers: layers.map(l => ({ ...l })) });
  const save = () => { past.push(snap()); if (past.length > 40) past.shift(); future = []; };
  const load = s => { c.width = s.w; c.height = s.h; layers = s.layers.map(l => ({ ...l })); sel = null; draw(); };
  function box(l) {
    if (l.img) return [l.img.width * l.s, l.img.height * l.s];
    g.font = `900 ${120 * l.s}px "${l.font}"`;
    return [g.measureText(l.text).width, 160 * l.s];
  }
  function draw(clean) {
    g.clearRect(0, 0, c.width, c.height);
    layers.forEach(l => {
      const [w, h] = box(l);
      g.save(); g.translate(l.x, l.y); g.rotate(l.r * Math.PI / 180); g.scale(l.f, 1);
      if (l.img) {
        g.filter = `brightness(${l.br}%) contrast(${l.ct}%) saturate(${l.sa}%) blur(${l.bl}px)`;
        g.drawImage(l.img, -w / 2, -h / 2, w, h);
      } else {
        g.textAlign = "center"; g.textBaseline = "middle"; g.direction = /[\u0600-\u06ff]/.test(l.text) ? "rtl" : "ltr";
        if (l.glow) { g.shadowColor = "#b026ff"; g.shadowBlur = 40; }
        if (l.line) { g.lineWidth = 16 * l.s; g.lineJoin = "round"; g.strokeStyle = "#000"; g.strokeText(l.text, 0, 0); }
        g.fillStyle = l.color; g.fillText(l.text, 0, 0);
      }
      if (l === sel && !clean) { g.filter = "none"; g.shadowBlur = 0; g.setLineDash([16, 10]); g.lineWidth = 4; g.strokeStyle = "#ffd21f"; g.strokeRect(-w / 2, -h / 2, w, h); }
      g.restore();
    });
  }
  const add = o => { save(); sel = { x: c.width / 2, y: c.height / 2, s: 1, r: 0, f: 1, br: 100, ct: 100, sa: 100, bl: 0, ...o }; layers.push(sel); sync(); draw(); };
  const addImage = (src, part) => { const img = new Image(); img.onload = () => add({ img, s: Math.min(c.width * part / img.width, c.height * part / img.height) }); img.src = src; };
  function sync() {
    if (!sel) return;
    $("sc").value = Math.round(sel.s * 100); $("rot").value = sel.r;
    if (!sel.img) { $("val").value = sel.text; $("color").value = sel.color; $("font").value = sel.font; $("glow").checked = sel.glow; $("line").checked = sel.line; }
    else ["br", "ct", "sa", "bl"].forEach(k => $(k).value = sel[k]);
  }
  const bind = (id, key, get = e => +e.value) => {
    $(id).addEventListener("pointerdown", () => sel && save());
    $(id).oninput = () => { if (sel) { sel[key] = get($(id)); draw(); } };
  };
  bind("sc", "s", e => e.value / 100); bind("rot", "r");
  ["br", "ct", "sa", "bl"].forEach(k => bind(k, k));
  bind("val", "text", e => e.value); bind("color", "color", e => e.value); bind("glow", "glow", e => e.checked); bind("line", "line", e => e.checked);
  bind("font", "font", e => { document.fonts.load(`900 40px "${e.value}"`, "ا").then(() => draw()); return e.value; });
  $("text").onclick = () => add({ text: $("val").value || "كتب هنا", color: $("color").value, font: $("font").value, glow: $("glow").checked, line: $("line").checked });
  $("up").onchange = e => { const f = e.target.files[0]; if (f) addImage(URL.createObjectURL(f), 1); e.target.value = ""; };
  $("tray").onclick = e => e.target.src && addImage(e.target.src, .5);
  $("size").onchange = e => {
    let v = e.target.value;
    if (v === "custom") v = prompt("العرض x الطول", "1000x1000") || "";
    const [w, h] = v.split("x").map(Number);
    if (w >= 50 && h >= 50 && w <= 4096 && h <= 4096) { save(); c.width = w; c.height = h; draw(); }
  };
  let drag = null;
  const point = e => { const r = c.getBoundingClientRect(); return [(e.clientX - r.left) * c.width / r.width, (e.clientY - r.top) * c.height / r.height]; };
  c.onpointerdown = e => {
    const [x, y] = point(e);
    sel = [...layers].reverse().find(l => { const [w, h] = box(l); return Math.abs(x - l.x) < w / 2 && Math.abs(y - l.y) < h / 2; }) || null;
    if (sel) { save(); drag = [x - sel.x, y - sel.y]; c.setPointerCapture(e.pointerId); }
    sync(); draw();
  };
  c.onpointermove = e => { if (drag && sel) { const [x, y] = point(e); sel.x = x - drag[0]; sel.y = y - drag[1]; draw(); } };
  c.onpointerup = c.onpointercancel = () => drag = null;
  const act = fn => () => { if (!sel) return; save(); fn(layers.indexOf(sel)); draw(); };
  $("del").onclick = act(i => { layers.splice(i, 1); sel = null; });
  $("dup").onclick = act(() => { sel = { ...sel, x: sel.x + 40, y: sel.y + 40 }; layers.push(sel); });
  $("flip").onclick = act(() => sel.f *= -1);
  $("up1").onclick = act(i => i < layers.length - 1 && layers.splice(i + 1, 0, ...layers.splice(i, 1)));
  $("down").onclick = act(i => i > 0 && layers.splice(i - 1, 0, ...layers.splice(i, 1)));
  $("undo").onclick = () => { if (past.length) { future.push(snap()); load(past.pop()); } };
  $("redo").onclick = () => { if (future.length) { past.push(snap()); load(future.pop()); } };
  const download = (type, ext) => {
    draw(true);
    const out = document.createElement("canvas"); out.width = c.width; out.height = c.height;
    const o = out.getContext("2d");
    if (ext === "jpg") { o.fillStyle = "#fff"; o.fillRect(0, 0, out.width, out.height); }
    o.drawImage(c, 0, 0); draw();
    out.toBlob(b => { const a = Object.assign(document.createElement("a"), { href: URL.createObjectURL(b), download: "bdarija." + ext }); a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1000); }, type, .92);
  };
  $("png").onclick = () => download("image/png", "png");
  $("jpg").onclick = () => download("image/jpeg", "jpg");

  const STEPS = [["s1", "زيد تصويرة وختار المقاس."], ["s2", "زيد كتابة، بدل الخط واللون."], ["s3", "بدل الضو والألوان ديال التصويرة المختارة."], ["s4", "رتب الطبقات، نسخ أو مسح."], ["s5", "حمّل الخدمة ديالك."]];
  function tour(i = 0) {
    document.querySelector(".tip")?.remove();
    document.querySelector(".spot")?.classList.remove("spot");
    if (i < 0 || i >= STEPS.length) { try { localStorage.setItem("edtour", "1"); } catch {} return; }
    const el = $(STEPS[i][0]); el.classList.add("spot"); el.scrollIntoView({ block: "center" });
    const tip = document.body.appendChild(Object.assign(document.createElement("div"), { className: "tip" }));
    tip.innerHTML = `<p>${i + 1} / ${STEPS.length}: ${STEPS[i][1]}</p><button class="btn">التالي</button> <button class="btn ghost">السابق</button> <button class="skip">تخطى</button>`;
    const [next, prev, skip] = tip.querySelectorAll("button");
    next.onclick = () => tour(i + 1); prev.onclick = () => tour(Math.max(0, i - 1)); skip.onclick = () => tour(-1);
  }
  $("help").onclick = () => tour();
  c.width = c.height = 1080; draw();
  let seen; try { seen = localStorage.getItem("edtour"); } catch {}
  if (!seen) tour();
})();
