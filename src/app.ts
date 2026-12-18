import { BackgroundMusic } from './bgMusic';
import { renderChristmasCabinSvg, renderFallingSnowPetals } from './christmasStage';
import { MemoriesController } from './controllers/memoriesController';
import { StatsController } from './controllers/statsController';
import {
  BGM_SRC,
  CAFE_ITEMS,
  CAFE_PICKER_CONFIG,
  DEFAULT_EVENT_DAY,
  DEFAULT_TIME_SLOT,
  EARLY_DAY_ROASTS,
  FOOD_ITEMS,
  FOOD_PICKER_CONFIG,
  INVITE_DECLINE_LINES,
  MEME_ASSETS,
  MIN_EVENT_DAY,
  STEP_TITLES,
} from './data/eventConfig';
import { brandGiftIcon, icon } from './icons';
import { ALL_MEMORY_PRELOAD_URLS } from './memories';
import {
  getOrCreateSubmissionId,
  resetSubmissionId,
  submitInvitationToSheet,
  type SheetSubmissionPayload,
} from './sheetSync';
import type { InvitationState, SpotPickerConfig, StepName, ThemeMode } from './types';
import { flyToTarget, popBrandEmblem, replayClassAnimation } from './utils/effects';
import {
  escapeHTML,
  formatDec2026Full,
  formatDec2026Short,
  getDec2026Weekday,
  pickedItems,
  picksBadge,
  toggleId,
} from './utils/format';
import { renderMemoriesStep } from './views/memoriesView';
import { renderStatsStep } from './views/statsView';
import {
  buildShareSummary,
  renderGiftsStep,
  renderInviteStep,
  renderPlanStep,
  renderRulesStep,
  renderSpotPickerStep,
  renderSummaryStep,
  renderWelcomeStep,
} from './views/steps';
import { renderXmasFrame } from './xmasFrame';

export class ChristmasInvitationApp {
  private root: HTMLElement;
  private mainEl: HTMLElement | null = null;
  private petalsEl: HTMLElement | null = null;
  private cornerEl: HTMLElement | null = null;
  private lastBurstState = false;
  private lastCornerCelebrate = false;
  private currentStep: StepName = 'invite';
  private returnStep: StepName = 'welcome';
  private hasPlayedIntro = false;
  private stepAbort: AbortController | null = null;
  private roastCount = 0;
  private roastTimer: number | null = null;
  private noClickCount = 0;

  private theme: ThemeMode = 'light';
  private snowPaused = false;

  private music = new BackgroundMusic(BGM_SRC);
  private memories = new MemoriesController();
  private stats = new StatsController();

  private state: InvitationState = {
    selectedDay: DEFAULT_EVENT_DAY,
    guestName: '',
    selectedTime: DEFAULT_TIME_SLOT,
    selectedFoods: [],
    foodPlace: '',
    selectedCafes: [],
    cafePlace: '',
    gift1Ready: false,
    gift2Ready: false,
    submissionId: getOrCreateSubmissionId(),
  };
  private lastSyncedSignature = '';

  constructor(root: HTMLElement) {
    this.root = root;
  }

