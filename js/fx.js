(() => {
  const make = (tag, props) => document.body.appendChild(Object.assign(document.createElement(tag), props));
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const get = k => { try { return sessionStorage.getItem(k); } catch { return null; } };
  const set = (k, v) => { try { sessionStorage.setItem(k, v); } catch {} };

  // الخلفية المتحركة
  const c = make("canvas", { id: "bg" }), g = c.getContext("2d");
  const size = () => { c.width = innerWidth; c.height = innerHeight; };
  size(); addEventListener("resize", size);
  const col = n => getComputedStyle(document.documentElement).getPropertyValue(n).trim();
  const crown = new Path2D("M-10 8L-12 -8L-5 -1L0 -11L5 -1L12 -8L10 8Z");
  const dots = Array.from({ length: 28 }, (_, i) => ({ x: Math.random(), y: Math.random(), r: Math.random() * 2 + 1, v: Math.random() * .0007 + .0002, crown: i % 9 === 0 }));
  let t = 0;
  let last = 0;
  (function draw(now = 0) {
    if (!still && now - last < 33) return requestAnimationFrame(draw);
    last = now;
    const w = c.width, h = c.height;
    g.clearRect(0, 0, w, h);
    t += .004;
    [[.2, .3, col("--p")], [.8, .7, col("--p")], [.5, .1, col("--y")]].forEach(([x, y, col], i) => {
      const px = w * (x + Math.sin(t + i * 3) * .2), py = h * (y + Math.cos(t * .8 + i) * .15);
      const glow = g.createRadialGradient(px, py, 0, px, py, w * .8);
      glow.addColorStop(0, col + (i === 2 ? "22" : "66")); glow.addColorStop(1, col + "00");
      g.fillStyle = glow; g.fillRect(0, 0, w, h);
    });
    dots.forEach(d => {
      d.y -= d.v; if (d.y < -.05) d.y = 1.05;
      g.save(); g.translate(d.x * w + Math.sin(t * 3 + d.r * 9) * 12, d.y * h);
      if (d.crown) { g.rotate(Math.sin(t * 4 + d.r) * .3); g.strokeStyle = col("--y") + "88"; g.lineWidth = 1.5; g.stroke(crown); }
      else { g.fillStyle = col("--s") + "99"; g.beginPath(); g.arc(0, 0, d.r, 0, 7); g.fill(); }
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
  const ios = /iP(hone|ad|od)/.test(navigator.userAgent) || (navigator.vendor || "").includes("Apple");
  const still5 = '<img class="reveal5" src="assets/animations/logo-static.webp" alt="What About Bdarija">';
  intro.innerHTML = `<i class="half l"></i><i class="half r"></i>${ios || still ? still5 : '<video class="reveal5" src="assets/animations/logo-intro.webm" autoplay muted playsinline aria-label="What About Bdarija"></video>'}
    <button class="btn" data-m="on">دخل بالموسيقى</button>
    <button class="btn ghost" data-m="off">دخل بلا صوت</button>`;
  intro.querySelector("video")?.addEventListener("error", e => e.target.outerHTML = still5);
  document.documentElement.style.overflow = "hidden";
  intro.onclick = e => {
    const m = e.target.dataset.m; if (!m) return;
    set("intro", "1"); set("music", m); if (m === "on") play();
    intro.classList.add("out"); document.documentElement.style.overflow = "";
    setTimeout(() => { intro.remove(); dispatchEvent(new Event("intro-done")); }, still ? 0 : 900);
  };
})();

(() => {
  const root = document.documentElement, themes = ["royal", "gold", "ocean"];
  let now = "royal"; try { now = localStorage.getItem("theme") || now; } catch {}
  root.dataset.theme = now;
  const b = Object.assign(document.createElement("button"), { id: "theme", type: "button", innerHTML: "<i></i>" });
  b.setAttribute("aria-label", "بدل اللون");
  b.onclick = () => { now = themes[(themes.indexOf(now) + 1) % 3]; root.dataset.theme = now; try { localStorage.setItem("theme", now); } catch {} };
  document.querySelector(".menu").before(b);
  const here = location.pathname.split("/").pop() || "index.html";
  document.body.insertAdjacentHTML("beforeend", '<div id="bar"></div><div id="dock">' + [["index", "الرئيسية"], ["skills", "المهارات"], ["reels", "الريلز"], ["offer", "العرض"], ["contact", "تواصل"]].map(([p, t]) => `<a href="${p}.html"${here === p + ".html" ? " aria-current=page" : ""}>${t}</a>`).join("") + "</div>");
  const bar = document.getElementById("bar");
  const progress = () => bar.style.width = scrollY / Math.max(1, root.scrollHeight - innerHeight) * 100 + "%";
  addEventListener("scroll", progress, { passive: true }); progress();
  const io = new IntersectionObserver(list => list.forEach(e => e.isIntersecting && (e.target.classList.add("seen"), io.unobserve(e.target))));
  document.querySelectorAll(".card, .panel, h2, .steps li").forEach(el => { el.classList.add("reveal"); io.observe(el); });
  document.querySelectorAll(".card").forEach(c => {
    c.onpointermove = e => { const r = c.getBoundingClientRect(); c.style.setProperty("--ry", ((e.clientX - r.left) / r.width - .5) * 14 + "deg"); c.style.setProperty("--rx", (.5 - (e.clientY - r.top) / r.height) * 14 + "deg"); };
    c.onpointerleave = () => { c.style.removeProperty("--rx"); c.style.removeProperty("--ry"); };
  });
  addEventListener("pointerdown", e => {
    const t = e.target.closest(".btn"); if (!t) return;
    const r = t.getBoundingClientRect(), s = document.createElement("span");
    s.className = "ripple"; s.style.left = e.clientX - r.left + "px"; s.style.top = e.clientY - r.top + "px";
    t.append(s); setTimeout(() => s.remove(), 600);
  });
})();
