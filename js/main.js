/* =========================================================
   Moroccan White Gold — scroll interactions
   GSAP + ScrollTrigger + Lenis
   ========================================================= */
(() => {
  gsap.registerPlugin(ScrollTrigger);

  const qs = (s, r = document) => r.querySelector(s);
  const qsa = (s, r = document) => [...r.querySelectorAll(s)];
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const isMobile = () => window.innerWidth < 768;
  const SITE = window.SITE;

  if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
  let startHash = location.hash;
  // 브라우저 뒤로가기로 돌아온 경우에도 서브페이지로 떠났던 자리(#uses)로 복귀
  try {
    const nav = performance.getEntriesByType('navigation')[0];
    const back = sessionStorage.getItem('returnTo');
    if (!startHash && back && nav && nav.type === 'back_forward') startHash = back;
    sessionStorage.removeItem('returnTo');
  } catch (e) { /* 저장소 사용 불가 시 무시 */ }
  // 브라우저 기본 앵커 이동을 막고, 준비가 끝난 뒤 직접 이동
  if (startHash) history.replaceState(null, '', location.pathname + location.search);
  window.scrollTo(0, 0);

  // 이미 로드 실패한 이미지도 자리표시로
  qsa('img').forEach((img) => { if (img.complete && img.naturalWidth === 0 && img.getAttribute('src')) img.classList.add('is-missing'); });

  /* ---------- Smooth scroll ---------- */
  const lenis = new Lenis({ lerp: 0.06, smoothWheel: true });
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add((t) => lenis.raf(t * 1000));
  gsap.ticker.lagSmoothing(0);
  lenis.stop();
  window.lenis = lenis;

  const scrollToEl = (el, opts = {}) => lenis.scrollTo(el, { duration: 1.6, easing: (t) => 1 - Math.pow(1 - t, 4), ...opts });

  /* ---------- helpers ---------- */
  function splitChars(el) {
    const text = el.textContent;
    el.textContent = '';
    return [...text].map((c) => {
      const s = document.createElement('span');
      s.className = 'ch';
      s.textContent = c === ' ' ? ' ' : c;
      s.setAttribute('aria-hidden', 'true');
      el.appendChild(s);
      return s;
    });
  }

  /* =======================================================
     1. HERO
     ======================================================= */
  let heroVisible = true;
  const hero = qs('#home');
  const heroLogo = qs('#heroLogo');
  const heroTitle = qs('.hero__title');
  const fine = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  let molecule = null;

  function setupHero() {
    const lines = qsa('.hero__headline .line__in');
    const hls = qsa('.hl__bg');
    gsap.set(heroTitle, { xPercent: -50, yPercent: -50 });
    gsap.set(lines, { yPercent: 115 });
    gsap.set(hls, { scaleX: 0 });

    // 시작 상태: 상단 가운데 작은 로고
    const start = () => {
      const w = heroLogo.offsetWidth, h = heroLogo.offsetHeight;
      const cx = heroLogo.offsetLeft + w / 2, cy = heroLogo.offsetTop + h / 2;
      const small = Math.max(96, Math.min(200, window.innerWidth * 0.12));
      return { x: window.innerWidth / 2 - cx, y: window.innerHeight * (isMobile() ? 0.26 : 0.3) - cy, scale: small / w };
    };

    let landed = false;
    const tl = gsap.timeline({
      defaults: { ease: 'none' },
      scrollTrigger: {
        trigger: hero,
        start: 'top top',
        end: () => '+=' + window.innerHeight * 1.6,
        pin: true,
        scrub: reduce ? true : 1.4,
        invalidateOnRefresh: true,
        onUpdate: (self) => {
          // 로고가 자리에 도착하면 분자가 한 번 진동
          if (self.progress > 0.5 && !landed) { landed = true; molecule && molecule.pulse(0.15); }
          if (self.progress < 0.4) landed = false;
        }
      }
    });
    tl.fromTo(heroLogo,
      { x: () => start().x, y: () => start().y, scale: () => start().scale, rotation: 0 },
      { x: 0, y: 0, scale: 1, rotation: -3, ease: 'sine.inOut', duration: 0.55 }, 0)
      .fromTo(heroTitle, { y: 0, opacity: 1 }, { y: -40, opacity: 0, duration: 0.16 }, 0)
      .to(lines, { yPercent: 0, duration: 0.3, stagger: 0.09, ease: 'sine.out' }, 0.42)
      .to(hls, { scaleX: 1, duration: 0.12, stagger: 0.05, ease: 'power2.out' }, 0.72)
      .to({}, { duration: 0.14 });

    // 메인이 화면에 보일 때만 분자/모래 애니메이션 실행
    new IntersectionObserver(([e]) => { heroVisible = e.isIntersecting; }).observe(hero);
  }

  /* 살아 있는 분자: 원자가 마우스 쪽으로 끌려가며 결합이 늘어나고, 놓으면 탄성 있게 돌아옴.
     평소엔 분자 진동처럼 미세하게 흔들리고, 클릭/탭하면 움찔거리면서 진동 */
  function setupMolecule() {
    const g = qs('#heroMol');
    const svg = g.ownerSVGElement;
    const NS = 'http://www.w3.org/2000/svg';
    const VB = { x: 540, y: 120, w: 860, h: 820 };
    // [x, y, 반지름, 결합 굵기] — index.html의 #mol 과 같은 값
    const nodes = [
      [960, 580, 168, 0], [680, 235, 64, 78], [1268, 393, 66, 84], [676, 818, 88, 118], [1152, 855, 44, 52]
    ].map(([x, y, r, w], i) => ({ x, y, r, w, ox: 0, oy: 0, vx: 0, vy: 0, ph: i * 1.7 + Math.random() }));
    const center = nodes[0];

    const bonds = nodes.slice(1).map((n) => {
      const l = document.createElementNS(NS, 'line');
      l.setAttribute('stroke-width', n.w);
      g.appendChild(l);
      return l;
    });
    const atoms = nodes.map((n) => {
      const c = document.createElementNS(NS, 'circle');
      c.setAttribute('r', n.r);
      g.appendChild(c);
      return c;
    });

    let mx = null, my = null;
    window.addEventListener('pointermove', (e) => { mx = e.clientX; my = e.clientY; }, { passive: true });
    document.addEventListener('mouseleave', () => { mx = null; });

    function pulse(power = 1) {
      nodes.forEach((n, i) => {
        if (i === 0) { n.vx += (Math.random() - 0.5) * 20 * power; n.vy += (Math.random() - 0.5) * 20 * power; return; }
        const dx = n.x - center.x, dy = n.y - center.y, d = Math.hypot(dx, dy);
        n.vx += (dx / d) * 45 * power;
        n.vy += (dy / d) * 45 * power;
      });
    }
    heroLogo.addEventListener('pointerdown', () => pulse(0.25));   // 클릭 시 진동 세기

    function render() {
      nodes.forEach((n, i) => {
        atoms[i].setAttribute('cx', (n.x + n.ox).toFixed(1));
        atoms[i].setAttribute('cy', (n.y + n.oy).toFixed(1));
      });
      bonds.forEach((l, i) => {
        const n = nodes[i + 1];
        l.setAttribute('x1', (center.x + center.ox).toFixed(1));
        l.setAttribute('y1', (center.y + center.oy).toFixed(1));
        l.setAttribute('x2', (n.x + n.ox).toFixed(1));
        l.setAttribute('y2', (n.y + n.oy).toFixed(1));
      });
    }
    render();

    if (!reduce) {
      gsap.ticker.add(() => {
        if (!heroVisible) return;
        const t = performance.now() / 1000;
        let px = null, py = null;
        if (fine && mx !== null) {
          const r = svg.getBoundingClientRect();
          px = VB.x + ((mx - r.left) / r.width) * VB.w;
          py = VB.y + ((my - r.top) / r.height) * VB.h;
        }
        nodes.forEach((n, i) => {
          // 분자 진동
          let tx = Math.sin(t * 0.9 + n.ph) * 4;
          let ty = Math.cos(t * 0.7 + n.ph * 1.3) * 4;
          // 마우스 쪽으로 끌림
          if (px !== null) {
            const dx = px - n.x, dy = py - n.y, d = Math.hypot(dx, dy) || 1;
            let inf = Math.max(0, 1 - d / 700);
            inf *= inf;
            const reach = Math.min(d, 200) * inf * (i === 0 ? 0.12 : 0.5);
            tx += (dx / d) * reach;
            ty += (dy / d) * reach;
          }
          n.vx += (tx - n.ox) * 0.04;
          n.vy += (ty - n.oy) * 0.04;
          n.vx *= 0.85;
          n.vy *= 0.85;
          n.ox += n.vx;
          n.oy += n.vy;
        });
        render();
      });
    }
    return { pulse };
  }

  /* 사막 바람: 고운 모래 알갱이가 흘러가고, 마우스를 움직이면 그 주변에 돌풍이 일어남 */
  function setupDust() {
    if (reduce) return;
    const cv = qs('.hero__dust');
    const ctx = cv.getContext('2d');
    let W, H, dpr;
    const resize = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      W = hero.clientWidth; H = hero.clientHeight;
      cv.width = W * dpr; cv.height = H * dpr;
    };
    resize();
    window.addEventListener('resize', resize);

    const N = isMobile() ? 50 : 110;
    const grains = Array.from({ length: N }, () => ({
      x: Math.random() * W, y: Math.random() * H,
      vx: 0, vy: 0,
      r: 0.5 + Math.random() * 1.3,
      a: 0.06 + Math.random() * 0.18,
      depth: 0.4 + Math.random() * 0.9,
      ph: Math.random() * 10
    }));

    let mx = -9999, my = -9999, mvx = 0, mvy = 0, lx = null, ly = null;
    window.addEventListener('pointermove', (e) => {
      const r = hero.getBoundingClientRect();
      mx = e.clientX - r.left; my = e.clientY - r.top;
      if (lx !== null) { mvx = e.clientX - lx; mvy = e.clientY - ly; }
      lx = e.clientX; ly = e.clientY;
    }, { passive: true });

    let last = performance.now();
    gsap.ticker.add(() => {
      const now = performance.now();
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      if (!heroVisible) return;
      const t = now / 1000;
      const wind = 10 + Math.sin(t * 0.25) * 6;          // 바람 세기 천천히 변하게
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, W, H);
      ctx.fillStyle = '#000';
      for (const g of grains) {
        const dx = g.x - mx, dy = g.y - my, d = Math.hypot(dx, dy);
        if (d < 150) {
          const f = 1 - d / 150;
          g.vx += mvx * 1.2 * f + (dx / (d || 1)) * 14 * f;
          g.vy += mvy * 1.2 * f + (dy / (d || 1)) * 14 * f;
        }
        g.vx += (wind * g.depth - g.vx) * 0.03;
        g.vy += (Math.sin(t * 0.8 + g.ph) * 5 - g.vy) * 0.03;
        g.x += g.vx * dt;
        g.y += g.vy * dt;
        if (g.x > W + 10) g.x = -10; else if (g.x < -10) g.x = W + 10;
        if (g.y > H + 10) g.y = -10; else if (g.y < -10) g.y = H + 10;
        ctx.globalAlpha = g.a;
        ctx.beginPath();
        ctx.arc(g.x, g.y, g.r, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
      mvx *= 0.8; mvy *= 0.8;
    });
  }

  /* =======================================================
     2. INTRO — 검은 박스가 커지며 화면을 덮고, 하얗게 바래며 다음으로
     ======================================================= */
  function setupIntro() {
    const sec = qs('#intro');
    const card = qs('.intro__card');
    const media = qs('.intro__media');
    const chars = splitChars(qs('.intro__word'));
    const numEl = qs('#introNum');
    const stat = qs('.intro__stat');
    const copy = qsa('.intro__copy p');
    const white = qs('.intro__white');
    const num = { v: 0 };

    gsap.set(card, { xPercent: -50, yPercent: -50 });
    gsap.set(chars, { yPercent: 110 });
    gsap.set([stat, ...copy], { opacity: 0, y: 30 });

    const tl = gsap.timeline({
      defaults: { ease: 'none' },
      scrollTrigger: {
        trigger: sec,
        start: 'top top',
        end: () => '+=' + window.innerHeight * 2.8,
        pin: true,
        scrub: reduce ? true : 1.4,
        invalidateOnRefresh: true
      }
    });
    // 처음엔 아무것도 없는 흰 화면 → 스크롤하면 가운데에서 검은 네모가 확 커지며 화면을 덮음
    tl.fromTo(card,
      { width: 0, height: 0, borderRadius: 24 },
      { width: () => window.innerWidth, height: () => window.innerHeight, borderRadius: 0, duration: 0.6, ease: 'power3.in' }, 0)
      .fromTo(media, { scale: 1.15 }, { scale: 1, duration: 0.9, ease: 'sine.out' }, 0)
      .to(chars, { yPercent: 0, duration: 0.4, stagger: 0.045, ease: 'sine.out' }, 0.65)
      .to(stat, { opacity: 1, y: 0, duration: 0.3 }, 0.75)
      .to(num, { v: 70, duration: 0.5, ease: 'power2.out', onUpdate: () => { numEl.textContent = Math.round(num.v); } }, 0.75)
      .to(copy, { opacity: 1, y: 0, duration: 0.3, stagger: 0.1 }, 0.85)
      .to({}, { duration: 0.35 })
      // 검정 → 흰색으로 천천히 전환
      .to(white, { opacity: 1, duration: 0.9, ease: 'power1.inOut' }, 1.55)
      .set(card, { visibility: 'hidden' }, 2.46);   // 완전히 흰색이 되면 검은 박스 가장자리가 비치지 않게
  }

  /* =======================================================
     2-1. MOROCCO — 사진 띠 슬라이더 (와이프 전환) + 유리 물방울 돋보기
     ======================================================= */
  function setupMorocco() {
    const data = SITE.morocco;
    const sec = qs('#morocco');
    const stage = qs('.mslider__stage', sec);
    const bubblesEl = qs('.mslider__bubbles', sec);
    const n = data.length;
    let active = 0, busy = false;

    const lines = (html) => html.split(/<br\s*\/?>/i)
      .map((t, l) => `<span class="ml"><span class="ml__in" data-l="${l}">${t.trim() || '&nbsp;'}</span></span>`).join('');
    // 줄 순서대로 시간차 (원본과 물방울 속 복사본이 같은 박자로 움직이도록)
    const byLine = (gap) => (i, el) => +el.dataset.l * gap + (el.closest('.mtext__body') ? gap * 2 : 0);

    // 사진과 문구를 모두 무대(stage)에 만들어 두고, 지금 슬라이드만 보이게 함
    stage.innerHTML =
      data.map((d, i) => {
        // fit: 'contain' → 사진을 자르지 않고 전체를 보여줌 (남는 양옆은 bg 색으로 채움)
        const box = d.fit === 'contain' ? ` style="background:${d.bg || '#000'}"` : '';
        // 전체 표시일 땐 사진 좌우 끝을 살짝 흐리게 해서 바탕색과 경계가 안 보이게
        const fade = 'linear-gradient(90deg,transparent 0%,#000 14%,#000 86%,transparent 100%)';
        const img = d.fit ? ` style="object-fit:${d.fit};${d.fit === 'contain' ? `-webkit-mask-image:${fade};mask-image:${fade};` : ''}"` : '';
        return `<div class="mslide" data-i="${i}"><div class="media" data-ph="${d.image}"${box}><img src="${d.image}" alt="${d.alt || ''}" draggable="false"${img}></div></div>`;
      }).join('') +
      '<div class="mslider__shade"></div>' +
      data.map((d, i) => `<div class="mtext" data-i="${i}"><p class="mtext__top">${lines(d.top)}</p><p class="mtext__body">${lines(d.body)}</p></div>`).join('');

    // 물방울 만들기: 각 물방울 안에 무대 복사본을 넣고 확대 → 돋보기
    const fine = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
    const COUNT = isMobile() ? 4 : 7;
    const MAG = 1.3;
    const bubbles = Array.from({ length: COUNT }, (_, k) => {
      const el = document.createElement('div');
      el.className = 'bubble';
      const lens = document.createElement('div');
      lens.className = 'bubble__lens';
      const copy = stage.cloneNode(true);
      copy.removeAttribute('data-cursor');
      copy.setAttribute('aria-hidden', 'true');
      copy.querySelectorAll('img').forEach((im) => { im.alt = ''; });
      lens.appendChild(copy);
      const glass = document.createElement('div');
      glass.className = 'bubble__glass';
      el.append(lens, glass);
      bubblesEl.appendChild(el);
      const big = k < 3;   // 큰 물방울 몇 개 + 작은 물방울 여러 개
      return { el, copy, r: big ? 20 + Math.random() * 16 : 6 + Math.random() * 10, x: 0, y: 0, vx: 0, vy: 0, ph: Math.random() * 10 };
    });

    // 처음 상태: 0번 슬라이드만 보이기 (원본 + 물방울 속 복사본 모두)
    const all = (sel) => qsa(sel, sec);
    function show(i) {
      all('.mslide').forEach((m) => { const on = +m.dataset.i === i; m.style.zIndex = on ? 2 : 0; m.style.visibility = on ? 'visible' : 'hidden'; });
      all('.mtext').forEach((t) => { t.style.visibility = +t.dataset.i === i ? 'visible' : 'hidden'; });
    }
    show(0);

    function go(next, dir) {
      if (busy) return;
      next = (next + n) % n;
      if (next === active) return;
      busy = true;
      const prev = active;
      active = next;
      const inMedia = all(`.mslide[data-i="${next}"]`);
      const inImg = all(`.mslide[data-i="${next}"] img`);
      const outLines = all(`.mtext[data-i="${prev}"] .ml__in`);
      const inText = all(`.mtext[data-i="${next}"]`);
      const inLines = all(`.mtext[data-i="${next}"] .ml__in`);
      const D = reduce ? 0.01 : 1;

      all('.mslide').forEach((m) => { m.style.zIndex = +m.dataset.i === prev ? 1 : 0; });
      inMedia.forEach((m) => { m.style.zIndex = 2; m.style.visibility = 'visible'; });

      // 사진: 화살표 방향에서 커튼처럼 덮으며 들어옴, 안쪽 사진은 살짝 반대로
      gsap.fromTo(inMedia,
        { clipPath: dir > 0 ? 'inset(0% 0% 0% 100%)' : 'inset(0% 100% 0% 0%)' },
        { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.6 * D, ease: 'power2.inOut' });
      gsap.fromTo(inImg, { xPercent: dir * 2, scale: 1.05 }, { xPercent: 0, scale: 1, duration: 2 * D, ease: 'sine.out' });

      // 문구: 이전 줄들이 은은하게 사라지고, 새 줄들이 한 줄씩 천천히 떠오름
      gsap.to(outLines, { opacity: 0, y: -8, duration: 0.6 * D, stagger: byLine(0.03 * D), ease: 'sine.in' });
      inText.forEach((t) => { t.style.visibility = 'visible'; });
      gsap.fromTo(inLines, { opacity: 0, y: 12 }, {
        opacity: 1, y: 0, duration: 1.1 * D, stagger: byLine(0.08 * D), ease: 'sine.out', delay: 0.6 * D,
        onComplete: () => { show(next); gsap.set(outLines, { opacity: 1, y: 0 }); busy = false; }
      });
    }

    // 드래그/스와이프로 넘기기 (끄는 동안 사진이 손을 살짝 따라옴), 키보드 ← →
    let downX = null;
    const curImgs = () => all(`.mslide[data-i="${active}"] img`);
    stage.addEventListener('pointerdown', (e) => { if (!busy) downX = e.clientX; });
    window.addEventListener('pointermove', (e) => {
      if (downX === null) return;
      gsap.set(curImgs(), { x: (e.clientX - downX) * 0.12 });
    });
    window.addEventListener('pointerup', (e) => {
      if (downX === null) return;
      const dx = e.clientX - downX;
      downX = null;
      gsap.to(curImgs(), { x: 0, duration: 0.8, ease: 'power2.out' });
      if (Math.abs(dx) > 50) dx < 0 ? go(active + 1, 1) : go(active - 1, -1);
    });
    let inView = false, visible = false;
    new IntersectionObserver(([e]) => { inView = e.intersectionRatio > 0.5; }, { threshold: [0, 0.5, 1] }).observe(stage);
    new IntersectionObserver(([e]) => { visible = e.isIntersecting; }).observe(sec);
    document.addEventListener('keydown', (e) => {
      if (!inView || modalOpen() || document.body.classList.contains('nav-open')) return;
      if (e.key === 'ArrowRight') go(active + 1, 1);
      if (e.key === 'ArrowLeft') go(active - 1, -1);
    });

    // 물방울 크기/위치 초기화
    let W = 0, H = 0;
    function size() {
      W = stage.clientWidth; H = stage.clientHeight;
      bubbles.forEach((b, k) => {
        b.copy.style.width = W + 'px';
        b.copy.style.height = H + 'px';
        b.el.style.width = b.el.style.height = b.r * 2 + 'px';
        b.el.style.fontSize = b.r / 2 + 'px';     // 유리 그림자 크기를 물방울 크기에 맞춤
        if (!b.x) {
          // 처음엔 위쪽 문구 근처에 많이 모여 있도록
          b.x = W * (0.3 + Math.random() * 0.4);
          b.y = k % 3 === 0 ? H * (0.2 + Math.random() * 0.7) : H * Math.random() * 0.28;
        }
      });
    }
    size();
    window.addEventListener('resize', size);

    let mx = null, my = null;
    window.addEventListener('pointermove', (e) => {
      const r = stage.getBoundingClientRect();
      mx = e.clientX - r.left; my = e.clientY - r.top;
    }, { passive: true });

    function place(b) {
      b.el.style.transform = `translate3d(${(b.x - b.r).toFixed(1)}px, ${(b.y - b.r).toFixed(1)}px, 0)`;
      // 물방울 중심 아래 장면을 MAG배 확대해서 보여줌
      b.copy.style.transform = `translate(${(b.r - b.x * MAG).toFixed(1)}px, ${(b.r - b.y * MAG).toFixed(1)}px) scale(${MAG})`;
    }
    bubbles.forEach(place);

    if (reduce) return;
    let last = performance.now();
    gsap.ticker.add(() => {
      const now = performance.now();
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      if (!visible) return;                    // 이 섹션이 보일 때만 동작
      const t = now / 1000;
      for (const b of bubbles) {
        // 천천히 떠다님 (작은 물방울이 조금 더 빠름)
        const sp = 7 + (30 - b.r) * 0.3;
        b.vx += (Math.cos(t * 0.23 + b.ph) * sp - b.vx) * 0.02;
        b.vy += (Math.sin(t * 0.31 + b.ph * 1.7) * sp * 0.6 - b.vy) * 0.02;
        // 마우스가 가까이 오면 살짝 밀려남
        if (fine && mx !== null) {
          const dx = b.x - mx, dy = b.y - my, d = Math.hypot(dx, dy) || 1;
          const reach = b.r + 90;
          if (d < reach) {
            const f = (1 - d / reach) * 140;
            b.vx += (dx / d) * f * dt * 6;
            b.vy += (dy / d) * f * dt * 6;
          }
        }
        b.vx *= 0.985; b.vy *= 0.985;
        b.x += b.vx * dt;
        b.y += b.vy * dt;
        // 사진 띠 안에서 튕김 (위쪽은 살짝 걸쳐도 됨)
        if (b.x < b.r) { b.x = b.r; b.vx = Math.abs(b.vx); }
        if (b.x > W - b.r) { b.x = W - b.r; b.vx = -Math.abs(b.vx); }
        if (b.y < -b.r * 0.5) { b.y = -b.r * 0.5; b.vy = Math.abs(b.vy); }
        if (b.y > H - b.r) { b.y = H - b.r; b.vy = -Math.abs(b.vy); }
        place(b);
      }
    });
  }

  /* =======================================================
     3. RESOURCE — 카드뉴스 캐러셀 (흐림 → 선명)
     ======================================================= */
  function setupCarousel() {
    const data = SITE.resource;
    const root = qs('#carousel');
    const track = qs('.carousel__track', root);
    const dotsEl = qs('.carousel__dots');
    const desc = qs('.carousel__desc');
    const n = data.length;
    let active = 0;

    const cards = data.map((d, i) => {
      const el = document.createElement('div');
      el.className = 'c-card';
      el.innerHTML = `<div class="media" data-ph="${d.image}"><img src="${d.image}" alt="${d.alt || ''}" draggable="false"></div>`;
      el.addEventListener('click', () => { if (!dragged && i !== active) go(i); });
      track.appendChild(el);
      return el;
    });
    const dots = data.map((d, i) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.setAttribute('role', 'tab');
      b.setAttribute('aria-label', `Slide ${i + 1}`);
      b.addEventListener('click', () => go(i));
      dotsEl.appendChild(b);
      return b;
    });

    function geom() {
      const cw = root.clientHeight / 0.625;
      const sw = cw * 0.36, sh = cw * 0.51;
      const off = cw / 2 + cw * 0.12 + sw / 2;
      return { cw, ch: root.clientHeight, sw, sh, off };
    }
    function rel(i) {
      let k = i - active;
      if (k > n / 2) k -= n;
      if (k < -n / 2) k += n;
      return k;
    }
    function layout(animate) {
      const g = geom();
      cards.forEach((el, i) => {
        const k = rel(i), a = Math.abs(k);
        const p = a === 0
          ? { x: 0, width: g.cw, height: g.ch, borderRadius: 40, filter: 'blur(0px)', opacity: 1, zIndex: 3 }
          : a === 1
            ? { x: k * g.off, width: g.sw, height: g.sh, borderRadius: 4, filter: 'blur(5px)', opacity: 0.9, zIndex: 2 }
            : { x: Math.sign(k) * g.off * 1.8, width: g.sw * 0.8, height: g.sh * 0.8, borderRadius: 4, filter: 'blur(12px)', opacity: 0, zIndex: 1 };
        el.dataset.cursor = k === 1 ? 'Next' : k === -1 ? 'Prev' : 'Drag';
        el.setAttribute('aria-hidden', a !== 0);
        if (animate) gsap.to(el, { ...p, duration: reduce ? 0.01 : 1.4, ease: 'power2.inOut', overwrite: true });
        else gsap.set(el, { ...p, xPercent: -50, yPercent: -50 });
      });
      dots.forEach((b, i) => b.setAttribute('aria-selected', i === active));
    }
    function setDesc(i, instant) {
      const html = data[i].text;
      if (instant) { desc.innerHTML = html; return; }
      gsap.to(desc, {
        opacity: 0, y: -12, duration: 0.25, ease: 'power2.in', overwrite: true,
        onComplete: () => {
          desc.innerHTML = html;
          gsap.fromTo(desc, { opacity: 0, y: 8 }, { opacity: 1, y: 0, duration: 0.9, ease: 'sine.out' });
        }
      });
    }
    function go(i) {
      i = (i + n) % n;
      if (i === active) return;
      const dir = rel(i) > 0 ? 1 : -1;
      active = i;
      layout(true);
      setDesc(i);
      // 새 가운데 카드 안쪽 사진은 반대 방향에서 미끄러지며 안착 (패럴랙스)
      const img = cards[i].querySelector('img');
      if (img && !reduce) gsap.fromTo(img, { xPercent: dir * 2, scale: 1.05 }, { xPercent: 0, scale: 1, duration: 1.8, ease: 'sine.out' });
    }

    layout(false);
    setDesc(0, true);
    window.addEventListener('resize', () => layout(false));

    // 드래그 / 스와이프
    let downX = null, dragged = false;
    root.addEventListener('pointerdown', (e) => { downX = e.clientX; dragged = false; });
    window.addEventListener('pointermove', (e) => {
      if (downX === null) return;
      const dx = e.clientX - downX;
      if (Math.abs(dx) > 6) dragged = true;
      gsap.set(track, { x: dx * 0.25 });
    });
    window.addEventListener('pointerup', (e) => {
      if (downX === null) return;
      const dx = e.clientX - downX;
      downX = null;
      gsap.to(track, { x: 0, duration: 0.6, ease: 'power3.out' });
      if (Math.abs(dx) > 50) go(active + (dx < 0 ? 1 : -1));
      setTimeout(() => { dragged = false; }, 0);
    });

    // 키보드 ← →
    let inView = false;
    new IntersectionObserver(([e]) => { inView = e.isIntersecting; }, { threshold: 0.5 }).observe(root);
    document.addEventListener('keydown', (e) => {
      if (!inView || modalOpen()) return;
      if (e.key === 'ArrowRight') go(active + 1);
      if (e.key === 'ArrowLeft') go(active - 1);
    });
  }

  /* =======================================================
     4. PROCESS — 채굴 과정 4단계 (스크롤 + 클릭)
     ======================================================= */
  const ICONS = {
    // 채굴: 곡괭이
    mining: '<svg viewBox="0 0 48 48"><g transform="rotate(-35 24 24)"><path pathLength="1" d="M8 17 Q24 6 40 17"/><path pathLength="1" d="M24 11.5 V42"/></g><path pathLength="1" d="M8 42 H40"/></svg>',
    // 정제: 깔때기 + 물방울
    refining: '<svg viewBox="0 0 48 48"><path pathLength="1" d="M8 8 H40 L28 22 V34 L20 38 V22 Z"/><path pathLength="1" d="M36 31 C36 31 32 36 32 38.5 A4 4 0 0 0 40 38.5 C40 36 36 31 36 31 Z"/></svg>',
    // 이송: 컨베이어 벨트
    transport: '<svg viewBox="0 0 48 48"><rect pathLength="1" x="4" y="28" width="40" height="10" rx="5"/><circle pathLength="1" cx="10" cy="33" r="2"/><circle pathLength="1" cx="38" cy="33" r="2"/><rect pathLength="1" x="11" y="18" width="10" height="10" rx="1"/><rect pathLength="1" x="25" y="21" width="8" height="7" rx="1"/></svg>',
    // 가공: 공장
    processing: '<svg viewBox="0 0 48 48"><path pathLength="1" d="M5 42 V22 L15 28 V22 L25 28 V22 L35 28 V8 H42 V42 Z"/><path pathLength="1" d="M12 35 H16 M21 35 H25 M30 35 H34"/><path pathLength="1" d="M36 5 Q39 2 42 4"/></svg>'
  };
  const STEP_POS = [0, 0.27, 0.54, 0.81];

  function setupProcess() {
    const steps = SITE.process;
    const pin = qs('.process__pin');
    const mediaWrap = qs('.process__media');
    const iconEl = qs('.process__icon');
    const nameEl = qs('.process__name');
    const descEl = qs('.process__desc');
    const more = qs('.process__more');
    const timeline = qs('.timeline');
    const list = qs('.timeline__steps');

    const medias = steps.map((s, i) => {
      const m = document.createElement('div');
      m.className = 'media media--dark';
      m.dataset.ph = s.image;
      m.innerHTML = `<img src="${s.image}" alt="${s.name}">`;
      m.style.zIndex = i === 0 ? 2 : 0;
      mediaWrap.appendChild(m);
      return m;
    });
    const items = steps.map((s, i) => {
      const li = document.createElement('li');
      li.style.setProperty('--pos', STEP_POS[i]);
      li.innerHTML = `<button type="button" data-cursor="Step ${i + 1}"><b>0${i + 1}.</b><span>${s.name}</span></button>`;
      li.querySelector('button').addEventListener('click', () => gotoStep(i));
      list.appendChild(li);
      return li;
    });

    let current = -1, z = 3;
    function setStep(i, instant) {
      if (i === current) return;
      current = i;
      const s = steps[i];

      // 사진: 오른쪽에서 열리듯 교체
      const m = medias[i];
      m.style.zIndex = ++z;
      if (!instant && !reduce) {
        gsap.fromTo(m, { clipPath: 'inset(0% 0% 0% 100%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 0.9, ease: 'expo.inOut', overwrite: true });
        const img = m.querySelector('img');
        if (img) gsap.fromTo(img, { scale: 1.25 }, { scale: 1, duration: 1.2, ease: 'expo.out' });
      }

      // 글
      const fill = () => {
        nameEl.innerHTML = `<small>${s.ko}</small>${s.name}`;
        descEl.textContent = s.text;
      };
      if (instant) fill();
      else {
        gsap.to([nameEl, descEl], {
          opacity: 0, y: -10, duration: 0.2, overwrite: true,
          onComplete: () => { fill(); gsap.fromTo([nameEl, descEl], { opacity: 0, y: 14 }, { opacity: 1, y: 0, duration: 0.55, stagger: 0.06, ease: 'power3.out' }); }
        });
      }

      // 아이콘: 선이 그려지며 교체
      iconEl.innerHTML = ICONS[s.icon] || '';
      const paths = qsa('[pathLength]', iconEl);
      gsap.fromTo(paths, { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: instant || reduce ? 0.01 : 1.1, stagger: 0.09, ease: 'power2.inOut' });

      // 타임라인 점 이동
      gsap.to(timeline, { '--p': STEP_POS[i], duration: instant ? 0 : 0.9, ease: 'expo.inOut', overwrite: true });
      items.forEach((li, j) => li.classList.toggle('is-active', j === i));
      more.classList.toggle('is-on', i === steps.length - 1);
    }
    setStep(0, true);

    const st = ScrollTrigger.create({
      trigger: pin,
      start: 'top top',
      end: () => '+=' + window.innerHeight * (isMobile() ? 2 : 2.6),
      pin: true,
      invalidateOnRefresh: true,
      onUpdate: (self) => setStep(Math.min(steps.length - 1, Math.floor(self.progress * steps.length)))
    });
    function gotoStep(i) {
      const y = st.start + ((i + 0.5) / steps.length) * (st.end - st.start);
      lenis.scrollTo(y, { duration: 1.2 });
    }
    more.addEventListener('click', (e) => { e.preventDefault(); scrollToEl(qs('#processing')); });

    // 배경: 흰색 → 검정 (채굴) → 흰색 (갤러리)
    gsap.fromTo(document.body, { backgroundColor: '#ffffff' }, {
      backgroundColor: '#000000', ease: 'none', immediateRender: false,
      scrollTrigger: { trigger: '.process__lead', start: 'top 60%', end: 'bottom 35%', scrub: true }
    });
    gsap.to('.process__ghost', {
      opacity: 0, ease: 'none',
      scrollTrigger: { trigger: '.process__lead', start: 'top 30%', end: 'bottom 35%', scrub: true }
    });
  }

  /* =======================================================
     5. GALLERY — 가공 과정 (가로 흐름 + 모달)
     ======================================================= */
  let modalApi = null;
  const modalOpen = () => modalApi && modalApi.isOpen();

  function setupGallery() {
    const data = SITE.processing;
    const strip = qs('.gallery__strip');
    data.forEach((d, i) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'gallery__item';
      b.dataset.cursor = 'View';
      b.setAttribute('aria-label', `0${i + 1}. ${d.title}`);
      b.innerHTML = `<span class="media" data-ph="${d.image}"><img src="${d.image}" alt=""></span>
        <span class="gallery__num">0${i + 1}</span><span class="gallery__name">${d.title}</span>`;
      b.addEventListener('click', () => modalApi.open(i, b));
      strip.appendChild(b);
    });

    // 갤러리 직전: 검정 → 흰색
    gsap.fromTo(document.body, { backgroundColor: '#000000' }, {
      backgroundColor: '#ffffff', ease: 'none', immediateRender: false,
      scrollTrigger: { trigger: '#processing', start: 'top 85%', end: 'top 25%', scrub: true }
    });

    const mm = gsap.matchMedia();
    mm.add('(min-width: 768px)', () => {
      const dist = () => Math.max(0, strip.scrollWidth - window.innerWidth);
      const tl = gsap.timeline({
        defaults: { ease: 'none' },
        scrollTrigger: {
          trigger: '.gallery__pin',
          start: 'top top',
          end: () => '+=' + Math.max(window.innerHeight, dist() * 1.3),
          pin: true,
          scrub: reduce ? true : 1.4,
          invalidateOnRefresh: true
        }
      });
      tl.to(strip, { x: () => -dist() }, 0)
        .to('.gallery__word--top', { x: () => window.innerWidth * 0.35 }, 0)
        .to('.gallery__word--bottom', { x: () => -window.innerWidth * 0.35 }, 0);
    });

    modalApi = setupModal(data);
  }

  function setupModal(data) {
    const modal = qs('#modal');
    const panel = qs('.modal__panel', modal);
    const img = qs('.modal__media img', modal);
    const mediaBox = qs('.modal__media', modal);
    const count = qs('.modal__count', modal);
    const title = qs('.modal__title', modal);
    const desc = qs('.modal__desc', modal);
    let idx = 0, open = false, returnFocus = null;

    function fill(i) {
      const d = data[i];
      idx = i;
      img.classList.remove('is-missing');
      img.src = d.image;
      mediaBox.dataset.ph = d.image;
      count.textContent = `Processing  ${String(i + 1).padStart(2, '0')} / ${String(data.length).padStart(2, '0')}`;
      title.textContent = d.title;
      desc.textContent = d.text;
    }
    function show(i, from) {
      fill(i);
      returnFocus = from || document.activeElement;
      modal.hidden = false;
      open = true;
      lenis.stop();
      gsap.fromTo('.modal__backdrop', { opacity: 0 }, { opacity: 1, duration: 0.4 });
      gsap.fromTo(panel, { y: 16, opacity: 0, scale: 0.99 }, { y: 0, opacity: 1, scale: 1, duration: 0.9, ease: 'power2.out' });
      qs('.modal__close', modal).focus({ preventScroll: true });
    }
    function hide() {
      if (!open) return;
      open = false;
      gsap.to('.modal__backdrop', { opacity: 0, duration: 0.3 });
      gsap.to(panel, {
        y: 30, opacity: 0, duration: 0.35, ease: 'power2.in',
        onComplete: () => { modal.hidden = true; lenis.start(); returnFocus && returnFocus.focus({ preventScroll: true }); }
      });
    }
    function step(dir) {
      const next = (idx + dir + data.length) % data.length;
      gsap.to([mediaBox, count, title, desc], {
        opacity: 0, x: -20 * dir, duration: 0.2, stagger: 0.03,
        onComplete: () => { fill(next); gsap.fromTo([mediaBox, count, title, desc], { opacity: 0, x: 10 * dir }, { opacity: 1, x: 0, duration: 0.8, stagger: 0.06, ease: 'sine.out' }); }
      });
    }

    qsa('[data-close]', modal).forEach((b) => b.addEventListener('click', hide));
    qs('.modal__prev', modal).addEventListener('click', () => step(-1));
    qs('.modal__next', modal).addEventListener('click', () => step(1));
    document.addEventListener('keydown', (e) => {
      if (!open) return;
      if (e.key === 'Escape') hide();
      if (e.key === 'ArrowRight') step(1);
      if (e.key === 'ArrowLeft') step(-1);
    });
    return { open: show, isOpen: () => open };
  }

  /* =======================================================
     6. USES — 원형 카드 → 서브페이지
     ======================================================= */
  function setupUses() {
    gsap.from('.uses__title, .uses__sub', {
      opacity: 0, y: 16, duration: 1.4, stagger: 0.15, ease: 'sine.out',
      scrollTrigger: { trigger: '.uses', start: 'top 70%' }
    });
    gsap.from('.use-card', {
      opacity: 0, scale: 0.94, duration: 1.6, stagger: 0.18, ease: 'power2.out',
      scrollTrigger: { trigger: '.uses__list', start: 'top 80%' }
    });

    qsa('.use-card').forEach((card) => {
      card.addEventListener('click', (e) => {
        try { sessionStorage.setItem('returnTo', '#uses'); } catch (err) { /* 무시 */ }
        if (reduce || e.metaKey || e.ctrlKey) return;
        e.preventDefault();
        const r = card.getBoundingClientRect();
        const c = document.createElement('div');
        c.className = 'page-wipe';
        Object.assign(c.style, { left: r.left + 'px', top: r.top + 'px', width: r.width + 'px', height: r.height + 'px' });
        document.body.appendChild(c);
        const scale = (Math.hypot(window.innerWidth, window.innerHeight) * 2) / r.width + 0.2;
        gsap.to(c, { scale, duration: 1.3, ease: 'power2.inOut', onComplete: () => { location.href = card.href; } });
      });
    });
    // 뒤로가기로 돌아왔을 때 검은 원 제거
    window.addEventListener('pageshow', (e) => { if (e.persisted) qsa('.page-wipe').forEach((n) => n.remove()); });
  }

  /* =======================================================
     7. FOOTER
     ======================================================= */
  function setupFooter() {
    const chars = splitChars(qs('.footer__word'));
    gsap.fromTo(chars, { yPercent: 105 }, {
      yPercent: 0, stagger: 0.06, ease: 'none',
      scrollTrigger: { trigger: '.footer', start: 'top 95%', end: 'bottom bottom', scrub: 0.6 }
    });
  }

  /* =======================================================
     Menu + Side nav
     메뉴 버튼을 누르면 아래로 휠이 펼쳐짐.
     휠 위에서 마우스 휠(터치는 위아래 드래그)로 항목을 고르고, 클릭하면 이동
     ======================================================= */
  function setupNav() {
    const btn = qs('.menu-btn');
    const nav = qs('#sideNav');
    const area = qs('.side-nav__viewport');   // 하단 휠 영역 (마우스 휠/클릭을 받는 곳)
    const links = qsa('.side-nav__list a');
    const list = qs('.side-nav__list');
    const ROW = 22;
    const n = links.length;
    let cur = 0, sel = 0, open = false, hovering = false;

    const targetOf = (a) => {
      const sec = qs(a.getAttribute('href'));
      return sec && sec.id === 'process' ? qs('.process__pin') : sec;
    };
    const render = () => {
      list.style.transform = `translateY(${-(sel * ROW + ROW / 2)}px)`;
      links.forEach((a, j) => {
        a.parentElement.classList.toggle('is-active', j === sel);
        a.parentElement.classList.toggle('is-current', j === cur);
        a.tabIndex = open ? 0 : -1;
      });
    };
    const setCurrent = (i) => { cur = i; if (!hovering) sel = i; render(); };
    const step = (d) => { sel = Math.max(0, Math.min(n - 1, sel + d)); render(); };
    const setOpen = (v) => {
      open = v;
      document.body.classList.toggle('nav-open', v);
      btn.setAttribute('aria-expanded', v);
      btn.dataset.cursor = v ? 'Close' : 'Menu';
      if (!v) { hovering = false; sel = cur; }
      render();
    };
    const go = (i) => {
      sel = i; render();
      scrollToEl(targetOf(links[i]));
      setTimeout(() => setOpen(false), 450);
    };

    btn.addEventListener('click', () => setOpen(!open));
    links.forEach((a, i) => a.addEventListener('click', (e) => { e.preventDefault(); go(i); }));

    area.addEventListener('pointerenter', () => { hovering = true; });
    area.addEventListener('pointerleave', (e) => {
      if (e.pointerType !== 'mouse') return;
      hovering = false; sel = cur; render();
    });

    // 마우스 휠: 페이지 대신 메뉴가 돌아감
    let acc = 0, lastStep = 0;
    area.addEventListener('wheel', (e) => {
      if (!open) return;
      e.preventDefault();
      e.stopPropagation();
      acc += e.deltaY;
      const now = performance.now();
      if (Math.abs(acc) >= 30 && now - lastStep > 90) {
        step(acc > 0 ? 1 : -1);
        acc = 0;
        lastStep = now;
      }
    }, { passive: false });

    // 터치: 위아래 드래그로 항목 선택
    let dragY = null;
    area.addEventListener('pointerdown', (e) => { if (e.pointerType !== 'mouse') { dragY = e.clientY; hovering = true; } });
    area.addEventListener('pointermove', (e) => {
      if (dragY === null) return;
      const d = e.clientY - dragY;
      if (Math.abs(d) > ROW) { step(d < 0 ? 1 : -1); dragY = e.clientY; }
    });
    window.addEventListener('pointerup', () => { dragY = null; });

    // 바깥 클릭 / ESC 로 닫기, 열려 있을 땐 ↑↓ Enter 로도 조작
    document.addEventListener('pointerdown', (e) => {
      if (open && !nav.contains(e.target) && !btn.contains(e.target)) setOpen(false);
    });
    document.addEventListener('keydown', (e) => {
      if (!open || modalOpen()) return;
      if (e.key === 'Escape') setOpen(false);
      if (e.key === 'ArrowDown') { e.preventDefault(); hovering = true; step(1); }
      if (e.key === 'ArrowUp') { e.preventDefault(); hovering = true; step(-1); }
      if (e.key === 'Enter' && document.activeElement === btn) { e.preventDefault(); go(sel); }
    });

    setCurrent(0);

    // 현재 섹션 추적
    links.forEach((a, i) => {
      const el = targetOf(a);
      const next = links[i + 1] && targetOf(links[i + 1]);
      const at = (j) => (j === n - 1 ? 'top 90%' : 'top 55%');   // 푸터는 짧아서 일찍 활성화
      ScrollTrigger.create({
        trigger: el,
        start: at(i),
        endTrigger: next || 'html',
        end: next ? at(i + 1) : 'bottom bottom',
        onToggle: (s) => { if (s.isActive) setCurrent(i); }
      });
    });
  }

  /* =======================================================
     Boot
     ======================================================= */
  setupHero();
  molecule = setupMolecule();
  setupDust();
  setupIntro();
  setupMorocco();
  setupCarousel();
  setupProcess();
  setupGallery();
  setupUses();
  setupFooter();
  setupNav();
  ScrollTrigger.refresh();

  // 서브페이지에서 #uses 등으로 돌아오면 로딩 생략
  runLoader({
    skip: !!startHash,
    onReveal: (skipped) => {
      document.body.classList.add('is-ready');
      if (skipped || reduce) return;
      // 흰 모래가 걷히면 분자가 톡 하고 나타남
      gsap.fromTo('.hero-logo__inner', { scale: 0.85, opacity: 0 }, { scale: 1, opacity: 1, duration: 1.6, ease: 'power2.out', delay: 0.1 });
      gsap.delayedCall(0.5, () => molecule.pulse(0.12));
    },
    onDone: () => {
      document.body.classList.remove('is-loading');
      lenis.start();
      ScrollTrigger.refresh();
      const t = startHash && qs(startHash);
      if (t) {
        const el = t.id === 'process' ? qs('.process__pin') : t;
        const jump = () => {
          lenis.resize();   // 고정 구간이 붙어 길어진 페이지 길이를 다시 잼 (안 하면 중간에서 멈춤)
          const y = el.getBoundingClientRect().top + window.scrollY;
          lenis.scrollTo(y, { immediate: true, force: true });
          window.scrollTo(0, y);
        };
        jump();
        requestAnimationFrame(jump);
        // 폰트 등이 늦게 로드되어 위치가 바뀌어도 다시 맞춤
        window.addEventListener('load', () => { ScrollTrigger.refresh(); jump(); }, { once: true });
      }
    }
  });
})();
