// All the movement on the page. Everything still works with animations turned off.
{
  const $ = (id) => document.getElementById(id);
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const hero = $("hero"), top = document.querySelector(".top"), make = $("make");
  const clamp = (n) => Math.min(1, Math.max(0, n)), part = (p, a, b) => clamp((p - a) / (b - a));

  // Things that rise into view
  const seen = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("in"); seen.unobserve(e.target); } }), { threshold: 0.15 });
  const watch = () => document.querySelectorAll(".rise,.item,.word").forEach((el) => {
    if (el.classList.contains("item")) el.style.setProperty("--n", [...el.parentNode.children].indexOf(el) % 3);
    seen.observe(el);
  });
  document.addEventListener("listed", watch); watch();

  const steps = [...document.querySelectorAll("#steps li")]; let step = -1;
  // Leaves go up, then the water goes up as well
  const L = [...$("lf").children], D = [...$("dr").children], T = [0.28, 0.42, 0.56, 0.7, 0.84, 0.95, 1], S = [-1, 1, -1, 1, -1, 1, 0.1];
  function scene(p) {
    const u = part(p, 0.3, 0.6), e = u * u * (3 - 2 * u), hx = (1 - e) * 120, top = -210 * (0.52 + e * 0.48), q = (t) => [2 * (1 - t) * t * (1 - e) * -10 + t * t * hx, 2 * (1 - t) * t * top * 1.15 + t * t * top * (0.5 + e * 0.5)]; const m = q(0.5), z = q(1); $("st").setAttribute("d", `M0 0Q${(1 - e) * -10} ${top * 1.15} ${z[0]} ${z[1]}`);
    L.forEach((g, i) => { const a = q(T[i]), up = S[i] * 58, dn = S[i] * 150; g.setAttribute("transform", `translate(${a[0]} ${a[1]}) rotate(${dn + (up - dn) * e + Math.sin(p * 30 + i) * 2}) scale(${0.95 - i * 0.05})`); g.firstChild.setAttribute("fill", e > 0.5 ? "#2f9e5b" : "#8aa85a"); });
    $("sm").setAttribute("d", p > 0.78 ? "M-10 104a10 9 0 1 0 20 0a10 9 0 1 0-20 0" : e > 0.6 ? "M-16 94q16 18 32 0" : "M-16 104q16-16 32 0");
    const c = Math.min(part(p, 0.2, 0.28), 1 - part(p, 0.97, 1) * 0), pour = p > 0.28 ? 1 : 0; $("cn").setAttribute("transform", `translate(${430 + (1 - c) * 260} ${130}) rotate(${-26 * part(p, 0.24, 0.3)})`);
    D.forEach((g, i) => { const k = ((p * 26 + i / 6) % 1 + 1) % 1; g.setAttribute("transform", `translate(${408 - k * 16} ${190 + k * k * 190})`); g.style.opacity = pour && k < 0.97 ? 1 : 0; });
    const f = part(p, 0.7, 0.97), y = 600 - f * 250, w = Math.sin(p * 40) * 10; $("wv").setAttribute("d", f ? `M0 ${y}Q75 ${y - 14 + w} 150 ${y}T300 ${y}T450 ${y}T600 ${y}V600H0Z` : ""); $("dk").setAttribute("transform", `translate(${-60 + part(p, 0.8, 1) * 210} ${y - 8}) rotate(${w * 0.6})`);
  }
  const AT = [0, 0.26, 0.5, 0.75]; // where each step starts, from 0 to 1
  function play(p) {
    scene(p);
    const n = AT.filter((a) => p >= a).length - 1;
    if (n !== step) { step = n; steps.forEach((s, i) => s.classList.toggle("on", i === n)); make.dataset.step = n; }
  }
  function scrolled() {
    if (!still) hero.style.setProperty("--p", clamp(scrollY / (hero.offsetHeight - innerHeight > 9 ? hero.offsetHeight - innerHeight : innerHeight)).toFixed(3));
    top.classList.toggle("solid", scrollY > hero.offsetHeight - 80);
    const r = make.getBoundingClientRect(); play(clamp(-r.top / (r.height - innerHeight)));
  }
  addEventListener("scroll", scrolled, { passive: true }); addEventListener("resize", scrolled); scrolled();

  // Small things follow the pointer a little
  if (!still) hero.addEventListener("pointermove", (e) => {
    hero.style.setProperty("--mx", (e.clientX / innerWidth - 0.5).toFixed(3));
    hero.style.setProperty("--my", (e.clientY / innerHeight - 0.5).toFixed(3));
  });

  // The product flies to the order
  document.addEventListener("added", ({ detail: img }) => {
    const open = $("open");
    open.classList.remove("bump"); void open.offsetWidth; open.classList.add("bump");
    if (still || !img) return;
    const a = img.getBoundingClientRect(), b = open.getBoundingClientRect(), f = img.cloneNode();
    f.className = "fly"; f.removeAttribute("loading");
    f.style.cssText = `left:${a.left}px;top:${a.top}px;width:${a.width}px;height:${a.height}px`;
    document.body.append(f);
    const dx = b.left + b.width / 2 - a.left - a.width / 2, dy = b.top + b.height / 2 - a.top - a.height / 2;
    f.animate([{ transform: "none" }, { transform: `translate(${dx * 0.5}px,${dy * 0.5 - 120}px) rotate(180deg) scale(.7)`, offset: 0.5 }, { transform: `translate(${dx}px,${dy}px) rotate(360deg) scale(.1)`, opacity: 0.4 }], { duration: 750, easing: "ease-in-out" }).onfinish = () => f.remove();
  });
}
