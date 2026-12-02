/* =========================================================
   서브페이지 인터랙션
   - 농업: 뒤집히는 카드   - 산업: 비교 슬라이더   - 생활: 탭 메뉴
   ========================================================= */
(() => {
  const qsa = (s, r = document) => [...r.querySelectorAll(s)];
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* 스크롤하면 섹션이 은은하게 떠오름 */
  const io = new IntersectionObserver((entries) => {
    entries.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); } });
  }, { threshold: 0.15 });
  qsa('.reveal').forEach((el) => io.observe(el));

  /* ---------- 뒤집히는 카드 ---------- */
  qsa('.flip').forEach((card) => {
    card.addEventListener('click', () => {
      const on = card.classList.toggle('is-flipped');
      card.setAttribute('aria-pressed', on);
    });
  });

  /* ---------- 비교 슬라이더 ---------- */
  qsa('.compare').forEach((box) => {
    const handle = box.querySelector('.compare__handle');
    let pos = 50, dragging = false;
    const set = (p) => {
      pos = Math.max(4, Math.min(96, p));
      box.style.setProperty('--pos', pos + '%');
      handle.setAttribute('aria-valuenow', Math.round(pos));
    };
    const fromEvent = (e) => {
      const r = box.getBoundingClientRect();
      set(((e.clientX - r.left) / r.width) * 100);
    };
    box.addEventListener('pointerdown', (e) => { dragging = true; box.setPointerCapture(e.pointerId); fromEvent(e); });
    box.addEventListener('pointermove', (e) => { if (dragging) fromEvent(e); });
    box.addEventListener('pointerup', () => { dragging = false; });
    box.addEventListener('pointercancel', () => { dragging = false; });
    handle.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowLeft') { e.preventDefault(); set(pos - 5); }
      if (e.key === 'ArrowRight') { e.preventDefault(); set(pos + 5); }
    });

    // 처음 보일 때 막대가 살짝 좌우로 움직여 끌 수 있다는 걸 알려줌
    if (reduce) return;
    const hint = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      hint.disconnect();
      const keys = [50, 42, 58, 50];
      let i = 0, t0 = null;
      const step = (now) => {
        if (dragging) return;
        if (t0 === null) t0 = now;
        const k = Math.min(1, (now - t0) / 700);
        const ease = 0.5 - Math.cos(k * Math.PI) / 2;
        set(keys[i] + (keys[i + 1] - keys[i]) * ease);
        if (k >= 1) { i++; t0 = null; if (i >= keys.length - 1) return; }
        requestAnimationFrame(step);
      };
      setTimeout(() => requestAnimationFrame(step), 600);
    }, { threshold: 0.6 });
    hint.observe(box);
  });

  /* ---------- 탭 메뉴 ---------- */
  qsa('[role="tablist"]').forEach((list) => {
    const tabs = qsa('[role="tab"]', list);
    const select = (tab) => {
      tabs.forEach((t) => {
        const on = t === tab;
        t.setAttribute('aria-selected', on);
        t.tabIndex = on ? 0 : -1;
        const panel = document.getElementById(t.getAttribute('aria-controls'));
        panel.hidden = !on;
        panel.classList.remove('is-in');
        if (on) { void panel.offsetWidth; panel.classList.add('is-in'); }   // 내용이 다시 떠오르도록
      });
    };
    tabs.forEach((tab, i) => {
      tab.addEventListener('click', () => select(tab));
      tab.addEventListener('keydown', (e) => {
        const d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
        if (!d) return;
        e.preventDefault();
        const next = tabs[(i + d + tabs.length) % tabs.length];
        next.focus();
        select(next);
      });
    });
  });
})();
