// حركة مستمرة خفيفة على كل القوالب (ما بتمنعش الضغط على أي حاجة)
(() => {
  const page = location.pathname.split("/").pop().replace(".html", "");
  // [النوع، الألوان، العدد]
  const T = { "wedding-preview": ["fall", ["#fff", "#f7d9d9", "#f3e3b5"], 22], "templates-preview": ["rise", ["#FBC94F", "#F2705A", "#8FA3E8", "#fff"], 24],
    sea: ["rise", ["#bfefff", "#fff"], 26], tower: ["rise", ["#ffce6b", "#ff9d3c"], 24], "tower-hero": ["rise", ["#ffce6b", "#ff9d3c"], 24],
    nile: ["fall", ["#ffb3c1", "#ff8fa3", "#fff1d6"], 22], "nile-hero": ["fall", ["#ffb3c1", "#ff8fa3", "#fff1d6"], 22], midnight: ["rise", ["#ffe08a", "#c9b8ff"], 28],
    "eng-velvet": ["rise", ["#ffd98a"], 22], "eng-sea": ["rise", ["#ffd9a8", "#fff"], 20], "grad-arch": ["fall", ["#fff", "#f6e7c8", "#d9b777"], 18], "grad-mirror": ["rise", ["#f0c766"], 24] }[page];
  if (!T) return;
  const [kind, colors, n] = T, rnd = Math.random, layer = document.createElement("div");
  layer.setAttribute("aria-hidden", "true");
  layer.style.cssText = "position:fixed;inset:0;overflow:hidden;pointer-events:none;z-index:8";
  document.body.append(layer);
  for (let i = 0; i < n; i++) {
    const p = document.createElement("i"), fall = kind === "fall", w = 4 + rnd() * (fall ? 9 : 7), c = colors[i % colors.length], d = 6000 + rnd() * 8000;
    p.style.cssText = `position:absolute;left:${rnd() * 100}%;top:0;width:${w}px;height:${fall ? w * .8 : w}px;` +
      (fall ? `background:${c};border-radius:100% 25% 100% 45%` : `background:radial-gradient(${c} 30%,transparent 72%);border-radius:50%`);
    layer.append(p);
    const x = rnd() * 80 - 40, a = fall ? "-8vh" : "106vh", z = fall ? "108vh" : "-8vh";
    p.animate([{ transform: `translate(0,${a}) rotate(0)`, opacity: .9 }, { transform: `translate(${x}px,50vh) rotate(${fall ? 260 : 0}deg)`, opacity: fall ? .9 : 1 }, { transform: `translate(0,${z}) rotate(${fall ? 520 : 0}deg)`, opacity: .2 }],
      { duration: d, delay: -rnd() * d, iterations: Infinity });
  }
  // الرسمة الكبيرة والخلفية تتحرك كمان
  const done = new WeakSet();
  const bob = () => document.querySelectorAll("svg").forEach(s => {
    if (done.has(s) || s.getBoundingClientRect().width < 120) return;
    done.add(s); s.animate([{ translate: "0 -7px", rotate: "-2deg" }, { translate: "0 7px", rotate: "2deg" }], { duration: 2200, iterations: Infinity, direction: "alternate", easing: "ease-in-out" });
  });
  bob(); setInterval(bob, 800);
  const scene = document.getElementById("scene");
  if (scene || page.startsWith("grad")) (scene || document.getElementById("bg"))?.animate([{ scale: "1" }, { scale: "1.08" }], { duration: 6000, delay: 6000, iterations: Infinity, direction: "alternate", easing: "ease-in-out" });
})();
