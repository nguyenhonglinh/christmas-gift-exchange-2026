import type { BackgroundMusic } from '../bgMusic';
import { icon } from '../icons';
import { ALL_MEMORY_PRELOAD_URLS, MEMORY_SLIDES } from '../memories';
import { popBrandEmblem, replayClassAnimation } from '../utils/effects';
import { buildMemorySlideHTML } from '../views/memoriesView';

const SLIDE_DURATION_MS = 1400;

const FX_CYCLE = [
  'zoom-burst',
  'tilt-drop',
  'glide-left',
  'bloom-in',
  'tilt-pop',
  'glide-right',
] as const;

export interface MemoriesControllerHooks {
  root: HTMLElement;
  music: BackgroundMusic;
  signal: AbortSignal | undefined;
  onBack: () => void;
  onContinue: () => void;
}

export class MemoriesController {
  index = 0;
  playing = true;
  gridOpen = false;
  private timer: number | null = null;
  private preloaded = false;

  resetForEntry(): void {
    this.index = 0;
    this.playing = true;
    this.gridOpen = false;
  }

  openFromNav(): void {
    this.gridOpen = false;
    this.playing = true;
  }

  stop(): void {
    if (this.timer !== null) {
      window.clearTimeout(this.timer);
      this.timer = null;
    }
  }

  private preloadImages(): void {
    if (this.preloaded) return;
    this.preloaded = true;
    ALL_MEMORY_PRELOAD_URLS.forEach((src) => {
      const pre = new Image();
      pre.decoding = 'async';
      pre.src = src;
    });
  }

