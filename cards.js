/**
 * Official 108-card UNO Deck & Classic Card Renderer
 */
const UNO_COLORS = ['red', 'blue', 'green', 'yellow'];

function createOfficialDeck() {
  return createDeck('official');
}

function createDeck(variant = 'official') {
  const deck = [];
  let idCounter = 1;

  if (variant === 'nomercy') {
    for (const color of UNO_COLORS) {
      // Two 0s per color (for 0-Pass rule)
      deck.push({ id: idCounter++, color, value: '0', type: 'number' });
      deck.push({ id: idCounter++, color, value: '0', type: 'number' });

      for (let n = 1; n <= 9; n++) {
        deck.push({ id: idCounter++, color, value: String(n), type: 'number' });
        deck.push({ id: idCounter++, color, value: String(n), type: 'number' });
      }

      for (let i = 0; i < 3; i++) {
        deck.push({ id: idCounter++, color, value: 'skip', type: 'action' });
        deck.push({ id: idCounter++, color, value: 'reverse', type: 'action' });
        deck.push({ id: idCounter++, color, value: 'discard_all', type: 'action' });
      }

      for (let i = 0; i < 2; i++) {
        deck.push({ id: idCounter++, color, value: 'draw4', type: 'action' });
        deck.push({ id: idCounter++, color, value: 'skip_all', type: 'action' });
      }
    }

    for (let i = 0; i < 8; i++) {
      deck.push({ id: idCounter++, color: 'wild', value: 'wild_rev4', type: 'wild' });
    }
    for (let i = 0; i < 4; i++) {
      deck.push({ id: idCounter++, color: 'wild', value: 'wild6', type: 'wild' });
      deck.push({ id: idCounter++, color: 'wild', value: 'wild10', type: 'wild' });
      deck.push({ id: idCounter++, color: 'wild', value: 'wild_roulette', type: 'wild' });
    }

    return shuffleArray(deck);
  }

  for (const color of UNO_COLORS) {
    // One 0 per color
    deck.push({ id: idCounter++, color, value: '0', type: 'number' });

    // Two of each 1-9
    for (let n = 1; n <= 9; n++) {
      deck.push({ id: idCounter++, color, value: String(n), type: 'number' });
      deck.push({ id: idCounter++, color, value: String(n), type: 'number' });
    }

    // Two of each action card per color
    for (const action of ['skip', 'reverse', 'draw2']) {
      deck.push({ id: idCounter++, color, value: action, type: 'action' });
      deck.push({ id: idCounter++, color, value: action, type: 'action' });
    }
  }

  // Four Wild & Four Wild +4
  for (let i = 0; i < 4; i++) {
    deck.push({ id: idCounter++, color: 'wild', value: 'wild', type: 'wild' });
    deck.push({ id: idCounter++, color: 'wild', value: 'wild4', type: 'wild' });
  }

  return shuffleArray(deck);
}

function shuffleArray(arr) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function getCornerLabel(card) {
  switch (card.value) {
    case 'skip': return '⊘';
    case 'skip_all': return '⊘⊘';
    case 'discard_all': return 'ALL';
    case 'reverse': return '↺';
    case 'draw2': return '+2';
    case 'draw4': return '+4';
    case 'wild': return 'W';
    case 'wild4': return '+4';
    case 'wild6': return '+6';
    case 'wild10': return '+10';
    case 'wild_rev4': return '↺+4';
    case 'wild_roulette': return '🎨?';
    default: return card.value;
  }
}

