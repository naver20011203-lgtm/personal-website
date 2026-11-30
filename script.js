/**
 * JIEUN LEE PORTFOLIO - MAIN SCRIPT
 * 접속 기기 화면 크기에 따른 모바일/PC 버전 자동 진입, 전체보기, 화면 크기 조율(레터박스), 모바일 화면 인터랙션
 */

document.addEventListener('DOMContentLoaded', () => {
  // ==========================================================================
  // 설정: 각 버전의 기준 화면 크기 (비율)
  // ==========================================================================
  const DESIGN_SIZE = {
    mobile: { w: 402, h: 874 },   // 모바일 기준 (디자인 원본 1608 x 3496 의 1/4)
    pc:     { w: 1440, h: 1024 }  // PC 기준 (디자인 원본 5760 x 4096 의 1/4)
  };
  const MOBILE_BREAKPOINT = 768;

  // DOM Elements
  const splashScreen = document.getElementById('splash-screen');
  const appView = document.getElementById('app-view');
  const btnSelectMobile = document.getElementById('btn-select-mobile');
  const btnSelectPc = document.getElementById('btn-select-pc');
  const ctrlBackSplash = document.getElementById('ctrl-back-splash');
  const modeButtons = document.querySelectorAll('.mode-btn');
  const pcSwitchMobile = document.getElementById('pc-switch-mobile');

  const stage = document.getElementById('stage');
  const canvasBox = document.getElementById('canvas-box');
  const canvas = document.getElementById('canvas');
  const mobileScroll = document.getElementById('mobile-site-scroll');

  let currentMode = null;
  let autoMode = false;   // 기기 화면 크기에 따라 버전을 자동 선택 중인지
  let fullView = false;   // 상단 컨트롤 바 없이 기기 화면 전체로 보기 (기본값: true, 아래에서 설정)

  // ==========================================================================
  // 접속 기기 판별
  // ==========================================================================
  function isMobileDevice() {
    const uaMobile = /Android|iPhone|iPod|Mobile|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent);
    return uaMobile || isTouchTablet() || window.innerWidth <= MOBILE_BREAKPOINT;
  }

  // 태블릿 판별 (iPadOS 는 데스크톱 UA 를 쓰므로 터치 포인트로 함께 판별)
  function isTouchTablet() {
    const ua = navigator.userAgent;
    if (/iPad|Tablet|Android(?!.*Mobile)/i.test(ua)) return true;
    return /Macintosh/i.test(ua) && navigator.maxTouchPoints > 1;
  }

  // 스마트폰 판별
  function isPhone() {
    return /iPhone|iPod|Android.*Mobile|Windows Phone|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent);
  }

  /**
   * 접속 기기 화면 크기에 맞춰 보기 버전 자동 선택
   * - 스마트폰 (또는 화면의 짧은 변이 600px 미만) : 모바일 버전
   * - 태블릿 / PC : 가로로 넓은 화면이면 PC 버전, 세로로 긴 화면이면 모바일 버전
   */
  function detectMode() {
    const w = window.innerWidth;
    const h = window.innerHeight;
    if (isPhone() || Math.min(w, h) < 600) return 'mobile';
    return w >= h ? 'pc' : 'mobile';
  }

  // ==========================================================================
  // 화면 크기 조율
  // - 모바일/PC 모두 기기 화면 비율에 맞추어 디자인 원본 비율(1608x3496, 1920x1080)을 유지하며 축소/배치
  // - 모바일 버전: 상하단 노치, 주소창, 홈 인디케이터에 걸리지 않는 안전 여유공간 내에 화면 전체가 쏙 들어오도록 비율 계산
  // - 바깥 여유공간은 모바일(#36A7F2)/PC(#000000) 배경색으로 매끄럽게 통일
  // ==========================================================================
  function layout() {
    if (!currentMode || appView.classList.contains('hidden')) return;

    // stage의 패딩(상하단 여유공간 및 안전영역)을 제외한 실제 사용 가능한 내부 공간 계산
    const cs = window.getComputedStyle(stage);
    const padX = (parseFloat(cs.paddingLeft) || 0) + (parseFloat(cs.paddingRight) || 0);
    const padY = (parseFloat(cs.paddingTop) || 0) + (parseFloat(cs.paddingBottom) || 0);
    const availW = Math.max(0, stage.clientWidth - padX);
    const availH = Math.max(0, stage.clientHeight - padY);

    const d = DESIGN_SIZE[currentMode];
    const w = d.w;
    const h = d.h;
    const scale = Math.min(availW / w, availH / h);

    canvas.style.width = `${w}px`;
    canvas.style.height = `${h}px`;
    canvas.style.transform = scale === 1 ? 'none' : `scale(${scale})`;

    canvasBox.style.width = `${Math.round(w * scale)}px`;
    canvasBox.style.height = `${Math.round(h * scale)}px`;
  }

  // 모바일 화면 스크롤 맨 위로 (내부 스크롤 상자 / 문서 스크롤 모두)
  function resetMobileScroll() {
    if (mobileScroll) mobileScroll.scrollTop = 0;
    window.scrollTo(0, 0);
  }

  /**
   * 보기 버전 설정
   * @param {'mobile'|'pc'} mode
   */
  function setMode(mode) {
    currentMode = mode;
    canvas.dataset.mode = mode;
    document.documentElement.dataset.mode = mode;
    modeButtons.forEach(btn => btn.classList.toggle('active', btn.dataset.mode === mode));
    resetMobileScroll();
    layout();
  }

  // 화면 크기 변경/회전 시: 자동 선택 상태라면 버전을 다시 판별하고 배율 재계산
  function onViewportChange() {
    if (autoMode && !appView.classList.contains('hidden')) {
      const m = detectMode();
      if (m !== currentMode) {
        if (typeof collapseAllPcPanels === 'function') collapseAllPcPanels();
        setMode(m);
        return;
      }
    }
    layout();
  }
  window.addEventListener('resize', onViewportChange);
  window.addEventListener('orientationchange', () => setTimeout(onViewportChange, 150));

  // ==========================================================================
  // 화면 전환 (스플래시 화면 <-> 포트폴리오)
  // ==========================================================================
  function enterPortfolioView(mode) {
    autoMode = false;
    splashScreen.classList.add('fade-out');

    setTimeout(() => {
      splashScreen.style.display = 'none';
      appView.classList.remove('hidden');
      setMode(mode);
    }, 300);
  }

  function returnToSplash() {
    splashScreen.style.display = 'flex';
    void splashScreen.offsetWidth; // reflow
    splashScreen.classList.remove('fade-out');
    setTimeout(() => {
      appView.classList.add('hidden');
      showPage(HOME_PAGE, false);
    }, 200);
  }

  // 2번 버튼: MOBILE 보기
  if (btnSelectMobile) btnSelectMobile.addEventListener('click', () => enterPortfolioView('mobile'));
  // 3번 버튼: PC 보기
  if (btnSelectPc) btnSelectPc.addEventListener('click', () => enterPortfolioView('pc'));

  if (ctrlBackSplash) ctrlBackSplash.addEventListener('click', returnToSplash);

  // ==========================================================================
  // 첫 진입: 기기 화면 크기에 맞춰 모바일/PC 버전으로 자동 진입 + 전체보기 기본
  // - ?mode=pc | ?mode=mobile : 해당 버전으로 고정 진입
  // - ?select=1              : 기존 버전 선택(스플래시) 화면부터 시작
  // - ?controls=1            : 상단 버전 전환 바 표시 (미리보기/점검용)
  // ==========================================================================
  const urlParams = new URLSearchParams(window.location.search);
  const initialMode = urlParams.get('mode');
  const showSelect = urlParams.get('select') === '1';
  const showControls = urlParams.get('controls') === '1' || showSelect;

  if (!showControls) {
    fullView = true;
    document.documentElement.classList.add('full-view');
  }

  if (initialMode === 'pc' || initialMode === 'mobile') {
    autoMode = false;
    splashScreen.style.display = 'none';
    appView.classList.remove('hidden');
    setMode(initialMode);
  } else if (!showSelect) {
    autoMode = true;
    splashScreen.style.display = 'none';
    appView.classList.remove('hidden');
    setMode(detectMode());
  }

  modeButtons.forEach(btn => {
    btn.addEventListener('click', () => { autoMode = false; setMode(btn.dataset.mode); });
  });

  if (pcSwitchMobile) pcSwitchMobile.addEventListener('click', () => { autoMode = false; setMode('mobile'); });

  // ==========================================================================
  // 전체화면 보기: 모바일/태블릿(터치 기기)에서는 첫 터치 시 브라우저 주소창 등을
  // 숨긴 전체화면으로 전환 (홈 화면에 추가해 실행한 경우는 이미 전체화면)
  // ==========================================================================
  const isStandalone = window.matchMedia('(display-mode: fullscreen)').matches ||
    window.matchMedia('(display-mode: standalone)').matches ||
    window.navigator.standalone === true;

  function requestDeviceFullscreen() {
    const el = document.documentElement;
    if (document.fullscreenElement || document.webkitFullscreenElement) return;
    try {
      if (el.requestFullscreen) {
        el.requestFullscreen({ navigationUI: 'hide' }).catch(() => {});
      } else if (el.webkitRequestFullscreen) {
        el.webkitRequestFullscreen();
      }
    } catch (err) { /* 지원하지 않는 브라우저는 무시 */ }
  }

  if (fullView && !isStandalone && (isPhone() || isTouchTablet() || navigator.maxTouchPoints > 0)) {
    const onFirstTouch = (e) => {
      if (e.pointerType && e.pointerType !== 'touch' && e.pointerType !== 'pen') return;
      window.removeEventListener('pointerup', onFirstTouch, true);
      requestDeviceFullscreen();
    };
    window.addEventListener('pointerup', onFirstTouch, true);
  }
  document.addEventListener('fullscreenchange', () => setTimeout(layout, 50));
  document.addEventListener('webkitfullscreenchange', () => setTimeout(layout, 50));

  let photoAnimationId = null;

  // ==========================================================================
  // 졸업전시 사진 더미 (Mobile & PC) - 흩뿌리기 및 손으로 휘젓는 물리 인터랙션
  // ==========================================================================
  class PhotoScatterPile {
    constructor(container, options = {}) {
      this.container = container;
      this.photoCount = options.photoCount || 14;
      this.pathPrefix = options.pathPrefix || 'assets/archive_grad/photo_';
      this.altPrefix = options.altPrefix || '졸업전시 사진';
      this.isMobile = options.isMobile || false;
      this.influenceRadius = this.isMobile ? 120 : 190;
      this.pushStrength = this.isMobile ? 1.5 : 1.9;
      this.friction = 0.88;
      this.angularFriction = 0.86;
      this.cards = [];
      this.topZIndex = 10;
      this.draggedCard = null;
      this.dragOffset = { x: 0, y: 0 };
      this.lastPointerPos = null;
      this.pointerVelocity = { x: 0, y: 0 };
      this.isPointerDown = false;
      this.animId = null;
      this.boundPointerMove = null;
      this.boundPointerUp = null;

      this.init();
    }

    init() {
      this.container.innerHTML = '';
      const frag = document.createDocumentFragment();

      for (let i = 1; i <= this.photoCount; i++) {
        const card = document.createElement('div');
        card.className = 'photo-card';
        card.setAttribute('data-index', i);
        const img = document.createElement('img');
        img.src = `${this.pathPrefix}${i}.jpg`;
        img.alt = `${this.altPrefix} ${i}`;
        card.appendChild(img);
        frag.appendChild(card);
      }

      // 사진 확대 미리보기 오버레이 (회색 박스 내 중앙에 크게 표시)
      this.previewOverlay = document.createElement('div');
      this.previewOverlay.className = 'photo-preview-overlay hidden';

      this.previewCard = document.createElement('div');
      this.previewCard.className = 'photo-preview-card';

      this.previewImg = document.createElement('img');
      this.previewCard.appendChild(this.previewImg);

      const closeBtn = document.createElement('button');
      closeBtn.type = 'button';
      closeBtn.className = 'photo-preview-close-btn';
      closeBtn.setAttribute('aria-label', '사진 닫기');
      closeBtn.textContent = '✕';
      this.previewCard.appendChild(closeBtn);

      this.previewOverlay.appendChild(this.previewCard);
      frag.appendChild(this.previewOverlay);

      this.container.appendChild(frag);

      // 확대 상태에서 사진 또는 배경 어디든 다시 클릭하면 닫힘
      this.previewOverlay.addEventListener('click', (e) => {
        e.stopPropagation();
        this.closePreview();
      });

      closeBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        this.closePreview();
      });

      requestAnimationFrame(() => {
        this.setupCards();
        this.bindEvents();
        if (typeof ResizeObserver !== 'undefined') {
          this.ro = new ResizeObserver((entries) => {
            for (const entry of entries) {
              const w = entry.contentRect.width;
              const h = entry.contentRect.height;
              if (w >= 80 && h >= 80) {
                if (!this.lastW || !this.lastH || Math.abs(w - this.lastW) > 40 || Math.abs(h - this.lastH) > 40) {
                  this.lastW = w;
                  this.lastH = h;
                  this.setupCards();
                }
              }
            }
          });
          this.ro.observe(this.container);
        }
      });
    }

    setupCards() {
      const contW = this.container.clientWidth;
      const contH = this.container.clientHeight;
      if (contW < 80 || contH < 80) {
        setTimeout(() => this.setupCards(), 100);
        return;
      }

      const cardDoms = Array.from(this.container.querySelectorAll('.photo-card'));
      const numCards = cardDoms.length;

      // 셔플된 순서로 배치하여 사진 번호 순서대로 나열되지 않고 골고루 섞이도록 함
      const indices = Array.from({ length: numCards }, (_, i) => i);
      for (let i = indices.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [indices[i], indices[j]] = [indices[j], indices[i]];
      }

      const cols = this.photoCount <= 6 ? (this.isMobile ? 2 : 3) : (this.isMobile ? 3 : 5);
      const rows = Math.ceil(numCards / cols);

      this.cards = cardDoms.map((el, i) => {
        const w = el.offsetWidth || (this.isMobile ? 112 : 165);
        const h = el.offsetHeight || Math.round(w * 1.33);

        const padX = this.isMobile ? 10 : 15;
        const padY = this.isMobile ? 10 : 15;
        const maxX = Math.max(padX, contW - w - padX);
        const maxY = Math.max(padY, contH - h - padY);

        const slot = indices[i];
        const col = slot % cols;
        const row = Math.floor(slot / cols);

        const stepX = (cols > 1) ? (maxX - padX) / (cols - 1) : 0;
        const stepY = (rows > 1) ? (maxY - padY) / (rows - 1) : 0;

        const jitterX = (Math.random() - 0.5) * (stepX * 0.6 || 30);
        const jitterY = (Math.random() - 0.5) * (stepY * 0.6 || 30);

        const cx = Math.max(padX, Math.min(maxX, padX + col * stepX + jitterX));
        const cy = Math.max(padY, Math.min(maxY, padY + row * stepY + jitterY));
        const rot = (Math.random() - 0.5) * 44; // -22° ~ +22°

        const card = {
          el,
          x: cx,
          y: cy,
          w,
          h,
          rot,
          vx: (Math.random() - 0.5) * 1.2,
          vy: (Math.random() - 0.5) * 1.2,
          vrot: (Math.random() - 0.5) * 0.3,
          zIndex: i + 1
        };

        el.style.zIndex = card.zIndex;
        this.applyTransform(card);

        // 이미지 로딩 완료 후 카드 크기 보정
        const imgEl = el.querySelector('img');
        if (imgEl && !imgEl.complete) {
          imgEl.onload = () => {
            card.w = el.offsetWidth || card.w;
            card.h = el.offsetHeight || card.h;
          };
        }

        return card;
      });

      this.topZIndex = this.cards.length + 1;
      this.startPhysicsLoop();
    }

    getLocalCoords(e) {
      const rect = this.container.getBoundingClientRect();
      const scaleX = rect.width / this.container.clientWidth || 1;
      const scaleY = rect.height / this.container.clientHeight || 1;
      return {
        x: (e.clientX - rect.left) / scaleX,
        y: (e.clientY - rect.top) / scaleY
      };
    }

    openPreview(src, alt) {
      if (!this.previewOverlay) return;
      this.previewImg.src = src;
      this.previewImg.alt = alt || '';
      this.container.classList.add('has-preview');
      this.previewOverlay.classList.remove('hidden');
      void this.previewOverlay.offsetWidth;
      this.previewOverlay.classList.add('active');
    }

    closePreview() {
      if (!this.previewOverlay || !this.previewOverlay.classList.contains('active')) return;
      this.previewOverlay.classList.remove('active');
      this.container.classList.remove('has-preview');
      setTimeout(() => {
        if (this.previewOverlay && !this.previewOverlay.classList.contains('active')) {
          this.previewOverlay.classList.add('hidden');
        }
      }, 260);
    }

    bindEvents() {
      let pointerDownPos = null;
      let pointerDownTime = 0;
      let hasDragged = false;
      let clickedCard = null;

      const onPointerDown = (e) => {
        if (e.pointerType === 'mouse' && e.button !== 0) return;

        // 미리보기가 열려 있는 상태에서 클릭 시 닫기
        if (this.previewOverlay && this.previewOverlay.classList.contains('active')) {
          this.closePreview();
          return;
        }

        this.isPointerDown = true;
        const pos = this.getLocalCoords(e);
        this.lastPointerPos = pos;
        this.pointerVelocity = { x: 0, y: 0 };
        pointerDownPos = { x: e.clientX, y: e.clientY };
        pointerDownTime = Date.now();
        hasDragged = false;
        clickedCard = null;

        const targetCardEl = e.target.closest('.photo-card');
        if (targetCardEl) {
          const card = this.cards.find(c => c.el === targetCardEl);
          if (card) {
            clickedCard = card;
            this.draggedCard = card;
            card.zIndex = ++this.topZIndex;
            card.el.style.zIndex = card.zIndex;
            this.dragOffset = {
              x: pos.x - card.x,
              y: pos.y - card.y
            };
          }
        }
        this.startPhysicsLoop();
      };

      this.boundPointerMove = (e) => {
        if (!this.isPointerDown) return;
        if (!pointerDownPos) return;

        const dist = Math.hypot(e.clientX - pointerDownPos.x, e.clientY - pointerDownPos.y);
        if (!hasDragged && dist > 6) {
          hasDragged = true;
          if (this.draggedCard) {
            this.draggedCard.el.classList.add('is-dragging');
          }
        }

        if (!hasDragged) return;

        const pos = this.getLocalCoords(e);

        if (this.lastPointerPos) {
          this.pointerVelocity = {
            x: pos.x - this.lastPointerPos.x,
            y: pos.y - this.lastPointerPos.y
          };
        }

        const pSpeed = Math.hypot(this.pointerVelocity.x, this.pointerVelocity.y);

        // 1. 직접 잡은 사진 이동
        if (this.draggedCard) {
          this.draggedCard.x = pos.x - this.dragOffset.x;
          this.draggedCard.y = pos.y - this.dragOffset.y;
          this.draggedCard.vx = this.pointerVelocity.x;
          this.draggedCard.vy = this.pointerVelocity.y;
          this.draggedCard.vrot = (this.pointerVelocity.x * 0.08);
          this.applyTransform(this.draggedCard);
        }

        // 2. 다중 사진 밀림/휘젓기 (손으로 사진 더미를 쓸어넘기듯 밀어내는 인터랙션)
        const R = this.influenceRadius;
        const stirCenter = this.draggedCard
          ? { x: this.draggedCard.x + this.draggedCard.w / 2, y: this.draggedCard.y + this.draggedCard.h / 2 }
          : pos;

        for (const card of this.cards) {
          if (card === this.draggedCard) continue;

          const cardCx = card.x + card.w / 2;
          const cardCy = card.y + card.h / 2;
          const dx = cardCx - stirCenter.x;
          const dy = cardCy - stirCenter.y;
          const dist = Math.hypot(dx, dy);

          if (dist < R && dist > 1) {
            const prox = (1 - dist / R);
            const nx = dx / dist;
            const ny = dy / dist;

            // 반경 중심에서 바깥쪽으로 부드럽게 밀려남
            const pushMag = (pSpeed * this.pushStrength + 2.8) * (prox * prox);
            card.vx += nx * pushMag;
            card.vy += ny * pushMag;

            // 손가락/마우스 이동 방향으로 살짝 끌려가는 유체적 흐름
            card.vx += this.pointerVelocity.x * 0.28 * prox;
            card.vy += this.pointerVelocity.y * 0.28 * prox;

            // 살짝 비틀어지는 회전 토크
            const cross = (this.pointerVelocity.x * dy - this.pointerVelocity.y * dx);
            card.vrot += (cross / (R * 10)) * prox;
          }
        }

        this.lastPointerPos = pos;
        this.startPhysicsLoop();
      };

      this.boundPointerUp = () => {
        if (!this.isPointerDown) return;
        this.isPointerDown = false;

        const wasClick = !hasDragged && (Date.now() - pointerDownTime < 450);

        if (this.draggedCard) {
          this.draggedCard.el.classList.remove('is-dragging');
          if (hasDragged) {
            this.draggedCard.vx = this.pointerVelocity.x * 0.75;
            this.draggedCard.vy = this.pointerVelocity.y * 0.75;
          }
          this.draggedCard = null;
        }

        // 사진 클릭 시 회색 박스 내 확대 보기 실행
        if (wasClick && clickedCard) {
          const img = clickedCard.el.querySelector('img');
          if (img) {
            this.openPreview(img.src, img.alt);
          }
        }

        pointerDownPos = null;
        clickedCard = null;
        this.startPhysicsLoop();
      };

      this.container.addEventListener('pointerdown', onPointerDown);
      window.addEventListener('pointermove', this.boundPointerMove);
      window.addEventListener('pointerup', this.boundPointerUp);
      window.addEventListener('pointercancel', this.boundPointerUp);

      window.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') {
          this.closePreview();
        }
      });
    }

    startPhysicsLoop() {
      if (this.animId) return;
      const step = () => {
        const contW = this.container.clientWidth;
        const contH = this.container.clientHeight;
        let isMoving = false;
        const pad = 0;

        for (const card of this.cards) {
          if (card === this.draggedCard) continue;

          if (Math.abs(card.vx) > 0.05 || Math.abs(card.vy) > 0.05 || Math.abs(card.vrot) > 0.05) {
            isMoving = true;
            card.x += card.vx;
            card.y += card.vy;
            card.rot += card.vrot;

            // 마찰 감속
            card.vx *= this.friction;
            card.vy *= this.friction;
            card.vrot *= this.angularFriction;

            // 회색 직사각형 경계 내부 반동 바운스
            const minX = pad;
            const maxX = Math.max(pad, contW - card.w - pad);
            const minY = pad;
            const maxY = Math.max(pad, contH - card.h - pad);

            if (card.x < minX) {
              card.x = minX;
              card.vx = Math.abs(card.vx) * 0.45;
            } else if (card.x > maxX) {
              card.x = maxX;
              card.vx = -Math.abs(card.vx) * 0.45;
            }

            if (card.y < minY) {
              card.y = minY;
              card.vy = Math.abs(card.vy) * 0.45;
            } else if (card.y > maxY) {
              card.y = maxY;
              card.vy = -Math.abs(card.vy) * 0.45;
            }

            this.applyTransform(card);
          }
        }

        if (isMoving || this.draggedCard || this.isPointerDown) {
          this.animId = requestAnimationFrame(step);
        } else {
          this.animId = null;
        }
      };

      this.animId = requestAnimationFrame(step);
    }

    applyTransform(card) {
      card.el.style.transform = `translate3d(${card.x.toFixed(1)}px, ${card.y.toFixed(1)}px, 0) rotate(${card.rot.toFixed(1)}deg)`;
    }

    reset() {
      this.closePreview();
      this.setupCards();
    }
  }

  let pcGradPile = null;
  let pcAtPile = null;
  let pcOpenSkyPile = null;
  let pcPublishingPile = null;
  let pcKoreanPile = null;
  let pcSigongsaPile = null;
  let pcSocialPile = null;
  let pcTaiwanPile = null;
  let pcIcyPile = null;
  let mGradPile = null;
  let mAtPile = null;
  let mOpenSkyPile = null;
  let mPublishingPile = null;
  let mKoreanPile = null;
  let mSigongsaPile = null;
  let mSocialPile = null;
  let mTaiwanPile = null;
  let mIcyPile = null;

  function initPhotoScatter(mode, itemIndex = 9) {
    if (mode === 'pc') {
      if (itemIndex === 1) {
        const cont = document.getElementById('pc-archive-at-scatter');
        if (!cont) return;
        if (!pcAtPile) {
          pcAtPile = new PhotoScatterPile(cont, {
            photoCount: 9,
            pathPrefix: 'assets/archive_at/photo_',
            altPrefix: 'aT 농식품 청년 스토리텔링 디자인단 사진',
            isMobile: false
          });
        } else {
          pcAtPile.reset();
        }
      } else if (itemIndex === 2) {
        const cont = document.getElementById('pc-archive-opensky-scatter');
        if (!cont) return;
        if (!pcOpenSkyPile) {
          pcOpenSkyPile = new PhotoScatterPile(cont, {
            photoCount: 10,
            pathPrefix: 'assets/archive_opensky/photo_',
            altPrefix: '오픈스카이 멘토링 사진',
            isMobile: false
          });
        } else {
          pcOpenSkyPile.reset();
        }
      } else if (itemIndex === 3) {
        const cont = document.getElementById('pc-archive-publishing-scatter');
        if (!cont) return;
        if (!pcPublishingPile) {
          pcPublishingPile = new PhotoScatterPile(cont, {
            photoCount: 11,
            pathPrefix: 'assets/archive_publishing/photo_',
            altPrefix: '출판학회 전시 사진',
            isMobile: false
          });
        } else {
          pcPublishingPile.reset();
        }
      } else if (itemIndex === 4) {
        const cont = document.getElementById('pc-archive-korean-scatter');
        if (!cont) return;
        if (!pcKoreanPile) {
          pcKoreanPile = new PhotoScatterPile(cont, {
            photoCount: 11,
            pathPrefix: 'assets/archive_korean/photo_',
            altPrefix: '유학생 한국어도우미 사진',
            isMobile: false
          });
        } else {
          pcKoreanPile.reset();
        }
      } else if (itemIndex === 5) {
        const cont = document.getElementById('pc-archive-sigongsa-scatter');
        if (!cont) return;
        if (!pcSigongsaPile) {
          pcSigongsaPile = new PhotoScatterPile(cont, {
            photoCount: 6,
            pathPrefix: 'assets/archive_sigongsa/photo_',
            altPrefix: '시공사 인턴 사진',
            isMobile: false
          });
        } else {
          pcSigongsaPile.reset();
        }
      } else if (itemIndex === 6) {
        const cont = document.getElementById('pc-archive-social-scatter');
        if (!cont) return;
        if (!pcSocialPile) {
          pcSocialPile = new PhotoScatterPile(cont, {
            photoCount: 15,
            pathPrefix: 'assets/archive_social/photo_',
            altPrefix: '사회혁신 리빙랩 사진',
            isMobile: false
          });
        } else {
          pcSocialPile.reset();
        }
      } else if (itemIndex === 7) {
        const cont = document.getElementById('pc-archive-taiwan-scatter');
        if (!cont) return;
        if (!pcTaiwanPile) {
          pcTaiwanPile = new PhotoScatterPile(cont, {
            photoCount: 15,
            pathPrefix: 'assets/archive_taiwan/photo_',
            altPrefix: '대만 전공연수 사진',
            isMobile: false
          });
        } else {
          pcTaiwanPile.reset();
        }
      } else if (itemIndex === 8) {
        const cont = document.getElementById('pc-archive-icye-scatter');
        if (!cont) return;
        if (!pcIcyPile) {
          pcIcyPile = new PhotoScatterPile(cont, {
            photoCount: 15,
            pathPrefix: 'assets/archive_icye/photo_',
            altPrefix: 'ICYE 영국 해외봉사 사진',
            isMobile: false
          });
        } else {
          pcIcyPile.reset();
        }
      } else if (itemIndex === 9) {
        const cont = document.getElementById('pc-archive-scatter');
        if (!cont) return;
        if (!pcGradPile) {
          pcGradPile = new PhotoScatterPile(cont, {
            photoCount: 14,
            pathPrefix: 'assets/archive_grad/photo_',
            altPrefix: '졸업전시 사진',
            isMobile: false
          });
        } else {
          pcGradPile.reset();
        }
      }
    } else if (mode === 'mobile') {
      if (itemIndex === 1) {
        const cont = document.getElementById('m-archive-at-scatter');
        if (!cont) return;
        if (!mAtPile) {
          mAtPile = new PhotoScatterPile(cont, {
            photoCount: 9,
            pathPrefix: 'assets/archive_at/photo_',
            altPrefix: 'aT 농식품 청년 스토리텔링 디자인단 사진',
            isMobile: true
          });
        } else {
          mAtPile.reset();
        }
      } else if (itemIndex === 2) {
        const cont = document.getElementById('m-archive-opensky-scatter');
        if (!cont) return;
        if (!mOpenSkyPile) {
          mOpenSkyPile = new PhotoScatterPile(cont, {
            photoCount: 10,
            pathPrefix: 'assets/archive_opensky/photo_',
            altPrefix: '오픈스카이 멘토링 사진',
            isMobile: true
          });
        } else {
          mOpenSkyPile.reset();
        }
      } else if (itemIndex === 3) {
        const cont = document.getElementById('m-archive-publishing-scatter');
        if (!cont) return;
        if (!mPublishingPile) {
          mPublishingPile = new PhotoScatterPile(cont, {
            photoCount: 11,
            pathPrefix: 'assets/archive_publishing/photo_',
            altPrefix: '출판학회 전시 사진',
            isMobile: true
          });
        } else {
          mPublishingPile.reset();
        }
      } else if (itemIndex === 4) {
        const cont = document.getElementById('m-archive-korean-scatter');
        if (!cont) return;
        if (!mKoreanPile) {
          mKoreanPile = new PhotoScatterPile(cont, {
            photoCount: 11,
            pathPrefix: 'assets/archive_korean/photo_',
            altPrefix: '유학생 한국어도우미 사진',
            isMobile: true
          });
        } else {
          mKoreanPile.reset();
        }
      } else if (itemIndex === 5) {
        const cont = document.getElementById('m-archive-sigongsa-scatter');
        if (!cont) return;
        if (!mSigongsaPile) {
          mSigongsaPile = new PhotoScatterPile(cont, {
            photoCount: 6,
            pathPrefix: 'assets/archive_sigongsa/photo_',
            altPrefix: '시공사 인턴 사진',
            isMobile: true
          });
        } else {
          mSigongsaPile.reset();
        }
      } else if (itemIndex === 6) {
        const cont = document.getElementById('m-archive-social-scatter');
        if (!cont) return;
        if (!mSocialPile) {
          mSocialPile = new PhotoScatterPile(cont, {
            photoCount: 15,
            pathPrefix: 'assets/archive_social/photo_',
            altPrefix: '사회혁신 리빙랩 사진',
            isMobile: true
          });
        } else {
          mSocialPile.reset();
        }
      } else if (itemIndex === 7) {
        const cont = document.getElementById('m-archive-taiwan-scatter');
        if (!cont) return;
        if (!mTaiwanPile) {
          mTaiwanPile = new PhotoScatterPile(cont, {
            photoCount: 15,
            pathPrefix: 'assets/archive_taiwan/photo_',
            altPrefix: '대만 전공연수 사진',
            isMobile: true
          });
        } else {
          mTaiwanPile.reset();
        }
      } else if (itemIndex === 8) {
        const cont = document.getElementById('m-archive-icye-scatter');
        if (!cont) return;
        if (!mIcyPile) {
          mIcyPile = new PhotoScatterPile(cont, {
            photoCount: 15,
            pathPrefix: 'assets/archive_icye/photo_',
            altPrefix: 'ICYE 영국 해외봉사 사진',
            isMobile: true
          });
        } else {
          mIcyPile.reset();
        }
      } else if (itemIndex === 9) {
        const cont = document.getElementById('m-archive-scatter');
        if (!cont) return;
        if (!mGradPile) {
          mGradPile = new PhotoScatterPile(cont, {
            photoCount: 14,
            pathPrefix: 'assets/archive_grad/photo_',
            altPrefix: '졸업전시 사진',
            isMobile: true
          });
        } else {
          mGradPile.reset();
        }
      }
    }
  }


    // ==========================================================================
  // 모바일 화면(페이지) 이동
  // - 브라우저 뒤로가기로 이전 화면 복귀 가능
  // ==========================================================================
  const mPages = document.querySelectorAll('.m-page');
  const HOME_PAGE = 'm-page-1';

  function showPage(id, push = true) {
    [mAtPile, mOpenSkyPile, mPublishingPile, mKoreanPile, mSigongsaPile, mSocialPile, mTaiwanPile, mIcyPile, mGradPile].forEach(p => p && p.closePreview());
    if (id === 'works-7') id = 'works-6';
    if (!document.getElementById(id)) id = HOME_PAGE;
    mPages.forEach(p => p.classList.toggle('active', p.id === id));
    if (id === HOME_PAGE) resetHomeBars();
    resetMobileScroll();
    if (push) {
      const depth = ((history.state && history.state.depth) || 0) + 1;
      history.pushState({ page: id, depth }, '', `#${id}`);
    }

    if (id === 'archive-photo') {
      setTimeout(initArchivePhotoCircles, 50);
    } else {
      stopArchivePhotoAnimation();
    }
    if (id === 'archive-1') {
      setTimeout(() => initPhotoScatter('mobile', 1), 50);
    }
    if (id === 'archive-2') {
      setTimeout(() => initPhotoScatter('mobile', 2), 50);
    }
    if (id === 'archive-3') {
      setTimeout(() => initPhotoScatter('mobile', 3), 50);
    }
    if (id === 'archive-4') {
      setTimeout(() => initPhotoScatter('mobile', 4), 50);
    }
    if (id === 'archive-9') {
      setTimeout(() => initPhotoScatter('mobile', 9), 50);
    }
    if (id === 'archive-5') {
      setTimeout(() => initPhotoScatter('mobile', 5), 50);
    }
    if (id === 'archive-6') {
      setTimeout(() => initPhotoScatter('mobile', 6), 50);
    }
    if (id === 'archive-7') {
      setTimeout(() => initPhotoScatter('mobile', 7), 50);
    }
    if (id === 'archive-8') {
      setTimeout(() => initPhotoScatter('mobile', 8), 50);
    }
  }
  window.showPage = showPage;

  // 뒤로가기: 사이트 안에서 이동한 기록이 있으면 직전 화면, 없으면 홈
  function goBack() {
    if (history.state && history.state.depth > 0) {
      history.back();
    } else {
      showPage(HOME_PAGE, false);
    }
  }

  // 더보기 버튼 → 각 섹션 첫 화면
  const MORE_TARGETS = {
    profile: 'profile-1',
    archive: 'archive',
    statement: 'statement',
    works: 'works'
  };

  document.querySelectorAll('.m-more').forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      const page = MORE_TARGETS[btn.dataset.target];
      if (page) showPage(page);
    });
  });

  // 바 자체를 누르면 이동하는 화면 (더보기 버튼을 눌렀을 때만 이동하도록 변경)
  const BAR_TARGETS = {
  };

  Object.entries(BAR_TARGETS).forEach(([bar, page]) => {
    const panel = document.querySelector(`.bar-${bar} .m-bar-panel`);
    if (panel) panel.addEventListener('click', () => showPage(page));
  });

  // ==========================================================================
  // 모바일 홈 화면 바: 터치 기기에서는 손가락 스크롤 양에 따라 열리고 닫힘
  // - 손가락을 위로 밀면(아래로 스크롤) 열리고, 아래로 내리면(위로 스크롤) 닫힘
  // - 손을 떼면 그 상태 유지 → 열린 상태에서 더보기 버튼 탭 가능
  // - 바를 탭하면 열림/닫힘 전환
  // ==========================================================================
  const homePage = document.getElementById(HOME_PAGE);
  const isTouchUI = window.matchMedia('(hover: none), (pointer: coarse)').matches || navigator.maxTouchPoints > 0;
  if (homePage && isTouchUI) {
    document.documentElement.classList.add('touch-bars');
    const OPEN_DISTANCE = 160; // 이 거리(px)만큼 손가락을 움직이면 완전히 열림
    let lastY = null;
    let moved = false;

    const getOpen = () => parseFloat(homePage.style.getPropertyValue('--bar-open')) || 0;
    const setOpen = (v) => homePage.style.setProperty('--bar-open', Math.min(1, Math.max(0, v)).toFixed(3));

    homePage.addEventListener('touchstart', (e) => {
      lastY = e.touches[0].clientY;
      moved = false;
      homePage.classList.add('bars-dragging');
    }, { passive: true });

    homePage.addEventListener('touchmove', (e) => {
      if (lastY === null) return;
      const y = e.touches[0].clientY;
      const dy = lastY - y;
      lastY = y;
      if (Math.abs(dy) > 0.5) moved = true;
      setOpen(getOpen() + dy / OPEN_DISTANCE);
    }, { passive: true });

    const endDrag = () => {
      lastY = null;
      homePage.classList.remove('bars-dragging');
    };
    homePage.addEventListener('touchend', endDrag, { passive: true });
    homePage.addEventListener('touchcancel', endDrag, { passive: true });

    // 홈 화면을 탭하면 열림/닫힘 전환 (더보기·상단 버튼 탭은 제외)
    homePage.addEventListener('click', (e) => {
      if (moved) return;
      if (e.target.closest('.m-more, button, a')) return;
      setOpen(getOpen() > 0.5 ? 0 : 1);
    });
  }

  // 홈 화면으로 돌아오면 바를 닫힌 상태로 초기화
  function resetHomeBars() {
    const home = document.getElementById('m-page-1');
    if (home) home.style.setProperty('--bar-open', '0');
  }

  // PERSONAL STATEMENT 항목 버튼 → 각 항목의 첫 화면 (statement-N-1)
  document.querySelectorAll('.m-statement-btn').forEach(btn => {
    btn.addEventListener('click', () => showPage(`${btn.dataset.target}-1`));
  });

  // WORKS 6개 버튼 → 각 WORKS 상세 화면 (works-1 ~ works-6)
  document.querySelectorAll('.m-works-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const target = btn.dataset.target;
      if (target) showPage(target);
    });
  });

  // ==========================================================================
  // WORKS 가로 전체보기 (PDF 포트폴리오 회전 뷰어)
  // - 삽입하는 PDF/이미지 목록을 배열에 등록하면 개수에 맞춰 페이지 척도(1/N) 및 이전/다음 버튼이 자동 조절됩니다.
  // ==========================================================================
  const LANDSCAPE_PORTFOLIO_PAGES = {
    // 기본 샘플 (3페이지 예시)
    default: [
      'assets/works_landscape_content.png',
      'assets/works_landscape_content.png',
      'assets/works_landscape_content.png'
    ],
    // Works 항목별로 각기 다른 PDF/이미지 목록을 등록할 수 있습니다.
    'works-1': Array.from({ length: 13 }, (_, i) => `assets/works_1_pages/page_${i + 1}.png`),
    'works-2': Array.from({ length: 9 }, (_, i) => `assets/works_2_pages/page_${i + 1}.png`),
    'works-3': Array.from({ length: 5 }, (_, i) => `assets/works_3_pages/page_${i + 1}.png`),
    'works-4': Array.from({ length: 7 }, (_, i) => `assets/works_4_pages/page_${i + 1}.png`),
    'works-5': Array.from({ length: 12 }, (_, i) => `assets/works_5_pages/page_${i + 1}.png`),
    'works-6': Array.from({ length: 12 }, (_, i) => `assets/works_6_pages/page_${i + 1}.png`),
    'works-civic': Array.from({ length: 6 }, (_, i) => `assets/works_civic_pages/page_${i + 1}.png`),
    'works-7': Array.from({ length: 12 }, (_, i) => `assets/works_6_pages/page_${i + 1}.png`)
  };

  let lastWorksPage = 'works-1';
  let currentLandscapeIndex = 0;
  let activeLandscapePages = LANDSCAPE_PORTFOLIO_PAGES.default;

  const landscapeMedia = document.getElementById('works-landscape-media');
  const landscapeCounter = document.getElementById('works-landscape-counter');
  const btnLandscapePrev = document.getElementById('btn-landscape-prev');
  const btnLandscapeNext = document.getElementById('btn-landscape-next');

  function updateLandscapeView() {
    const total = activeLandscapePages.length;

    // 1. 미디어 (이미지 / PDF) 업데이트
    if (landscapeMedia && activeLandscapePages[currentLandscapeIndex]) {
      landscapeMedia.src = activeLandscapePages[currentLandscapeIndex];
    }

    // 2. 페이지 척도 (1/3 형태)
    if (landscapeCounter) {
      landscapeCounter.textContent = `${currentLandscapeIndex + 1}/${total}`;
    }

    // 3. 맨앞에서는 뒤로가기(이전) 버튼 숨김
    if (btnLandscapePrev) {
      btnLandscapePrev.style.display = currentLandscapeIndex === 0 ? 'none' : 'block';
    }

    // 4. 맨 마지막 페이지는 다음 버튼 숨김
    if (btnLandscapeNext) {
      btnLandscapeNext.style.display = currentLandscapeIndex >= total - 1 ? 'none' : 'block';
    }

    // 5. 첫 페이지 내부 Click 링크 토글 (지화책방 / 지구저구)
    const isFirstPage = (currentLandscapeIndex === 0);
    const mP1Game = document.getElementById('m-landscape-link-game');
    const mP1Ext = document.getElementById('m-landscape-link-ext');
    const mP1Quiz = document.getElementById('m-landscape-link-quiz');
    if (mP1Game) mP1Game.classList.toggle('active', isFirstPage && lastWorksPage === 'works-1');
    if (mP1Ext) mP1Ext.classList.toggle('active', isFirstPage && lastWorksPage === 'works-3');
    if (mP1Quiz) mP1Quiz.classList.toggle('active', isFirstPage && lastWorksPage === 'works-3');
  }

  // 이전 페이지 버튼 클릭
  if (btnLandscapePrev) {
    btnLandscapePrev.addEventListener('click', () => {
      if (currentLandscapeIndex > 0) {
        currentLandscapeIndex--;
        updateLandscapeView();
      }
    });
  }

  // 다음 페이지 버튼 클릭
  if (btnLandscapeNext) {
    btnLandscapeNext.addEventListener('click', () => {
      if (currentLandscapeIndex < activeLandscapePages.length - 1) {
        currentLandscapeIndex++;
        updateLandscapeView();
      }
    });
  }

  // WORKS 전체보기 버튼 → 가로 전체보기 화면 (works-landscape)
  document.querySelectorAll('.m-works-all-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const parentPage = btn.closest('.m-page');
      if (parentPage && parentPage.id) {
        lastWorksPage = parentPage.id;
        activeLandscapePages = LANDSCAPE_PORTFOLIO_PAGES[parentPage.id] || LANDSCAPE_PORTFOLIO_PAGES.default;
      } else {
        activeLandscapePages = LANDSCAPE_PORTFOLIO_PAGES.default;
      }
      currentLandscapeIndex = 0;
      updateLandscapeView();
      showPage('works-landscape');
    });
  });

  // WORKS 가로 전체보기 닫기 (X) 버튼 → 이전 화면으로 복귀
  document.querySelectorAll('.m-landscape-close-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      if (history.state && history.state.depth > 0) {
        history.back();
      } else {
        showPage(lastWorksPage || 'works');
      }
    });
  });

  const initialPage = urlParams.get('page');
  if (initialPage) {
    if (initialPage === 'works-landscape') {
      const workParam = urlParams.get('work') || 'works-1';
      activeLandscapePages = LANDSCAPE_PORTFOLIO_PAGES[workParam] || LANDSCAPE_PORTFOLIO_PAGES.default;
      const pParam = parseInt(urlParams.get('p') || '1', 10);
      currentLandscapeIndex = Math.max(0, Math.min(pParam - 1, activeLandscapePages.length - 1));
      updateLandscapeView();
    }
    showPage(initialPage, false);
  } else {
    history.replaceState({ page: HOME_PAGE, depth: 0 }, '', location.pathname + location.search);
  }
  window.addEventListener('popstate', (e) => {
    showPage((e.state && e.state.page) || HOME_PAGE, false);
  });

  // ARCHIVE 10개 버튼 → 각 ARCHIVE 상세 화면 (archive-1 ~ archive-10)
  document.querySelectorAll('.m-archive-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      showPage(btn.dataset.target || 'archive');
    });
  });

  // ==========================================================================
  // ARCHIVE PHOTO - 회색 직사각형 빈칸 내 둥둥 떠다니는 원 애니메이션
  // - 이미지가 추가되면 배열에 추가하기만 하면 원 개수도 자동 증가
  // ==========================================================================
  const ARCHIVE_PHOTO_IMAGES = [
    'assets/flower_sample.png'
  ];

  let circlesData = [];

  function initArchivePhotoCircles() {
    const container = document.getElementById('archive-photo-box');
    if (!container) return;

    container.innerHTML = '';
    circlesData = [];

    const cw = container.clientWidth;
    const ch = container.clientHeight;
    if (cw === 0 || ch === 0) {
      setTimeout(initArchivePhotoCircles, 50);
      return;
    }

    const DIAMETER = 20;

    ARCHIVE_PHOTO_IMAGES.forEach((src, idx) => {
      const el = document.createElement('div');
      el.className = 'floating-circle';
      el.innerHTML = `<img src="${src}" alt="Archive photo ${idx + 1}">`;
      container.appendChild(el);

      const maxX = Math.max(0, cw - DIAMETER);
      const maxY = Math.max(0, ch - DIAMETER);
      const x = Math.random() * maxX;
      const y = Math.random() * maxY;

      const speed = 0.5 + Math.random() * 0.5;
      const angle = Math.random() * Math.PI * 2;
      const vx = Math.cos(angle) * speed;
      const vy = Math.sin(angle) * speed;
      const seed = Math.random() * 1000;

      circlesData.push({ el, x, y, vx, vy, seed, diameter: DIAMETER });
    });

    startArchivePhotoAnimation();
  }

  function startArchivePhotoAnimation() {
    if (photoAnimationId) cancelAnimationFrame(photoAnimationId);

    const container = document.getElementById('archive-photo-box');
    if (!container) return;

    function step(now) {
      const cw = container.clientWidth;
      const ch = container.clientHeight;

      circlesData.forEach(c => {
        const maxX = Math.max(0, cw - c.diameter);
        const maxY = Math.max(0, ch - c.diameter);

        // 부유감 (wobble)
        const wobbleX = Math.sin((now + c.seed) * 0.002) * 0.2;
        const wobbleY = Math.cos((now + c.seed) * 0.002) * 0.2;

        c.x += c.vx + wobbleX;
        c.y += c.vy + wobbleY;

        // 경계 바운스
        if (c.x <= 0) {
          c.x = 0;
          c.vx = Math.abs(c.vx);
        } else if (c.x >= maxX) {
          c.x = maxX;
          c.vx = -Math.abs(c.vx);
        }

        if (c.y <= 0) {
          c.y = 0;
          c.vy = Math.abs(c.vy);
        } else if (c.y >= maxY) {
          c.y = maxY;
          c.vy = -Math.abs(c.vy);
        }

        c.el.style.transform = `translate3d(${c.x.toFixed(2)}px, ${c.y.toFixed(2)}px, 0)`;
      });

      photoAnimationId = requestAnimationFrame(step);
    }

    photoAnimationId = requestAnimationFrame(step);
  }

  function stopArchivePhotoAnimation() {
    if (photoAnimationId) {
      cancelAnimationFrame(photoAnimationId);
      photoAnimationId = null;
    }
  }

    // 이전 / 다음 버튼
  document.querySelectorAll('.m-nav-btn').forEach(btn => {
    let lastHandled = 0;
    const handleNav = (e) => {
      const now = Date.now();
      if (now - lastHandled < 300) return;
      lastHandled = now;
      if (e) e.stopPropagation();
      if (btn.dataset.go) showPage(btn.dataset.go);
    };
    btn.addEventListener('click', handleNav);
    btn.addEventListener('touchend', (e) => {
      e.preventDefault();
      handleNav(e);
    }, { passive: false });
  });

  // 상단 홈 / 뒤로가기 버튼
  document.querySelectorAll('.m-top-btn').forEach(btn => {
    let lastHandled = 0;
    const handleAction = (e) => {
      const now = Date.now();
      if (now - lastHandled < 350) return;
      lastHandled = now;
      if (e) e.stopPropagation();
      if (btn.dataset.action === 'home') showPage(HOME_PAGE);
      else if (btn.dataset.back) showPage(btn.dataset.back); // 지정된 화면으로 복귀
      else goBack();
    };
    btn.addEventListener('click', handleAction);
    btn.addEventListener('touchend', (e) => {
      e.preventDefault();
      handleAction(e);
    }, { passive: false });
  });

  // ==========================================================================
  // PC 화면: PROFILE & ARCHIVE 바 확장 / 축소 인터랙션
  // ==========================================================================
  const pcScreen = document.getElementById('pc-screen');
  const pcBarProfile = document.querySelector('.pc-bar-profile');
  const pcMoreProfile = document.querySelector('.pc-bar-profile .pc-more');
  const pcProfileClose = document.querySelector('.pc-profile-close-btn');

  const pcBarArchive = document.querySelector('.pc-bar-archive');
  const pcMoreArchive = document.querySelector('.pc-bar-archive .pc-more');
  const pcArchiveClose = document.querySelector('.pc-archive-close-btn');
  const pcArchiveDetailClose = document.querySelector('.pc-archive-detail-close-btn');
  const pcArchiveItemBtns = document.querySelectorAll('.pc-archive-item-btn');

  const pcBarPersonal = document.querySelector('.pc-bar-personal');
  const pcMorePersonal = document.querySelector('.pc-bar-personal .pc-more');
  const pcPersonalClose = document.querySelector('.pc-personal-close-btn');
  const pcPersonalDetailClose = document.querySelector('.pc-personal-detail-close-btn');
  const pcPersonalDetailImg = document.getElementById('pc-personal-detail-img');
  const pcPersonalItemBtns = document.querySelectorAll('.pc-personal-item-btn');

  const pcBarWorks = document.querySelector('.pc-bar-works');
  const pcMoreWorks = document.querySelector('.pc-bar-works .pc-more');
  const pcWorksClose = document.querySelector('.pc-works-close-btn');
  const pcWorksItemBtns = document.querySelectorAll('.pc-works-item-btn');

  const ARCHIVE_ITEMS = [
    { index: 1, line1: 'aT 농식품 청년', line2: '스토리텔링 디자인단', line3: '2022' },
    { index: 2, line1: '(주)오픈스카이', line2: '대학생 멘토링 강사', line3: '2022 - 2023' },
    { index: 3, line1: '경희대 국어국문학과', line2: '출판학회 디자인부 전시', line3: '2023' },
    { index: 4, line1: '경희대 유학생 한국어', line2: '도우미 대면 봉사', line3: '2023' },
    { index: 5, line1: '(주)시공사 디지털', line2: '크리에이터 인턴십', line3: '2024' },
    { index: 6, line1: '로컬 브랜딩 사회혁신', line2: '프로그램 디자인팀', line3: '2024' },
    { index: 7, line1: '대만 가오슝 국립대학', line2: '(國立高雄大學) 전공연수', line3: '2024' },
    { index: 8, line1: 'ICYE 영국', line2: 'Full-Time 해외봉사', line3: '2024-2025' },
    { index: 9, line1: '졸업 전시', line2: '2026', line3: '' },
    { index: 10, line1: 'DDP 디자인 대학 졸업전', line2: '2026', line3: '' }
  ];

  function openArchiveDetail(itemIndex) {
    const item = ARCHIVE_ITEMS[itemIndex - 1];
    if (!item) return;

    const subtextEl = document.getElementById('pc-archive-subtext');
    if (subtextEl) {
      if (item.line3) {
        subtextEl.innerHTML = `<div>${item.line1}</div><div>${item.line2}</div><div>${item.line3}</div>`;
      } else {
        subtextEl.innerHTML = `<div>${item.line1}</div><div>${item.line2}</div>`;
      }
    }

    const gridView = document.querySelector('.pc-archive-grid-view');
    const detailView = document.querySelector('.pc-archive-detail-view');
    if (gridView && detailView) {
      gridView.classList.add('hidden');
      detailView.classList.remove('hidden');
    }
    if (pcScreen) {
      pcScreen.classList.add('archive-detail-open');
    }

    const pcScatter = document.getElementById('pc-archive-scatter');
    const pcAtScatter = document.getElementById('pc-archive-at-scatter');
    const pcOpenSkyScatter = document.getElementById('pc-archive-opensky-scatter');
    const pcPublishingScatter = document.getElementById('pc-archive-publishing-scatter');
    const pcKoreanScatter = document.getElementById('pc-archive-korean-scatter');
    const pcSigongsaScatter = document.getElementById('pc-archive-sigongsa-scatter');
    const pcSocialScatter = document.getElementById('pc-archive-social-scatter');
    const pcTaiwanScatter = document.getElementById('pc-archive-taiwan-scatter');
    const pcIcyScatter = document.getElementById('pc-archive-icye-scatter');
    if (itemIndex === 1) {
      if (pcAtScatter) pcAtScatter.classList.remove('hidden');
      if (pcScatter) pcScatter.classList.add('hidden');
      if (pcOpenSkyScatter) pcOpenSkyScatter.classList.add('hidden');
      if (pcPublishingScatter) pcPublishingScatter.classList.add('hidden');
      if (pcKoreanScatter) pcKoreanScatter.classList.add('hidden');
      if (pcSigongsaScatter) pcSigongsaScatter.classList.add('hidden');
      if (pcSocialScatter) pcSocialScatter.classList.add('hidden');
      if (pcTaiwanScatter) pcTaiwanScatter.classList.add('hidden');
      if (pcIcyScatter) pcIcyScatter.classList.add('hidden');
      setTimeout(() => initPhotoScatter('pc', 1), 50);
    } else if (itemIndex === 2) {
      if (pcOpenSkyScatter) pcOpenSkyScatter.classList.remove('hidden');
      if (pcScatter) pcScatter.classList.add('hidden');
      if (pcAtScatter) pcAtScatter.classList.add('hidden');
      if (pcPublishingScatter) pcPublishingScatter.classList.add('hidden');
      if (pcKoreanScatter) pcKoreanScatter.classList.add('hidden');
      if (pcSigongsaScatter) pcSigongsaScatter.classList.add('hidden');
      if (pcSocialScatter) pcSocialScatter.classList.add('hidden');
      if (pcTaiwanScatter) pcTaiwanScatter.classList.add('hidden');
      if (pcIcyScatter) pcIcyScatter.classList.add('hidden');
      setTimeout(() => initPhotoScatter('pc', 2), 50);
    } else if (itemIndex === 3) {
      if (pcPublishingScatter) pcPublishingScatter.classList.remove('hidden');
      if (pcScatter) pcScatter.classList.add('hidden');
      if (pcAtScatter) pcAtScatter.classList.add('hidden');
      if (pcOpenSkyScatter) pcOpenSkyScatter.classList.add('hidden');
      if (pcKoreanScatter) pcKoreanScatter.classList.add('hidden');
      if (pcSigongsaScatter) pcSigongsaScatter.classList.add('hidden');
      if (pcSocialScatter) pcSocialScatter.classList.add('hidden');
      if (pcTaiwanScatter) pcTaiwanScatter.classList.add('hidden');
      if (pcIcyScatter) pcIcyScatter.classList.add('hidden');
      setTimeout(() => initPhotoScatter('pc', 3), 50);
    } else if (itemIndex === 4) {
      if (pcKoreanScatter) pcKoreanScatter.classList.remove('hidden');
      if (pcScatter) pcScatter.classList.add('hidden');
      if (pcAtScatter) pcAtScatter.classList.add('hidden');
      if (pcOpenSkyScatter) pcOpenSkyScatter.classList.add('hidden');
      if (pcPublishingScatter) pcPublishingScatter.classList.add('hidden');
      if (pcSigongsaScatter) pcSigongsaScatter.classList.add('hidden');
      if (pcSocialScatter) pcSocialScatter.classList.add('hidden');
      if (pcTaiwanScatter) pcTaiwanScatter.classList.add('hidden');
      if (pcIcyScatter) pcIcyScatter.classList.add('hidden');
      setTimeout(() => initPhotoScatter('pc', 4), 50);
    } else if (itemIndex === 9) {
      if (pcScatter) pcScatter.classList.remove('hidden');
      if (pcAtScatter) pcAtScatter.classList.add('hidden');
      if (pcOpenSkyScatter) pcOpenSkyScatter.classList.add('hidden');
      if (pcPublishingScatter) pcPublishingScatter.classList.add('hidden');
      if (pcKoreanScatter) pcKoreanScatter.classList.add('hidden');
      if (pcSigongsaScatter) pcSigongsaScatter.classList.add('hidden');
      if (pcSocialScatter) pcSocialScatter.classList.add('hidden');
      if (pcTaiwanScatter) pcTaiwanScatter.classList.add('hidden');
      if (pcIcyScatter) pcIcyScatter.classList.add('hidden');
      setTimeout(() => initPhotoScatter('pc', 9), 50);
    } else if (itemIndex === 5) {
      if (pcSigongsaScatter) pcSigongsaScatter.classList.remove('hidden');
      if (pcScatter) pcScatter.classList.add('hidden');
      if (pcAtScatter) pcAtScatter.classList.add('hidden');
      if (pcOpenSkyScatter) pcOpenSkyScatter.classList.add('hidden');
      if (pcPublishingScatter) pcPublishingScatter.classList.add('hidden');
      if (pcKoreanScatter) pcKoreanScatter.classList.add('hidden');
      if (pcSocialScatter) pcSocialScatter.classList.add('hidden');
      if (pcTaiwanScatter) pcTaiwanScatter.classList.add('hidden');
      if (pcIcyScatter) pcIcyScatter.classList.add('hidden');
      setTimeout(() => initPhotoScatter('pc', 5), 50);
    } else if (itemIndex === 6) {
      if (pcSocialScatter) pcSocialScatter.classList.remove('hidden');
      if (pcScatter) pcScatter.classList.add('hidden');
      if (pcAtScatter) pcAtScatter.classList.add('hidden');
      if (pcOpenSkyScatter) pcOpenSkyScatter.classList.add('hidden');
      if (pcPublishingScatter) pcPublishingScatter.classList.add('hidden');
      if (pcKoreanScatter) pcKoreanScatter.classList.add('hidden');
      if (pcSigongsaScatter) pcSigongsaScatter.classList.add('hidden');
      if (pcTaiwanScatter) pcTaiwanScatter.classList.add('hidden');
      if (pcIcyScatter) pcIcyScatter.classList.add('hidden');
      setTimeout(() => initPhotoScatter('pc', 6), 50);
    } else if (itemIndex === 7) {
      if (pcTaiwanScatter) pcTaiwanScatter.classList.remove('hidden');
      if (pcScatter) pcScatter.classList.add('hidden');
      if (pcAtScatter) pcAtScatter.classList.add('hidden');
      if (pcOpenSkyScatter) pcOpenSkyScatter.classList.add('hidden');
      if (pcPublishingScatter) pcPublishingScatter.classList.add('hidden');
      if (pcKoreanScatter) pcKoreanScatter.classList.add('hidden');
      if (pcSigongsaScatter) pcSigongsaScatter.classList.add('hidden');
      if (pcSocialScatter) pcSocialScatter.classList.add('hidden');
      if (pcIcyScatter) pcIcyScatter.classList.add('hidden');
      setTimeout(() => initPhotoScatter('pc', 7), 50);
    } else if (itemIndex === 8) {
      if (pcIcyScatter) pcIcyScatter.classList.remove('hidden');
      if (pcScatter) pcScatter.classList.add('hidden');
      if (pcAtScatter) pcAtScatter.classList.add('hidden');
      if (pcOpenSkyScatter) pcOpenSkyScatter.classList.add('hidden');
      if (pcPublishingScatter) pcPublishingScatter.classList.add('hidden');
      if (pcKoreanScatter) pcKoreanScatter.classList.add('hidden');
      if (pcSigongsaScatter) pcSigongsaScatter.classList.add('hidden');
      if (pcSocialScatter) pcSocialScatter.classList.add('hidden');
      if (pcTaiwanScatter) pcTaiwanScatter.classList.add('hidden');
      setTimeout(() => initPhotoScatter('pc', 8), 50);
    } else {
      if (pcScatter) pcScatter.classList.add('hidden');
      if (pcAtScatter) pcAtScatter.classList.add('hidden');
      if (pcOpenSkyScatter) pcOpenSkyScatter.classList.add('hidden');
      if (pcPublishingScatter) pcPublishingScatter.classList.add('hidden');
      if (pcKoreanScatter) pcKoreanScatter.classList.add('hidden');
      if (pcSigongsaScatter) pcSigongsaScatter.classList.add('hidden');
      if (pcSocialScatter) pcSocialScatter.classList.add('hidden');
      if (pcTaiwanScatter) pcTaiwanScatter.classList.add('hidden');
      if (pcIcyScatter) pcIcyScatter.classList.add('hidden');
    }
  }

  function closeArchiveDetail() {
    [pcAtPile, pcOpenSkyPile, pcPublishingPile, pcKoreanPile, pcSigongsaPile, pcSocialPile, pcTaiwanPile, pcIcyPile, pcGradPile].forEach(p => p && p.closePreview());
    const gridView = document.querySelector('.pc-archive-grid-view');
    const detailView = document.querySelector('.pc-archive-detail-view');
    if (gridView && detailView) {
      detailView.classList.add('hidden');
      gridView.classList.remove('hidden');
    }
    if (pcScreen) {
      pcScreen.classList.remove('archive-detail-open');
    }

    const pcScatter = document.getElementById('pc-archive-scatter');
    const pcAtScatter = document.getElementById('pc-archive-at-scatter');
    const pcOpenSkyScatter = document.getElementById('pc-archive-opensky-scatter');
    const pcPublishingScatter = document.getElementById('pc-archive-publishing-scatter');
    const pcKoreanScatter = document.getElementById('pc-archive-korean-scatter');
    const pcSigongsaScatter = document.getElementById('pc-archive-sigongsa-scatter');
    const pcSocialScatter = document.getElementById('pc-archive-social-scatter');
    const pcTaiwanScatter = document.getElementById('pc-archive-taiwan-scatter');
    const pcIcyScatter = document.getElementById('pc-archive-icye-scatter');
    if (pcScatter) pcScatter.classList.add('hidden');
    if (pcAtScatter) pcAtScatter.classList.add('hidden');
    if (pcOpenSkyScatter) pcOpenSkyScatter.classList.add('hidden');
    if (pcPublishingScatter) pcPublishingScatter.classList.add('hidden');
    if (pcKoreanScatter) pcKoreanScatter.classList.add('hidden');
    if (pcSigongsaScatter) pcSigongsaScatter.classList.add('hidden');
    if (pcSocialScatter) pcSocialScatter.classList.add('hidden');
    if (pcTaiwanScatter) pcTaiwanScatter.classList.add('hidden');
    if (pcIcyScatter) pcIcyScatter.classList.add('hidden');
  }

  function expandProfile() {
    if (!pcScreen) return;
    collapseArchive();
    collapsePersonal();
    collapseWorks();
    pcScreen.classList.remove('closing-reset');
    pcScreen.classList.add('expanded-profile');
  }

  function collapseProfile() {
    if (!pcScreen || !pcScreen.classList.contains('expanded-profile')) return;
    if (document.activeElement) document.activeElement.blur();
    pcScreen.classList.remove('expanded-profile');
    pcScreen.classList.add('closing-reset');

    const resetHandler = () => {
      pcScreen.classList.remove('closing-reset');
      if (pcBarProfile) pcBarProfile.removeEventListener('mouseleave', resetHandler);
    };
    if (pcBarProfile) {
      pcBarProfile.addEventListener('mouseleave', resetHandler, { once: true });
    }
    setTimeout(resetHandler, 200);
  }

  function expandArchive() {
    if (!pcScreen) return;
    collapseProfile();
    collapsePersonal();
    collapseWorks();
    closeArchiveDetail();
    pcScreen.classList.remove('closing-reset');
    pcScreen.classList.add('expanded-archive');
  }

  function collapseArchive() {
    if (!pcScreen || !pcScreen.classList.contains('expanded-archive')) return;
    if (document.activeElement) document.activeElement.blur();
    closeArchiveDetail();
    pcScreen.classList.remove('expanded-archive');
    pcScreen.classList.remove('archive-detail-open');
    pcScreen.classList.add('closing-reset');

    const resetHandler = () => {
      pcScreen.classList.remove('closing-reset');
      if (pcBarArchive) pcBarArchive.removeEventListener('mouseleave', resetHandler);
    };
    if (pcBarArchive) {
      pcBarArchive.addEventListener('mouseleave', resetHandler, { once: true });
    }
    setTimeout(resetHandler, 200);
  }

  function openPersonalDetail(itemIndex) {
    if (pcPersonalDetailImg) {
      pcPersonalDetailImg.src = `assets/pc_statement_detail_${itemIndex}.png`;
      pcPersonalDetailImg.alt = `자기소개서 ${itemIndex} 상세 내용`;
    }

    const gridView = document.querySelector('.pc-personal-grid-view');
    const detailView = document.querySelector('.pc-personal-detail-view');
    if (gridView && detailView) {
      gridView.classList.add('hidden');
      detailView.classList.remove('hidden');
    }
  }

  function closePersonalDetail() {
    const gridView = document.querySelector('.pc-personal-grid-view');
    const detailView = document.querySelector('.pc-personal-detail-view');
    if (gridView && detailView) {
      detailView.classList.add('hidden');
      gridView.classList.remove('hidden');
    }
  }

  function expandPersonal() {
    if (!pcScreen) return;
    collapseProfile();
    collapseArchive();
    collapseWorks();
    closePersonalDetail();
    pcScreen.classList.remove('closing-reset');
    pcScreen.classList.add('expanded-personal');
  }

  function collapsePersonal() {
    if (!pcScreen || !pcScreen.classList.contains('expanded-personal')) return;
    if (document.activeElement) document.activeElement.blur();
    closePersonalDetail();
    pcScreen.classList.remove('expanded-personal');
    pcScreen.classList.add('closing-reset');

    const resetHandler = () => {
      pcScreen.classList.remove('closing-reset');
      if (pcBarPersonal) pcBarPersonal.removeEventListener('mouseleave', resetHandler);
    };
    if (pcBarPersonal) {
      pcBarPersonal.addEventListener('mouseleave', resetHandler, { once: true });
    }
    setTimeout(resetHandler, 200);
  }

  function expandWorks() {
    if (!pcScreen) return;
    collapseProfile();
    collapseArchive();
    collapsePersonal();
    closePcWorksDetail();
    closePcLandscapeViewer();
    pcScreen.classList.remove('closing-reset');
    pcScreen.classList.add('expanded-works');
  }

  function collapseWorks() {
    if (!pcScreen || !pcScreen.classList.contains('expanded-works')) return;
    if (document.activeElement) document.activeElement.blur();
    closePcWorksDetail();
    closePcLandscapeViewer();
    pcScreen.classList.remove('expanded-works');
    pcScreen.classList.add('closing-reset');

    const resetHandler = () => {
      pcScreen.classList.remove('closing-reset');
      if (pcBarWorks) pcBarWorks.removeEventListener('mouseleave', resetHandler);
    };
    if (pcBarWorks) {
      pcBarWorks.addEventListener('mouseleave', resetHandler, { once: true });
    }
    setTimeout(resetHandler, 200);
  }

  // WORKS Detail & Landscape Viewer
  let activePcWorksId = '1';
  const pcWorksDetailView = document.getElementById('pc-works-detail-view');
  const pcWorksDetailBg = document.getElementById('pc-works-detail-bg');
  const pcWorksDetailClose = document.getElementById('pc-works-detail-close-btn');
  const pcWorksDetailBtnAll = document.getElementById('pc-works-detail-btn-all');
  const pcLinkGame = document.getElementById('pc-link-game');
  const pcLinkExt = document.getElementById('pc-link-ext');
  const pcLinkQuiz = document.getElementById('pc-link-quiz');

  function openPcWorksDetail(idx) {
    activePcWorksId = String(idx);
    if (pcWorksDetailBg) {
      pcWorksDetailBg.src = `assets/pc_works_detail_${idx}.png?v=3`;
      pcWorksDetailBg.alt = `WORKS ${idx} 상세`;
    }

    if (pcLinkGame) pcLinkGame.classList.toggle('active', activePcWorksId === '1');
    if (pcLinkExt) pcLinkExt.classList.toggle('active', activePcWorksId === '2');
    if (pcLinkQuiz) pcLinkQuiz.classList.toggle('active', activePcWorksId === '2');

    const mockupGame = document.getElementById('pc-mockup-link-game');
    const mockupExt = document.getElementById('pc-mockup-link-ext');
    const mockupQuiz = document.getElementById('pc-mockup-link-quiz');
    if (mockupGame) mockupGame.classList.toggle('active', activePcWorksId === '1');
    if (mockupExt) mockupExt.classList.toggle('active', activePcWorksId === '2');
    if (mockupQuiz) mockupQuiz.classList.toggle('active', activePcWorksId === '2');

    const gridView = document.querySelector('.pc-works-grid-view');
    if (gridView && pcWorksDetailView) {
      gridView.classList.add('hidden');
      pcWorksDetailView.classList.remove('hidden');
    }
  }

  function closePcWorksDetail() {
    const gridView = document.querySelector('.pc-works-grid-view');
    if (gridView && pcWorksDetailView) {
      pcWorksDetailView.classList.add('hidden');
      gridView.classList.remove('hidden');
    }
  }

  // PC WORKS Landscape Viewer
  const pcLandscapeViewer = document.getElementById('pc-works-landscape-viewer');
  const pcLandscapeImg = document.getElementById('pc-landscape-img');
  const pcLandscapeCounter = document.getElementById('pc-landscape-counter');
  const pcLandscapeClose = document.getElementById('pc-landscape-close-btn');
  const pcLandscapePrev = document.getElementById('pc-landscape-prev-btn');
  const pcLandscapeNext = document.getElementById('pc-landscape-next-btn');

  let pcLandscapePages = [];
  let pcLandscapeIndex = 0;

  function updatePcLandscapeView() {
    if (!pcLandscapePages || pcLandscapePages.length === 0) return;
    if (pcLandscapeImg) {
      pcLandscapeImg.src = pcLandscapePages[pcLandscapeIndex];
    }
    if (pcLandscapeCounter) {
      pcLandscapeCounter.textContent = `${pcLandscapeIndex + 1}/${pcLandscapePages.length}`;
    }

    // 1페이지(인덱스 0)일 때만 링크 활성화
    const isFirstPage = (pcLandscapeIndex === 0);
    const p1Game = document.getElementById('pc-landscape-link-game');
    const p1Ext = document.getElementById('pc-landscape-link-ext');
    const p1Quiz = document.getElementById('pc-landscape-link-quiz');
    if (p1Game) p1Game.classList.toggle('active', isFirstPage && activePcWorksId === '1');
    if (p1Ext) p1Ext.classList.toggle('active', isFirstPage && activePcWorksId === '2');
    if (p1Quiz) p1Quiz.classList.toggle('active', isFirstPage && activePcWorksId === '2');
  }

  const PC_LANDSCAPE_PAGES = {
    '1': Array.from({ length: 13 }, (_, i) => `assets/pc_works_1_pages/page_${i + 1}.png`),
    '2': Array.from({ length: 5 }, (_, i) => `assets/pc_works_3_pages/page_${i + 1}.png`),
    '3': Array.from({ length: 12 }, (_, i) => `assets/pc_works_5_pages/page_${i + 1}.png`),
    'civic': Array.from({ length: 6 }, (_, i) => `assets/pc_works_civic_pages/page_${i + 1}.png`),
    '4': Array.from({ length: 9 }, (_, i) => `assets/pc_works_2_pages/page_${i + 1}.png`),
    '5': Array.from({ length: 7 }, (_, i) => `assets/pc_works_4_pages/page_${i + 1}.png`),
    '6': Array.from({ length: 12 }, (_, i) => `assets/pc_works_6_pages/page_${i + 1}.png`),
    'works-1': Array.from({ length: 13 }, (_, i) => `assets/pc_works_1_pages/page_${i + 1}.png`),
    'works-2': Array.from({ length: 5 }, (_, i) => `assets/pc_works_3_pages/page_${i + 1}.png`),
    'works-3': Array.from({ length: 12 }, (_, i) => `assets/pc_works_5_pages/page_${i + 1}.png`),
    'works-civic': Array.from({ length: 6 }, (_, i) => `assets/pc_works_civic_pages/page_${i + 1}.png`),
    'works-4': Array.from({ length: 9 }, (_, i) => `assets/pc_works_2_pages/page_${i + 1}.png`),
    'works-5': Array.from({ length: 7 }, (_, i) => `assets/pc_works_4_pages/page_${i + 1}.png`),
    'works-6': Array.from({ length: 12 }, (_, i) => `assets/pc_works_6_pages/page_${i + 1}.png`)
  };

  function openPcLandscapeViewer(workId) {
    activePcWorksId = String(workId);
    pcLandscapePages = PC_LANDSCAPE_PAGES[activePcWorksId] || PC_LANDSCAPE_PAGES[`works-${workId}`] || PC_LANDSCAPE_PAGES['1'];
    const pParam = parseInt(urlParams.get('p') || '1', 10);
    pcLandscapeIndex = Math.max(0, Math.min(pParam - 1, pcLandscapePages.length - 1));
    updatePcLandscapeView();
    if (pcLandscapeViewer) {
      pcLandscapeViewer.classList.remove('hidden');
    }
  }

  function closePcLandscapeViewer() {
    if (pcLandscapeViewer) {
      pcLandscapeViewer.classList.add('hidden');
    }
  }

  function collapseAllPcPanels() {
    collapseProfile();
    collapseArchive();
    collapsePersonal();
    collapseWorks();
  }

  // 1. PROFILE 확장 / 닫기
  if (pcMoreProfile) {
    pcMoreProfile.addEventListener('click', (e) => {
      e.stopPropagation();
      expandProfile();
    });
  }
  if (pcBarProfile) {
    pcBarProfile.addEventListener('click', () => {
      if (!pcScreen) return;
      if (pcScreen.classList.contains('expanded-archive') || pcScreen.classList.contains('expanded-personal') || pcScreen.classList.contains('expanded-works')) {
        expandProfile();
      } else if (!pcScreen.classList.contains('expanded-profile')) {
        expandProfile();
      }
    });
  }
  if (pcProfileClose) {
    pcProfileClose.addEventListener('click', (e) => {
      e.stopPropagation();
      collapseProfile();
    });
  }

  // 2. ARCHIVE 확장 / 닫기
  if (pcMoreArchive) {
    pcMoreArchive.addEventListener('click', (e) => {
      e.stopPropagation();
      expandArchive();
    });
  }
  if (pcBarArchive) {
    pcBarArchive.addEventListener('click', () => {
      if (!pcScreen) return;
      if (pcScreen.classList.contains('expanded-profile') || pcScreen.classList.contains('expanded-personal') || pcScreen.classList.contains('expanded-works')) {
        expandArchive();
      } else if (!pcScreen.classList.contains('expanded-archive')) {
        expandArchive();
      }
    });
  }
  if (pcArchiveClose) {
    pcArchiveClose.addEventListener('click', (e) => {
      e.stopPropagation();
      collapseArchive();
    });
  }
  if (pcArchiveDetailClose) {
    pcArchiveDetailClose.addEventListener('click', (e) => {
      e.stopPropagation();
      closeArchiveDetail();
    });
  }

  // 3. PERSONAL STATEMENT 확장 / 닫기
  if (pcMorePersonal) {
    pcMorePersonal.addEventListener('click', (e) => {
      e.stopPropagation();
      expandPersonal();
    });
  }
  if (pcBarPersonal) {
    pcBarPersonal.addEventListener('click', () => {
      if (!pcScreen) return;
      if (pcScreen.classList.contains('expanded-profile') || pcScreen.classList.contains('expanded-archive') || pcScreen.classList.contains('expanded-works')) {
        expandPersonal();
      } else if (!pcScreen.classList.contains('expanded-personal')) {
        expandPersonal();
      }
    });
  }
  if (pcPersonalClose) {
    pcPersonalClose.addEventListener('click', (e) => {
      e.stopPropagation();
      collapsePersonal();
    });
  }

  // 4. WORKS 확장 / 닫기
  if (pcMoreWorks) {
    pcMoreWorks.addEventListener('click', (e) => {
      e.stopPropagation();
      expandWorks();
    });
  }
  if (pcBarWorks) {
    pcBarWorks.addEventListener('click', () => {
      if (!pcScreen) return;
      if (pcScreen.classList.contains('expanded-profile') || pcScreen.classList.contains('expanded-archive') || pcScreen.classList.contains('expanded-personal')) {
        expandWorks();
      } else if (!pcScreen.classList.contains('expanded-works')) {
        expandWorks();
      }
    });
  }
  if (pcWorksClose) {
    pcWorksClose.addEventListener('click', (e) => {
      e.stopPropagation();
      collapseWorks();
    });
  }

  // WORKS 7개 버튼 클릭 시 상세 화면 표시
  pcWorksItemBtns.forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      const idx = btn.dataset.index;
      openPcWorksDetail(idx);
    });
  });

  if (pcWorksDetailClose) {
    pcWorksDetailClose.addEventListener('click', (e) => {
      e.stopPropagation();
      closePcWorksDetail();
    });
  }

  const navProfile = document.querySelector('.pc-works-bar-nav-profile');
  const navArchive = document.querySelector('.pc-works-bar-nav-archive');
  const navPersonal = document.querySelector('.pc-works-bar-nav-personal');
  if (navProfile) navProfile.addEventListener('click', (e) => { e.stopPropagation(); closePcWorksDetail(); expandProfile(); });
  if (navArchive) navArchive.addEventListener('click', (e) => { e.stopPropagation(); closePcWorksDetail(); expandArchive(); });
  if (navPersonal) navPersonal.addEventListener('click', (e) => { e.stopPropagation(); closePcWorksDetail(); expandPersonal(); });

  if (pcWorksDetailBtnAll) {
    pcWorksDetailBtnAll.addEventListener('click', (e) => {
      e.stopPropagation();
      openPcLandscapeViewer(activePcWorksId);
    });
  }

  if (pcLandscapeClose) {
    pcLandscapeClose.addEventListener('click', (e) => {
      e.stopPropagation();
      closePcLandscapeViewer();
    });
  }

  if (pcLandscapePrev) {
    pcLandscapePrev.addEventListener('click', (e) => {
      e.stopPropagation();
      if (!pcLandscapePages || pcLandscapePages.length === 0) return;
      pcLandscapeIndex = (pcLandscapeIndex - 1 + pcLandscapePages.length) % pcLandscapePages.length;
      updatePcLandscapeView();
    });
  }

  if (pcLandscapeNext) {
    pcLandscapeNext.addEventListener('click', (e) => {
      e.stopPropagation();
      if (!pcLandscapePages || pcLandscapePages.length === 0) return;
      pcLandscapeIndex = (pcLandscapeIndex + 1) % pcLandscapePages.length;
      updatePcLandscapeView();
    });
  }

  window.addEventListener('keydown', (e) => {
    if (pcLandscapeViewer && !pcLandscapeViewer.classList.contains('hidden')) {
      if (e.key === 'Escape') {
        closePcLandscapeViewer();
      } else if (e.key === 'ArrowLeft') {
        if (pcLandscapePages && pcLandscapePages.length > 0) {
          pcLandscapeIndex = (pcLandscapeIndex - 1 + pcLandscapePages.length) % pcLandscapePages.length;
          updatePcLandscapeView();
        }
      } else if (e.key === 'ArrowRight') {
        if (pcLandscapePages && pcLandscapePages.length > 0) {
          pcLandscapeIndex = (pcLandscapeIndex + 1) % pcLandscapePages.length;
          updatePcLandscapeView();
        }
      }
    }
  });

  // 상단 네비게이션 버튼 (PC_home,뒤로가기_botton.png)
  const pcBtnHome = document.querySelector('.pc-btn-home');
  const pcBtnBack = document.querySelector('.pc-btn-back');
  if (pcBtnHome) {
    pcBtnHome.addEventListener('click', (e) => {
      e.stopPropagation();
      collapseArchive();
    });
  }
  if (pcBtnBack) {
    pcBtnBack.addEventListener('click', (e) => {
      e.stopPropagation();
      closeArchiveDetail();
    });
  }

  // 4. ARCHIVE 10개 버튼 클릭 시 상세 화면 표시
  pcArchiveItemBtns.forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      const idx = parseInt(btn.dataset.index, 10);
      openArchiveDetail(idx);
    });
  });

  // 5. PERSONAL STATEMENT 4개 버튼 클릭 시 상세 화면 표시
  pcPersonalItemBtns.forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      const idx = parseInt(btn.dataset.index, 10);
      openPersonalDetail(idx);
    });
  });

  if (pcPersonalDetailClose) {
    pcPersonalDetailClose.addEventListener('click', (e) => {
      e.stopPropagation();
      closePersonalDetail();
    });
  }

  // 버전 전환이나 스플래시 복귀 시 확장 상태 초기화
  if (ctrlBackSplash) {
    ctrlBackSplash.addEventListener('click', collapseAllPcPanels);
  }
  modeButtons.forEach(btn => {
    btn.addEventListener('click', collapseAllPcPanels);
  });

  // URL 파라미터로 expand=profile, archive, personal, works 진입 지원
  if (urlParams.get('expand') === 'profile') {
    expandProfile();
  } else if (urlParams.get('expand') === 'archive') {
    expandArchive();
    const itemParam = urlParams.get('item');
    if (itemParam) {
      openArchiveDetail(parseInt(itemParam, 10));
    }
  } else if (urlParams.get('expand') === 'personal') {
    expandPersonal();
  } else if (urlParams.get('expand') === 'works') {
    expandWorks();
    const workParam = urlParams.get('work');
    if (workParam) {
      openPcWorksDetail(workParam);
    }
    if (urlParams.get('viewer') === 'true') {
      openPcLandscapeViewer(workParam || '1');
    }
  }
});
