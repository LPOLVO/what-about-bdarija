(() => {
  const make = (tag, props) => document.body.appendChild(Object.assign(document.createElement(tag), props));
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const get = k => { try { return sessionStorage.getItem(k); } catch { return null; } };
  const set = (k, v) => { try { sessionStorage.setItem(k, v); } catch {} };

  // الخلفية المتحركة
  const c = make("canvas", { id: "bg" }), g = c.getContext("2d");
  const size = () => { c.width = innerWidth; c.height = innerHeight; };
  size(); addEventListener("resize", size);
  const crown = new Path2D("M-10 8L-12 -8L-5 -1L0 -11L5 -1L12 -8L10 8Z");
  const dots = Array.from({ length: 55 }, (_, i) => ({ x: Math.random(), y: Math.random(), r: Math.random() * 2 + 1, v: Math.random() * .0007 + .0002, crown: i % 9 === 0 }));
  let t = 0;
  (function draw() {
    const w = c.width, h = c.height;
    g.clearRect(0, 0, w, h);
    t += .004;
    [[.2, .3, "#8b2be2"], [.8, .7, "#9c31d5"]].forEach(([x, y, col], i) => {
      const px = w * (x + Math.sin(t + i * 3) * .2), py = h * (y + Math.cos(t * .8 + i) * .15);
      const glow = g.createRadialGradient(px, py, 0, px, py, w * .8);
      glow.addColorStop(0, col + "55"); glow.addColorStop(1, col + "00");
      g.fillStyle = glow; g.fillRect(0, 0, w, h);
    });
    dots.forEach(d => {
      d.y -= d.v; if (d.y < -.05) d.y = 1.05;
      g.save(); g.translate(d.x * w + Math.sin(t * 3 + d.r * 9) * 12, d.y * h);
      if (d.crown) { g.rotate(Math.sin(t * 4 + d.r) * .3); g.strokeStyle = "#ffd21f77"; g.lineWidth = 1.5; g.stroke(crown); }
      else { g.fillStyle = "#d9b3ff99"; g.beginPath(); g.arc(0, 0, d.r, 0, 7); g.fill(); }
      g.restore();
    });
    if (!still) requestAnimationFrame(draw);
  })();

  // الموسيقى (الصوت منقص ف الملف براسو)
  const music = new Audio("assets/audio/music.mp3");
  music.loop = true; music.preload = "none";
  const btn = make("button", { id: "sound", type: "button" });
  const label = () => { btn.textContent = music.paused ? "شعل الموسيقى" : "حبس الموسيقى"; };
  const play = () => {
    const at = +get("time") || 0;
    if (at && !music.currentTime) music.addEventListener("loadedmetadata", () => { music.currentTime = at; }, { once: true });
    return music.play().catch(() => {});
  };
  btn.onclick = () => { if (music.paused) { set("music", "on"); play(); } else { set("music", "off"); music.pause(); } };
  music.onplay = music.onpause = label; label();
  addEventListener("pagehide", () => music.currentTime && set("time", music.currentTime));
  if (get("music") === "on") play().then(() => {
    if (music.paused) addEventListener("pointerdown", e => e.target !== btn && get("music") === "on" && play(), { once: true });
  });

  // الانترو
  if (get("intro")) return;
  const intro = make("div", { id: "intro" });
  intro.innerHTML = `<div class="rings"><i></i><i></i><i></i></div>
    <svg viewBox="0 0 120 70" aria-hidden="true"><path pathLength="1" d="M15 62L6 12l32 24L60 5l22 31 32-24-9 50Z"/></svg>
    <img src="assets/brand/mascot.webp" alt="What About Bdarija">
    <p>طوّر المهارات ديالك</p>
    <button class="btn" data-m="on">دخل بالموسيقى</button>
    <button class="btn ghost" data-m="off">دخل بلا صوت</button>`;
  document.documentElement.style.overflow = "hidden";
  intro.onclick = e => {
    const m = e.target.dataset.m; if (!m) return;
    set("intro", "1"); set("music", m); if (m === "on") play();
    intro.classList.add("out"); document.documentElement.style.overflow = "";
    setTimeout(() => { intro.remove(); dispatchEvent(new Event("intro-done")); }, still ? 0 : 900);
  };
})();
