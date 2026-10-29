/* 작은 원형 커서 — 마우스가 있는 기기에서만 켜짐 (터치 기기는 기본 동작) */
(() => {
  if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;
  const el = document.querySelector('.cursor');
  if (!el) return;
  const label = el.querySelector('.cursor__label');
  document.documentElement.classList.add('has-cursor');

  let x = -100, y = -100, tx = -100, ty = -100, seen = false;

  window.addEventListener('pointermove', (e) => {
    tx = e.clientX; ty = e.clientY;
    if (!seen) { x = tx; y = ty; seen = true; el.style.opacity = 1; }
  }, { passive: true });

  document.addEventListener('mouseout', (e) => { if (!e.relatedTarget) el.style.opacity = 0; });
  document.addEventListener('mouseover', () => { if (seen) el.style.opacity = 1; });
  // 원 크기는 그대로, 인터랙션 요소 위에서만 원 아래에 안내 글자 표시
  // data-cursor="텍스트" 가 있으면 그 글자, 일반 링크/버튼은 'Click'
  let hovered = null;
  function update() {
    if (!hovered) { el.classList.remove('has-label'); return; }
    const text = hovered.dataset.cursor || 'Click';
    if (label.textContent !== text) label.textContent = text;
    el.classList.add('has-label');
  }
  document.addEventListener('pointerover', (e) => {
    hovered = e.target.closest('[data-cursor], a, button');
    update();
  });
  // 클릭 후 글자가 바뀌는 요소(예: Menu ↔ Close) 반영
  window.addEventListener('click', () => requestAnimationFrame(update));

  (function loop() {
    x += (tx - x) * 0.17;
    y += (ty - y) * 0.17;
    el.style.transform = `translate3d(${x}px, ${y}px, 0)`;
    requestAnimationFrame(loop);
  })();
})();
