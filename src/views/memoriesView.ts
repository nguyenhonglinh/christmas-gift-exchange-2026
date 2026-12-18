import { icon } from '../icons';
import {
  MEMORY_GRID_GROUPS,
  MEMORY_SLIDES,
  type MemorySlide,
} from '../memories';
import { escapeHTML } from '../utils/format';

export interface MemoriesViewState {
  index: number;
  playing: boolean;
  gridOpen: boolean;
  musicPlaying: boolean;
  musicAwaitingGesture: boolean;
}

export function buildMemorySlideHTML(slide: MemorySlide): string {
  const pos0 = escapeHTML(slide.focusPos?.[0] ?? 'center center');
  const pos1 = escapeHTML(slide.focusPos?.[1] ?? 'center center');
  const safeTitle = escapeHTML(slide.title);
  const photo0 = escapeHTML(slide.photos[0] ?? '');
  const photo1 = escapeHTML(slide.photos[1] ?? '');

  if (slide.layout === 'diptych' && slide.photos.length >= 2) {
    return `
      <div class="mem-diptych">
        <div class="mem-diptych__pane mem-diptych__pane--top">
          <img src="${photo0}" alt="${safeTitle}" style="object-position:${pos0}" decoding="async" />
        </div>
        <div class="mem-diptych__pane mem-diptych__pane--bot">
          <img src="${photo1}" alt="${safeTitle}" style="object-position:${pos1}" decoding="async" />
        </div>
      </div>
    `;
  }

  if (slide.layout === 'pano-twin' && slide.photos.length >= 2) {
    return `
      <div class="mem-pano-twin">
        <div class="mem-pano-twin__strip mem-pano-twin__strip--top">
          <img src="${photo0}" alt="${safeTitle}" decoding="async" />
        </div>
        <div class="mem-pano-twin__strip mem-pano-twin__strip--bot">
          <img src="${photo1}" alt="${safeTitle}" decoding="async" />
        </div>
      </div>
    `;
  }

  if (slide.layout === 'locket' || slide.layout === 'showcase') {
    const extra = slide.layout === 'locket' ? ' mem-showcase--locket' : '';
    return `
      <div class="mem-showcase${extra}">
        <img class="mem-showcase__bg" src="${photo0}" alt="" aria-hidden="true" decoding="async" />
        <div class="mem-showcase__frame">
          <img class="mem-showcase__img" src="${photo0}" alt="${safeTitle}" decoding="async" />
        </div>
      </div>
    `;
  }

  return `
    <img
      class="mem-full-img"
      src="${photo0}"
      alt="${safeTitle}"
      style="object-position:${pos0}"
      decoding="async"
    />
  `;
}

