(() => {
  const q = s => document.querySelector(s);
  const url = (n, m) => `https://wa.me/${n.replace(/\D/g, "")}?text=${encodeURIComponent(m)}`;
  document.querySelectorAll("[data-wa]").forEach(a => a.href = url(CONFIG.whatsapp1, a.dataset.wa));
  if (CONFIG.whatsapp2 && q("#second")) q("#second").innerHTML = `<a class="btn ghost" href="${url(CONFIG.whatsapp2, "سلام")}">الرقم الثاني</a>`;
  q("#year").textContent = new Date().getFullYear();
  const here = location.pathname.split("/").pop() || "index.html";
  document.querySelectorAll("nav a").forEach(a => a.getAttribute("href") === here && a.setAttribute("aria-current", "page"));
  q(".menu").onclick = e => e.currentTarget.setAttribute("aria-expanded", q("nav").classList.toggle("open"));
  if (q(".price")) q(".price").textContent = CONFIG.price + " درهم";
  if (q("#count") && CONFIG.offerEnds) {
    const tick = () => {
      const s = Math.floor((new Date(CONFIG.offerEnds) - Date.now()) / 1000);
      q("#count").textContent = s > 0 ? `باقي ${Math.floor(s / 86400)} يوم و ${Math.floor(s / 3600) % 24} ساعة و ${Math.floor(s / 60) % 60} دقيقة` : "العرض سالا.";
    };
    tick(); setInterval(tick, 30000);
  }

  const card = x => `<rect x="${x}" y="30" width="50" height="70" rx="10"/><path d="M${x + 12} 75h26M${x + 12} 87h18"/><circle cx="${x + 25}" cy="52" r="10"/>`;
  const STEPS = [
    ["مرحبا بيك فـ What About Bdarija!", "غادي نوريك بسرعة كيفاش تستافد من الموقع وتكتاشف المهارات اللي كاينة فيه.", '<image href="assets/brand/mascot.webp" x="30" width="160" height="130"/>'],
    ["اكتاشف المهارات", "هنا غادي تلقى المهارات والخدمات اللي نقدروا نعرفوك عليها.", card(20) + card(85) + card(150)],
    ["عرف التفاصيل", "ضغط على أي مهارة باش تعرف شنو كتقدم وشنو ممكن تتعلم.", '<rect class="grow" x="40" y="20" width="140" height="95" rx="14"/><path d="M60 50h100M60 70h80M60 90h90"/>'],
    ["شوف العروض", "تقدر تشوف العروض المتاحة والتفاصيل ديال كل واحد.", '<path d="M45 30h85l45 40-45 40H45Z"/><circle cx="140" cy="70" r="8"/><path d="M65 60h45M65 82h30"/>'],
    ["بغيتي تسولنا؟", "ضغط على زر WhatsApp وتواصل معانا مباشرة.", '<path d="M110 20a50 50 0 0 0-43 75l-7 27 27-7a50 50 0 1 0 23-95ZM92 50c-3 20 20 43 40 40l3-10-13-6-6 6c-8-3-14-9-17-17l6-6-6-13Z"/>'],
    ["يلا نبداو!", "دابا ولات عندك فكرة على الموقع. اكتاشف المهارات واختار اللي مناسب ليك.", '<circle cx="110" cy="70" r="50"/><path d="M85 70l18 18 34-36"/>']
  ];
  const d = document.createElement("dialog");
  d.className = "tour"; document.body.append(d);
  const done = () => { try { localStorage.setItem("tour", "1"); } catch {} };
  d.addEventListener("close", done);
  let i = 0;
  function show() {
    const [t, x, art] = STEPS[i], last = i === STEPS.length - 1;
    d.innerHTML = `<progress max="6" value="${i + 1}"></progress><svg viewBox="0 0 220 140">${art}</svg><h2>${t}</h2><p>${x}</p>
      <button class="btn" data-a="next">${last ? "بدا الاكتشاف" : "التالي"}</button>
      ${i ? '<button class="btn ghost" data-a="prev">السابق</button>' : ""} <button class="skip" data-a="skip">تخطى</button>`;
  }
  d.onclick = e => {
    const a = e.target.dataset.a;
    if (!a) return;
    if (a === "skip" || (a === "next" && i === STEPS.length - 1)) return d.close();
    i += a === "next" ? 1 : -1; show();
  };
  const start = () => { i = 0; show(); d.showModal(); };
  q("#tour").onclick = start;
  let seen; try { seen = localStorage.getItem("tour"); } catch {}
  if (!seen) document.getElementById("intro") || !sessionStorage.getItem("intro") ? addEventListener("intro-done", start, { once: true }) : start();
})();
