import { renderChristmasCabinSvg, renderDoubleGiftsSvg } from '../christmasStage';
import {
  CAFE_ITEMS,
  FOOD_ITEMS,
  MEME_ASSETS,
  TIME_SLOTS,
} from '../data/eventConfig';
import { icon, type IconName } from '../icons';
import type { InvitationState, SpotPickerConfig } from '../types';
import {
  escapeHTML,
  formatDay2,
  formatDec2026Full,
  formatDec2026Ordinal,
  formatDec2026Short,
  getDec2026Weekday,
  pickedItems,
  picksBadge,
} from '../utils/format';
import { renderDec2026CalendarGrid } from './calendar';

export function renderInviteStep(playIntro: boolean): string {
  return `
    <div class="hero-scene">
      <section class="hero-focus reveal" style="--i:0" aria-labelledby="invite-heading">
        <span class="date-sticker">
          <span class="live-dot" aria-hidden="true"></span>
          Giáng Sinh 2026
        </span>

        <div class="hero-title-wrap">
          <span class="spark-sticker spark-sticker--left" aria-hidden="true">${icon('sparkle', 22)}</span>
          <h1 id="invite-heading" class="hero__title" tabindex="-1">
            Christmas Gift<br />Exchange 2026
          </h1>
          <span class="spark-sticker spark-sticker--right" aria-hidden="true">${icon('star', 18)}</span>
        </div>

        <span class="subtitle-ribbon">
          ${icon('gift', 16)}
          Double Gifts – Double Joy
        </span>

        <p class="step-sub" style="margin-block:2px 0">
          Kèo cuối năm — <span class="hl-mark">2 quà bí mật</span> &amp;
          <span class="hl-mark hl-mark--gold">bất ngờ</span> đang chờ ${icon('sparkle', 15, 'text-gold')}
        </p>

        <div class="yesno-row" id="yesnoRow">
          <button type="button" class="btn btn--primary choice-yes" id="yesBtn">
            ${icon('gift', 18)}
            <span>Tham gia ngay</span>
          </button>
          <button type="button" class="btn btn--ghost choice-no" id="noBtn">
            <span>Bận mất rồi</span>
          </button>
        </div>

        <figure class="meme-polaroid meme-polaroid--lg" id="catCard" hidden>
          <span class="meme-polaroid__tape" aria-hidden="true"></span>
          <img src="${MEME_ASSETS.catPlease}" alt="Mèo dễ thương rủ đi Giáng sinh" id="catGif" />
          <figcaption class="meme-polaroid__caption" id="catCaption">Đi đi mà, không hối hận đâu!</figcaption>
        </figure>
      </section>

      <div class="village-ground" id="inviteVillage">
        <div class="snow-mound" aria-hidden="true"></div>
        ${renderChristmasCabinSvg(false, playIntro)}
      </div>
    </div>
  `;
}

export function renderWelcomeStep(): string {
  return `
    <div class="hero-scene">
      <section class="hero-focus reveal" style="--i:0" aria-labelledby="welcome-heading">
        <span class="date-sticker">
          ${icon('sparkle', 14)}
          Double Gifts · Double Joy
        </span>

        <h1 id="welcome-heading" class="hero__title" tabindex="-1">
          Chốt kèo rồi nha!
        </h1>

        <figure class="meme-polaroid meme-polaroid--lg reveal" style="--i:1">
          <span class="meme-polaroid__tape" aria-hidden="true"></span>
          <img src="${MEME_ASSETS.thankyou}" alt="Hào hứng tham gia Giáng sinh" />
          <figcaption class="meme-polaroid__caption">Cảm ơn vì đã không bom kèo ♥</figcaption>
        </figure>

        <div class="vibe-sub reveal" style="--i:2">
          <p class="vibe-sub__lead">
            Giờ thì <span class="hl-mark">set kèo</span> cực cháy thôi ${icon('sparkle', 16, 'text-gold')}
          </p>
          <div class="vibe-chips" aria-label="Gồm 1 năm qua, Tăng 1 và 2, cùng 2 quà bí mật">
            <span class="vibe-chip">${icon('memories', 14)} 1 năm qua</span>
            <span class="vibe-chip">${icon('utensils', 14)} Tăng 1 &amp; 2</span>
            <span class="vibe-chip">${icon('gift', 14)} 2 Quà bí mật</span>
          </div>
        </div>

        <div class="step-actions step-actions--compact">
          <button type="button" class="btn btn--ghost btn--back" id="backBtn" aria-label="Quay lại">
            ${icon('arrowLeft', 18)}
          </button>
          <button type="button" class="btn btn--primary" id="continueBtn">
            <span>Nhìn lại 1 năm qua</span>
            ${icon('arrow', 18)}
          </button>
        </div>
      </section>
    </div>
  `;
}

