import { brandGiftIcon, icon } from '../icons';
import type { RsvpRecord } from '../sheetSync';
import type { StatsTallyItem } from '../types';
import {
  escapeHTML,
  formatDec2026Short,
  formatViDateTime,
  splitPicks,
  tallyStatsLabels,
} from '../utils/format';

export interface StatsViewState {
  rows: RsvpRecord[];
  loading: boolean;
  error: boolean;
  unlocked: boolean;
  lockError: string;
  pendingDeleteId: number | null;
}

function renderBarList(items: StatsTallyItem[], variant: 'rose' | 'gold'): string {
  if (items.length === 0) {
    return '<li class="stats-bar-empty">Chưa có bình chọn</li>';
  }
  return items
    .slice(0, 6)
    .map(
      (item, idx) => `
        <li class="stats-bar-item ${idx === 0 ? 'is-top' : ''}">
          <div class="stats-bar-item__head">
            <span class="stats-bar-item__label">
              ${idx === 0 ? `<span class="stats-crown" aria-hidden="true">${icon('star', 12)}</span>` : ''}
              <span>${escapeHTML(item.label)}</span>
            </span>
            <span class="stats-bar-item__count">${item.count} phiếu</span>
          </div>
          <div class="stats-bar-track" aria-hidden="true">
            <span class="stats-bar-fill stats-bar-fill--${variant}" style="inline-size:${item.pct}%"></span>
          </div>
        </li>
      `,
    )
    .join('');
}

