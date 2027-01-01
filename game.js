/**
 * UNO! Official Arena — Core Game Logic, Bot AI & UI Controller
 */
(() => {
  const {
    UNO_COLORS,
    createDeck,
    shuffleArray,
    createCardElement,
    createCardBackElement,
    getCardPoints
  } = window.UnoCards;

  const sound = window.soundEngine;

  // ==================== I18N (ENGLISH / BENGALI) ====================
  const I18N = {
    en: {
      profileTitle: 'Set up your player name',
      profileDescription: 'Choose the name your friends will see when you play together.',
      profileNameLabel: 'Player name',
      profileStorageNote: 'Only your player name is needed. It is saved in this browser; no email or password is required.',
      profileContinue: 'Save & Continue',
      profileNameError: 'Enter a name between 1 and 16 characters.',
      profileSaveError: 'Your name could not be saved in this browser. Check your browser storage settings and try again.',
      yourName: 'Your Name',
      botLevel: 'Bot Level',
      easy: 'Easy',
      medium: 'Medium',
      hard: 'Hard',
      ruleVariant: 'Rule Variant',
      officialRules: 'Official Classic',
      officialSub: 'Standard 108 cards',
      noMercy: 'UNO No Mercy',
      noMercySub: 'Stacking, +6/+10, 25 KO',
      chooseMode: 'Choose Game Mode',
      modeSolo: 'Solo',
      modeSoloDesc: 'You vs 1 Bot',
      modeTriple: 'Triple',
      modeTripleDesc: 'You vs 2 Bots',
      modeQuad: '4-Player',
      modeQuadDesc: 'You vs 3 Bots',
      dealAndPlay: 'Deal Cards & Play',
      playWithFriends: 'Play with Friends',
      offlineNote: 'Offline bot match • No account required',
      settingsTitle: 'Sound & Game Settings',
      languageLabel: 'Language / ভাষা',
      masterVolume: 'Master Volume',
      muteAll: 'Mute All Sounds',
      botSpeed: 'Bot Play Speed',
      speedNormal: 'Normal',
      speedFast: 'Fast',
      testSounds: 'Test Sound Effects:',
      swapHandsTitle: 'Swap Hands With Who?',
      yourTurn: 'Your Turn!',
      botTurn: "{name}'s Turn",
      shuffling: 'Shuffling & Dealing Cards...',
      stackTakeHint: 'Stack a higher draw card or click Draw Pile (+{n})',
      youWon: 'You Won!',
      botWon: '{name} Won!',
      youEliminated: 'Knocked Out! (25+ Cards)'
    },
    bn: {
      profileTitle: 'তোমার খেলোয়াড়ের নাম দাও',
      profileDescription: 'বন্ধুদের সঙ্গে খেললে এই নামটিই তারা দেখবে।',
      profileNameLabel: 'খেলোয়াড়ের নাম',
      profileStorageNote: 'শুধু নামই দরকার। নামটি এই ব্রাউজারে সেভ থাকবে; ইমেইল বা পাসওয়ার্ড লাগবে না।',
      profileContinue: 'সেভ করে এগিয়ে যাও',
      profileNameError: '১ থেকে ১৬ অক্ষরের মধ্যে একটি নাম দাও।',
      profileSaveError: 'এই ব্রাউজারে নাম সেভ করা যায়নি। ব্রাউজারের স্টোরেজ সেটিংস দেখে আবার চেষ্টা করো।',
      yourName: 'তোমার নাম',
      botLevel: 'বট লেভেল',
      easy: 'ইজি (Easy)',
      medium: 'মিডিয়াম (Medium)',
      hard: 'হার্ড (Hard)',
      ruleVariant: 'খেলার নিয়ম',
      officialRules: 'অফিশিয়াল ক্লাসিক',
      officialSub: 'স্ট্যান্ডার্ড ১০৮ কার্ড',
      noMercy: 'UNO No Mercy',
      noMercySub: 'স্ট্যাকিং, +৬/+১০, ২৫ কার্ডে আউট',
      chooseMode: 'কয়জন খেলবে?',
      modeSolo: 'সোলো',
      modeSoloDesc: 'তুমি বনাম ১ বট',
      modeTriple: 'ট্রিপল',
      modeTripleDesc: 'তুমি বনাম ২ বট',
      modeQuad: '৪ জন',
      modeQuadDesc: 'তুমি বনাম ৩ বট',
      dealAndPlay: 'কার্ড ডিল ও খেলা শুরু',
      playWithFriends: 'বন্ধুদের সাথে খেলো',
      offlineNote: 'অফলাইন বট ম্যাচ • অ্যাকাউন্ট লাগবে না',
      settingsTitle: 'সাউন্ড ও গেম সেটিংস',
      languageLabel: 'ভাষা / Language',
      masterVolume: 'মাস্টার ভলিউম',
      muteAll: 'সব সাউন্ড মিউট',
      botSpeed: 'বট খেলার গতি',
      speedNormal: 'স্বাভাবিক',
      speedFast: 'দ্রুত',
      testSounds: 'সাউন্ড টেস্ট:',
      swapHandsTitle: 'কার সাথে কার্ড বদলাবে?',
      yourTurn: 'তোমার চাল!',
      botTurn: '{name}-এর চাল',
      shuffling: 'কার্ড শাফল ও ডিল হচ্ছে...',
      stackTakeHint: 'বড় ড্র কার্ড দাও অথবা ডেক থেকে +{n} কার্ড তোলো',
      youWon: 'তুমি জিতেছো!',
      botWon: '{name} জিতেছে!',
      youEliminated: 'নক আউট! (২৫+ কার্ড হয়েছে)'
    }
  };

  let currentLang = localStorage.getItem('uno_lang') || 'en';
  function t(key, vars = {}) {
    let str = (I18N[currentLang] && I18N[currentLang][key]) || I18N.en[key] || key;
    Object.entries(vars).forEach(([k, v]) => {
      str = str.replace(`{${k}}`, v);
    });
    return str;
  }

  function applyLanguage(lang) {
    currentLang = lang === 'bn' ? 'bn' : 'en';
    localStorage.setItem('uno_lang', currentLang);
    if (languageSelect) languageSelect.value = currentLang;
    if (profileLanguageSelect) profileLanguageSelect.value = currentLang;
    document.querySelectorAll('[data-i18n]').forEach((el) => {
      const key = el.dataset.i18n;
      if (I18N[currentLang][key]) {
        el.textContent = I18N[currentLang][key];
      }
    });
  }

  // DOM References
  const menuScreen = document.getElementById('menuScreen');
  const gameScreen = document.getElementById('gameScreen');
  const playerNameInput = document.getElementById('playerNameInput');
  const profileSetupModal = document.getElementById('profileSetupModal');
  const profileSetupForm = document.getElementById('profileSetupForm');
  const profileLanguageSelect = document.getElementById('profileLanguageSelect');
  const profileNameInput = document.getElementById('profileNameInput');
  const profileSetupError = document.getElementById('profileSetupError');
  const difficultySelect = document.getElementById('difficultySelect');
  const modeTiles = document.querySelectorAll('.mode-tile[data-mode]');
  const friendsModeBtn = document.getElementById('friendsModeBtn');
  const startGameBtn = document.getElementById('startGameBtn');
  const openRulesBtn = document.getElementById('openRulesBtn');
  const openMenuSettingsBtn = document.getElementById('openMenuSettingsBtn');

  const backToMenuBtn = document.getElementById('backToMenuBtn');
  const settingsBtn = document.getElementById('settingsBtn');
  const muteQuickBtn = document.getElementById('muteQuickBtn');
  const muteQuickIcon = document.getElementById('muteQuickIcon');
  const deckCountLabel = document.getElementById('deckCountLabel');
  const turnBanner = document.getElementById('turnBanner');

  const seatTop = document.getElementById('seatTop');
  const seatLeft = document.getElementById('seatLeft');
  const seatRight = document.getElementById('seatRight');

  const drawPileEl = document.getElementById('drawPile');
  const drawPileTopEl = document.getElementById('drawPileTop');
  const discardPileEl = document.getElementById('discardPile');
  const directionRingEl = document.getElementById('directionRing');
  const activeColorBadge = document.getElementById('activeColorBadge');
  const centerFxBurst = document.getElementById('centerFxBurst');

  const humanBadge = document.getElementById('humanBadge');
  const humanNameLabel = document.getElementById('humanNameLabel');
  const humanCardCount = document.getElementById('humanCardCount');
  const humanGridIcon = document.getElementById('humanGridIcon');
  const playerHandEl = document.getElementById('playerHand');
  const unoBtn = document.getElementById('unoBtn');
  const catchUnoBtn = document.getElementById('catchUnoBtn');
  const passBtn = document.getElementById('passBtn');

  const colorModal = document.getElementById('colorModal');
  const settingsModal = document.getElementById('settingsModal');
  const rulesModal = document.getElementById('rulesModal');
  const gameOverModal = document.getElementById('gameOverModal');

  const volumeSlider = document.getElementById('volumeSlider');
  const volumeValueLabel = document.getElementById('volumeValueLabel');
  const muteToggle = document.getElementById('muteToggle');
  const speedSelect = document.getElementById('speedSelect');
  const languageSelect = document.getElementById('languageSelect');
  const variantTiles = document.querySelectorAll('.variant-tile[data-variant]');
  const drawStackBadge = document.getElementById('drawStackBadge');
  const swapModal = document.getElementById('swapModal');
  const swapTargetList = document.getElementById('swapTargetList');
  const colorModalTitle = document.getElementById('colorModalTitle');

  const bottomSideRulesBar = document.getElementById('bottomSideRulesBar');
  const bsrbVariantBadge = document.getElementById('bsrbVariantBadge');
  const bsrbList = document.getElementById('bsrbList');
  const bsrbToggleBtn = document.getElementById('bsrbToggleBtn');
  const bsrbFullRulesBtn = document.getElementById('bsrbFullRulesBtn');
  const rulesTabBtns = document.querySelectorAll('.rules-tab-btn');
  const rulesTabOfficial = document.getElementById('rulesTabOfficial');
  const rulesTabNomercy = document.getElementById('rulesTabNomercy');

  const gameOverEmoji = document.getElementById('gameOverEmoji');
  const gameOverTitle = document.getElementById('gameOverTitle');
  const gameOverSubtitle = document.getElementById('gameOverSubtitle');
  const scoreBreakdown = document.getElementById('scoreBreakdown');
  const playAgainBtn = document.getElementById('playAgainBtn');
  const goMenuBtn = document.getElementById('goMenuBtn');
  const toastBanner = document.getElementById('toastBanner');
  const friendsModal = document.getElementById('friendsModal');
  const createPeerRoomBtn = document.getElementById('createPeerRoomBtn');
  const peerRoomCreated = document.getElementById('peerRoomCreated');
  const peerRoomCode = document.getElementById('peerRoomCode');
  const copyPeerRoomBtn = document.getElementById('copyPeerRoomBtn');
  const peerRoomQr = document.getElementById('peerRoomQr');
  const copyPeerInviteBtn = document.getElementById('copyPeerInviteBtn');
  const joinPeerRoomInput = document.getElementById('joinPeerRoomInput');
  const joinPeerRoomBtn = document.getElementById('joinPeerRoomBtn');
  const peerStatus = document.getElementById('peerStatus');
  const startPeerGameBtn = document.getElementById('startPeerGameBtn');
  const peerPlayerCountSelect = document.getElementById('peerPlayerCountSelect');
  const peerPlayerList = document.getElementById('peerPlayerList');
  const scanPeerQrBtn = document.getElementById('scanPeerQrBtn');
  const peerQrReader = document.getElementById('peerQrReader');

  const physics = new window.CardPhysics(document.getElementById('physicsLayer'));

  // Game State
  const profileNameKey = 'uno_player_name';
  const savedPlayerName = (localStorage.getItem(profileNameKey) || '').trim().slice(0, 16);
  const savedMode = localStorage.getItem('uno_game_mode');
  const savedVariant = localStorage.getItem('uno_game_variant');
  const savedDifficulty = localStorage.getItem('uno_difficulty');
  let selectedMode = ['solo', 'triple', 'quad'].includes(savedMode) ? savedMode : 'solo';
  let selectedVariant = ['official', 'nomercy'].includes(savedVariant) ? savedVariant : 'official';
  let pendingInviteRoomCode = '';
  let state = null;
  let toastTimer = null;
  let pendingWildResolve = null;
  let pendingSwapResolve = null;
  let peer = null;
  let peerConnection = null;
  let peerConnections = [];
  let peerPlayers = [];
  let peerPlayerCount = 3;
  let peerSelfId = null;
  let peerRole = null;
  let peerGuestName = 'Player 2';
  let peerQrScanner = null;
  let peerQrJoinStarted = false;

  if (savedPlayerName) {
    playerNameInput.value = savedPlayerName;
    humanNameLabel.textContent = savedPlayerName;
  } else {
    profileSetupModal.classList.remove('hidden');
    setTimeout(() => profileNameInput.focus(), 0);
  }
  if (['easy', 'medium', 'hard'].includes(savedDifficulty)) {
    difficultySelect.value = savedDifficulty;
  }

  if (languageSelect) {
    languageSelect.value = currentLang;
    applyLanguage(currentLang);
    languageSelect.addEventListener('change', (e) => {
      applyLanguage(e.target.value);
      updateBottomSideRulesBar();
    });
  }
  if (profileLanguageSelect) {
    profileLanguageSelect.value = currentLang;
    profileLanguageSelect.addEventListener('change', (event) => {
      applyLanguage(event.target.value);
      updateBottomSideRulesBar();
    });
  }

  function switchRulesTab(tab) {
    rulesTabBtns.forEach((b) => b.classList.toggle('active', b.dataset.rulesTab === tab));
    rulesTabOfficial.classList.toggle('hidden', tab !== 'official');
    rulesTabNomercy.classList.toggle('hidden', tab !== 'nomercy');
  }

  rulesTabBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      sound.playClick();
      switchRulesTab(btn.dataset.rulesTab);
    });
  });

  if (bsrbToggleBtn) {
    bsrbToggleBtn.addEventListener('click', () => {
      sound.playClick();
      bottomSideRulesBar.classList.toggle('collapsed');
      bsrbToggleBtn.textContent = bottomSideRulesBar.classList.contains('collapsed') ? '+' : '−';
    });
  }

  if (bsrbFullRulesBtn) {
    bsrbFullRulesBtn.addEventListener('click', () => {
      sound.playClick();
      switchRulesTab(state ? state.variant : selectedVariant);
      rulesModal.classList.remove('hidden');
    });
  }

  function updateBottomSideRulesBar() {
    if (!bsrbList || !bsrbVariantBadge) return;
    const variant = state ? state.variant : selectedVariant;
    const isNoMercy = variant === 'nomercy';
    bsrbVariantBadge.classList.toggle('nomercy', isNoMercy);

    if (currentLang === 'bn') {
      bsrbVariantBadge.textContent = isNoMercy ? '🔥 UNO NO MERCY' : 'অফিশিয়াল ক্লাসিক';
      bsrbList.innerHTML = isNoMercy
        ? '<li>২৫+ কার্ডে নক-আউট (Mercy)</li><li>কার্ড না মিললে মিল না পাওয়া পর্যন্ত তোলো</li><li>+২/+৪/+৬/+১০ স্ট্যাক করা যাবে</li><li>৭ = কার্ড বদল, ০ = সবার কার্ড ঘুরবে</li>'
        : '<li>রঙ, সংখ্যা বা চিহ্ন মেলাও</li><li>কার্ড না থাকলে ১টি কার্ড তোলো</li><li>শেষ কার্ডে UNO! চাপো</li>';
    } else {
      bsrbVariantBadge.textContent = isNoMercy ? '🔥 UNO NO MERCY' : 'OFFICIAL CLASSIC';
      bsrbList.innerHTML = isNoMercy
        ? '<li>25+ cards = Knocked Out!</li><li>Draw until you can play</li><li>Stack +2/+4/+6/+10 penalties</li><li>7 = Swap Hands, 0 = Rotate Hands</li>'
        : '<li>Match Color, Number, or Symbol</li><li>Draw 1 if unable to play</li><li>Press UNO! when at 1 card</li>';
    }
  }

  variantTiles.forEach((tile) => {
    tile.addEventListener('click', () => {
      sound.playClick();
      variantTiles.forEach((v) => v.classList.remove('selected'));
      tile.classList.add('selected');
      selectedVariant = tile.dataset.variant;
      localStorage.setItem('uno_game_variant', selectedVariant);
    });
  });

  // Initialize Draw Pile Back & Human Grid Icon
  drawPileTopEl.appendChild(createCardBackElement());
  fillMiniGrid(humanGridIcon);

  function fillMiniGrid(el) {
    if (!el) return;
    el.innerHTML = '';
    for (let i = 0; i < 16; i++) {
      const dot = document.createElement('div');
      dot.className = 'mini-grid-dot';
      el.appendChild(dot);
    }
  }

  function showToast(msg, duration = 2200) {
    toastBanner.textContent = msg;
    toastBanner.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toastBanner.classList.remove('show');
    }, duration);
  }

  function persistPlayerName(value) {
    const name = value.trim().slice(0, 16);
    if (!name) return false;
    try {
      localStorage.setItem(profileNameKey, name);
    } catch (error) {
      console.error('Could not save the player name.', error);
      return false;
    }
    playerNameInput.value = name;
    humanNameLabel.textContent = name;
    return true;
  }

  function requirePlayerProfile() {
    if (playerNameInput.value.trim()) return true;
    profileSetupModal.classList.remove('hidden');
    profileNameInput.focus();
    return false;
  }

  profileSetupForm.addEventListener('submit', (event) => {
    event.preventDefault();
    const name = profileNameInput.value.trim();
    if (!name) {
      profileSetupError.textContent = t('profileNameError');
      profileSetupError.classList.remove('hidden');
      profileNameInput.focus();
      return;
    }
    if (!persistPlayerName(name)) {
      profileSetupError.textContent = t('profileSaveError');
      profileSetupError.classList.remove('hidden');
      return;
    }

    profileSetupModal.classList.add('hidden');
    profileSetupError.classList.add('hidden');
    if (pendingInviteRoomCode) {
      peerStatus.textContent = 'Joining the room from invite link...';
      joinPeerRoomInput.value = pendingInviteRoomCode;
      pendingInviteRoomCode = '';
      joinPeerRoom();
    }
  });

  profileNameInput.addEventListener('input', () => {
    profileSetupError.classList.add('hidden');
  });

  playerNameInput.addEventListener('change', () => {
    const name = playerNameInput.value.trim();
    if (!name) {
      playerNameInput.value = localStorage.getItem(profileNameKey) || savedPlayerName;
    } else if (!persistPlayerName(name)) {
      showToast(t('profileSaveError'));
    }
  });

  function showFxBurst(text) {
    centerFxBurst.textContent = text;
    centerFxBurst.classList.remove('show');
    void centerFxBurst.offsetWidth;
    centerFxBurst.classList.add('show');
  }

  // ==================== MENU & SETTINGS WIRING ====================
  const selectedModePill = document.getElementById('selectedModePill');
  const modePillLabels = { solo: 'SOLO MODE', triple: 'TRIPLE MODE', quad: '4-PLAYER MODE' };

  variantTiles.forEach((tile) => {
    tile.classList.toggle('selected', tile.dataset.variant === selectedVariant);
  });
  modeTiles.forEach((tile) => {
    tile.classList.toggle('selected', tile.dataset.mode === selectedMode);
  });
  if (selectedModePill) {
    selectedModePill.textContent = modePillLabels[selectedMode] || 'SOLO MODE';
  }

  modeTiles.forEach((tile) => {
    tile.addEventListener('click', () => {
      sound.playClick();
      modeTiles.forEach((t) => t.classList.remove('selected'));
      tile.classList.add('selected');
      selectedMode = tile.dataset.mode;
      localStorage.setItem('uno_game_mode', selectedMode);
      if (selectedModePill) {
        selectedModePill.textContent = modePillLabels[selectedMode] || 'SOLO MODE';
      }
    });
  });
  difficultySelect.addEventListener('change', () => {
    localStorage.setItem('uno_difficulty', difficultySelect.value);
  });

  friendsModeBtn.addEventListener('click', () => {
    sound.playClick();
    friendsModal.classList.remove('hidden');
  });

  function createPeerRoom() {
    if (!requirePlayerProfile()) return;
    if (!window.Peer) {
      peerStatus.textContent = 'PeerJS could not load.';
      return;
    }
    peerConnections = [];
    peerPlayers = [];
    peerPlayerCount = Number(peerPlayerCountSelect.value);
    const roomCode = `uno-${Math.random().toString(36).slice(2, 8)}`;
    peerRole = 'host';
    peer = new Peer(roomCode);
    peer.on('open', () => {
      peerRoomCreated.classList.remove('hidden');
      peerRoomCode.textContent = roomCode;
      renderPeerRoomQr(roomCode);
      peerStatus.textContent = `Waiting for ${peerPlayerCount - 1} friend(s)...`;
    });
    peer.on('error', (error) => {
      peerStatus.textContent = `Could not create room: ${error.message}`;
    });
    peer.on('connection', (connection) => {
      if (peerConnections.length >= peerPlayerCount - 1) {
        connection.close();
        return;
      }
      connection.on('open', () => {
        peerConnections.push(connection);
        connection.on('data', handlePeerAction);
        connection.send({ type: 'connected', roomSize: peerPlayerCount });
      });
    });
  }

  function joinPeerRoom() {
    if (!requirePlayerProfile()) return;
    if (!window.Peer) {
      peerStatus.textContent = 'PeerJS could not load.';
      return;
    }
    const roomCode = joinPeerRoomInput.value.trim();
    if (!roomCode) return;
    peerRole = 'guest';
    peer = new Peer();
    peer.on('open', (id) => {
      peerSelfId = id;
      peerConnection = peer.connect(roomCode);
      peerConnection.on('open', () => {
        peerStatus.textContent = 'Connected! Waiting for the host to start.';
        peerConnection.send({ type: 'join', id, name: playerNameInput.value.trim() || 'Player 2' });
      });
      peerConnection.on('data', handlePeerSnapshot);
      peerConnection.on('error', (error) => {
        peerStatus.textContent = `Could not join room: ${error.message}`;
      });
    });
    peer.on('error', (error) => {
      peerStatus.textContent = `Could not connect: ${error.message}`;
    });
  }

  async function stopPeerQrScanner() {
    if (!peerQrScanner) return;
    const scanner = peerQrScanner;
    peerQrScanner = null;
    try {
      await scanner.stop();
      await scanner.clear();
    } finally {
      peerQrReader.classList.add('hidden');
      scanPeerQrBtn.disabled = false;
      scanPeerQrBtn.textContent = 'Scan QR with Camera';
    }
  }

  function getRoomCodeFromQr(value) {
    try {
      const url = new URL(value);
      return url.searchParams.get('room') || '';
    } catch {
      return value.trim();
    }
  }

  async function startPeerQrScanner() {
    if (typeof window.Html5Qrcode !== 'function') {
      peerStatus.textContent = 'QR scanner could not load. Enter the room code instead.';
      return;
    }
    scanPeerQrBtn.disabled = true;
    peerQrJoinStarted = false;
    scanPeerQrBtn.textContent = 'Starting camera...';
    peerQrReader.classList.remove('hidden');
    const scanner = new window.Html5Qrcode('peerQrReader');
    peerQrScanner = scanner;
    try {
      await scanner.start(
        { facingMode: 'environment' },
        { fps: 10, qrbox: { width: 220, height: 220 } },
        async (decodedText) => {
          if (peerQrJoinStarted) return;
          const roomCode = getRoomCodeFromQr(decodedText);
          if (!roomCode) {
            peerStatus.textContent = 'That QR code does not contain a game room.';
            return;
          }
          peerQrJoinStarted = true;
          joinPeerRoomInput.value = roomCode;
          peerStatus.textContent = 'QR scanned. Connecting to room...';
          try {
            await stopPeerQrScanner();
          } catch (error) {
            peerStatus.textContent = `Could not stop camera: ${error.message}`;
            return;
          }
          joinPeerRoom();
        },
        () => {}
      );
      scanPeerQrBtn.textContent = 'Camera is scanning...';
    } catch (error) {
      peerQrScanner = null;
      peerQrReader.classList.add('hidden');
      scanPeerQrBtn.disabled = false;
      scanPeerQrBtn.textContent = 'Scan QR with Camera';
      try {
        await scanner.clear();
      } catch (cleanupError) {
        peerStatus.textContent = `Could not start camera: ${error.message}. Camera cleanup also failed: ${cleanupError.message}`;
        return;
      }
      if (error.name === 'NotAllowedError' || error.name === 'SecurityError') {
        peerStatus.textContent = 'Camera access was blocked. Allow camera permission for this site and try again.';
      } else if (error.name === 'NotFoundError') {
        peerStatus.textContent = 'No camera was found on this device.';
      } else {
        peerStatus.textContent = `Could not start camera: ${error.message}`;
      }
    }
  }

  function getPeerInviteUrl(roomCode) {
    const inviteUrl = new URL(window.location.href);
    inviteUrl.searchParams.set('room', roomCode);
    return inviteUrl.toString();
  }

  function renderPeerRoomQr(roomCode) {
    peerRoomQr.replaceChildren();
    if (typeof window.QRCode !== 'function') {
      peerStatus.textContent = 'QR code library failed to load. Share the room code instead.';
      return;
    }
    new window.QRCode(peerRoomQr, {
      text: getPeerInviteUrl(roomCode),
      width: 180,
      height: 180,
      colorDark: '#111827',
      colorLight: '#ffffff',
      correctLevel: window.QRCode.CorrectLevel.M
    });
  }

  createPeerRoomBtn.addEventListener('click', createPeerRoom);
  joinPeerRoomBtn.addEventListener('click', joinPeerRoom);
  scanPeerQrBtn.addEventListener('click', startPeerQrScanner);
  copyPeerRoomBtn.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(peerRoomCode.textContent);
      peerStatus.textContent = 'Room code copied!';
    } catch {
      peerStatus.textContent = peerRoomCode.textContent;
    }
  });
  copyPeerInviteBtn.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(getPeerInviteUrl(peerRoomCode.textContent));
      peerStatus.textContent = 'Invite link copied!';
    } catch {
      peerStatus.textContent = getPeerInviteUrl(peerRoomCode.textContent);
    }
  });

  const invitedRoomCode = new URLSearchParams(window.location.search).get('room');
  if (invitedRoomCode) {
    joinPeerRoomInput.value = invitedRoomCode;
    friendsModal.classList.remove('hidden');
    if (requirePlayerProfile()) {
      peerStatus.textContent = 'Joining the room from invite link...';
      joinPeerRoom();
    } else {
      pendingInviteRoomCode = invitedRoomCode;
    }
  }

  function sendPeerAction(action) {
    if (peerRole === 'guest' && peerConnection && peerConnection.open) {
      peerConnection.send({ ...action, playerId: peerSelfId });
    }
  }

  function broadcastPeerState() {
    if (peerRole !== 'host' || !state) return;
    const snapshot = {
      type: 'state',
      variant: state.variant,
      activeColor: state.activeColor,
      direction: state.direction,
      currentPlayerId: state.players[state.currentPlayerIndex].id,
      isBusy: state.isBusy,
      hasDrawnThisTurn: state.hasDrawnThisTurn,
      drawnCardId: state.drawnCardId,
      pendingDraw: state.pendingDraw,
      lastDrawPower: state.lastDrawPower,
      catchablePlayerId: state.catchablePlayerId || state.catchableBotId,
      gameOver: state.gameOver,
      winnerId: state.winnerId || null,
      drawPileCount: state.drawPile.length,
      drawPile: state.drawPile,
      discardPile: state.discardPile,
      players: state.players.map((p) => ({
        id: p.id,
        name: p.name,
        isBot: p.isBot,
        hand: p.hand,
        saidUno: p.saidUno,
        eliminated: p.eliminated
      }))
    };
    peerConnections.forEach((connection) => {
      if (connection.open) connection.send(snapshot);
    });
  }

  async function handlePeerAction(action) {
    if (peerRole !== 'host') return;
    if (action.type === 'join') {
      if (peerPlayers.length >= peerPlayerCount - 1) return;
      if (!peerPlayers.find((p) => p.id === action.id)) {
        peerPlayers.push({ id: action.id, name: action.name || `Player ${peerPlayers.length + 2}` });
      }
      peerGuestName = peerPlayers[0]?.name || 'Player 2';
      peerStatus.textContent = `${peerPlayers.length}/${peerPlayerCount - 1} friends connected`;
      peerPlayerList.textContent = peerPlayers.map((p) => p.name).join(', ');
      startPeerGameBtn.classList.toggle('hidden', peerPlayers.length !== peerPlayerCount - 1);
      return;
    }
    if (!state || state.gameOver) return;
    if (action.type === 'catch') {
      const catcher = state.players.find((p) => p.id === action.playerId);
      const target = state.players.find((p) => p.id === action.targetPlayerId);
      if (catcher && target) await applyUnoCatch(catcher, target);
      return;
    }
    const guest = state.players.find((p) => p.id === action.playerId);
    if (!guest) return;

    if (action.type === 'uno') {
      const isTurnPlayer = state.players[state.currentPlayerIndex].id === guest.id;
      const canCallBeforePlay = !state.isBusy && isTurnPlayer && guest.hand.length === 2;
      const canCallDuringCatchWindow = guest.hand.length === 1 && state.catchablePlayerId === guest.id;
      if (!canCallBeforePlay && !canCallDuringCatchWindow) return;
      guest.saidUno = true;
      if (state.catchablePlayerId === guest.id) clearUnoCatchWindow();
      renderAllHands();
      broadcastPeerState();
      return;
    }
    if (state.isBusy || state.players[state.currentPlayerIndex].id !== guest.id) return;
    if (action.type === 'pass') {
      if (state.hasDrawnThisTurn) {
        await settleUnoCatchWindow();
        if (state.gameOver) return;
        advanceTurn(1);
      }
      return;
    }
    if (action.type === 'draw') {
      if (state.isBusy || state.hasDrawnThisTurn) return;
      await settleUnoCatchWindow();
      if (state.gameOver) return;
      state.isBusy = true;
      await ensureDrawPileHasCards(1);
      if (state.drawPile.length > 0) {
        const card = state.drawPile.pop();
        guest.hand.push(card);
        guest.saidUno = false;
        state.hasDrawnThisTurn = true;
        state.drawnCardId = card.id;
        sound.playDraw();
        await physics.flyCard({
          card,
          faceUp: false,
          startEl: drawPileEl,
          endEl: guest.seatEl,
          startRot: 0,
          endRot: (Math.random() - 0.5) * 14,
          duration: 260,
          arcHeight: 55
        });
        renderAllHands();
      }
      state.isBusy = false;
      broadcastPeerState();
      if (state.variant === 'official' && !isCardPlayable(state.drawnCardId ? guest.hand.find((c) => c.id === state.drawnCardId) : null, state.discardPile[state.discardPile.length - 1])) {
        await sleep(500);
        advanceTurn(1);
      }
      return;
    }
    if (action.type === 'play') {
      const card = guest.hand.find((c) => c.id === action.cardId);
      if (!card) return;
      const playable = isCardPlayable(card, state.discardPile[state.discardPile.length - 1]);
      if (!playable) return;
      if (state.hasDrawnThisTurn && card.id !== state.drawnCardId) return;
      if (card.color === 'wild' && !UNO_COLORS.includes(action.color)) return;
      await settleUnoCatchWindow();
      if (state.gameOver) return;
      state.isBusy = true;
      await executePlayCard(guest, card, guest.seatEl, action.color);
      broadcastPeerState();
    }
  }

  function handlePeerSnapshot(snapshot) {
    if (!snapshot || snapshot.type !== 'state' || peerRole !== 'guest') return;
    const own = snapshot.players.find((p) => p.id === peerSelfId);
    if (!own) return;
    const others = snapshot.players.filter((p) => p.id !== peerSelfId);
    menuScreen.classList.remove('active');
    friendsModal.classList.add('hidden');
    gameScreen.classList.add('active');

    state = {
      aborted: false,
      variant: snapshot.variant,
      winnerId: snapshot.winnerId,
      players: [
        { ...own, isBot: false, seatEl: playerHandEl },
        ...others.map((p) => ({ ...p, isBot: false, seatEl: null }))
      ],
      drawPile: snapshot.drawPile || [],
      discardPile: snapshot.discardPile || [],
      activeColor: snapshot.activeColor,
      direction: snapshot.direction,
      currentPlayerIndex: snapshot.currentPlayerId === peerSelfId
        ? 0
        : 1 + others.findIndex((p) => p.id === snapshot.currentPlayerId),
      isBusy: snapshot.isBusy,
      hasDrawnThisTurn: snapshot.hasDrawnThisTurn,
      drawnCardId: snapshot.drawnCardId,
      pendingDraw: snapshot.pendingDraw,
      lastDrawPower: snapshot.lastDrawPower,
      catchablePlayerId: snapshot.catchablePlayerId || null,
      catchableBotId: null,
      unoCatchTimeout: null,
      gameOver: snapshot.gameOver
    };
    updateDeckCountFromPeer(snapshot.drawPileCount);
    renderPeerOpponentSeat();
    renderAllHands();
    renderDiscardPile();
    updateActiveColorUI();
    updateDirectionUI();
    const active = snapshot.players.find((p) => p.id === snapshot.currentPlayerId);
    turnBanner.textContent = snapshot.currentPlayerId === peerSelfId
      ? t('yourTurn')
      : `${active?.name || 'Player'}'s Turn`;
    if (snapshot.gameOver) {
      const winner = snapshot.players.find((p) => p.id === snapshot.winnerId);
      gameOverEmoji.textContent = snapshot.winnerId === peerSelfId ? '🏆' : '🤝';
      gameOverTitle.textContent = snapshot.winnerId === peerSelfId ? t('youWon') : `${winner?.name || 'A player'} Won!`;
      gameOverSubtitle.textContent = snapshot.winnerId === peerSelfId
        ? `Congratulations ${own.name}! You cleared your hand first.`
        : 'The match is over. Start a new room to play again.';
      gameOverModal.classList.remove('hidden');
    }
  }

  function updateDeckCountFromPeer(count) {
    deckCountLabel.textContent = Number.isFinite(count) ? count : state.drawPile.length;
  }

  function renderPeerOpponentSeat() {
    const seats = [seatTop, seatLeft, seatRight];
    seats.forEach((seat) => { if (seat) seat.replaceChildren(); });
    state.players.slice(1).forEach((player, index) => {
      const seat = seats[index];
      if (!seat) return;
      const inner = document.createElement('div');
      inner.className = 'bot-seat-inner';

      const badge = document.createElement('div');
      badge.className = `player-badge${state.currentPlayerIndex === index + 1 ? ' active-turn' : ''}`;
      const header = document.createElement('div');
      header.className = 'badge-header';

      const name = document.createElement('span');
      name.className = 'badge-name';
      name.textContent = player.name;
      header.appendChild(name);

      const unoTag = document.createElement('span');
      unoTag.className = `uno-shout-tag${player.hand.length === 1 && player.saidUno ? '' : ' hidden'}`;
      unoTag.textContent = 'UNO!';
      header.appendChild(unoTag);
      badge.appendChild(header);

      const stats = document.createElement('div');
      stats.className = 'badge-stats';
      const count = document.createElement('span');
      count.className = 'card-count-num';
      count.textContent = player.hand.length;
      stats.appendChild(count);
      badge.appendChild(stats);
      inner.appendChild(badge);

      const hand = document.createElement('div');
      hand.className = 'bot-hand';
      const visibleCount = Math.min(player.hand.length, 14);
      for (let cardIndex = 0; cardIndex < visibleCount; cardIndex++) {
        const cardBack = document.createElement('div');
        cardBack.className = 'bot-card-mini';
        cardBack.style.transform = `rotate(${(cardIndex - (visibleCount - 1) / 2) * 3}deg)`;
        hand.appendChild(cardBack);
      }
      inner.appendChild(hand);
      seat.appendChild(inner);
    });
  }

  function updateCatchUnoButton() {
    if (!catchUnoBtn || !state) return;
    const targetId = state.catchablePlayerId || state.catchableBotId;
    const target = state.players.find((p) => p.id === targetId);
    const localPlayerId = peerRole === 'guest' ? peerSelfId : 'human';
    const canCatch = Boolean(!state.isBusy && target && target.id !== localPlayerId &&
      target.hand.length === 1 && !target.saidUno);
    catchUnoBtn.classList.toggle('hidden', !canCatch);
    catchUnoBtn.textContent = canCatch
      ? `Catch ${target.name}! (+2)`
      : 'Catch UNO! (+2)';
  }

  function clearUnoCatchWindow() {
    if (!state) return;
    clearTimeout(state.unoCatchTimeout);
    state.unoCatchTimeout = null;
    state.catchablePlayerId = null;
    state.catchableBotId = null;
    updateCatchUnoButton();
  }

  async function settleUnoCatchWindow() {
    if (!state || state.gameOver) return;
    const gameState = state;
    const targetId = state.catchablePlayerId || state.catchableBotId;
    const target = state.players.find((p) => p.id === targetId);
    if (!target || target.hand.length !== 1 || target.saidUno) {
      clearUnoCatchWindow();
      return;
    }
    if (state.isBusy) return;

    clearUnoCatchWindow();
    state.isBusy = true;
    sound.playSpecial('draw2');
    showToast(`${target.name} forgot UNO! +2 penalty cards.`);
    await giveCardsToPlayer(target, 2);
    if (state !== gameState || state.aborted || state.gameOver) return;
    state.isBusy = false;
    renderAllHands();
    broadcastPeerState();
  }

  function scheduleUnoPenalty(player) {
    const gameState = state;
    const timeout = async () => {
      if (state !== gameState || state.aborted || state.gameOver) return;
      const targetId = state.catchablePlayerId || state.catchableBotId;
      if (targetId !== player.id || player.hand.length !== 1 || player.saidUno) return;
      if (state.isBusy) {
        state.unoCatchTimeout = setTimeout(timeout, 100);
        return;
      }
      await settleUnoCatchWindow();
    };
    state.unoCatchTimeout = setTimeout(timeout, 3000);
  }

  async function applyUnoCatch(catcher, target) {
    if (!state || state.gameOver || state.isBusy ||
        catcher.id === target.id ||
        (state.catchablePlayerId !== target.id && state.catchableBotId !== target.id) ||
        target.hand.length !== 1 || target.saidUno) return;

    clearUnoCatchWindow();
    state.isBusy = true;
    showToast(`${catcher.name} caught ${target.name}! +2 cards.`);
    await giveCardsToPlayer(target, 2);
    if (state.gameOver) return;
    state.isBusy = false;
    renderAllHands();
    broadcastPeerState();
  }

  openRulesBtn.addEventListener('click', () => {
    sound.playClick();
    switchRulesTab(selectedVariant);
    rulesModal.classList.remove('hidden');
  });

  openMenuSettingsBtn.addEventListener('click', () => {
    sound.playClick();
    settingsModal.classList.remove('hidden');
  });

  settingsBtn.addEventListener('click', () => {
    sound.playClick();
    settingsModal.classList.remove('hidden');
  });

  document.querySelectorAll('.close-modal-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      sound.playClick();
      document.getElementById(btn.dataset.close).classList.add('hidden');
      if (btn.dataset.close === 'friendsModal') {
        stopPeerQrScanner().catch((error) => {
          peerStatus.textContent = `Could not stop camera: ${error.message}`;
        });
      }
    });
  });

  [settingsModal, rulesModal, friendsModal].forEach((modal) => {
    modal.addEventListener('click', (e) => {
      if (e.target === modal) {
        modal.classList.add('hidden');
        if (modal === friendsModal) {
          stopPeerQrScanner().catch((error) => {
            peerStatus.textContent = `Could not stop camera: ${error.message}`;
          });
        }
      }
    });
  });

  volumeSlider.addEventListener('input', (e) => {
    const val = Number(e.target.value);
    volumeValueLabel.textContent = `${val}%`;
    sound.setVolume(val / 100);
  });

  muteToggle.addEventListener('change', (e) => {
    sound.setMuted(e.target.checked);
    muteQuickIcon.textContent = e.target.checked ? '🔇' : '🔊';
  });

  muteQuickBtn.addEventListener('click', () => {
    const nextMuted = !sound.muted;
    sound.setMuted(nextMuted);
    muteToggle.checked = nextMuted;
    muteQuickIcon.textContent = nextMuted ? '🔇' : '🔊';
  });

  document.querySelectorAll('[data-test-sound]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const s = btn.dataset.testSound;
      if (s === 'shuffle') sound.playShuffle();
      if (s === 'draw') sound.playDraw();
      if (s === 'play') sound.playDrop();
      if (s === 'uno') sound.playUno();
    });
  });

  backToMenuBtn.addEventListener('click', () => {
    sound.playClick();
    abortActiveGame();
    gameScreen.classList.remove('active');
    menuScreen.classList.add('active');
  });

  goMenuBtn.addEventListener('click', () => {
    sound.playClick();
    abortActiveGame();
    gameOverModal.classList.add('hidden');
    gameScreen.classList.remove('active');
    menuScreen.classList.add('active');
  });

  playAgainBtn.addEventListener('click', () => {
    sound.playClick();
    abortActiveGame();
    gameOverModal.classList.add('hidden');
    startNewGame();
  });

  startGameBtn.addEventListener('click', () => {
    if (!requirePlayerProfile()) return;
    sound.playClick();
    menuScreen.classList.remove('active');
    gameScreen.classList.add('active');
    startNewGame();
  });

  startPeerGameBtn.addEventListener('click', () => {
    if (!requirePlayerProfile()) return;
    if (peerConnections.length !== peerPlayerCount - 1) return;
    sound.playClick();
    friendsModal.classList.add('hidden');
    menuScreen.classList.remove('active');
    gameScreen.classList.add('active');
    selectedMode = 'peer';
    selectedVariant = 'official';
    startNewGame();
  });

  // Color Picker Modal
  document.querySelectorAll('.color-choice').forEach((btn) => {
    btn.addEventListener('click', () => {
      sound.playClick();
      colorModal.classList.add('hidden');
      if (pendingWildResolve) {
        const resolve = pendingWildResolve;
        pendingWildResolve = null;
        resolve(btn.dataset.color);
      }
    });
  });

  function askHumanForColor(customTitle = null) {
    if (colorModalTitle) {
      colorModalTitle.textContent = customTitle || 'Choose Active Color';
    }
    return new Promise((resolve) => {
      pendingWildResolve = resolve;
      colorModal.classList.remove('hidden');
    });
  }

  function abortActiveGame() {
    if (state) {
      state.aborted = true;
      clearTimeout(state.unoCatchTimeout);
    }
    colorModal.classList.add('hidden');
    swapModal.classList.add('hidden');
    if (pendingWildResolve) {
      const resolve = pendingWildResolve;
      pendingWildResolve = null;
      resolve(null);
    }
    if (pendingSwapResolve) {
      const resolve = pendingSwapResolve;
      pendingSwapResolve = null;
      resolve(null);
    }
  }

  // ==================== GAME INITIALIZATION ====================
  function buildPlayers(mode, humanName) {
    const players = [
      { id: 'human', name: humanName || 'Player 1', isBot: false, seatEl: null, hand: [], saidUno: false, eliminated: false }
    ];

    if (mode === 'peer') {
      const seats = [seatTop, seatLeft, seatRight];
      peerPlayers.forEach((player, index) => {
        players.push({
          id: player.id,
          name: player.name,
          isBot: false,
          seatEl: seats[index] || seatTop,
          hand: [],
          saidUno: false,
          eliminated: false
        });
      });
    } else if (mode === 'solo') {
      players.push({ id: 'bot-top', name: 'Bot Olivia', isBot: true, seatEl: seatTop, hand: [], saidUno: false, eliminated: false });
    } else if (mode === 'triple') {
      players.push({ id: 'bot-left', name: 'Bot Heidi', isBot: true, seatEl: seatLeft, hand: [], saidUno: false, eliminated: false });
      players.push({ id: 'bot-top', name: 'Bot Olivia', isBot: true, seatEl: seatTop, hand: [], saidUno: false, eliminated: false });
    } else {
      players.push({ id: 'bot-left', name: 'Bot Heidi', isBot: true, seatEl: seatLeft, hand: [], saidUno: false, eliminated: false });
      players.push({ id: 'bot-top', name: 'Bot Olivia', isBot: true, seatEl: seatTop, hand: [], saidUno: false, eliminated: false });
      players.push({ id: 'bot-right', name: 'Bot Ligma', isBot: true, seatEl: seatRight, hand: [], saidUno: false, eliminated: false });
    }
    return players;
  }

  async function startNewGame() {
    if (state) {
      state.aborted = true;
      clearTimeout(state.unoCatchTimeout);
    }

    const humanName = playerNameInput.value.trim() || savedPlayerName ||
      localStorage.getItem(profileNameKey) || 'Player 1';
    humanNameLabel.textContent = humanName;

    seatTop.innerHTML = '';
    seatLeft.innerHTML = '';
    seatRight.innerHTML = '';
    discardPileEl.innerHTML = '';
    playerHandEl.innerHTML = '';
    passBtn.classList.add('hidden');
    catchUnoBtn.classList.add('hidden');
    drawStackBadge.classList.add('hidden');
    unoBtn.disabled = true;

    const players = buildPlayers(selectedMode, humanName);
    const deck = createDeck(selectedVariant);
    gameScreen.classList.toggle('nomercy-mode', selectedVariant === 'nomercy');

    state = {
      aborted: false,
      variant: selectedVariant,
      players,
      drawPile: deck,
      discardPile: [],
      activeColor: 'red',
      direction: 1, // 1 = clockwise, -1 = counter-clockwise
      currentPlayerIndex: 0,
      isBusy: true,
      hasDrawnThisTurn: false,
      drawnCardId: null,
      difficulty: difficultySelect.value,
      catchableBotId: null,
      catchablePlayerId: null,
      unoCatchTimeout: null,
      pendingDraw: 0,
      lastDrawPower: 0,
      gameOver: false
    };

    updateBottomSideRulesBar();
    if (bottomSideRulesBar && window.innerWidth <= 640) {
      bottomSideRulesBar.classList.add('collapsed');
      if (bsrbToggleBtn) bsrbToggleBtn.textContent = '+';
    }
    renderBotSeats();
    updateDeckCount();
    turnBanner.textContent = t('shuffling');
    sound.playShuffle();

    await sleep(480);
    if (state.aborted) return;

    // Deal 7 cards per player with realistic flying animation
    for (let round = 0; round < 7; round++) {
      for (let pIdx = 0; pIdx < players.length; pIdx++) {
        if (state.aborted) return;
        const p = players[pIdx];
        const card = state.drawPile.pop();
        p.hand.push(card);
        sound.playDraw();
        const targetEl = p.isBot ? p.seatEl : playerHandEl;
        physics.flyCard({
          card,
          faceUp: false,
          startEl: drawPileEl,
          endEl: targetEl,
          startRot: 0,
          endRot: (Math.random() - 0.5) * 16,
          duration: 210,
          arcHeight: 45
        });
        updateDeckCount();
        renderAllHands();
        await sleep(55);
      }
    }

    if (state.aborted) return;

    // Flip starting card (if Wild Draw card, reshuffle back per Official UNO rules)
    let firstCard = state.drawPile.pop();
    while (firstCard.value === 'wild4' || firstCard.value === 'wild6' || firstCard.value === 'wild10' || firstCard.value === 'wild_rev4') {
      state.drawPile.unshift(firstCard);
      state.drawPile = shuffleArray(state.drawPile);
      firstCard = state.drawPile.pop();
    }

    state.discardPile.push(firstCard);
    state.activeColor = firstCard.color === 'wild'
      ? UNO_COLORS[Math.floor(Math.random() * 4)]
      : firstCard.color;

    await physics.flyCard({
      card: firstCard,
      faceUp: true,
      startEl: drawPileEl,
      endEl: discardPileEl,
      startRot: -12,
      endRot: (Math.random() - 0.5) * 14,
      duration: 360,
      arcHeight: 70
    });
    sound.playDrop();
    renderDiscardPile();
    updateActiveColorUI();
    updateDeckCount();

    // Handle special opening card
    if (firstCard.value === 'reverse') {
      if (state.players.length === 2) {
        state.currentPlayerIndex = 1;
      } else {
        state.direction = -1;
        state.currentPlayerIndex = state.players.length - 1;
      }
      showFxBurst('↺ REVERSE');
    } else if (firstCard.value === 'skip') {
      state.currentPlayerIndex = getNextPlayerIndex(2);
      showFxBurst('⊘ SKIP');
    } else if (firstCard.value === 'draw2') {
      await giveCardsToPlayer(state.players[getNextPlayerIndex(1)], 2);
      state.currentPlayerIndex = getNextPlayerIndex(2);
      showFxBurst('+2');
    } else if (firstCard.value === 'skip_all') {
      state.currentPlayerIndex = 0;
      showFxBurst('⊘⊘ SKIP EVERYONE!');
    } else if (firstCard.value === 'draw4') {
      await giveCardsToPlayer(state.players[getNextPlayerIndex(1)], 4);
      state.currentPlayerIndex = getNextPlayerIndex(2);
      showFxBurst('+4');
    }

    state.isBusy = false;
    updateDirectionUI();
    startTurn();
  }

  // ==================== RENDERING ====================
  function renderBotSeats() {
    state.players.forEach((p) => {
      if (!p.isBot) return;
      p.seatEl.innerHTML = `
        <div class="bot-seat-inner">
          <div class="player-badge" id="badge-${p.id}">
            <div class="badge-header">
              <span class="badge-name">${p.name}</span>
              <span class="uno-shout-tag hidden" id="uno-tag-${p.id}">UNO!</span>
              <span class="badge-turn-dot"></span>
            </div>
            <div class="badge-stats">
              <div class="mini-grid-icon" id="grid-${p.id}"></div>
              <span class="card-count-num" id="count-${p.id}">${p.hand.length}</span>
            </div>
          </div>
          <div class="bot-hand" id="hand-${p.id}"></div>
        </div>
      `;
      fillMiniGrid(document.getElementById(`grid-${p.id}`));
    });
  }

  function renderAllHands() {
    const human = state.players[0];
    humanCardCount.textContent = human.hand.length;

    const isHumanTurn = !state.isBusy && !state.gameOver && state.currentPlayerIndex === 0;
    const topCard = state.discardPile[state.discardPile.length - 1];

    playerHandEl.innerHTML = '';
    const total = human.hand.length;
    human.hand.forEach((card, idx) => {
      const cardEl = createCardElement(card);
      const playable = isHumanTurn && isCardPlayable(card, topCard) &&
        (!state.hasDrawnThisTurn || card.id === state.drawnCardId);

      // Gentle fan angle
      const mid = (total - 1) / 2;
      const fanDeg = total > 1 ? (idx - mid) * Math.min(2.6, 22 / total) : 0;
      cardEl.style.setProperty('--fan', `${fanDeg}deg`);
      if (!playable) {
        cardEl.style.transform = `rotate(${fanDeg}deg)`;
      } else {
        cardEl.style.transform = `translateY(-6px) rotate(${fanDeg}deg)`;
      }

      cardEl.classList.add(playable ? 'playable' : 'unplayable');
      cardEl.style.zIndex = idx + 1;

      cardEl.addEventListener('click', () => {
        if (!playable) return;
        handleHumanPlayCard(card, cardEl);
      });

      playerHandEl.appendChild(cardEl);
    });

    // Update UNO button state
    const canCallUno = !state.gameOver && (
      (human.hand.length === 1 && !human.saidUno) ||
      (isHumanTurn && human.hand.length === 2 && human.hand.some((c) => isCardPlayable(c, topCard)))
    );
    unoBtn.disabled = !canCallUno;

    // Highlight draw pile if human has no playable card
    const hasPlayable = human.hand.some((c) => isCardPlayable(c, topCard));
    drawPileEl.classList.toggle('needs-draw', isHumanTurn && !hasPlayable && !state.hasDrawnThisTurn);

    // Render Bot Hands
    state.players.forEach((p) => {
      if (!p.isBot) return;
      const countEl = document.getElementById(`count-${p.id}`);
      const handEl = document.getElementById(`hand-${p.id}`);
      const unoTagEl = document.getElementById(`uno-tag-${p.id}`);
      if (countEl) countEl.textContent = p.hand.length;
      if (unoTagEl) unoTagEl.classList.toggle('hidden', !(p.hand.length === 1 && p.saidUno));
      if (handEl) {
        handEl.innerHTML = '';
        const visibleCount = Math.min(p.hand.length, 14);
        for (let i = 0; i < visibleCount; i++) {
          const mini = document.createElement('div');
          mini.className = 'bot-card-mini';
          const angle = (i - (visibleCount - 1) / 2) * 3;
          mini.style.transform = `rotate(${angle}deg)`;
          handEl.appendChild(mini);
        }
      }
    });

    if (peerRole === 'host') renderPeerOpponentSeat();
    updateCatchUnoButton();
    updateTurnBadges();
  }

  function renderDiscardPile() {
    discardPileEl.innerHTML = '';
    const recent = state.discardPile.slice(-4);
    recent.forEach((card, idx) => {
      const el = createCardElement(card);
      const rot = card._discardRot ?? 0;
      el.style.transform = `rotate(${rot}deg)`;
      el.style.zIndex = idx + 1;
      discardPileEl.appendChild(el);
    });
  }

  function updateTurnBadges() {
    const activePlayer = state.players[state.currentPlayerIndex];
    humanBadge.classList.toggle('active-turn', activePlayer.id === 'human');
    state.players.forEach((p) => {
      if (!p.isBot) return;
      const badge = document.getElementById(`badge-${p.id}`);
      if (badge) badge.classList.toggle('active-turn', activePlayer.id === p.id);
    });
  }

  function updateActiveColorUI() {
    const colorMap = {
      red: '#ed1c24',
      blue: '#0072bc',
      green: '#00a651',
      yellow: '#f4c400'
    };
    const dot = activeColorBadge.querySelector('.color-dot');
    const name = activeColorBadge.querySelector('.color-name');
    dot.style.background = colorMap[state.activeColor] || '#fff';
    name.textContent = state.activeColor.toUpperCase();
  }

  function updateDirectionUI() {
    directionRingEl.classList.toggle('cw', state.direction === 1);
    directionRingEl.classList.toggle('ccw', state.direction === -1);
  }

  function updateDeckCount() {
    deckCountLabel.textContent = state.drawPile.length;
  }

  // ==================== RULES & TURN FLOW ====================
  function getCardDrawPower(card) {
    if (!card) return 0;
    if (card.value === 'draw2') return 2;
    if (card.value === 'draw4' || card.value === 'wild4' || card.value === 'wild_rev4') return 4;
    if (card.value === 'wild6') return 6;
    if (card.value === 'wild10') return 10;
    return 0;
  }

  function isCardPlayable(card, topCard) {
    if (!topCard) return true;
    // In UNO No Mercy, if a draw stack is active, only an equal or higher draw card can be stacked!
    if (state.variant === 'nomercy' && state.pendingDraw > 0) {
      return getCardDrawPower(card) >= state.lastDrawPower;
    }
    if (card.color === 'wild') return true;
    if (card.color === state.activeColor) return true;
    if (card.value === topCard.value) return true;
    return false;
  }

  function getActivePlayersCount() {
    return state.players.filter((p) => !p.eliminated).length;
  }

  function getNextPlayerIndex(steps = 1) {
    const n = state.players.length;
    let idx = state.currentPlayerIndex;
    let moved = 0;
    let guard = 0;
    while (moved < steps && guard < n * 4) {
      idx = ((idx + state.direction) % n + n) % n;
      if (!state.players[idx].eliminated) {
        moved++;
      }
      guard++;
    }
    return idx;
  }

  function updateDrawStackUI() {
    if (state && state.variant === 'nomercy' && state.pendingDraw > 0) {
      drawStackBadge.textContent = `STACK: +${state.pendingDraw}`;
      drawStackBadge.classList.remove('hidden');
    } else {
      drawStackBadge.classList.add('hidden');
    }
  }

  async function ensureDrawPileHasCards(needed = 1) {
    if (state.drawPile.length >= needed) return;
    if (state.discardPile.length <= 1) return;

    const topCard = state.discardPile.pop();
    const recycled = shuffleArray(state.discardPile);
    state.discardPile = [topCard];
    state.drawPile = [...recycled, ...state.drawPile];
    sound.playShuffle();
    showToast('Reshuffling discard pile into deck...');
    updateDeckCount();
    await sleep(350);
  }

  async function giveCardsToPlayer(player, count) {
    for (let i = 0; i < count; i++) {
      await ensureDrawPileHasCards(1);
      if (state.drawPile.length === 0) break;
      const card = state.drawPile.pop();
      player.hand.push(card);
      player.saidUno = false;
      sound.playDraw();
      updateDeckCount();

      const targetEl = player.id === 'human' ? playerHandEl : player.seatEl;
      await physics.flyCard({
        card,
        faceUp: player.id === 'human',
        startEl: drawPileEl,
        endEl: targetEl,
        startRot: 0,
        endRot: (Math.random() - 0.5) * 14,
        duration: Math.min(260, 900 / Math.max(1, count)),
        arcHeight: 55
      });
      renderAllHands();
    }

    checkMercyElimination(player);
  }

  function checkMercyElimination(player) {
    if (state.variant !== 'nomercy' || state.gameOver || player.eliminated) return false;
    if (player.hand.length >= 25) {
      player.eliminated = true;
      sound.playSpecial('wild4');
      showFxBurst(`💀 ${player.name} KNOCKED OUT!`);
      showToast(`${player.name} hit 25+ cards (Mercy Rule)!`);

      // Recycle eliminated player's hand into draw pile
      state.drawPile.unshift(...player.hand);
      state.drawPile = shuffleArray(state.drawPile);
      player.hand = [];
      updateDeckCount();

      if (player.isBot) {
        const inner = player.seatEl.querySelector('.bot-seat-inner');
        if (inner) inner.classList.add('eliminated');
      } else {
        finishGame(state.players.find((p) => !p.eliminated && p.isBot) || player, true);
        return true;
      }

      const alive = state.players.filter((p) => !p.eliminated);
      if (alive.length === 1) {
        finishGame(alive[0]);
        return true;
      }
    }
    return false;
  }

  function startTurn() {
    if (state.aborted || state.gameOver) return;
    state.hasDrawnThisTurn = false;
    state.drawnCardId = null;
    passBtn.classList.add('hidden');
    updateDrawStackUI();

    const current = state.players[state.currentPlayerIndex];
    if (current.eliminated) {
      advanceTurn(1);
      return;
    }

    if (state.variant === 'nomercy' && state.pendingDraw > 0 && !current.isBot) {
      turnBanner.textContent = t('stackTakeHint', { n: state.pendingDraw });
    } else {
      turnBanner.textContent = current.isBot
        ? t('botTurn', { name: current.name })
        : t('yourTurn');
    }
    renderAllHands();

    if (current.isBot) {
      const delay = speedSelect.value === 'fast' ? 480 : 900;
      setTimeout(() => runBotTurn(current), delay);
    } else {
      broadcastPeerState();
    }
  }

  // ==================== HUMAN ACTIONS ====================
  drawPileEl.addEventListener('click', async () => {
    if (!state || state.isBusy || state.gameOver) return;
    if (peerRole === 'guest') {
      if (state.currentPlayerIndex !== 0 || state.hasDrawnThisTurn) return;
      sendPeerAction({ type: 'draw' });
      return;
    }
    if (state.currentPlayerIndex !== 0 || state.hasDrawnThisTurn) return;

    await settleUnoCatchWindow();
    if (state.gameOver) return;
    state.isBusy = true;
    const human = state.players[0];

    // If No Mercy draw stack is active, human takes the full stack and loses turn
    if (state.variant === 'nomercy' && state.pendingDraw > 0) {
      const penalty = state.pendingDraw;
      state.pendingDraw = 0;
      state.lastDrawPower = 0;
      updateDrawStackUI();
      showToast(`Drawing +${penalty} stacked cards!`);
      await giveCardsToPlayer(human, penalty);
      state.isBusy = false;
      if (!state.gameOver) advanceTurn(1);
      return;
    }

    const topCard = state.discardPile[state.discardPile.length - 1];

    // In UNO No Mercy: Draw Until You Can Play!
    if (state.variant === 'nomercy') {
      let drawnCard = null;
      let drewCount = 0;
      while (true) {
        await ensureDrawPileHasCards(1);
        if (state.drawPile.length === 0) break;

        drawnCard = state.drawPile.pop();
        human.hand.push(drawnCard);
        human.saidUno = false;
        drewCount++;
        sound.playDraw();
        updateDeckCount();

        await physics.flyCard({
          card: drawnCard,
          faceUp: true,
          startEl: drawPileEl,
          endEl: playerHandEl,
          startRot: -8,
          endRot: 0,
          duration: 280,
          arcHeight: 65
        });
        renderAllHands();

        if (checkMercyElimination(human)) return;
        if (isCardPlayable(drawnCard, topCard)) break;
        await sleep(160);
      }

      state.isBusy = false;
      if (drawnCard && isCardPlayable(drawnCard, topCard)) {
        state.hasDrawnThisTurn = true;
        state.drawnCardId = drawnCard.id;
        passBtn.classList.remove('hidden');
        showToast(`Drew ${drewCount} card(s) — playable card found!`);
        renderAllHands();
      } else {
        showToast('No playable cards left in deck!');
        await sleep(500);
        advanceTurn(1);
      }
      return;
    }

    await ensureDrawPileHasCards(1);
    if (state.drawPile.length === 0) {
      showToast('No cards left to draw!');
      state.isBusy = false;
      advanceTurn(1);
      return;
    }

    const card = state.drawPile.pop();
    human.hand.push(card);
    human.saidUno = false;
    sound.playDraw();
    updateDeckCount();

    await physics.flyCard({
      card,
      faceUp: true,
      startEl: drawPileEl,
      endEl: playerHandEl,
      startRot: -8,
      endRot: 0,
      duration: 380,
      arcHeight: 80
    });

    state.hasDrawnThisTurn = true;
    state.drawnCardId = card.id;
    state.isBusy = false;

    if (isCardPlayable(card, topCard)) {
      passBtn.classList.remove('hidden');
      showToast('Drawn card is playable! Click it to play or Keep & Pass.');
      renderAllHands();
    } else {
      renderAllHands();
      showToast('Drawn card cannot be played.');
      await sleep(650);
      advanceTurn(1);
    }
  });

  passBtn.addEventListener('click', async () => {
    if (!state || state.isBusy || state.currentPlayerIndex !== 0 || !state.hasDrawnThisTurn) return;
    sound.playClick();
    passBtn.classList.add('hidden');
    if (peerRole === 'guest') {
      sendPeerAction({ type: 'pass' });
      return;
    }
    await settleUnoCatchWindow();
    if (state.gameOver) return;
    advanceTurn(1);
  });

  unoBtn.addEventListener('click', () => {
    if (!state || state.gameOver) return;
    const human = state.players[0];
    human.saidUno = true;
    if (state.catchablePlayerId === human.id) {
      clearUnoCatchWindow();
      renderAllHands();
    }
    sound.playUno();
    showFxBurst('UNO!');
    showToast('You called UNO!');
    unoBtn.disabled = true;
    if (peerRole === 'guest') {
      sendPeerAction({ type: 'uno' });
    } else if (peerRole === 'host') {
      broadcastPeerState();
    }
  });

  catchUnoBtn.addEventListener('click', async () => {
    if (!state || state.gameOver) return;
    if (state.catchablePlayerId) {
      const target = state.players.find((p) => p.id === state.catchablePlayerId);
      if (!target) return;
      if (peerRole === 'guest') {
        sendPeerAction({ type: 'catch', targetPlayerId: target.id });
      } else if (peerRole === 'host') {
        const catcher = state.players[0];
        await applyUnoCatch(catcher, target);
      }
      return;
    }
    const targetId = state.catchableBotId;
    if (!targetId) return;
    const target = state.players.find((p) => p.id === targetId);
    if (peerRole === 'guest' && target) {
      sendPeerAction({ type: 'catch', targetPlayerId: target.id });
    } else if (target) {
      await applyUnoCatch(state.players[0], target);
    }
  });

  async function handleHumanPlayCard(card, cardEl) {
    if (state.isBusy || state.gameOver) return;
    if (peerRole === 'guest') {
      if (state.currentPlayerIndex !== 0) return;
      const color = card.color === 'wild' ? await askHumanForColor() : null;
      if (card.color === 'wild' && !color) return;
      sendPeerAction({ type: 'play', cardId: card.id, color });
      return;
    }
    await settleUnoCatchWindow();
    if (state.gameOver) return;
    state.isBusy = true;
    passBtn.classList.add('hidden');

    const human = state.players[0];
    await executePlayCard(human, card, cardEl);
  }

  // ==================== BOT AI (EASY / MEDIUM / HARD) ====================
  async function runBotTurn(bot) {
    const gameState = state;
    if (state.aborted || state.gameOver || !state.players.includes(bot)) return;
    while (state === gameState && !state.aborted && !state.gameOver &&
           (state.catchablePlayerId || state.catchableBotId)) {
      await sleep(100);
    }
    if (state !== gameState || state.aborted || state.gameOver) return;
    state.isBusy = true;

    const topCard = state.discardPile[state.discardPile.length - 1];
    const playable = bot.hand.filter((c) => isCardPlayable(c, topCard));

    // If No Mercy draw stack is active and bot cannot stack, it takes the full stack
    if (state.variant === 'nomercy' && state.pendingDraw > 0) {
      if (playable.length > 0) {
        const chosen = chooseBotCard(bot, playable);
        const seatEl = document.getElementById(`hand-${bot.id}`) || bot.seatEl;
        await executePlayCard(bot, chosen, seatEl);
      } else {
        const penalty = state.pendingDraw;
        state.pendingDraw = 0;
        state.lastDrawPower = 0;
        updateDrawStackUI();
        showToast(`${bot.name} takes +${penalty} stacked cards!`);
        await giveCardsToPlayer(bot, penalty);
        state.isBusy = false;
        if (!state.gameOver) advanceTurn(1);
      }
      return;
    }

    if (playable.length > 0) {
      const chosen = chooseBotCard(bot, playable);
      const seatEl = document.getElementById(`hand-${bot.id}`) || bot.seatEl;
      await executePlayCard(bot, chosen, seatEl);
    } else if (state.variant === 'nomercy') {
      // UNO No Mercy: Bot draws until it finds a playable card (or hits 25+ Mercy KO)
      let drawn = null;
      while (true) {
        await ensureDrawPileHasCards(1);
        if (state.drawPile.length === 0) break;
        drawn = state.drawPile.pop();
        bot.hand.push(drawn);
        bot.saidUno = false;
        sound.playDraw();
        updateDeckCount();

        await physics.flyCard({
          card: drawn,
          faceUp: false,
          startEl: drawPileEl,
          endEl: bot.seatEl,
          startRot: 0,
          endRot: (Math.random() - 0.5) * 16,
          duration: 240,
          arcHeight: 60
        });
        renderAllHands();
        if (checkMercyElimination(bot)) return;
        if (isCardPlayable(drawn, topCard)) break;
        await sleep(140);
      }

      if (drawn && isCardPlayable(drawn, topCard)) {
        await sleep(280);
        const seatEl = document.getElementById(`hand-${bot.id}`) || bot.seatEl;
        await executePlayCard(bot, drawn, seatEl);
        return;
      }
      state.isBusy = false;
      advanceTurn(1);
    } else {
      // Official Classic: Bot draws 1 card
      await ensureDrawPileHasCards(1);
      if (state.drawPile.length > 0) {
        const drawn = state.drawPile.pop();
        bot.hand.push(drawn);
        bot.saidUno = false;
        sound.playDraw();
        updateDeckCount();

        await physics.flyCard({
          card: drawn,
          faceUp: false,
          startEl: drawPileEl,
          endEl: bot.seatEl,
          startRot: 0,
          endRot: (Math.random() - 0.5) * 16,
          duration: 340,
          arcHeight: 75
        });
        renderAllHands();
        if (checkMercyElimination(bot)) return;

        if (isCardPlayable(drawn, topCard)) {
          await sleep(360);
          const seatEl = document.getElementById(`hand-${bot.id}`) || bot.seatEl;
          await executePlayCard(bot, drawn, seatEl);
          return;
        }
      }
      state.isBusy = false;
      advanceTurn(1);
    }
  }

  function chooseBotCard(bot, playable) {
    if (state.difficulty === 'easy') {
      return playable[Math.floor(Math.random() * playable.length)];
    }

    const nextIdx = getNextPlayerIndex(1);
    const nextPlayer = state.players[nextIdx];
    const nextLow = nextPlayer && nextPlayer.hand.length <= 2;

    if (state.difficulty === 'medium') {
      const scored = playable.map((card) => {
        let score = card.color !== 'wild' ? 20 : 0;
        if (card.type === 'number') score += parseInt(card.value, 10);
        if (card.type === 'action') score += nextLow ? 30 : 12;
        return { card, score };
      });
      scored.sort((a, b) => b.score - a.score);
      return scored[0].card;
    }

    // Hard AI: tactical scoring
    const colorCounts = { red: 0, blue: 0, green: 0, yellow: 0 };
    bot.hand.forEach((c) => {
      if (colorCounts[c.color] !== undefined) colorCounts[c.color]++;
    });

    const scored = playable.map((card) => {
      let score = 0;
      if (card.color !== 'wild') {
        score += 24 + (colorCounts[card.color] || 0) * 4;
      }
      if (card.type === 'number') {
        score += parseInt(card.value, 10);
        if (state.variant === 'nomercy' && card.value === '7') {
          const minOther = Math.min(...state.players.filter((p) => p.id !== bot.id && !p.eliminated).map((p) => p.hand.length));
          if (minOther < bot.hand.length - 1) score += 38;
        }
      }
      if (card.value === 'discard_all') score += (colorCounts[card.color] || 1) * 14;
      if (card.value === 'skip_all') score += 45;
      if (card.value === 'draw2' || card.value === 'skip' || card.value === 'reverse') {
        score += nextLow ? 55 : 18;
      }
      const dp = getCardDrawPower(card);
      if (dp >= 4) {
        score += nextLow ? 50 + dp * 2 : -12;
      }
      if (card.value === 'wild') score -= 14;
      return { card, score };
    });

    scored.sort((a, b) => b.score - a.score);
    return scored[0].card;
  }

  function chooseBotWildColor(bot) {
    if (state.difficulty === 'easy') {
      return UNO_COLORS[Math.floor(Math.random() * 4)];
    }
    const counts = { red: 0, blue: 0, green: 0, yellow: 0 };
    bot.hand.forEach((c) => {
      if (counts[c.color] !== undefined) counts[c.color]++;
    });
    return Object.entries(counts).sort((a, b) => b[1] - a[1])[0][0];
  }

  function askHumanSwapTarget() {
    return new Promise((resolve) => {
      swapTargetList.innerHTML = '';
      state.players.forEach((p) => {
        if (p.id === 'human' || p.eliminated) return;
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'swap-target-btn';
        btn.innerHTML = `<span>${p.name}</span><span>${p.hand.length} cards</span>`;
        btn.addEventListener('click', () => {
          sound.playClick();
          swapModal.classList.add('hidden');
          pendingSwapResolve = null;
          resolve(p);
        });
        swapTargetList.appendChild(btn);
      });
      pendingSwapResolve = resolve;
      swapModal.classList.remove('hidden');
    });
  }

  // ==================== SHARED PLAY CARD RESOLUTION ====================
  async function executePlayCard(player, card, sourceEl, chosenColor = null) {
    let missedUnoPlayer = null;

    const idx = player.hand.findIndex((c) => c.id === card.id);
    if (idx !== -1) player.hand.splice(idx, 1);

    const discardRot = (Math.random() - 0.5) * 24;
    card._discardRot = discardRot;

    renderAllHands();

    await physics.flyCard({
      card,
      faceUp: true,
      startEl: sourceEl,
      endEl: discardPileEl,
      startRot: player.isBot ? (Math.random() - 0.5) * 20 : 0,
      endRot: discardRot,
      duration: 430,
      arcHeight: 95
    });

    if (state.aborted) return;

    sound.playDrop();
    state.discardPile.push(card);
    renderDiscardPile();

    // Discard All (No Mercy): drop all remaining cards of the same color
    if (card.value === 'discard_all' && card.color !== 'wild') {
      const extra = player.hand.filter((c) => c.color === card.color);
      if (extra.length > 0) {
        player.hand = player.hand.filter((c) => c.color !== card.color);
        extra.forEach((c) => {
          c._discardRot = (Math.random() - 0.5) * 24;
          state.discardPile.push(c);
        });
        renderDiscardPile();
        renderAllHands();
        showFxBurst(`✕ ALL ${card.color.toUpperCase()}!`);
      }
    }

    // Check Win immediately
    if (player.hand.length === 0) {
      finishGame(player);
      return;
    }

    // UNO callout status
    if (player.hand.length === 1) {
      if (player.isBot) {
        const unoChance = state.difficulty === 'hard' ? 0.95 : state.difficulty === 'medium' ? 0.75 : 0.45;
        if (Math.random() < unoChance) {
          player.saidUno = true;
          sound.playUno();
          showFxBurst(`${player.name}: UNO!`);
        } else {
          state.catchableBotId = player.id;
          missedUnoPlayer = player;
          showToast(`${player.name} forgot to say UNO! Catch them!`);
        }
      } else if (!player.saidUno) {
        state.catchablePlayerId = player.id;
        missedUnoPlayer = player;
        showToast(`${player.name} forgot to say UNO! Catch them!`);
      }
    }

    // Determine active color (Color Roulette lets the NEXT player pick the color!)
    if (card.value === 'wild_roulette') {
      const victim = state.players[getNextPlayerIndex(1)];
      let rouletteColor = 'red';
      if (victim.isBot) {
        rouletteColor = chooseBotWildColor(victim);
      } else {
        rouletteColor = await askHumanForColor('🎨 Color Roulette: Pick a Color!');
      }
      if (state.aborted || !rouletteColor) return;
      state.activeColor = rouletteColor;
      updateActiveColorUI();
      sound.playSpecial('wild');
      showFxBurst(`🎨 ROULETTE: ${rouletteColor.toUpperCase()}!`);

      let count = 0;
      while (true) {
        await ensureDrawPileHasCards(1);
        if (state.drawPile.length === 0) break;
        const drawn = state.drawPile.pop();
        victim.hand.push(drawn);
        victim.saidUno = false;
        count++;
        sound.playDraw();
        updateDeckCount();

        const targetEl = victim.id === 'human' ? playerHandEl : victim.seatEl;
        await physics.flyCard({
          card: drawn,
          faceUp: victim.id === 'human',
          startEl: drawPileEl,
          endEl: targetEl,
          startRot: 0,
          endRot: (Math.random() - 0.5) * 14,
          duration: 240,
          arcHeight: 60
        });
        renderAllHands();
        if (checkMercyElimination(victim)) return;
        if (drawn.color === rouletteColor) break;
        await sleep(140);
      }
      showToast(`${victim.name} drew ${count} card(s) to hit ${rouletteColor.toUpperCase()}!`);
      renderAllHands();
      state.isBusy = false;
      if (missedUnoPlayer) scheduleUnoPenalty(missedUnoPlayer);
      advanceTurn(2);
      return;
    }

    if (card.color === 'wild') {
      if (player.isBot) {
        state.activeColor = chooseBotWildColor(player);
      } else if (player.id !== 'human') {
        state.activeColor = chosenColor;
      } else {
        state.activeColor = await askHumanForColor();
      }
      if (state.aborted || !state.activeColor) return;
      sound.playSpecial(card.value);
    } else {
      state.activeColor = card.color;
    }
    updateActiveColorUI();

    let stepAdvance = 1;
    const drawPower = getCardDrawPower(card);

    if (card.value === 'skip') {
      sound.playSpecial('skip');
      const skipped = state.players[getNextPlayerIndex(1)];
      showFxBurst(`⊘ ${skipped.name} Skipped!`);
      stepAdvance = 2;
    } else if (card.value === 'skip_all') {
      sound.playSpecial('skip');
      showFxBurst('⊘⊘ SKIP EVERYONE!');
      stepAdvance = 0; // Play again!
    } else if (card.value === 'reverse' || card.value === 'wild_rev4') {
      sound.playSpecial('reverse');
      if (getActivePlayersCount() === 2) {
        showFxBurst(card.value === 'wild_rev4' ? '↺+4!' : '↺ REVERSE!');
        if (card.value !== 'wild_rev4') stepAdvance = 2;
      } else {
        state.direction *= -1;
        updateDirectionUI();
        showFxBurst(card.value === 'wild_rev4' ? '↺+4 REVERSE!' : '↺ REVERSE!');
      }
    }

    // Handle Draw Cards (+2, +4, +6, +10, Reverse+4)
    if (drawPower > 0) {
      sound.playSpecial('draw2');
      if (state.variant === 'nomercy') {
        state.pendingDraw += drawPower;
        state.lastDrawPower = drawPower;
        updateDrawStackUI();
        showFxBurst(`STACK +${state.pendingDraw}!`);
        stepAdvance = 1; // Next player must stack or draw!
      } else {
        const victim = state.players[getNextPlayerIndex(1)];
        showFxBurst(`+${drawPower} → ${victim.name}`);
        await giveCardsToPlayer(victim, drawPower);
        stepAdvance = 2;
      }
    }

    // UNO No Mercy 7-0 Rule
    if (state.variant === 'nomercy' && !state.gameOver) {
      if (card.value === '0') {
        const alive = state.players.filter((p) => !p.eliminated);
        if (alive.length > 1) {
          const hands = alive.map((p) => p.hand);
          if (state.direction === 1) {
            for (let i = 0; i < alive.length; i++) {
              alive[(i + 1) % alive.length].hand = hands[i];
            }
          } else {
            for (let i = 0; i < alive.length; i++) {
              alive[(i - 1 + alive.length) % alive.length].hand = hands[i];
            }
          }
          alive.forEach((p) => { p.saidUno = p.hand.length === 1; });
          showFxBurst('0: HANDS ROTATED!');
          sound.playShuffle();
        }
      } else if (card.value === '7') {
        const candidates = state.players.filter((p) => p.id !== player.id && !p.eliminated);
        if (candidates.length > 0) {
          let target = candidates[0];
          if (player.isBot) {
            candidates.sort((a, b) => a.hand.length - b.hand.length);
            target = candidates[0];
          } else {
            target = await askHumanSwapTarget();
          }
          if (state.aborted || !target) return;
          const temp = player.hand;
          player.hand = target.hand;
          target.hand = temp;
          player.saidUno = player.hand.length === 1;
          target.saidUno = target.hand.length === 1;
          showFxBurst(`7: SWAPPED WITH ${target.name}!`);
          sound.playShuffle();
        }
      }
    }

    renderAllHands();
    state.isBusy = false;
    if (missedUnoPlayer) scheduleUnoPenalty(missedUnoPlayer);
    broadcastPeerState();
    advanceTurn(stepAdvance);
  }

  function advanceTurn(steps) {
    if (state.aborted || state.gameOver) return;
    if (steps > 0) {
      state.currentPlayerIndex = getNextPlayerIndex(steps);
    }
    startTurn();
  }

  function finishGame(winner, humanEliminated = false) {
    state.gameOver = true;
    state.winnerId = winner.id;
    state.isBusy = false;
    drawStackBadge.classList.add('hidden');

    const stats = JSON.parse(localStorage.getItem('uno_stats') || '{"wins":0,"losses":0,"matches":0}');
    stats.matches++;
    if (winner.id === 'human' && !humanEliminated) stats.wins++;
    else stats.losses++;
    localStorage.setItem('uno_stats', JSON.stringify(stats));
    broadcastPeerState();

    const humanWon = winner.id === 'human' && !humanEliminated;
    if (humanWon) {
      sound.playWin();
      gameOverEmoji.textContent = '🏆';
      gameOverTitle.textContent = t('youWon');
      gameOverSubtitle.textContent = `Congratulations ${winner.name}! You cleared your hand first.`;
    } else if (humanEliminated) {
      sound.playLose();
      gameOverEmoji.textContent = '💀';
      gameOverTitle.textContent = t('youEliminated');
      gameOverSubtitle.textContent = 'Mercy Rule: 25+ cards in hand!';
    } else {
      sound.playLose();
      gameOverEmoji.textContent = '🤖';
      gameOverTitle.textContent = t('botWon', { name: winner.name });
      gameOverSubtitle.textContent = 'Better luck next round — shuffle up and try again!';
    }

    // Calculate official points from remaining hands
    let totalPoints = 0;
    scoreBreakdown.innerHTML = '';
    state.players.forEach((p) => {
      const pts = p.hand.reduce((sum, c) => sum + getCardPoints(c), 0);
      totalPoints += pts;
      const row = document.createElement('div');
      row.className = 'score-row';
      row.innerHTML = `<span>${p.name} (${p.hand.length} cards left)</span><strong>${pts} pts</strong>`;
      scoreBreakdown.appendChild(row);
    });

    const totalRow = document.createElement('div');
    totalRow.className = 'score-row';
    totalRow.style.borderTop = '1px solid rgba(255,255,255,0.16)';
    totalRow.style.paddingTop = '6px';
    totalRow.style.marginTop = '4px';
    totalRow.innerHTML = `<span>Winner Match Score</span><strong style="color:#fde047;">+${totalPoints} pts</strong>`;
    scoreBreakdown.appendChild(totalRow);

    gameOverModal.classList.remove('hidden');
  }

  function sleep(ms) {
    return new Promise((r) => setTimeout(r, ms));
  }
})();