export function renderPlanStep(state: InvitationState): string {
  const hasName = state.guestName.trim().length > 0;
  return `
    <div class="plan-wrap">
      <header class="rules-hero reveal" style="--i:0">
        <h1 id="plan-heading" class="rules-hero__title" tabindex="-1">
          Chốt lịch hẹn nhé!
        </h1>
        <p class="step-sub">
          Chấm <span class="hl-mark">ngày đẹp</span> rồi ký tên <span class="hl-mark hl-mark--gold">chốt slot</span> nào ${icon('sparkle', 15, 'text-gold')}
        </p>
      </header>

      <section class="plan-sheet reveal" style="--i:1" aria-label="Chọn ngày, tên và khung giờ">
        <span class="washi washi--red" aria-hidden="true"></span>
        <span class="washi washi--mint" aria-hidden="true"></span>

        ${renderDec2026CalendarGrid(state.selectedDay)}

        <div class="plan-info-col">
          <span class="section-tag">
            ${icon('calendar', 14)}
            01 | THE PLAN
          </span>

          <ul class="plan-chips" role="list">
            <li class="bento-tile bento-tile--rose">
              <span class="bento-tile__top">
                <span class="rule-pill-icon" aria-hidden="true">${icon('utensils', 13)}</span>
                <span class="bento-tile__title">Tăng 1</span>
              </span>
              <p class="bento-tile__desc">Ăn uống, giao lưu, trò chuyện.</p>
            </li>
            <li class="bento-tile bento-tile--gold">
              <span class="bento-tile__top">
                <span class="rule-pill-icon" aria-hidden="true">${icon('coffee', 13)}</span>
                <span class="bento-tile__title">Tăng 2</span>
              </span>
              <p class="bento-tile__desc">Cà phê &amp; Christmas Gift Exchange.</p>
            </li>
          </ul>

          <div class="field">
            <label class="field__label" for="guestNameInput">
              Tên của bạn <span class="text-primary" aria-hidden="true">*</span>
            </label>
            <div class="input-wrap" id="guestNameWrap">
              <span class="input-wrap__icon" aria-hidden="true">${icon('user', 16)}</span>
              <input
                id="guestNameInput"
                class="input input--with-icon"
                type="text"
                required
                autocomplete="name"
                placeholder="Nhập tên để ghi lên phiếu hẹn"
                value="${escapeHTML(state.guestName)}"
              />
            </div>
          </div>

          <fieldset class="time-fieldset">
            <legend>Khung giờ thuận tiện</legend>
            <div class="time-grid">
              ${TIME_SLOTS.map(
                (slot) => `
                  <label class="time-pill">
                    <input
                      class="visually-hidden"
                      type="radio"
                      name="timeSlot"
                      value="${slot}"
                      ${state.selectedTime === slot ? 'checked' : ''}
                    />
                    <span>${slot}</span>
                  </label>
                `,
              ).join('')}
            </div>
          </fieldset>

          <p class="form-hint" id="planValidationHint" role="status" aria-live="polite"></p>
        </div>
      </section>

      <div class="step-actions step-actions--compact reveal" style="--i:2">
        <button type="button" class="btn btn--ghost btn--back" id="backBtn" aria-label="Quay lại">
          ${icon('arrowLeft', 18)}
        </button>
        <button
          type="button"
          class="btn btn--primary ${hasName ? '' : 'is-muted'}"
          id="continueBtn"
        >
          <span>Chọn món Tăng 1</span>
          ${icon('arrow', 18)}
        </button>
      </div>
    </div>
  `;
}