export function renderStatsBody(state: StatsViewState): string {
  const rows = state.rows;
  const total = rows.length;

  if (state.loading && total === 0) {
    return `
      <div class="stats-state-card">
        <span class="stats-spinner" aria-hidden="true"></span>
        <p class="stats-state-card__title">Đang tải danh sách kèo...</p>
      </div>
    `;
  }

  if (state.error && total === 0) {
    return `
      <div class="stats-state-card">
        ${icon('alert', 28, 'text-primary')}
        <p class="stats-state-card__title">Chưa tải được thống kê</p>
        <p class="stats-state-card__sub">Bấm Làm mới để thử tải lại nhé!</p>
      </div>
    `;
  }

  if (total === 0) {
    return `
      <div class="stats-state-card">
        ${brandGiftIcon(48)}
        <p class="stats-state-card__title">Chưa có ai chốt kèo</p>
        <p class="stats-state-card__sub">Gửi link thiệp cho hội bạn mở hàng ngay nha!</p>
        <button type="button" class="btn btn--primary btn--sm" id="statsStartInviteBtn">
          ${icon('gift', 16)}
          <span>Điền phiếu hẹn</span>
        </button>
      </div>
    `;
  }

  const dayMap = new Map<number, number>();
  for (const r of rows) {
    const day = Number(r.event_day);
    if (day >= 20 && day <= 31) {
      dayMap.set(day, (dayMap.get(day) || 0) + 1);
    }
  }
  const dayVotes = [...dayMap.entries()]
    .map(([day, count]) => ({ day, label: formatDec2026Short(day), count }))
    .sort((a, b) => b.count - a.count || a.day - b.day);

  const topDayLabel = dayVotes[0]?.label || '—';
  const readyGiftsCount = rows.filter((r) => r.gift_ready_count >= 2).length;
  const foodVotes = tallyStatsLabels(rows.flatMap((r) => splitPicks(r.food_brand || '')));
  const cafeVotes = tallyStatsLabels(rows.flatMap((r) => splitPicks(r.cafe_brand || '')));

  return `
    <div class="stats-kpis" aria-label="Tổng quan nhanh">
      <div class="bento-tile bento-tile--rose stats-kpi">
        <span class="bento-tile__top">
          <span class="rule-pill-icon" aria-hidden="true">${icon('user', 13)}</span>
          <span class="bento-tile__title">Đã chốt</span>
        </span>
        <strong class="stats-kpi__val">${total}</strong>
      </div>

      <div class="bento-tile bento-tile--gold stats-kpi">
        <span class="bento-tile__top">
          <span class="rule-pill-icon" aria-hidden="true">${icon('calendar', 13)}</span>
          <span class="bento-tile__title">Ngày hot</span>
        </span>
        <strong class="stats-kpi__val">${topDayLabel}</strong>
      </div>

      <div class="bento-tile bento-tile--mint stats-kpi">
        <span class="bento-tile__top">
          <span class="rule-pill-icon" aria-hidden="true">${icon('gift', 13)}</span>
          <span class="bento-tile__title">Đủ 2 quà</span>
        </span>
        <strong class="stats-kpi__val">${readyGiftsCount}/${total}</strong>
      </div>
    </div>

    <section class="stats-sheet" aria-label="Bảng bình chọn ngày và quán">
      <span class="washi washi--red" aria-hidden="true"></span>
      <span class="washi washi--mint" aria-hidden="true"></span>

      <div class="stats-block">
        <h2 class="section-tag">
          ${icon('calendar', 14)}
          Ngày hẹn được chọn
        </h2>
        <div class="stats-date-pills">
          ${dayVotes
            .map(
              (d, idx) => `
                <span class="stats-date-pill ${idx === 0 ? 'is-top' : ''}">
                  <span>${d.label}</span>
                  <b>${d.count}</b>
                </span>
              `,
            )
            .join('')}
        </div>
      </div>

      <div class="stats-ranks">
        <div class="stats-rank-col">
          <h2 class="section-tag">
            ${icon('utensils', 14)}
            Tăng 1 · Ăn uống
          </h2>
          <ul class="stats-bar-list" role="list">
            ${renderBarList(foodVotes, 'rose')}
          </ul>
        </div>

        <div class="stats-rank-col">
          <h2 class="section-tag section-tag--alt">
            ${icon('coffee', 14)}
            Tăng 2 · Cà phê
          </h2>
          <ul class="stats-bar-list" role="list">
            ${renderBarList(cafeVotes, 'gold')}
          </ul>
        </div>
      </div>
    </section>

    <section class="stats-guests-wrap" aria-labelledby="stats-guests-title">
      <div class="stats-guests-head">
        <h2 id="stats-guests-title" class="section-tag">
          ${icon('ticket', 14)}
          Danh sách đã chốt
        </h2>
        <span class="stats-count-chip">${total} phiếu</span>
      </div>

      <div class="stats-guest-grid">
        ${rows
          .map((r) => {
            const initial = (r.guest_name.trim().charAt(0) || '★').toUpperCase();
            const dayBadge = formatDec2026Short(r.event_day || 23);
            const updatedText = formatViDateTime(r.updated_at || r.created_at);
            const giftBadge = r.gift_ready_count >= 2 ? 'Đủ 2/2 quà' : '02 quà bí mật';
            const confirming = state.pendingDeleteId === r.id;
            return `
              <article class="stats-guest-card">
                <header class="stats-guest-card__head">
                  <span class="stats-guest-avatar" aria-hidden="true">${escapeHTML(initial)}</span>
                  <div class="stats-guest-who">
                    <h3 class="stats-guest-name">${escapeHTML(r.guest_name)}</h3>
                    <span class="stats-guest-when">${dayBadge} · ${escapeHTML(r.time_slot)}</span>
                  </div>
                  <button
                    type="button"
                    class="stats-del-btn ${confirming ? 'is-confirming' : ''}"
                    data-del-rsvp="${r.id}"
                    aria-label="Xóa phiếu của ${escapeHTML(r.guest_name)}"
                    title="${confirming ? 'Bấm lần nữa để xóa' : 'Xóa phiếu này'}"
                  >
                    ${confirming ? '<span>Xóa?</span>' : icon('trash', 14)}
                  </button>
                </header>

                <div class="stats-guest-spots">
                  <div class="stats-mini-spot stats-mini-spot--rose">
                    <span class="stats-mini-spot__k">${icon('utensils', 12)} Tăng 1</span>
                    <span class="stats-mini-spot__v">${escapeHTML(r.food_brand || 'Đang chọn')}</span>
                    ${r.food_detail ? `<span class="stats-mini-spot__sub">${escapeHTML(r.food_detail)}</span>` : ''}
                  </div>
                  <div class="stats-mini-spot stats-mini-spot--gold">
                    <span class="stats-mini-spot__k">${icon('coffee', 12)} Tăng 2</span>
                    <span class="stats-mini-spot__v">${escapeHTML(r.cafe_brand || 'Đang chọn')}</span>
                    ${r.cafe_detail ? `<span class="stats-mini-spot__sub">${escapeHTML(r.cafe_detail)}</span>` : ''}
                  </div>
                </div>

                <footer class="stats-guest-card__foot">
                  <span class="stats-gift-chip ${r.gift_ready_count >= 2 ? 'is-ready' : ''}">
                    ${icon('gift', 12)} ${giftBadge}
                  </span>
                  ${updatedText ? `<time class="stats-time">${escapeHTML(updatedText)}</time>` : ''}
                </footer>
              </article>
            `;
          })
          .join('')}
      </div>
    </section>
  `;
}

