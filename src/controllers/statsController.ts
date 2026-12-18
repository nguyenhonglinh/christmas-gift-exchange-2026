import { icon } from '../icons';
import {
  PasscodeError,
  deleteRsvpById,
  exportRsvpsToCsv,
  fetchAllRsvps,
  type RsvpRecord,
} from '../sheetSync';
import { popBrandEmblem, replayClassAnimation } from '../utils/effects';
import { renderStatsBody, type StatsViewState } from '../views/statsView';

const SESSION_KEY = 'noel2026_host_key';

export interface StatsControllerHooks {
  root: HTMLElement;
  isCurrentStats: () => boolean;
  signal: AbortSignal | undefined;
  onNavigateHome: () => void;
  onRerender: () => void;
}

export class StatsController {
  private rows: RsvpRecord[] = [];
  private loading = false;
  private error = false;
  private unlocked = false;
  private passcode = '';
  private lockError = '';
  private requestId = 0;
  private justUnlocked = false;
  private pendingDeleteId: number | null = null;

  getViewState(): StatsViewState {
    return {
      rows: this.rows,
      loading: this.loading,
      error: this.error,
      unlocked: this.unlocked,
      lockError: this.lockError,
      pendingDeleteId: this.pendingDeleteId,
    };
  }

  bindEvents(hooks: StatsControllerHooks): void {
    const { root, isCurrentStats, signal, onNavigateHome, onRerender } = hooks;

    const lockOut = (errorMsg = '') => {
      this.unlocked = false;
      this.passcode = '';
      this.rows = [];
      this.loading = false;
      this.error = false;
      this.lockError = errorMsg;
      this.pendingDeleteId = null;
      try {
        window.sessionStorage.removeItem(SESSION_KEY);
      } catch {
        // Ignore storage errors when sessionStorage is unavailable
      }
      if (isCurrentStats()) {
        onRerender();
      }
    };

    const attemptUnlock = async (candidate: string, silent = false) => {
      const clean = candidate.trim();
      if (!clean) {
        this.lockError = 'Nhập mật khẩu trước nhé!';
        onRerender();
        return;
      }

      const reqId = ++this.requestId;
      this.loading = true;
      this.lockError = '';
      if (!silent) {
        const btn = document.getElementById('statsUnlockBtn') as HTMLButtonElement | null;
        if (btn) {
          btn.disabled = true;
          btn.innerHTML = `${icon('lock', 16)}<span>Đang kiểm tra...</span>`;
        }
      }

      try {
        const rows = await fetchAllRsvps(clean);
        if (reqId !== this.requestId) return;
        this.passcode = clean;
        this.rows = rows;
        this.unlocked = true;
        this.justUnlocked = true;
        this.error = false;
        this.loading = false;
        this.lockError = '';
        try {
          window.sessionStorage.setItem(SESSION_KEY, clean);
        } catch {
          // Ignore storage errors when sessionStorage is unavailable
        }
        if (isCurrentStats()) {
          onRerender();
        }
      } catch (err) {
        if (reqId !== this.requestId) return;
        this.loading = false;
        if (err instanceof PasscodeError) {
          lockOut(silent ? '' : 'Mật khẩu chưa đúng, thử lại nhé!');
          if (!silent) {
            replayClassAnimation(document.getElementById('statsPassWrap'), 'is-shaking-x');
            const input = document.getElementById('statsPassInput') as HTMLInputElement | null;
            input?.focus();
          }
        } else {
          this.lockError = 'Không kết nối được, thử lại nhé!';
          if (isCurrentStats()) {
            onRerender();
          }
        }
      }
    };

    if (!this.unlocked) {
      document.getElementById('backToInviteBtn')?.addEventListener('click', onNavigateHome);

      const form = document.getElementById('statsUnlockForm') as HTMLFormElement | null;
      const input = document.getElementById('statsPassInput') as HTMLInputElement | null;

      form?.addEventListener('submit', (e) => {
        e.preventDefault();
        void attemptUnlock(input?.value || '', false);
      });

      input?.addEventListener('input', () => {
        if (this.lockError) {
          this.lockError = '';
          input.classList.remove('input--error');
          const hint = document.getElementById('statsLockHint');
          if (hint) hint.textContent = '';
        }
      });

      let savedKey = '';
      try {
        savedKey = window.sessionStorage.getItem(SESSION_KEY) || '';
      } catch {
        savedKey = '';
      }
      if (savedKey) {
        void attemptUnlock(savedKey, true);
      } else {
        input?.focus();
      }
      return;
    }

    const refreshBtn = document.getElementById('refreshStatsBtn') as HTMLButtonElement | null;
    const exportBtn = document.getElementById('exportCsvBtn') as HTMLButtonElement | null;

    const bindDynamicButtons = () => {
      document.getElementById('statsStartInviteBtn')?.addEventListener('click', onNavigateHome);

      root.querySelectorAll<HTMLButtonElement>('[data-del-rsvp]').forEach((btn) => {
        btn.addEventListener('click', async (e) => {
          e.stopPropagation();
          const id = Number(btn.dataset.delRsvp);
          if (!id) return;

          if (this.pendingDeleteId !== id) {
            this.pendingDeleteId = id;
            syncStatsDom();
            return;
          }

          this.pendingDeleteId = null;
          btn.disabled = true;
          try {
            const ok = await deleteRsvpById(this.passcode, id);
            if (ok) {
              this.rows = this.rows.filter((r) => r.id !== id);
              syncStatsDom();
            }
          } catch (err) {
            if (err instanceof PasscodeError) {
              lockOut('Phiên khóa đã hết, nhập lại mật khẩu nhé!');
            }
          }
        });
      });
    };

    const syncStatsDom = () => {
      if (!isCurrentStats() || !this.unlocked) return;
      const bodyEl = document.getElementById('statsBody');
      const liveText = document.getElementById('statsLiveText');
      if (bodyEl) {
        bodyEl.innerHTML = renderStatsBody(this.getViewState());
        bindDynamicButtons();
      }
      if (liveText) {
        liveText.textContent = this.loading
          ? 'Đang cập nhật...'
          : this.error && this.rows.length === 0
            ? 'Mất kết nối'
            : `${this.rows.length} bạn đã chốt`;
      }
      if (exportBtn) {
        exportBtn.disabled = this.rows.length === 0;
      }
      refreshBtn?.classList.toggle('is-loading', this.loading);
    };

    const fetchLatest = async () => {
      const reqId = ++this.requestId;
      this.loading = true;
      this.error = false;
      syncStatsDom();
      try {
        const rows = await fetchAllRsvps(this.passcode);
        if (reqId !== this.requestId) return;
        this.rows = rows;
        this.error = false;
      } catch (err) {
        if (reqId !== this.requestId) return;
        if (err instanceof PasscodeError) {
          lockOut('Mật khẩu đã thay đổi, nhập lại nhé!');
          return;
        }
        this.error = true;
      } finally {
        if (reqId === this.requestId) {
          this.loading = false;
          syncStatsDom();
        }
      }
    };

    document.addEventListener(
      'click',
      () => {
        if (this.pendingDeleteId !== null) {
          this.pendingDeleteId = null;
          syncStatsDom();
        }
      },
      { signal },
    );

    refreshBtn?.addEventListener('click', (e) => {
      e.stopPropagation();
      popBrandEmblem();
      void fetchLatest();
    });

    exportBtn?.addEventListener('click', (e) => {
      e.stopPropagation();
      if (this.rows.length === 0) return;
      exportRsvpsToCsv(this.rows);
      popBrandEmblem();
    });

    document.getElementById('lockStatsBtn')?.addEventListener('click', (e) => {
      e.stopPropagation();
      lockOut();
    });

    document.getElementById('backToInviteBtn')?.addEventListener('click', onNavigateHome);

    bindDynamicButtons();
    if (this.justUnlocked) {
      this.justUnlocked = false;
    } else {
      void fetchLatest();
    }
  }
}
