/* =========================================================
   Loader — 검은 배경, 흰 사막 아이콘
   로딩 진행에 따라 사막 안이 흰색으로 차오르고, 다 차면 해가 뜬 뒤 사라짐
   runLoader({ skip, onReveal, onDone })
   ========================================================= */
window.runLoader = function ({ skip = false, onReveal, onDone }) {
  const root = document.getElementById('loader');
  const fillRect = document.getElementById('loaderFillRect');
  const sun = root.querySelector('.loader__sun');
  const meta = root.querySelector('.loader__meta');
  const countEl = document.getElementById('loaderCount');
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  let loaded = document.readyState === 'complete';
  window.addEventListener('load', () => { loaded = true; }, { once: true });

  if (skip) {
    root.remove();
    onReveal && onReveal(true);
    onDone && onDone();
    return;
  }

  const BASE = 140, FILL_H = 76;           // 사막 아랫변 y, 채워질 높이 (아이콘 좌표)
  const DUR = reduce ? 0.8 : 2.6;          // 차오르는 시간(초)
  const ease = (t) => 1 - Math.pow(1 - t, 2.2);
  const t0 = performance.now();

  gsap.set(sun, { opacity: 0, scale: 0.6, y: 8, transformOrigin: '50% 50%' });

  function setFill(k) {
    const h = FILL_H * k;
    fillRect.setAttribute('y', (BASE - h).toFixed(2));
    fillRect.setAttribute('height', (h + 1).toFixed(2));
  }

  function frame(now) {
    let p = Math.min((now - t0) / 1000 / DUR, 1);
    if (!loaded) p = Math.min(p, 0.99);
    countEl.textContent = Math.floor(p * 100);
    setFill(ease(p));
    if (p < 1) requestAnimationFrame(frame);
    else finish();
  }
  requestAnimationFrame(frame);

  function finish() {
    countEl.textContent = '100';
    setFill(1);
    gsap.timeline()
      .to(sun, { opacity: 1, scale: 1, y: 0, duration: 0.7, ease: 'power3.out' }, 0.1)   // 해가 떠오름
      .to(root, { opacity: 0, duration: 0.7, ease: 'power2.inOut' }, 1.0)
      .add(() => { onReveal && onReveal(); }, 1.25)
      .add(() => { root.remove(); onDone && onDone(); }, 1.7);
  }
};