export function renderStatsStep(state: StatsViewState): string {
  if (!state.unlocked) {
    return `
      <div class="stats-lock-wrap">
        <section class="stats-lock-card reveal" style="--i:0" aria-labelledby="stats-lock-heading">
          <span class="washi washi--red" aria-hidden="true"></span>
          <span class="washi washi--mint" aria-hidden="true"></span>

          <span class="stats-lock-badge" aria-hidden="true">
            ${icon('lock', 24)}
          </span>

          <h1 id="stats-lock-heading" class="stats-lock-card__title" tabindex="-1">
            Khu vực riêng tư
          </h1>
          <p class="stats-lock-card__sub">
            Nhập mật khẩu chủ tiệc để xem thống kê
          </p>

          <form class="stats-lock-form" id="statsUnlockForm">
            <div class="input-wrap" id="statsPassWrap">
              <span class="input-wrap__icon" aria-hidden="true">${icon('lock', 16)}</span>
              <input
                id="statsPassInput"
                class="input input--with-icon ${state.lockError ? 'input--error' : ''}"
                type="password"
                autocomplete="current-password"
                placeholder="Nhập mật khẩu..."
                ${state.loading ? 'disabled' : ''}
                required
              />
            </div>

            <p class="form-hint" id="statsLockHint" role="status" aria-live="polite">
              ${escapeHTML(state.lockError)}
            </p>

            <button
              type="submit"
              class="btn btn--primary"
              id="statsUnlockBtn"
              ${state.loading ? 'disabled' : ''}
            >
              ${icon('lock', 16)}
              <span>${state.loading ? 'Đang kiểm tra...' : 'Mở khóa'}</span>
            </button>
          </form>

          <button type="button" class="btn btn--ghost btn--sm" id="backToInviteBtn">
            ${icon('arrowLeft', 15)}
            <span>Quay về thiệp mời</span>
          </button>
        </section>
      </div>
    `;
  }

  const total = state.rows.length;
  return `
    <div class="stats-wrap">
      <header class="rules-hero reveal" style="--i:0">
        <span class="date-sticker">
          ${icon('sparkle', 14, 'text-gold')}
          Giáng Sinh 2026
        </span>
        <h1 id="stats-heading" class="rules-hero__title" tabindex="-1">
          Thống kê kèo Noel
        </h1>
        <p class="step-sub">
          Ai đi ngày nào, <span class="hl-mark">chốt quán gì</span> — xem trọn tại đây ${icon('sparkle', 15, 'text-gold')}
        </p>
      </header>

      <div class="stats-toolbar reveal" style="--i:1">
        <span class="stats-live-pill" id="statsLiveStatus">
          <span class="live-dot" aria-hidden="true"></span>
          <span id="statsLiveText">${state.loading ? 'Đang cập nhật...' : `${total} bạn đã chốt`}</span>
        </span>

        <div class="stats-toolbar__actions">
          <button type="button" class="btn btn--ghost btn--sm" id="refreshStatsBtn">
            ${icon('refresh', 15)}
            <span>Làm mới</span>
          </button>
          <button
            type="button"
            class="btn btn--primary btn--sm"
            id="exportCsvBtn"
            ${total === 0 ? 'disabled' : ''}
          >
            ${icon('download', 15)}
            <span>Tải Excel</span>
          </button>
          <button
            type="button"
            class="icon-btn stats-lock-out-btn"
            id="lockStatsBtn"
            aria-label="Khóa trang thống kê"
            title="Khóa lại"
          >
            ${icon('lock', 15)}
          </button>
        </div>
      </div>

      <div class="stats-body reveal" id="statsBody" style="--i:2">
        ${renderStatsBody(state)}
      </div>

      <div class="step-actions step-actions--compact reveal" style="--i:3">
        <button type="button" class="btn btn--ghost" id="backToInviteBtn">
          ${icon('arrowLeft', 16)}
          <span>Quay về thiệp mời</span>
        </button>
      </div>
    </div>
  `;
}