export function renderSpotPickerStep(
  config: SpotPickerConfig,
  selectedIds: string[],
  customPlace: string,
): string {
  const picks = pickedItems(config.items, selectedIds).map((i) => i.name);
  const trimmedCustom = customPlace.trim();
  const badgeLabel = picksBadge(picks) || trimmedCustom;
  const isReady = Boolean(picks.length || trimmedCustom);

  return `
    <section class="step-narrow card reveal" style="--i:0" aria-labelledby="${config.headingId}">
      <div class="card__head">
        <span class="eyebrow-pill">${icon(config.eyebrowIcon, 14)} ${escapeHTML(config.eyebrowText)}</span>
        <span class="selected-pill" id="${config.badgeId}">
          ${badgeLabel ? `${icon('check', 13)} <span class="selected-pill__text">${escapeHTML(badgeLabel)}</span>` : 'Chọn nhiều quán'}
        </span>
      </div>

      <h1 id="${config.headingId}" class="step__title script" tabindex="-1">
        ${escapeHTML(config.headingText)}
      </h1>
      <p class="step-sub step-sub--left">
        ${config.subHtml}
      </p>

      <div class="${config.gridClass}" id="${config.gridId}">
        ${config.items
          .map(
            (item, idx) => `
              <button
                type="button"
                class="${config.cardClass} reveal ${selectedIds.includes(item.id) ? 'is-selected' : ''}"
                style="--i:${idx}"
                ${config.dataAttr}="${escapeHTML(item.id)}"
                aria-pressed="${selectedIds.includes(item.id)}"
              >
                <span class="menu-card__badge" aria-hidden="true">${icon('check', 12)}</span>
                <span class="${config.photoClass}">
                  <img src="${escapeHTML(item.image)}" alt="${escapeHTML(item.name)}" loading="eager" decoding="async" />
                </span>
                <span class="menu-card__name">${escapeHTML(item.name)}</span>
              </button>
            `,
          )
          .join('')}
      </div>

      <div class="field">
        <div class="field__head">
          <label class="field__label" for="${config.inputId}">
            ${escapeHTML(config.inputLabel)}
          </label>
          <span class="tip-anchor" id="${config.tipAnchorId}">
            <button
              type="button"
              class="help-dot"
              id="${config.tipBtnId}"
              aria-label="${escapeHTML(config.tipBtnLabel)}"
              aria-expanded="false"
              aria-describedby="${config.tipBubbleId}"
            >?</button>
            <span class="tip-bubble" id="${config.tipBubbleId}" role="tooltip">
              ${escapeHTML(config.tipText)}
            </span>
          </span>
        </div>
        <div class="input-wrap" id="${config.inputWrapId}">
          <input
            id="${config.inputId}"
            class="input"
            type="text"
            placeholder="${escapeHTML(config.inputPlaceholder)}"
            value="${escapeHTML(customPlace)}"
          />
        </div>
      </div>

      <p class="form-hint" id="stepValidationHint" role="status" aria-live="polite"></p>

      <div class="step-actions">
        <button type="button" class="btn btn--ghost btn--back" id="backBtn" aria-label="Quay lại">
          ${icon('arrowLeft', 16)}
        </button>
        <button
          type="button"
          class="btn btn--primary ${isReady ? '' : 'is-muted'}"
          id="continueBtn"
        >
          <span>${escapeHTML(config.nextLabel)}</span>
          ${icon('arrow', 16)}
        </button>
      </div>
    </section>
  `;
}

