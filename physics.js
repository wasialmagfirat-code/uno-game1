/**
 * Realistic Card Physics Engine
 * Animates flying cards with parabolic arc, air-height scaling, dynamic shadow,
 * rotation, gravity, and damped landing bounce.
 */
class CardPhysics {
  constructor(layerEl) {
    this.layer = layerEl;
  }

  getCenterRect(el) {
    const r = el.getBoundingClientRect();
    return {
      cx: r.left + r.width / 2,
      cy: r.top + r.height / 2,
      width: r.width,
      height: r.height
    };
  }

  /**
   * Fly a card element from startEl to endEl with realistic arc, rotation, gravity & bounce.
   * Returns a Promise that resolves when the card lands and settles.
   */
  flyCard({ card, faceUp = true, startEl, endEl, startRot = 0, endRot = 0, duration = 440, arcHeight = 90 }) {
    return new Promise((resolve) => {
      if (!startEl || !endEl) {
        resolve();
        return;
      }

      const start = this.getCenterRect(startEl);
      const end = this.getCenterRect(endEl);

      const wrapper = document.createElement('div');
      wrapper.className = 'physics-card-wrap';

      const cardEl = faceUp
        ? window.UnoCards.createCardElement(card)
        : window.UnoCards.createCardBackElement();

      // Match card size
      const cardW = cardEl.offsetWidth || 92;
      const cardH = cardEl.offsetHeight || 138;
      wrapper.style.width = `${cardW}px`;
      wrapper.style.height = `${cardH}px`;
      wrapper.appendChild(cardEl);
      this.layer.appendChild(wrapper);

      const halfW = cardW / 2;
      const halfH = cardH / 2;

      const flightDuration = duration * 0.78;
      const bounceDuration = duration * 0.22;
      const startTime = performance.now();

      // Slight horizontal curve offset for organic air glide
      const perpCurve = (Math.random() - 0.5) * 34;

      const tick = (now) => {
        const elapsed = now - startTime;

        if (elapsed < flightDuration) {
          const t = elapsed / flightDuration;
          // Smooth ease-out-cubic for horizontal travel, parabolic arc for height/gravity
          const easeT = 1 - Math.pow(1 - t, 2.4);

          const x = start.cx + (end.cx - start.cx) * easeT + Math.sin(t * Math.PI) * perpCurve;
          // Parabolic lift (simulating upward toss + gravity pull-down)
          const lift = 4 * t * (1 - t) * arcHeight;
          const y = start.cy + (end.cy - start.cy) * easeT - lift;

          // Z-height scale & shadow
          const scale = 1 + 0.24 * Math.sin(t * Math.PI);
          const rot = startRot + (endRot - startRot) * easeT + Math.sin(t * Math.PI) * 14;

          const shadowOffset = 10 + 26 * Math.sin(t * Math.PI);
          cardEl.style.boxShadow = `0 ${shadowOffset}px ${shadowOffset * 1.4}px rgba(0, 0, 0, 0.55)`;

          wrapper.style.transform = `translate3d(${x - halfW}px, ${y - halfH}px, 0) rotate(${rot}deg) scale(${scale})`;
          requestAnimationFrame(tick);
        } else if (elapsed < duration) {
          // Damped bounce upon hitting the table
          const bt = (elapsed - flightDuration) / bounceDuration;
          const bounce = Math.sin(bt * Math.PI) * 0.08 * (1 - bt);
          const settleScale = 1 + bounce;
          const yBounce = -Math.sin(bt * Math.PI) * 6 * (1 - bt);

          cardEl.style.boxShadow = `0 8px 18px rgba(0, 0, 0, 0.5)`;
          wrapper.style.transform = `translate3d(${end.cx - halfW}px, ${end.cy - halfH + yBounce}px, 0) rotate(${endRot}deg) scale(${settleScale})`;
          requestAnimationFrame(tick);
        } else {
          wrapper.remove();
          resolve();
        }
      };

      requestAnimationFrame(tick);
    });
  }
}

window.CardPhysics = CardPhysics;