export function renderMemoriesStep(state: MemoriesViewState): string {
  const safeIdx = ((state.index % MEMORY_SLIDES.length) + MEMORY_SLIDES.length) % MEMORY_SLIDES.length;
  const slide = MEMORY_SLIDES[safeIdx];

  const groupedGrid = MEMORY_GRID_GROUPS.map(
    (g) => `
      <div class="mem-grid__group">
        <div class="mem-grid__head">
          <span class="mem-grid__title">${escapeHTML(g.title)}</span>
          ${g.dateLabel ? `<span class="mem-grid__date">${escapeHTML(g.dateLabel)}</span>` : ''}
        </div>
        <div class="mem-grid__cells">
          ${g.items
            .map(
              (item) => `
                <button
                  type="button"
                  class="mem-grid__cell ${item.slideIndex === safeIdx ? 'is-current' : ''}"
                  data-mem-jump="${item.slideIndex}"
                  aria-label="Xem ${escapeHTML(item.label)}"
                >
                  <img src="${escapeHTML(item.image)}" alt="${escapeHTML(item.label)}" loading="lazy" decoding="async" />
                </button>
              `,
            )
            .join('')}
        </div>
      </div>
    `,
  ).join('');

  return `
    <div class="mem-wrap">
      <div class="mem-topline reveal" style="--i:0">
        <span class="mem-topline__tag">${icon('sparkle', 13, 'text-gold')} 2025 – 2026</span>
        <span class="mem-topline__title">Year in Review</span>
      </div>

      <div class="mem-bezel reveal" style="--i:1">
        <section
          class="mem-stage ${state.gridOpen ? 'is-grid-open' : ''}"
          id="memStage"
          aria-label="Kỷ niệm 1 năm vừa qua"
        >
          <div class="mem-top-scrim" aria-hidden="true"></div>

          <div class="mem-progress" id="memProgress" aria-hidden="true">
            ${MEMORY_SLIDES.map(
              (_, si) => `
                <span class="mem-progress__seg" data-slide-seg="${si}">
                  <span class="mem-progress__fill"></span>
                </span>
              `,
            ).join('')}
          </div>

          <div class="mem-hud">
            <div class="mem-date-pill" id="memDatePill">
              <span class="mem-date-pill__dot" aria-hidden="true"></span>
              <span class="mem-date-pill__label" id="memDateText">${escapeHTML(slide.dateLabel)}</span>
            </div>

            <div class="mem-hud__btns">
              <button
                type="button"
                class="mem-glass-btn ${state.musicPlaying ? 'is-on' : ''}"
                id="memMusicBtn"
                aria-label="Bật nhạc nền kỷ niệm"
                aria-pressed="${state.musicPlaying}"
                title="Nhạc nền"
              >
                ${
                  state.musicPlaying
                    ? '<span class="mem-eq" aria-hidden="true"><i></i><i></i><i></i></span>'
                    : state.musicAwaitingGesture
                      ? icon('music', 15)
                      : icon('musicOff', 15)
                }
              </button>
              <button
                type="button"
                class="mem-glass-btn"
                id="memPlayBtn"
                aria-label="${state.playing ? 'Tạm dừng' : 'Phát tiếp'}"
                aria-pressed="${!state.playing}"
                title="${state.playing ? 'Tạm dừng' : 'Phát tiếp'}"
              >
                ${icon(state.playing ? 'pause' : 'play', 14)}
              </button>
              <button
                type="button"
                class="mem-glass-btn ${state.gridOpen ? 'is-on' : ''}"
                id="memGridBtn"
                aria-label="Xem tất cả ảnh kỷ niệm"
                aria-pressed="${state.gridOpen}"
                title="Tất cả ảnh"
              >
                ${icon('grid', 15)}
              </button>
            </div>
          </div>

          <div class="mem-viewport" id="memViewport">
            <div class="mem-slide is-active mem-layout--${slide.layout} mem-kb--${slide.kb}" id="memSlotA">
              ${buildMemorySlideHTML(slide)}
            </div>
            <div class="mem-slide" id="memSlotB" aria-hidden="true"></div>

            <div class="mem-bokeh" aria-hidden="true">
              <span class="mem-bokeh__orb mem-bokeh__orb--1"></span>
              <span class="mem-bokeh__orb mem-bokeh__orb--2"></span>
              <span class="mem-bokeh__orb mem-bokeh__orb--3"></span>
              <span class="mem-bokeh__orb mem-bokeh__orb--4"></span>
              <span class="mem-bokeh__orb mem-bokeh__orb--5"></span>
              <span class="mem-bokeh__orb mem-bokeh__orb--6"></span>
              <span class="mem-spark mem-spark--1">✦</span>
              <span class="mem-spark mem-spark--2">✦</span>
              <span class="mem-spark mem-spark--3">✧</span>
              <span class="mem-spark mem-spark--4">✦</span>
            </div>

            <div class="mem-light-leak" id="memLightLeak" aria-hidden="true"></div>
            <div class="mem-hearts-layer" id="memHeartsLayer" aria-hidden="true"></div>
            <div class="mem-tap-feedback" id="memTapFeedback" aria-hidden="true"></div>
          </div>

          <div class="mem-caption">
            <div class="mem-caption__row">
              <span class="mem-caption__eyebrow" id="memEyebrow">${escapeHTML(slide.eyebrow)}</span>
              <div class="mem-caption__actions">
                <button
                  type="button"
                  class="mem-like-btn"
                  id="memLikeBtn"
                  aria-label="Thả tim khoảnh khắc này"
                  title="Thả tim"
                >
                  ${icon('heartFill', 14)}
                </button>
              </div>
            </div>
            <div class="mem-caption__body" id="memCaptionBody">
              <h1 id="memories-heading" class="mem-caption__title" tabindex="-1">
                <span id="memChapterTitle">${escapeHTML(slide.title)}</span>
              </h1>
              <p class="mem-caption__sub" id="memChapterSub">${escapeHTML(slide.caption)}</p>
            </div>
          </div>

          <div class="mem-grid-view" id="memGridView" ${state.gridOpen ? '' : 'hidden'}>
            <div class="mem-grid-view__bar">
              <span class="mem-grid-view__label">Album 1 năm</span>
              <button type="button" class="mem-grid-view__close" id="memGridCloseBtn">Đóng</button>
            </div>
            <div class="mem-grid-view__scroll">
              ${groupedGrid}
            </div>
          </div>
        </section>
      </div>

      <div class="step-actions step-actions--compact reveal" style="--i:2">
        <button type="button" class="btn btn--ghost btn--back" id="backBtn" aria-label="Quay lại">
          ${icon('arrowLeft', 18)}
        </button>
        <button type="button" class="btn btn--primary" id="continueBtn">
          <span>Lên kèo Giáng Sinh</span>
          ${icon('arrow', 18)}
        </button>
      </div>
    </div>
  `;
}