export function renderRulesStep(): string {
  return `
    <div class="rules-wrap">
      <header class="rules-hero reveal" style="--i:0">
        <h1 id="rules-heading" class="rules-hero__title" tabindex="-1">
          Quy tắc &amp; Cách chơi
        </h1>
        <p class="step-sub">
          Lướt nhanh 10 giây, <span class="hl-mark">bốc quà</span> chuẩn bài ${icon('sparkle', 15, 'text-gold')}
        </p>
      </header>

      <div class="rules-sheet reveal" style="--i:1">
        <span class="washi washi--red" aria-hidden="true"></span>
        <span class="washi washi--mint" aria-hidden="true"></span>

        <section class="rules-col" aria-labelledby="rules-02">
          <h2 id="rules-02" class="section-tag">
            ${icon('gift', 15)}
            02 | GIFT RULES
          </h2>

          <ul class="rule-bento" role="list">
            <li class="bento-tile bento-tile--rose">
              <span class="bento-tile__top">
                <span class="rule-pill-icon" aria-hidden="true">${icon('gift', 13)}</span>
                <span class="bento-tile__title">02 món quà</span>
              </span>
              <p class="bento-tile__desc">Gói riêng từng hộp, giữ bí mật tới phút chót.</p>
            </li>

            <li class="bento-tile bento-tile--gold">
              <span class="bento-tile__top">
                <span class="rule-pill-icon" aria-hidden="true">${icon('heartFill', 13)}</span>
                <span class="bento-tile__title">No limit giá</span>
              </span>
              <p class="bento-tile__desc">Quan trọng là tâm ý &amp; độ chịu chơi.</p>
            </li>

            <li class="bento-tile bento-tile--mint">
              <span class="bento-tile__top">
                <span class="rule-pill-icon" aria-hidden="true">${icon('star', 13)}</span>
                <span class="bento-tile__title">Vui &amp; hữu ích</span>
              </span>
              <p class="bento-tile__desc">Sáng tạo, dễ thương, ai bốc cũng mê.</p>
            </li>

            <li class="bento-tile bento-tile--warn">
              <span class="bento-tile__top">
                <span class="rule-pill-icon" aria-hidden="true">${icon('pin', 13)}</span>
                <span class="bento-tile__title">Né nhẹ nha</span>
              </span>
              <p class="bento-tile__desc">Hạn chế cốc, bát và tất.</p>
            </li>
          </ul>
        </section>

        <section class="rules-col" aria-labelledby="rules-03">
          <h2 id="rules-03" class="section-tag section-tag--alt">
            ${icon('sparkle', 15)}
            03 | HOW TO PLAY
          </h2>

          <ol class="play-timeline" role="list">
            <li class="play-step">
              <span class="step-num">01</span>
              <span><strong>Gom quà &amp; đánh số</strong> ngẫu nhiên cho đủ độ hồi hộp.</span>
            </li>
            <li class="play-step">
              <span class="step-num">02</span>
              <span><strong>Mỗi người 02 lượt bốc</strong> — thử nhân phẩm cuối năm nào.</span>
            </li>
            <li class="play-step">
              <span class="step-num">03</span>
              <span><strong>Trúng quà mình?</strong> Sắp xếp đổi liền tay, không tự tặng bản thân nha.</span>
            </li>
            <li class="play-step">
              <span class="step-num">04</span>
              <span><strong>Cùng unbox quà</strong> và tận hưởng loạt bất ngờ!</span>
            </li>
          </ol>
        </section>
      </div>

      <div class="step-actions step-actions--compact reveal" style="--i:2">
        <button type="button" class="btn btn--ghost btn--back" id="backBtn" aria-label="Quay lại">
          ${icon('arrowLeft', 18)}
        </button>
        <button type="button" class="btn btn--primary" id="continueBtn">
          <span>Okela, hiểu luật!</span>
          ${icon('arrow', 18)}
        </button>
      </div>
    </div>
  `;
}

export function renderGiftsStep(state: InvitationState): string {
  return `
    <div class="gifts-view">
      <section class="viewer-card reveal" style="--i:0" aria-label="Hộp quà đôi Giáng sinh 3D">
        <div class="viewer" id="giftViewer">
          <span class="viewer__orbit" aria-hidden="true">
            <span class="viewer__orbit-y">${icon('snow', 18)}</span>
          </span>
          <span class="viewer__orbit viewer__orbit--late" aria-hidden="true">
            <span class="viewer__orbit-y">${icon('star', 18)}</span>
          </span>
          <div class="viewer__art" id="giftViewerArt">
            ${renderDoubleGiftsSvg(265)}
          </div>
          <div class="viewer__shadow" aria-hidden="true"></div>
        </div>
        <p class="viewer__hint">
          ${icon('sparkle', 14, 'text-gold')}
          Kéo thử để xoay hai hộp quà bí mật!
        </p>
      </section>

      <section class="card reveal" style="--i:1" aria-labelledby="gifts-heading">
        <span class="eyebrow-pill">${icon('gift', 14)} Double Gifts – Double Joy</span>

        <h1 id="gifts-heading" class="step__title script" tabindex="-1">
          Hai món quà bí mật
        </h1>
        <p class="step-sub step-sub--left">
          Gói thật kín cho <span class="hl-mark">đủ độ hồi hộp</span> nha ${icon('gift', 15, 'text-primary')}
        </p>

        <ul class="gift-perks" role="list">
          <li>
            <span class="gift-perks__icon">${icon('gift', 17)}</span>
            <b>2 món quà</b>
            <small>Mang đến</small>
          </li>
          <li class="gift-perks--gold">
            <span class="gift-perks__icon">${icon('sparkle', 17)}</span>
            <b>2 bất ngờ</b>
            <small>Mang về</small>
          </li>
          <li>
            <span class="gift-perks__icon">${icon('heartFill', 17)}</span>
            <b>1 kỷ niệm</b>
            <small>Cùng nhau</small>
          </li>
        </ul>

        <div class="gift-checks">
          <label class="gift-check">
            <span class="gift-check__icon" aria-hidden="true">${icon('gift', 18)}${icon('check', 18)}</span>
            <span class="gift-check__text"><small>Quà bí mật</small><b>#01</b></span>
            <input type="checkbox" id="gift1Check" ${state.gift1Ready ? 'checked' : ''} />
          </label>
          <label class="gift-check">
            <span class="gift-check__icon" aria-hidden="true">${icon('gift', 18)}${icon('check', 18)}</span>
            <span class="gift-check__text"><small>Quà bí mật</small><b>#02</b></span>
            <input type="checkbox" id="gift2Check" ${state.gift2Ready ? 'checked' : ''} />
          </label>
        </div>

        <div class="step-actions">
          <button type="button" class="btn btn--ghost btn--back" id="backBtn" aria-label="Quay lại">
            ${icon('arrowLeft', 16)}
          </button>
          <button type="button" class="btn btn--primary" id="continueBtn">
            <span>Chốt phiếu hẹn ${formatDec2026Short(state.selectedDay)}</span>
            ${icon('ticket', 16)}
          </button>
        </div>
      </section>
    </div>
  `;
}

