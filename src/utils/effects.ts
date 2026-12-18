import { brandGiftIcon } from '../icons';

export function replayClassAnimation(el: Element | null, className: string): void {
  if (!el) return;
  el.classList.remove(className);
  if (el instanceof HTMLElement) {
    void el.offsetWidth;
  }
  el.classList.add(className);
}

export function popBrandEmblem(): void {
  replayClassAnimation(document.getElementById('brandHomeBtn'), 'is-popping');
}

export function flyToTarget(sourceEl: HTMLElement, imgUrl?: string): void {
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const targetEl = document.querySelector<HTMLElement>('[data-fly-target]');
  if (!targetEl || reduced || !Element.prototype.animate) return;

  const srcRect = sourceEl.getBoundingClientRect();
  const dstRect = targetEl.getBoundingClientRect();
  const ghost = document.createElement('div');
  ghost.className = 'fly-ghost';
  ghost.style.left = `${srcRect.left + srcRect.width / 2 - 26}px`;
  ghost.style.top = `${srcRect.top + srcRect.height / 2 - 26}px`;
  ghost.style.width = '52px';
  ghost.style.height = '52px';

  if (imgUrl) {
    const img = document.createElement('img');
    img.src = imgUrl;
    img.alt = '';
    ghost.appendChild(img);
  } else {
    ghost.innerHTML = brandGiftIcon(44);
  }

  document.body.appendChild(ghost);
  const dx = dstRect.left + dstRect.width / 2 - (srcRect.left + srcRect.width / 2);
  const dy = dstRect.top + dstRect.height / 2 - (srcRect.top + srcRect.height / 2);
  const arcLift = Math.min(140, Math.abs(dx) * 0.25 + 64);

  ghost
    .animate(
      [
        { transform: 'translate(0, 0) scale(0.65) rotate(0deg)', opacity: 0 },
        { transform: 'translate(0, -14px) scale(1.12) rotate(-8deg)', opacity: 1, offset: 0.14 },
        {
          transform: `translate(${dx * 0.5}px, ${dy * 0.5 - arcLift}px) scale(0.85) rotate(8deg)`,
          offset: 0.56,
        },
        { transform: `translate(${dx}px, ${dy}px) scale(0.24) rotate(0deg)`, opacity: 0.7 },
      ],
      { duration: 680, easing: 'cubic-bezier(0.45, 0, 0.55, 1)' },
    )
    .finished.then(
      () => ghost.remove(),
      () => ghost.remove(),
    );
}