  bindEvents(hooks: MemoriesControllerHooks): void {
    this.preloadImages();

    const { root, music, signal, onBack, onContinue } = hooks;
    const stage = document.getElementById('memStage');
    const viewport = document.getElementById('memViewport');
    const slotA = document.getElementById('memSlotA');
    const slotB = document.getElementById('memSlotB');
    const dateText = document.getElementById('memDateText');
    const eyebrowEl = document.getElementById('memEyebrow');
    const captionBody = document.getElementById('memCaptionBody');
    const titleEl = document.getElementById('memChapterTitle');
    const subEl = document.getElementById('memChapterSub');
    const playBtn = document.getElementById('memPlayBtn');
    const musicBtn = document.getElementById('memMusicBtn');
    const gridBtn = document.getElementById('memGridBtn');
    const likeBtn = document.getElementById('memLikeBtn');
    const heartsLayer = document.getElementById('memHeartsLayer');
    const lightLeak = document.getElementById('memLightLeak');
    const gridView = document.getElementById('memGridView');
    const gridCloseBtn = document.getElementById('memGridCloseBtn');
    const tapFeedback = document.getElementById('memTapFeedback');

    const spawnHearts = (xPct?: number, count = 6) => {
      if (!heartsLayer) return;
      const glyphs = ['♥', '✨', '♥', '🎄', '❄️', '♥'];
      for (let i = 0; i < count; i++) {
        const el = document.createElement('span');
        el.className = 'mem-float-heart';
        el.textContent = glyphs[i % glyphs.length];
        if (typeof xPct === 'number') {
          el.style.left = `${Math.min(88, Math.max(12, xPct + (Math.random() - 0.5) * 14))}%`;
        } else {
          el.style.right = `${14 + Math.random() * 52}px`;
        }
        el.style.setProperty('--dx', `${(Math.random() - 0.5) * 58}px`);
        el.style.animationDelay = `${i * 55}ms`;
        heartsLayer.appendChild(el);
        window.setTimeout(() => el.remove(), 1450);
      }
    };

    let activeSlot: 'A' | 'B' = 'A';

    const flashTapGlyph = (iconName: 'play' | 'pause') => {
      if (!tapFeedback) return;
      tapFeedback.innerHTML = icon(iconName, 26);
      replayClassAnimation(tapFeedback, 'is-pop');
    };

    const updateProgressBars = () => {
      root.querySelectorAll<HTMLElement>('[data-slide-seg]').forEach((seg) => {
        const si = Number(seg.dataset.slideSeg);
        const fill = seg.querySelector<HTMLElement>('.mem-progress__fill');
        if (!fill) return;
        fill.style.transition = 'none';
        if (si < this.index) {
          fill.style.transform = 'scaleX(1)';
        } else if (si > this.index) {
          fill.style.transform = 'scaleX(0)';
        } else if (this.playing && !this.gridOpen) {
          fill.style.transform = 'scaleX(0)';
          void fill.offsetWidth;
          fill.style.transition = `transform ${SLIDE_DURATION_MS}ms linear`;
          fill.style.transform = 'scaleX(1)';
        } else {
          fill.style.transform = 'scaleX(1)';
        }
      });
    };

    const syncStripAndGrid = () => {
      root.querySelectorAll<HTMLButtonElement>('[data-mem-jump]').forEach((btn) => {
        btn.classList.toggle('is-current', Number(btn.dataset.memJump) === this.index);
      });
    };

    const scheduleNext = () => {
      this.stop();
      if (!this.playing || this.gridOpen) return;
      this.timer = window.setTimeout(() => {
        showSlide((this.index + 1) % MEMORY_SLIDES.length);
      }, SLIDE_DURATION_MS);
    };

    const showSlide = (nextIdx: number, instant = false) => {
      const idx = (nextIdx + MEMORY_SLIDES.length) % MEMORY_SLIDES.length;
      const slide = MEMORY_SLIDES[idx];
      this.index = idx;

      if (!instant && slotA && slotB) {
        const incoming = activeSlot === 'A' ? slotB : slotA;
        const outgoing = activeSlot === 'A' ? slotA : slotB;
        activeSlot = activeSlot === 'A' ? 'B' : 'A';
        const fx = slide.fx ?? FX_CYCLE[idx % FX_CYCLE.length];

        incoming.innerHTML = buildMemorySlideHTML(slide);
        incoming.className = `mem-slide mem-layout--${slide.layout} mem-kb--${slide.kb} mem-fx--${fx}`;
        incoming.removeAttribute('aria-hidden');
        void incoming.offsetWidth;
        incoming.classList.add('is-active');
        outgoing.classList.remove('is-active');
        outgoing.classList.add('is-exiting');
        outgoing.setAttribute('aria-hidden', 'true');
        replayClassAnimation(lightLeak, 'is-flashing');

        if (idx === MEMORY_SLIDES.length - 1) {
          spawnHearts(50, 8);
        }
      }

      if (dateText) dateText.textContent = slide.dateLabel;
      if (eyebrowEl) eyebrowEl.textContent = slide.eyebrow;
      if (titleEl) titleEl.textContent = slide.title;
      if (subEl) subEl.textContent = slide.caption;

      if (!instant) {
        replayClassAnimation(captionBody, 'is-entering');
      }

      syncStripAndGrid();
      updateProgressBars();
      scheduleNext();
    };

    const setPlaying = (next: boolean, showGlyph = false) => {
      this.playing = next;
      if (playBtn) {
        const label = next ? 'Tạm dừng' : 'Phát tiếp';
        playBtn.innerHTML = icon(next ? 'pause' : 'play', 14);
        playBtn.setAttribute('aria-pressed', String(!next));
        playBtn.setAttribute('aria-label', label);
        playBtn.setAttribute('title', label);
      }
      stage?.classList.toggle('is-paused', !next);
      if (showGlyph) flashTapGlyph(next ? 'play' : 'pause');
      updateProgressBars();
      scheduleNext();
    };

    const setGridOpen = (open: boolean) => {
      this.gridOpen = open;
      stage?.classList.toggle('is-grid-open', open);
      if (gridView) gridView.hidden = !open;
      if (gridBtn) {
        gridBtn.classList.toggle('is-on', open);
        gridBtn.setAttribute('aria-pressed', String(open));
      }
      updateProgressBars();
      scheduleNext();
    };

    playBtn?.addEventListener('click', (e) => {
      e.stopPropagation();
      setPlaying(!this.playing, false);
    });

    musicBtn?.addEventListener('click', (e) => {
      e.stopPropagation();
      music.toggle();
    });

    likeBtn?.addEventListener('click', (e) => {
      e.stopPropagation();
      replayClassAnimation(likeBtn, 'is-pop');
      popBrandEmblem();
      spawnHearts(undefined, 7);
    });

    gridBtn?.addEventListener('click', (e) => {
      e.stopPropagation();
      setGridOpen(!this.gridOpen);
    });

    gridCloseBtn?.addEventListener('click', (e) => {
      e.stopPropagation();
      setGridOpen(false);
    });

    let startX = 0;
    let startY = 0;
    viewport?.addEventListener('pointerdown', (e: PointerEvent) => {
      startX = e.clientX;
      startY = e.clientY;
    });

    viewport?.addEventListener('pointerup', (e: PointerEvent) => {
      if (this.gridOpen) return;
      const dx = e.clientX - startX;
      const dy = e.clientY - startY;
      if (Math.abs(dx) > 36 && Math.abs(dx) > Math.abs(dy)) {
        showSlide(dx < 0 ? this.index + 1 : this.index - 1);
        return;
      }
      if (Math.abs(dx) < 12 && Math.abs(dy) < 12) {
        const rect = viewport.getBoundingClientRect();
        const relX = (e.clientX - rect.left) / rect.width;
        if (relX < 0.3) {
          showSlide(this.index - 1);
        } else if (relX > 0.7) {
          showSlide(this.index + 1);
        } else {
          setPlaying(!this.playing, true);
        }
      }
    });

    root.querySelectorAll<HTMLButtonElement>('[data-mem-jump]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const idx = Number(btn.dataset.memJump);
        setGridOpen(false);
        showSlide(idx);
      });
    });

    document.addEventListener(
      'keydown',
      (e: KeyboardEvent) => {
        if (this.gridOpen) {
          if (e.key === 'Escape') setGridOpen(false);
          return;
        }
        if (e.key === 'ArrowRight') showSlide(this.index + 1);
        else if (e.key === 'ArrowLeft') showSlide(this.index - 1);
        else if (e.key === ' ') {
          e.preventDefault();
          setPlaying(!this.playing, true);
        }
      },
      { signal },
    );

    document.getElementById('backBtn')?.addEventListener('click', onBack);
    document.getElementById('continueBtn')?.addEventListener('click', onContinue);

    showSlide(this.index, true);
  }
}