export function renderSummaryStep(state: InvitationState): string {
  const foodPicks = pickedItems(FOOD_ITEMS, state.selectedFoods);
  const pickedFoodItem = foodPicks[0];
  const pickedFood = foodPicks.map((i) => i.name).join(', ');
  const customFood = state.foodPlace.trim();
  const foodMain = pickedFood || customFood || 'Linh hoạt';
  const foodSub = pickedFood && customFood ? customFood : '';

  const cafePicks = pickedItems(CAFE_ITEMS, state.selectedCafes);
  const pickedCafeItem = cafePicks[0];
  const pickedCafe = cafePicks.map((i) => i.name).join(', ');
  const customCafe = state.cafePlace.trim();
  const cafeMain = pickedCafe || customCafe || 'Linh hoạt';
  const cafeSub = pickedCafe && customCafe ? customCafe : '';
  const readyCount = Number(state.gift1Ready) + Number(state.gift2Ready);
  const giftSummary =
    readyCount === 2 ? 'Đã sẵn sàng 2/2 món quà' : '02 món quà gói riêng & giữ bí mật';
  const dayShort = formatDec2026Short(state.selectedDay);
  const dayBadge = `${formatDay2(state.selectedDay)}.12.2026`;
  const dayOrdinal = formatDec2026Ordinal(state.selectedDay);
  const weekday = getDec2026Weekday(state.selectedDay);
  const guest = state.guestName.trim();

  const spotTile = (
    tag: string,
    main: string,
    sub: string,
    image: string | undefined,
    fallbackIcon: IconName,
    extraCount = 0,
  ): string => `
    <div class="pass-spot">
      <div class="pass-spot__media">
        ${
          image
            ? `<img src="${escapeHTML(image)}" alt="" loading="lazy" decoding="async" />`
            : `<span class="pass-spot__ph">${icon(fallbackIcon, 26)}</span>`
        }
        <span class="pass-spot__tag">${tag}</span>
        ${extraCount > 0 ? `<span class="pass-spot__more">+${extraCount}</span>` : ''}
      </div>
      <div class="pass-spot__text">
        <span class="pass-spot__name">${escapeHTML(main)}</span>
        ${sub ? `<span class="pass-spot__sub">${escapeHTML(sub)}</span>` : ''}
      </div>
    </div>
  `;

  return `
    <div class="hero-scene" style="max-inline-size:460px">
      <p class="date-sticker reveal" style="--i:0;margin-block-end:2px">
        ${icon('sparkle', 15, 'text-gold')}
        Chốt đơn thành công — lưu liền tay nha!
      </p>
      <div class="pass-wrap reveal" style="--i:1">
        <article class="pass" aria-labelledby="summary-heading">
          <header class="pass__head">
            <div class="pass__head-row">
              <span class="pass__eyebrow">${icon('pine', 13)} Xmas 2026</span>
              <div class="pass__stamp" aria-label="Đã chốt tham gia ngày ${state.selectedDay} tháng 12">
                <span>ĐÃ CHỐT</span>
                <b>${dayShort}</b>
                <span>♥</span>
              </div>
            </div>
            <h1 id="summary-heading" class="pass__title" tabindex="-1">
              Christmas<br />Gift Exchange
            </h1>
            <p class="pass__tagline">Double Gifts – Double Joy</p>
          </header>

          <div class="pass__body">
            ${
              guest
                ? `<div class="pass-guest">
                    <span class="pass-guest__avatar" aria-hidden="true">${escapeHTML(guest.charAt(0).toUpperCase())}</span>
                    <span class="pass-guest__text">
                      <span class="pass-k">Khách mời</span>
                      <span class="pass-guest__name">${escapeHTML(guest)}</span>
                    </span>
                  </div>`
                : ''
            }

            <dl class="pass-when">
              <div><dt class="pass-k">Ngày</dt><dd>${dayShort}</dd></div>
              <div><dt class="pass-k">Thứ</dt><dd>${weekday}</dd></div>
              <div><dt class="pass-k">Khung giờ</dt><dd>${escapeHTML(state.selectedTime)}</dd></div>
            </dl>

            <div class="pass-spots">
              ${spotTile('Tăng 1', foodMain, foodSub, pickedFoodItem?.image, 'utensils', foodPicks.length - 1)}
              ${spotTile('Tăng 2', cafeMain, cafeSub, pickedCafeItem?.image, 'coffee', cafePicks.length - 1)}
            </div>

            <div class="pass-gift">
              <span class="pass-gift__icon">${icon('gift', 18)}</span>
              <span class="pass-gift__text">
                <span class="pass-k">Quà tặng</span>
                <span class="pass-gift__v">${giftSummary}</span>
              </span>
            </div>
          </div>

          <footer class="pass__foot">
            <div class="pass__code">
              <span class="pass__barcode" aria-hidden="true"></span>
              <span class="pass__code-text">${dayBadge}</span>
            </div>
            <span class="pass__see-you">See you on December ${dayOrdinal}!</span>
          </footer>
        </article>

        <button type="button" class="btn btn--primary" id="copyTicketBtn">
          ${icon('copy', 17)}
          <span>Sao chép phiếu hẹn</span>
        </button>

        <p class="status-line" id="copyStatus" role="status" aria-live="polite"></p>

        <div class="btn-row">
          <button type="button" class="btn btn--ghost" id="editPicksBtn">
            ${icon('arrowLeft', 16)}
            <span>Chỉnh sửa</span>
          </button>
          <button type="button" class="btn btn--ghost" id="restartBtn">
            ${icon('refresh', 16)}
            <span>Bắt đầu lại</span>
          </button>
        </div>
      </div>
    </div>
  `;
}

