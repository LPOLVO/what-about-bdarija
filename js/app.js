// رابط Formspree
const FORM = CONFIG.form;
const $ = s => document.querySelector(s);
document.querySelectorAll("[data-save]").forEach(c => {
  try { c.checked = localStorage.getItem(c.dataset.save) === "1"; } catch {}
  c.onchange = () => { try { localStorage.setItem(c.dataset.save, c.checked ? "1" : "0"); } catch {} };
});
if ($("#script")) $("#script").oninput = e => $("#dur").textContent = Math.round((e.target.value.trim().split(/\s+/).filter(Boolean).length / 2.3)) + " ثانية تقريباً";
if ($("#gen")) $("#gen").onclick = () => {
  const t = $("#topic").value.trim() || "هاد الموضوع";
  $("#ideas").replaceChildren(...[`ما غاديش تيق شنو وقع ليا مع ${t}`, `3 حوايج خاصك تعرفهم على ${t}`, `علاش بزاف ديال الناس كيغلطو ف ${t}؟`, `قبل ما تجرب ${t}، سمع هادي`].map(x => Object.assign(document.createElement("li"), { textContent: x })));
};
if ($("#form")) $("#form").onsubmit = async e => {
  e.preventDefault();
  const f = e.target, out = $("#status");
  if (f._gotcha.value) return;
  if (!FORM) { out.textContent = "الرسالة ما تصيفطاتش. راسلنا فإنستغرام."; return; }
  out.textContent = "كنصيفطو...";
  try {
    const r = await fetch(FORM, { method: "POST", body: new FormData(f), headers: { Accept: "application/json" } });
    if (!r.ok) throw 0;
    f.reset(); out.textContent = "وصلاتنا الرسالة ديالك.";
  } catch { out.textContent = "وقع مشكل، عاود جرب."; }
};
