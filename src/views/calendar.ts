import { DEFAULT_EVENT_DAY, EVENT_YEAR, MIN_EVENT_DAY } from '../data/eventConfig';
import { icon } from '../icons';
import { formatDec2026Short, getDec2026Weekday } from '../utils/format';

export function renderDec2026CalendarGrid(selectedDay: number): string {
  const weekdays = ['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN'];
  const cells: string[] = ['<span class="day day--empty" aria-hidden="true"></span>'];

  for (let d = 1; d <= 31; d++) {
    const isLocked = d < MIN_EVENT_DAY;
    const isSelected = d === selectedDay;
    const isSuggested = d === DEFAULT_EVENT_DAY;
    const cls = [
      'day',
      isLocked ? 'day--locked' : '',
      isSelected ? 'day--event' : '',
      isSuggested ? 'day--suggested' : '',
    ]
      .filter(Boolean)
      .join(' ');
    const fullLabel = isLocked
      ? `${getDec2026Weekday(d)}, ${d} tháng 12 — chưa tới mùa Noel`
      : `${getDec2026Weekday(d)}, ${d} tháng 12 năm ${EVENT_YEAR}`;
    cells.push(
      `<button type="button" class="${cls}" data-pick-day="${d}" aria-pressed="${isSelected}" ${isLocked ? 'aria-disabled="true"' : ''} aria-label="${fullLabel}">${d}</button>`,
    );
  }

  return `
    <div class="plan-cal-col" aria-labelledby="cal-heading">
      <header class="calendar__head">
        <h2 id="cal-heading" class="calendar__month script">Tháng 12, ${EVENT_YEAR}</h2>
        <span class="cal-picked-pill" id="planDateBadge">
          ${icon('calendar', 13)}
          <span id="calCaptionDate">${getDec2026Weekday(selectedDay)}, ${formatDec2026Short(selectedDay)}</span>
        </span>
      </header>
      <div class="calendar__weekdays label" aria-hidden="true">
        ${weekdays.map((w) => `<span>${w}</span>`).join('')}
      </div>
      <div class="calendar__grid" id="calendarGrid">
        ${cells.join('')}
      </div>
      <div class="cal-roast-toast" id="calRoastToast" role="status" aria-live="polite"></div>
    </div>
  `;
}