export function buildShareSummary(state: InvitationState): string {
  const pickedFood = pickedItems(FOOD_ITEMS, state.selectedFoods)
    .map((i) => i.name)
    .join(', ');
  const customFood = state.foodPlace.trim();
  const foodLine =
    pickedFood && customFood
      ? `${pickedFood} (${customFood})`
      : pickedFood || customFood || 'Linh hoạt';

  const pickedCafe = pickedItems(CAFE_ITEMS, state.selectedCafes)
    .map((i) => i.name)
    .join(', ');
  const customCafe = state.cafePlace.trim();
  const cafeLine =
    pickedCafe && customCafe
      ? `${pickedCafe} (${customCafe})`
      : pickedCafe || customCafe || 'Linh hoạt';

  const lines = [
    '🎄 CHRISTMAS GIFT EXCHANGE 2026',
    'Double Gifts – Double Joy',
    `📅 ${formatDec2026Full(state.selectedDay)}`,
    state.guestName.trim() ? `👤 Khách mời: ${state.guestName.trim()}` : '',
    `⏰ Khung giờ: ${state.selectedTime}`,
    `🍽️ Tăng 1: ${foodLine}`,
    `☕ Tăng 2: ${cafeLine}`,
    '🎁 Quà tặng: 02 món quà bí mật (Hạn chế: Cốc, bát và tất)',
    `🎅 See you on December ${formatDec2026Ordinal(state.selectedDay)}!`,
  ].filter(Boolean);
  return lines.join('\n');
}