  private isStatsLocation(): boolean {
    const hash = window.location.hash.replace(/^#\/?/, '').toLowerCase();
    const params = new URLSearchParams(window.location.search);
    return hash === 'thongke' || hash === 'stats' || params.get('stats') === '1';
  }

  init(): void {
    if (this.isStatsLocation()) {
      this.currentStep = 'stats';
    }
    this.mountShell();
    this.renderStep();
    this.hasPlayedIntro = true;
    this.scheduleAssetPreload();

    window.addEventListener('hashchange', () => {
      if (this.isStatsLocation() && this.currentStep !== 'stats') {
        this.returnStep = this.currentStep;
        this.navigateTo('stats');
      } else if (!this.isStatsLocation() && this.currentStep === 'stats') {
        this.navigateTo(this.returnStep === 'stats' ? 'invite' : this.returnStep);
      }
    });
  }

  private scheduleAssetPreload(): void {
    const loadAll = () => {
      [
        MEME_ASSETS.catPlease,
        MEME_ASSETS.catAngry,
        MEME_ASSETS.thankyou,
        ...ALL_MEMORY_PRELOAD_URLS.slice(0, 6),
        ...FOOD_ITEMS.map((i) => i.image),
        ...CAFE_ITEMS.map((i) => i.image),
        ...ALL_MEMORY_PRELOAD_URLS.slice(6),
      ].forEach((src) => {
        const img = new Image();
        img.decoding = 'async';
        img.src = src;
      });
    };

    const win = window as Window & {
      requestIdleCallback?: (cb: () => void, opts?: { timeout: number }) => number;
    };
    if (win.requestIdleCallback) {
      win.requestIdleCallback(loadAll, { timeout: 1500 });
    } else {
      window.setTimeout(loadAll, 600);
    }
  }

  private navigateTo(next: StepName): void {
    if (next === this.currentStep) return;
    if (next === 'invite') {
      this.noClickCount = 0;
    }

    if (next === 'stats' && !this.isStatsLocation()) {
      window.history.replaceState(null, '', '#thongke');
    } else if (next !== 'stats' && this.isStatsLocation()) {
      const cleanUrl = `${window.location.pathname}${window.location.search.replace(/([?&])stats=1(&|$)/, '$1').replace(/[?&]$/, '')}`;
      window.history.replaceState(null, '', cleanUrl || '/');
    }

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const doc = document as Document & {
      startViewTransition?: (cb: () => void) => { finished: Promise<void> };
    };

    const doUpdate = () => {
      this.currentStep = next;
      this.renderStep();
      window.scrollTo({ top: 0, behavior: 'auto' });
    };

    const moveFocus = () => {
      const h1 = this.mainEl?.querySelector<HTMLElement>('h1[tabindex="-1"]');
      h1?.focus({ preventScroll: true });
    };

    if (!doc.startViewTransition || reduced) {
      doUpdate();
      moveFocus();
      return;
    }

    const transition = doc.startViewTransition(doUpdate);
    transition.finished.finally(moveFocus);
  }

  private mountShell(): void {
    document.documentElement.dataset.theme = this.theme;
    document.documentElement.dataset.snowPaused = String(this.snowPaused);

    this.root.innerHTML = `
      ${renderXmasFrame()}

      <div class="petals-backdrop" id="petalsBackdrop" aria-hidden="true">
        ${renderFallingSnowPetals(false)}
      </div>

      <div class="corner-cabin" id="cornerCabin" aria-hidden="true" hidden>
        ${renderChristmasCabinSvg(false, false)}
      </div>

      <div class="app">
        <a href="#main-content" class="visually-hidden">Chuyển đến nội dung chính</a>

        <header class="header">
          <button
            type="button"
            class="logo"
            id="brandHomeBtn"
            aria-label="Quay về thiệp mời đầu tiên"
          >
            <span class="logo__icon" data-fly-target>${brandGiftIcon(34)}</span>
            <span class="logo__text">
              <span class="logo__name">NOEL 2026</span>
              <span class="logo__sub label">GIFT EXCHANGE</span>
            </span>
          </button>

          <div class="header__controls">
            <button
              type="button"
              class="header-mem-btn"
              id="memoriesNavBtn"
              aria-label="Xem kỷ niệm 1 năm vừa qua"
              aria-pressed="false"
              title="Kỷ niệm 1 năm"
            >
              ${icon('memories', 15)}
              <span>Kỷ niệm</span>
            </button>
            <button
              type="button"
              class="icon-btn is-armed"
              id="musicToggleBtn"
              aria-label="Bật nhạc nền"
              aria-pressed="false"
              title="Nhạc nền Giáng Sinh"
            >
              ${icon('music', 16)}
            </button>
            <button
              type="button"
              class="icon-btn"
              id="snowToggleBtn"
              aria-label="Tắt tuyết rơi"
              aria-pressed="false"
              title="Tắt tuyết rơi"
            >
              ${icon('snow', 16)}
            </button>
            <button
              type="button"
              class="icon-btn"
              id="themeToggleBtn"
              aria-label="Chuyển sang đêm Noel"
              aria-pressed="false"
              title="Chuyển sang đêm Noel"
            >
              ${icon('moon', 16)}
            </button>
          </div>
        </header>

        <main id="main-content" class="wizard-main"></main>
      </div>
    `;

    this.petalsEl = document.getElementById('petalsBackdrop');
    this.cornerEl = document.getElementById('cornerCabin');
    this.mainEl = document.getElementById('main-content');
    this.bindChromeEvents();
  }

  private renderStep(): void {
    const burst = this.currentStep === 'welcome' || this.currentStep === 'summary';

    document.title =
      this.currentStep === 'summary'
        ? `Phiếu hẹn ${formatDec2026Short(this.state.selectedDay)} | Christmas Gift Exchange 2026`
        : STEP_TITLES[this.currentStep];

    if (this.petalsEl && burst !== this.lastBurstState) {
      this.lastBurstState = burst;
      this.petalsEl.innerHTML = renderFallingSnowPetals(burst);
    }

    if (this.cornerEl) {
      const showCorner = this.currentStep !== 'invite';
      this.cornerEl.hidden = !showCorner;
      if (showCorner && burst !== this.lastCornerCelebrate) {
        this.lastCornerCelebrate = burst;
        this.cornerEl.innerHTML = renderChristmasCabinSvg(burst, false);
      }
    }

    const memBtn = document.getElementById('memoriesNavBtn');
    if (memBtn) {
      const onMem = this.currentStep === 'memories';
      memBtn.classList.toggle('is-active', onMem);
      memBtn.setAttribute('aria-pressed', String(onMem));
    }

    if (this.mainEl) {
      this.mainEl.innerHTML = this.renderCurrentStep();
    }

    this.bindStepEvents();
    this.syncMusicButtons();
  }

  private syncMusicButtons(): void {
    const playing = this.music.isPlaying;
    const available = this.music.isAvailable;
    const awaiting = this.music.isAwaitingGesture;
    const label = playing ? 'Tắt nhạc nền' : 'Bật nhạc nền';
    const eqHtml = '<span class="mem-eq" aria-hidden="true"><i></i><i></i><i></i></span>';

    const headerBtn = document.getElementById('musicToggleBtn');
    if (headerBtn) {
      headerBtn.hidden = !available;
      headerBtn.classList.toggle('is-active', playing);
      headerBtn.classList.toggle('is-armed', awaiting);
      headerBtn.classList.toggle('is-off', !playing && !awaiting);
      headerBtn.setAttribute('aria-pressed', String(playing));
      headerBtn.setAttribute('aria-label', label);
      headerBtn.setAttribute('title', label);
      headerBtn.innerHTML = playing ? eqHtml : awaiting ? icon('music', 16) : icon('musicOff', 16);
    }

    const memBtn = document.getElementById('memMusicBtn');
    if (memBtn) {
      memBtn.hidden = !available;
      memBtn.classList.toggle('is-on', playing);
      memBtn.setAttribute('aria-pressed', String(playing));
      memBtn.setAttribute('aria-label', label);
      memBtn.setAttribute('title', label);
      memBtn.innerHTML = playing ? eqHtml : awaiting ? icon('music', 15) : icon('musicOff', 15);
    }
  }

  private renderCurrentStep(): string {
    switch (this.currentStep) {
      case 'invite':
        return renderInviteStep(!this.hasPlayedIntro);
      case 'welcome':
        return renderWelcomeStep();
      case 'memories':
        return renderMemoriesStep({
          index: this.memories.index,
          playing: this.memories.playing,
          gridOpen: this.memories.gridOpen,
          musicPlaying: this.music.isPlaying,
          musicAwaitingGesture: this.music.isAwaitingGesture,
        });
      case 'plan':
        return renderPlanStep(this.state);
      case 'food':
        return renderSpotPickerStep(
          FOOD_PICKER_CONFIG,
          this.state.selectedFoods,
          this.state.foodPlace,
        );
      case 'cafe':
        return renderSpotPickerStep(
          CAFE_PICKER_CONFIG,
          this.state.selectedCafes,
          this.state.cafePlace,
        );
      case 'rules':
        return renderRulesStep();
      case 'gifts':
        return renderGiftsStep(this.state);
      case 'summary':
        return renderSummaryStep(this.state);
      case 'stats':
        return renderStatsStep(this.stats.getViewState());
    }
  }

  private bindChromeEvents(): void {
    this.bindBackgroundMusic();

    document.getElementById('brandHomeBtn')?.addEventListener('click', () => {
      this.navigateTo('invite');
    });

    document.getElementById('memoriesNavBtn')?.addEventListener('click', () => {
      if (this.currentStep === 'memories') {
        this.navigateTo(this.returnStep === 'memories' ? 'invite' : this.returnStep);
      } else {
        this.returnStep = this.currentStep;
        this.memories.openFromNav();
        this.navigateTo('memories');
      }
    });

    document.getElementById('snowToggleBtn')?.addEventListener('click', () => {
      this.snowPaused = !this.snowPaused;
      document.documentElement.dataset.snowPaused = String(this.snowPaused);
      const btn = document.getElementById('snowToggleBtn');
      if (btn) {
        const label = this.snowPaused ? 'Bật tuyết rơi' : 'Tắt tuyết rơi';
        btn.classList.toggle('is-off', this.snowPaused);
        btn.setAttribute('aria-pressed', String(this.snowPaused));
        btn.setAttribute('aria-label', label);
        btn.setAttribute('title', label);
      }
    });

    document.getElementById('themeToggleBtn')?.addEventListener('click', () => {
      this.theme = this.theme === 'light' ? 'dusk' : 'light';
      document.documentElement.dataset.theme = this.theme;
      const metaTheme = document.querySelector('meta[name="theme-color"]');
      if (metaTheme) {
        metaTheme.setAttribute('content', this.theme === 'dusk' ? '#1d1217' : '#fff7f6');
      }
      const btn = document.getElementById('themeToggleBtn');
      if (btn) {
        const label = this.theme === 'dusk' ? 'Chuyển sang nền sáng' : 'Chuyển sang đêm Noel';
        btn.classList.toggle('is-active', this.theme === 'dusk');
        btn.setAttribute('aria-pressed', String(this.theme === 'dusk'));
        btn.setAttribute('aria-label', label);
        btn.setAttribute('title', label);
        btn.innerHTML = icon(this.theme === 'dusk' ? 'sun' : 'moon', 16);
      }
    });
  }

  private bindBackgroundMusic(): void {
    const music = this.music;
    const headerBtn = document.getElementById('musicToggleBtn');

    music.onChange(() => this.syncMusicButtons());
    this.syncMusicButtons();

    headerBtn?.addEventListener('click', () => {
      music.toggle();
    });

    const GESTURES = ['pointerdown', 'touchstart', 'touchend', 'click', 'keydown'] as const;
    const cleanup = () => {
      GESTURES.forEach((type) => window.removeEventListener(type, kickoff, true));
    };

    const kickoff = (e: Event) => {
      const target = e.target;
      if (target instanceof Element && target.closest('#musicToggleBtn, #memMusicBtn')) return;
      if (music.isMutedByUser || !music.isAvailable) return cleanup();
      if (music.isPlaying) return cleanup();
      void music.start(false).then((ok) => {
        if (ok) cleanup();
      });
    };

    GESTURES.forEach((type) =>
      window.addEventListener(type, kickoff, { capture: true, passive: true }),
    );

    void music.tryAutoplay().then((ok) => {
      if (ok) cleanup();
    });
  }

  private bindStepEvents(): void {
    this.stepAbort?.abort();
    this.stepAbort = new AbortController();
    this.memories.stop();
    if (this.roastTimer !== null) {
      window.clearTimeout(this.roastTimer);
      this.roastTimer = null;
    }

    switch (this.currentStep) {
      case 'invite':
        this.bindInviteEvents();
        break;
      case 'welcome':
        document.getElementById('backBtn')?.addEventListener('click', () => this.navigateTo('invite'));
        document.getElementById('continueBtn')?.addEventListener('click', () => {
          this.returnStep = 'welcome';
          this.memories.resetForEntry();
          this.navigateTo('memories');
        });
        break;
      case 'memories':
        this.memories.bindEvents({
          root: this.root,
          music: this.music,
          signal: this.stepAbort.signal,
          onBack: () =>
            this.navigateTo(this.returnStep === 'memories' ? 'welcome' : this.returnStep),
          onContinue: () => this.navigateTo('plan'),
        });
        break;
      case 'plan':
        this.bindPlanEvents();
        break;
      case 'food':
        this.bindSpotPickerEvents(
          FOOD_PICKER_CONFIG,
          () => this.state.selectedFoods,
          (ids) => {
            this.state.selectedFoods = ids;
          },
          () => this.state.foodPlace,
          (val) => {
            this.state.foodPlace = val;
          },
        );
        break;
      case 'cafe':
        this.bindSpotPickerEvents(
          CAFE_PICKER_CONFIG,
          () => this.state.selectedCafes,
          (ids) => {
            this.state.selectedCafes = ids;
          },
          () => this.state.cafePlace,
          (val) => {
            this.state.cafePlace = val;
          },
        );
        break;
      case 'rules':
        document.getElementById('backBtn')?.addEventListener('click', () => this.navigateTo('cafe'));
        document.getElementById('continueBtn')?.addEventListener('click', () => this.navigateTo('gifts'));
        break;
      case 'gifts':
        this.bindGiftsEvents();
        break;
      case 'summary':
        this.bindSummaryEvents();
        break;
      case 'stats':
        this.stats.bindEvents({
          root: this.root,
          isCurrentStats: () => this.currentStep === 'stats',
          signal: this.stepAbort.signal,
          onNavigateHome: () => this.navigateTo('invite'),
          onRerender: () => this.renderStep(),
        });
        break;
    }
  }

  private bindInviteEvents(): void {
    const yesnoRow = document.getElementById('yesnoRow');
    const yesBtn = document.getElementById('yesBtn') as HTMLButtonElement | null;
    const noBtn = document.getElementById('noBtn') as HTMLButtonElement | null;
    const catGif = document.getElementById('catGif') as HTMLImageElement | null;
    const catCaption = document.getElementById('catCaption');
    const catCard = document.getElementById('catCard');
    const inviteVillage = document.getElementById('inviteVillage');

    yesBtn?.addEventListener('click', () => this.navigateTo('welcome'));

    noBtn?.addEventListener('click', () => {
      this.noClickCount++;
      yesnoRow?.classList.add('is-playful');

      const isCompact = window.innerWidth <= 560;
      const step = Math.min(this.noClickCount, 5);

      if (yesBtn) {
        const yesFonts = isCompact ? [15, 16.5, 18, 19.5, 21, 23] : [16, 18, 20, 22, 24, 26];
        const yesPadY = isCompact ? [10, 12, 14, 15, 16, 17] : [10, 12, 14, 16, 18, 19];
        const yesPadX = isCompact ? [14, 18, 21, 24, 26, 32] : [22, 26, 30, 34, 38, 42];
        yesBtn.style.fontSize = `${yesFonts[step]}px`;
        yesBtn.style.padding = `${yesPadY[step]}px ${yesPadX[step]}px`;
      }

      if (noBtn) {
        if (this.noClickCount >= 5) {
          noBtn.style.display = 'none';
        } else {
          const noFonts = isCompact ? [14.5, 13, 11.5, 10, 8.5] : [15, 13.5, 12, 10.5, 9];
          const noPadY = isCompact ? [10, 7, 6, 5, 4] : [10, 8, 7, 6, 5];
          const noPadX = isCompact ? [14, 12, 10, 8, 7] : [18, 15, 13, 11, 9];
          noBtn.style.fontSize = `${noFonts[step]}px`;
          noBtn.style.padding = `${noPadY[step]}px ${noPadX[step]}px`;
          noBtn.style.boxShadow =
            step >= 3 ? '0 2px 0 rgba(224, 40, 60, 0.14)' : '0 3px 0 rgba(224, 40, 60, 0.14)';
        }
      }

      if (catGif) {
        catGif.src = this.noClickCount === 1 ? MEME_ASSETS.catPlease : MEME_ASSETS.catAngry;
      }

      if (catCaption) {
        catCaption.textContent =
          INVITE_DECLINE_LINES[Math.min(this.noClickCount - 1, INVITE_DECLINE_LINES.length - 1)];
      }

      if (inviteVillage) {
        inviteVillage.hidden = true;
      }

      if (catCard) {
        const wasHidden = catCard.hidden;
        catCard.hidden = false;
        catCard.classList.remove('is-entering', 'is-shaking');
        replayClassAnimation(catCard, wasHidden ? 'is-entering' : 'is-shaking');
      }
    });
  }

  private bindPlanEvents(): void {
    const calCaption = document.getElementById('calCaptionDate');
    const roastToast = document.getElementById('calRoastToast');
    const nameInput = document.getElementById('guestNameInput') as HTMLInputElement | null;
    const nameWrap = document.getElementById('guestNameWrap');
    const hint = document.getElementById('planValidationHint');
    const continueBtn = document.getElementById('continueBtn');

    const hideRoast = () => {
      if (this.roastTimer !== null) {
        window.clearTimeout(this.roastTimer);
        this.roastTimer = null;
      }
      roastToast?.classList.remove('is-visible');
    };

    const showRoast = (dayBtn: HTMLButtonElement) => {
      const msg = EARLY_DAY_ROASTS[this.roastCount % EARLY_DAY_ROASTS.length];
      this.roastCount++;
      if (roastToast) {
        roastToast.textContent = msg;
        roastToast.classList.add('is-visible');
      }
      replayClassAnimation(dayBtn, 'is-shaking-x');

      if (this.roastTimer !== null) window.clearTimeout(this.roastTimer);
      this.roastTimer = window.setTimeout(() => {
        roastToast?.classList.remove('is-visible');
        this.roastTimer = null;
      }, 3400);
    };

    this.root.querySelectorAll<HTMLButtonElement>('[data-pick-day]').forEach((dayBtn) => {
      dayBtn.addEventListener('click', () => {
        const picked = Number(dayBtn.dataset.pickDay);
        if (!picked) return;

        if (picked < MIN_EVENT_DAY) {
          showRoast(dayBtn);
          return;
        }

        hideRoast();
        if (picked === this.state.selectedDay) return;
        this.state.selectedDay = picked;

        this.root.querySelectorAll<HTMLButtonElement>('[data-pick-day]').forEach((btn) => {
          const active = Number(btn.dataset.pickDay) === picked;
          btn.classList.toggle('day--event', active);
          btn.setAttribute('aria-pressed', String(active));
        });

        if (calCaption) {
          calCaption.textContent = `${getDec2026Weekday(picked)}, ${formatDec2026Short(picked)}`;
        }
        popBrandEmblem();
      });
    });

    const tryAdvance = () => {
      if (this.state.guestName.trim().length > 0) {
        void this.syncSummaryToSheet(true);
        this.navigateTo('food');
        return;
      }
      if (hint) hint.textContent = 'Nhập tên của bạn trước khi sang bước tiếp theo nhé!';
      if (nameInput) {
        nameInput.classList.add('input--error');
        nameInput.focus();
      }
      replayClassAnimation(nameWrap, 'is-shaking-x');
    };

    nameInput?.addEventListener('input', () => {
      this.state.guestName = nameInput.value;
      const valid = this.state.guestName.trim().length > 0;
      continueBtn?.classList.toggle('is-muted', !valid);
      if (valid) {
        nameInput.classList.remove('input--error');
        if (hint) hint.textContent = '';
      }
    });

    nameInput?.addEventListener('keydown', (e: KeyboardEvent) => {
      if (e.key === 'Enter') {
        e.preventDefault();
        tryAdvance();
      }
    });

    this.root.querySelectorAll<HTMLInputElement>('input[name="timeSlot"]').forEach((radio) => {
      radio.addEventListener('change', () => {
        if (radio.checked) this.state.selectedTime = radio.value;
      });
    });

    document.getElementById('backBtn')?.addEventListener('click', () => this.navigateTo('memories'));
    continueBtn?.addEventListener('click', (e) => {
      e.stopPropagation();
      tryAdvance();
    });
  }

  private bindTooltip(anchorId: string, btnId: string): { open: () => void; close: () => void } {
    const anchor = document.getElementById(anchorId);
    const btn = document.getElementById(btnId);
    const signal = this.stepAbort?.signal;
    const setState = (open: boolean) => {
      anchor?.classList.toggle('is-open', open);
      btn?.setAttribute('aria-expanded', String(open));
    };

    btn?.addEventListener('click', (e) => {
      e.stopPropagation();
      setState(!anchor?.classList.contains('is-open'));
    });

    document.addEventListener(
      'click',
      (e: MouseEvent) => {
        if (anchor && !anchor.contains(e.target as Node)) {
          setState(false);
        }
      },
      { signal },
    );

    document.addEventListener(
      'keydown',
      (e: KeyboardEvent) => {
        if (e.key === 'Escape') setState(false);
      },
      { signal },
    );

    return {
      open: () => setState(true),
      close: () => setState(false),
    };
  }

  private bindSpotPickerEvents(
    config: SpotPickerConfig,
    getSelectedIds: () => string[],
    setSelectedIds: (ids: string[]) => void,
    getCustomPlace: () => string,
    setCustomPlace: (val: string) => void,
  ): void {
    const continueBtn = document.getElementById('continueBtn');
    const hint = document.getElementById('stepValidationHint');
    const badge = document.getElementById(config.badgeId);
    const placeInput = document.getElementById(config.inputId) as HTMLInputElement | null;
    const placeWrap = document.getElementById(config.inputWrapId);
    const tip = this.bindTooltip(config.tipAnchorId, config.tipBtnId);

    const syncReady = () => {
      const picks = pickedItems(config.items, getSelectedIds()).map((i) => i.name);
      const customPlace = getCustomPlace().trim();
      const ready = Boolean(picks.length || customPlace);
      continueBtn?.classList.toggle('is-muted', !ready);
      if (ready) {
        if (hint) hint.textContent = '';
        placeInput?.classList.remove('input--error');
        tip.close();
      }
      if (badge) {
        const label = picksBadge(picks) || customPlace;
        badge.innerHTML = label
          ? `${icon('check', 13)} <span class="selected-pill__text">${escapeHTML(label)}</span>`
          : 'Chọn nhiều quán';
      }
    };

    this.root.querySelectorAll<HTMLButtonElement>(`[${config.dataAttr}]`).forEach((btn) => {
      btn.addEventListener('click', () => {
        const id = btn.getAttribute(config.dataAttr);
        if (!id) return;
        const item = config.items.find((entry) => entry.id === id);
        if (!item) return;

        const current = getSelectedIds();
        const isAdding = !current.includes(id);
        const updated = toggleId(current, id);
        setSelectedIds(updated);

        if (isAdding) {
          flyToTarget(btn, item.image);
          popBrandEmblem();
        }

        const active = updated.includes(id);
        btn.classList.toggle('is-selected', active);
        btn.setAttribute('aria-pressed', String(active));
        syncReady();
      });
    });

    placeInput?.addEventListener('input', () => {
      setCustomPlace(placeInput.value);
      syncReady();
    });

    const tryAdvance = () => {
      if (!getSelectedIds().length && !getCustomPlace().trim()) {
        if (hint) hint.textContent = config.validationError;
        tip.open();
        if (placeInput) {
          placeInput.classList.add('input--error');
          placeInput.focus();
        }
        replayClassAnimation(placeWrap, 'is-shaking-x');
        return;
      }
      void this.syncSummaryToSheet(true);
      this.navigateTo(config.nextStep);
    };

    placeInput?.addEventListener('keydown', (e: KeyboardEvent) => {
      if (e.key === 'Enter') {
        e.preventDefault();
        tryAdvance();
      }
    });

    document.getElementById('backBtn')?.addEventListener('click', () => this.navigateTo(config.prevStep));
    continueBtn?.addEventListener('click', (e) => {
      e.stopPropagation();
      tryAdvance();
    });
  }

  private bindGiftsEvents(): void {
    const viewer = document.getElementById('giftViewer');
    const art = document.getElementById('giftViewerArt');
    if (viewer && art) {
      let dragging = false;
      let startX = 0;
      let startY = 0;

      const setTilt = (rx: number, ry: number, active: boolean) => {
        art.style.transform = active
          ? `rotateY(${ry}deg) rotateX(${rx}deg) scale(1.04)`
          : 'rotateY(0deg) rotateX(0deg)';
      };

      viewer.addEventListener('pointerdown', (e: PointerEvent) => {
        dragging = true;
        startX = e.clientX;
        startY = e.clientY;
        viewer.classList.add('viewer--dragging');
        viewer.setPointerCapture(e.pointerId);
      });

      viewer.addEventListener('pointermove', (e: PointerEvent) => {
        if (!dragging) return;
        const ry = Math.max(-24, Math.min(24, (e.clientX - startX) * 0.25));
        const rx = Math.max(-16, Math.min(16, (startY - e.clientY) * 0.2));
        setTilt(rx, ry, true);
      });

      const release = () => {
        if (!dragging) return;
        dragging = false;
        viewer.classList.remove('viewer--dragging');
        setTilt(0, 0, false);
      };

      viewer.addEventListener('pointerup', release);
      viewer.addEventListener('pointercancel', release);
    }

    const g1 = document.getElementById('gift1Check') as HTMLInputElement | null;
    const g2 = document.getElementById('gift2Check') as HTMLInputElement | null;
    g1?.addEventListener('change', () => {
      this.state.gift1Ready = g1.checked;
      popBrandEmblem();
    });
    g2?.addEventListener('change', () => {
      this.state.gift2Ready = g2.checked;
      popBrandEmblem();
    });

    document.getElementById('backBtn')?.addEventListener('click', () => this.navigateTo('rules'));
    document.getElementById('continueBtn')?.addEventListener('click', () => this.navigateTo('summary'));
  }

  private buildSheetPayload(): SheetSubmissionPayload {
    const pickedFood = pickedItems(FOOD_ITEMS, this.state.selectedFoods)
      .map((i) => i.name)
      .join(', ');
    const customFood = this.state.foodPlace.trim();
    const pickedCafe = pickedItems(CAFE_ITEMS, this.state.selectedCafes)
      .map((i) => i.name)
      .join(', ');
    const customCafe = this.state.cafePlace.trim();
    const readyCount = Number(this.state.gift1Ready) + Number(this.state.gift2Ready);

    return {
      submissionId: this.state.submissionId,
      guestName: this.state.guestName.trim(),
      eventDay: this.state.selectedDay,
      eventDate: formatDec2026Full(this.state.selectedDay),
      timeSlot: this.state.selectedTime,
      foodBrand: pickedFood || customFood,
      foodDetail: pickedFood && customFood ? customFood : '',
      cafeBrand: pickedCafe || customCafe,
      cafeDetail: pickedCafe && customCafe ? customCafe : '',
      giftReadyCount: readyCount,
      giftStatus:
        readyCount === 2 ? 'Đã sẵn sàng 2/2 món quà' : `Đã đánh dấu ${readyCount}/2 món quà`,
    };
  }

  private async syncSummaryToSheet(silent = false): Promise<void> {
    const payload = this.buildSheetPayload();
    if (!payload.guestName) return;
    const signature = JSON.stringify(payload);
    if (signature === this.lastSyncedSignature) {
      if (!silent) {
        const status = document.getElementById('copyStatus');
        if (status && !status.textContent) {
          status.textContent = 'Đã lưu phiếu hẹn của bạn ♥';
        }
      }
      return;
    }

    this.lastSyncedSignature = signature;
    const result = await submitInvitationToSheet(payload);
    if (result === 'saved') {
      if (!silent) {
        const status = document.getElementById('copyStatus');
        if (status && !status.textContent) {
          status.textContent = 'Đã lưu phiếu hẹn của bạn ♥';
        }
      }
    } else if (result === 'failed') {
      this.lastSyncedSignature = '';
      if (!silent) {
        const status = document.getElementById('copyStatus');
        if (status && !status.textContent) {
          status.textContent = 'Mạng hơi chập chờn — bấm Sao chép để thử lưu lại nhé!';
        }
      }
    }
  }

  private bindSummaryEvents(): void {
    void this.syncSummaryToSheet(false);

    document.getElementById('copyTicketBtn')?.addEventListener('click', async () => {
      void this.syncSummaryToSheet(true);
      const text = buildShareSummary(this.state);
      const status = document.getElementById('copyStatus');
      const copyBtn = document.getElementById('copyTicketBtn');
      try {
        await navigator.clipboard.writeText(text);
        if (copyBtn) copyBtn.innerHTML = `${icon('check', 16)}<span>Đã sao chép phiếu hẹn</span>`;
        if (status) status.textContent = 'Đã sao chép vào bộ nhớ tạm.';
      } catch {
        if (status) status.textContent = 'Chụp màn hình phiếu hẹn để gửi nhóm nhé!';
      }
    });

    document.getElementById('editPicksBtn')?.addEventListener('click', () => {
      this.navigateTo('plan');
    });

    document.getElementById('restartBtn')?.addEventListener('click', () => {
      this.noClickCount = 0;
      this.state = {
        selectedDay: DEFAULT_EVENT_DAY,
        guestName: '',
        selectedTime: DEFAULT_TIME_SLOT,
        selectedFoods: [],
        foodPlace: '',
        selectedCafes: [],
        cafePlace: '',
        gift1Ready: false,
        gift2Ready: false,
        submissionId: resetSubmissionId(),
      };
      this.lastSyncedSignature = '';
      this.navigateTo('invite');
    });
  }
}