function getCenterHTML(card) {
  if (card.type === 'number') {
    const underlineClass = (card.value === '6' || card.value === '9') ? ' underlined' : '';
    return `<div class="uno-center-val${underlineClass}">${card.value}</div>`;
  }

  if (card.value === 'skip') {
    return `
      <div class="uno-center-val">
        <svg width="54" height="54" viewBox="0 0 64 64" style="filter: drop-shadow(3px 4px 0 #000);">
          <circle cx="32" cy="32" r="22" fill="none" stroke="#fff" stroke-width="8"/>
          <line x1="16" y1="48" x2="48" y2="16" stroke="#fff" stroke-width="8" stroke-linecap="round"/>
        </svg>
      </div>`;
  }

  if (card.value === 'reverse') {
    return `
      <div class="uno-center-val">
        <svg width="54" height="54" viewBox="0 0 64 64" style="filter: drop-shadow(3px 4px 0 #000);">
          <path d="M18 26 L38 10 L38 19 C48 19 52 27 52 34 L43 34 C43 29 40 27 38 27 L38 35 Z" fill="#fff"/>
          <path d="M46 38 L26 54 L26 45 C16 45 12 37 12 30 L21 30 C21 35 24 37 26 37 L26 29 Z" fill="#fff"/>
        </svg>
      </div>`;
  }

  if (card.value === 'draw2') {
    return `
      <div class="uno-center-val">
        <svg width="56" height="56" viewBox="0 0 64 64" style="filter: drop-shadow(3px 4px 0 #000);">
          <rect x="14" y="20" width="22" height="32" rx="4" fill="#fff" stroke="#000" stroke-width="2.5" transform="rotate(-8 25 36)"/>
          <rect x="28" y="12" width="22" height="32" rx="4" fill="#fff" stroke="#000" stroke-width="2.5" transform="rotate(8 39 28)"/>
        </svg>
      </div>`;
  }

  if (card.value === 'wild') {
    return `
      <div class="uno-center-val">
        <div class="wild-quad-circle">
          <div class="wq-r"></div>
          <div class="wq-b"></div>
          <div class="wq-y"></div>
          <div class="wq-g"></div>
        </div>
      </div>`;
  }

  if (card.value === 'wild4') {
    return `
      <div class="uno-center-val">
        <svg width="62" height="62" viewBox="0 0 72 72" style="filter: drop-shadow(3px 4px 0 #000);">
          <rect x="10" y="24" width="18" height="26" rx="3.5" fill="#ed1c24" stroke="#fff" stroke-width="2.5" transform="rotate(-12 19 37)"/>
          <rect x="22" y="14" width="18" height="26" rx="3.5" fill="#0072bc" stroke="#fff" stroke-width="2.5" transform="rotate(-3 31 27)"/>
          <rect x="33" y="24" width="18" height="26" rx="3.5" fill="#f4c400" stroke="#fff" stroke-width="2.5" transform="rotate(6 42 37)"/>
          <rect x="42" y="14" width="18" height="26" rx="3.5" fill="#00a651" stroke="#fff" stroke-width="2.5" transform="rotate(14 51 27)"/>
        </svg>
      </div>`;
  }

  if (card.value === 'draw4') {
    return `<div class="uno-center-val" style="font-size:40px;">+4</div>`;
  }

  if (card.value === 'wild_roulette') {
    return `
      <div class="uno-center-val" style="flex-direction:column; gap:2px;">
        <div class="wild-quad-circle" style="width:44px; height:54px;">
          <div class="wq-r"></div><div class="wq-b"></div><div class="wq-y"></div><div class="wq-g"></div>
        </div>
        <span style="font-size:18px; line-height:1;">?</span>
      </div>`;
  }

  if (card.value === 'wild6') {
    return `<div class="uno-center-val" style="font-size:40px;">+6</div>`;
  }

  if (card.value === 'wild10') {
    return `<div class="uno-center-val" style="font-size:34px;">+10</div>`;
  }

  if (card.value === 'wild_rev4') {
    return `<div class="uno-center-val" style="font-size:32px;">↺+4</div>`;
  }

  if (card.value === 'skip_all') {
    return `<div class="uno-center-val" style="font-size:34px;">⊘⊘</div>`;
  }

  if (card.value === 'discard_all') {
    return `<div class="uno-center-val" style="font-size:28px;">✕ALL</div>`;
  }

  return `<div class="uno-center-val">${card.value}</div>`;
}

function createCardElement(card) {
  const el = document.createElement('div');
  el.className = 'uno-card';
  el.dataset.color = card.color;
  el.dataset.id = card.id;

  const corner = getCornerLabel(card);
  const underlineClass = (card.value === '6' || card.value === '9') ? ' underlined' : '';

  el.innerHTML = `
    <div class="uno-card-inner">
      <div class="uno-oval-ring"></div>
      <div class="uno-corner top-left${underlineClass}">${corner}</div>
      ${getCenterHTML(card)}
      <div class="uno-corner bottom-right${underlineClass}">${corner}</div>
    </div>
  `;
  return el;
}

function createCardBackElement() {
  const el = document.createElement('div');
  el.className = 'uno-card uno-card-back';
  el.innerHTML = `
    <div class="uno-card-inner">
      <div class="uno-back-oval"></div>
      <div class="uno-back-logo">UNO</div>
    </div>
  `;
  return el;
}

function getCardPoints(card) {
  if (card.type === 'number') return parseInt(card.value, 10);
  if (card.type === 'action') return 20;
  return 50; // wild or wild4
}

window.UnoCards = {
  UNO_COLORS,
  createOfficialDeck,
  createDeck,
  shuffleArray,
  createCardElement,
  createCardBackElement,
  getCardPoints
};
