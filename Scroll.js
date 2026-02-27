/* ============================================
   scroll.js — Scroll-driven animation logic
   
   What this file does:
   - Loads the car SVG from car.svg into the page
   - Plays entry animation (car slides in on load)
   - On scroll: moves car right, reveals headline,
     then reveals each stat one by one
   ============================================ */

/* ── Helper functions ── */

// Clamp v between lo and hi
function clamp(v, lo, hi) {
  return Math.max(lo, Math.min(hi, v));
}

// Map v from input range [inLo, inHi] to output range [outLo, outHi], clamped
function mapRange(v, inLo, inHi, outLo, outHi) {
  const t = clamp((v - inLo) / (inHi - inLo), 0, 1);
  return outLo + t * (outHi - outLo);
}

/* ── DOM refs ── */
const hero     = document.getElementById('hero');
const carLayer = document.getElementById('car-layer');
const welcome  = document.getElementById('welcome-line');
const itzfizz  = document.getElementById('itzfizz-line');
const statsRow = document.getElementById('stats-row');
const stats    = [
  document.getElementById('s1'),
  document.getElementById('s2'),
  document.getElementById('s3'),
  document.getElementById('s4'),
];

/* ── Load car SVG inline from car.svg ──
   We fetch and inject it so JavaScript can
   access the wheel spoke groups inside the SVG */
fetch('car.svg')
  .then(res => res.text())
  .then(svgText => {
    carLayer.innerHTML = svgText;

    // Now SVG is in DOM, grab spoke groups for wheel spin
    const rearSpokes  = document.getElementById('rear-spokes');
    const frontSpokes = document.getElementById('front-spokes');

    // ── Entry animation: car slides in from left ──
    gsap.fromTo(
      carLayer,
      { x: -900 },
      { x: 0, duration: 1.4, ease: 'power2.out', delay: 0.3 }
    );

    /* ── Scroll handler ── */
    let wheelAngle = 0;
    let prevP      = 0;

    function onScroll() {
      const scrollableHeight = hero.offsetHeight - window.innerHeight;
      // p = 0 at top of section, 1 at bottom
      const p = clamp(window.scrollY / scrollableHeight, 0, 1);

      // ── 1. Car drives right (scroll 0% → 35%) ──
      const carX = mapRange(p, 0, 0.35, 0, window.innerWidth * 0.9);
      carLayer.style.transform = `translate(calc(-50% + ${carX}px), -50%)`;

      // ── 2. "WELCOME TO" fades + slides up (scroll 10% → 35%) ──
      welcome.style.opacity   = mapRange(p, 0.10, 0.35, 0, 1);
      welcome.style.transform = `translateY(${mapRange(p, 0.10, 0.35, 30, 0)}px)`;

      // ── 3. "ITZFIZZ" fades + slides up, slightly later (scroll 20% → 45%) ──
      itzfizz.style.opacity   = mapRange(p, 0.20, 0.45, 0, 1);
      itzfizz.style.transform = `translateY(${mapRange(p, 0.20, 0.45, 40, 0)}px)`;

      // ── 4. Stats appear one by one (scroll 50% → 95%) ──
      const statStarts = [0.50, 0.60, 0.70, 0.80];
      const statEnds   = [0.65, 0.75, 0.85, 0.95];

      stats.forEach((el, i) => {
        el.style.opacity   = mapRange(p, statStarts[i], statEnds[i], 0, 1);
        el.style.transform = `translateY(${mapRange(p, statStarts[i], statEnds[i], 22, 0)}px)`;
      });

      // Show the stats container once we reach 48%
      statsRow.style.opacity = p > 0.48 ? '1' : '0';

      // ── 5. Wheel spin (proportional to how much car moved) ──
      const delta = Math.abs(p - prevP);
      wheelAngle += delta * 600;
      if (rearSpokes)  rearSpokes.setAttribute('transform',  `rotate(${wheelAngle})`);
      if (frontSpokes) frontSpokes.setAttribute('transform', `rotate(${wheelAngle})`);

      prevP = p;
    }

    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll(); // run once to set initial state
  });