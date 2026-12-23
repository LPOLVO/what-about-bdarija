(() => {
  const $ = id => document.getElementById(id), c = $("cv"), g = c.getContext("2d");
  let pic = new Image();
  pic.src = "assets/brand/mascot.webp";
  function lines(text, max) {
    const out = [""];
    text.split(" ").forEach(w => {
      const test = (out.at(-1) + " " + w).trim();
      if (g.measureText(test).width > max && out.at(-1)) out.push(w); else out[out.length - 1] = test;
    });
    return out;
  }
  function draw() {
    const bg = g.createLinearGradient(0, 0, 0, 1920);
    bg.addColorStop(0, $("col").value); bg.addColorStop(.75, "#080510");
    g.fillStyle = bg; g.fillRect(0, 0, 1080, 1920);
    if (pic.width) {
      const k = Math.min(960 / pic.width, 950 / pic.height);
      g.drawImage(pic, 540 - pic.width * k / 2, 1320 - pic.height * k / 2, pic.width * k, pic.height * k);
    }
    g.direction = "rtl"; g.textAlign = "center"; g.lineJoin = "round";
    g.font = "130px Lalezar, sans-serif"; g.lineWidth = 22; g.strokeStyle = "#000";
    const rows = lines($("t1").value, 940).slice(0, 4);
    rows.forEach((row, i) => { g.fillStyle = i % 2 ? "#ffd21f" : "#fff"; g.strokeText(row, 540, 260 + i * 160, 960); g.fillText(row, 540, 260 + i * 160, 960); });
    g.font = "70px Lalezar, sans-serif"; g.fillStyle = "#ffd21f"; g.strokeText($("t2").value, 540, 1850, 960); g.fillText($("t2").value, 540, 1850, 960);
  }
  ["t1", "t2", "col"].forEach(id => $(id).oninput = draw);
  $("pic").onchange = e => {
    const file = e.target.files[0]; if (!file) return;
    pic = new Image(); pic.onload = draw; pic.src = URL.createObjectURL(file);
  };
  $("save").onclick = () => c.toBlob(blob => {
    const a = Object.assign(document.createElement("a"), { href: URL.createObjectURL(blob), download: "ghilaf.png" });
    a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  });
  pic.onload = draw; draw();
  document.fonts.load("130px Lalezar", "ا").then(draw);
})();
