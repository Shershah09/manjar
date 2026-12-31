import { LoveIslandScene } from './scene.js';
import { RomanticAudio } from './audio.js';

const config = window.LOVE_ISLAND_CONFIG || {};
const memories = config.memories || [];

// Apply personalized title & banner names
document.title = config.pageTitle || 'Our Little Island ❤️';
const welcomePrefixEl = document.getElementById('welcome-prefix');
const coupleNamesEl = document.getElementById('couple-names');
if (welcomePrefixEl) welcomePrefixEl.textContent = config.welcomePrefix || 'Welcome';
if (coupleNamesEl) {
  coupleNamesEl.textContent = `${config.partnerName || 'My Love'} & ${config.yourName || 'Yours'}`;
}

// Fill Love Letter modal content
const letter = config.letter || {};
document.getElementById('letter-badge').textContent = letter.badge || 'A Note For You';
document.getElementById('letter-title').textContent = letter.title || 'My Love ❤️';
document.getElementById('letter-date').textContent = letter.date || '';
document.getElementById('letter-greeting').textContent = letter.greeting || 'My Dearest,';
document.getElementById('letter-signoff').textContent = letter.signOff || 'Forever yours,';
document.getElementById('letter-signature').textContent = letter.signature || '';
const letterBody = document.getElementById('letter-body');
letterBody.innerHTML = '';
(letter.paragraphs || []).forEach((para) => {
  const p = document.createElement('p');
  p.textContent = para;
  letterBody.appendChild(p);
});

// UI elements
const canvas = document.getElementById('island-canvas');
const loadingScreen = document.getElementById('loading-screen');
const welcomeBanner = document.getElementById('welcome-banner');
const roamHint = document.getElementById('roam-hint');
const storyToast = document.getElementById('story-toast');
const exploreBtn = document.getElementById('explore-btn');
const exploreMenu = document.getElementById('explore-menu');
const musicBtn = document.getElementById('music-btn');
const galleryQuickBtn = document.getElementById('gallery-quick-btn');
const contextWrap = document.getElementById('context-action-wrap');
const contextLabel = document.getElementById('context-label');
const contextBtn = document.getElementById('context-btn');

const btnHug = document.getElementById('btn-hug');
const btnDance = document.getElementById('btn-dance');
const btnSit = document.getElementById('btn-sit');
const btnRun = document.getElementById('btn-run');

const photoDialog = document.getElementById('photo-dialog');
const photoImg = document.getElementById('photo-dialog-img');
const photoDate = document.getElementById('photo-dialog-date');
const photoTitle = document.getElementById('photo-dialog-title');
const photoCaption = document.getElementById('photo-dialog-caption');
const photoCounter = document.getElementById('photo-counter');
const galleryDialog = document.getElementById('gallery-dialog');
const galleryGrid = document.getElementById('gallery-grid');
const letterDialog = document.getElementById('letter-dialog');

// Audio
const audio = new RomanticAudio(config);
let toastTimer = null;
let currentPhotoIndex = 0;
let activeZone = null;

function showToast(text, duration = 3600) {
  if (!text) return;
  welcomeBanner.classList.add('is-compact');
  storyToast.textContent = text;
  storyToast.classList.add('is-visible');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    storyToast.classList.remove('is-visible');
  }, duration);
}

function updatePoseButtons(pose) {
  btnHug.classList.toggle('is-active', pose === 'hug');
  btnDance.classList.toggle('is-active', pose === 'dance');
  btnSit.classList.toggle('is-active', pose === 'sit');
}

// Initialize 3D Love Island
const island = new LoveIslandScene(canvas, config, {
  onFirstMove() {
    welcomeBanner.classList.add('is-compact');
    roamHint.classList.add('is-hidden');
  },
  onPoseChange(pose) {
    updatePoseButtons(pose);
  },
  onZoneChange(zone) {
    activeZone = zone;
    if (zone) {
      contextLabel.textContent = zone.label;
      contextBtn.textContent = zone.button;
      contextWrap.hidden = false;
    } else {
      contextWrap.hidden = true;
    }
  },
  onFerrisState(state) {
    if (state === 'riding') {
      contextLabel.textContent = 'FERRIS WHEEL';
      contextBtn.textContent = 'Exit Wheel';
      contextWrap.hidden = false;
      welcomeBanner.classList.add('is-compact');
    } else if (state === 'descending') {
      contextBtn.textContent = 'Coming down…';
    }
  },
  onToast(msg) {
    showToast(msg);
  },
  onPhotoLoaded() {
    if (galleryDialog.open) renderGalleryGrid();
    if (photoDialog.open) updatePhotoModal(currentPhotoIndex);
  }
});
island.start();

// Fade out loading screen gracefully
requestAnimationFrame(() => {
  setTimeout(() => {
    loadingScreen.classList.add('is-hidden');
  }, 450);
});

// Music toggle
function setMusicPlaying(playing) {
  musicBtn.setAttribute('aria-pressed', String(playing));
}
musicBtn.addEventListener('click', () => {
  const playing = audio.toggle();
  setMusicPlaying(playing);
  if (playing) {
    showToast(`♪ ${config.songTitle || 'Playing softly for us'}`);
  }
});

// Explore menu dropdown toggle
function setExploreOpen(open) {
  exploreBtn.setAttribute('aria-expanded', String(open));
  exploreMenu.hidden = !open;
  if (open) {
    welcomeBanner.classList.add('is-compact');
  }
}
exploreBtn.addEventListener('click', (e) => {
  e.stopPropagation();
  setExploreOpen(exploreMenu.hidden);
});
document.addEventListener('click', (e) => {
  if (!exploreMenu.hidden && !exploreMenu.contains(e.target) && !exploreBtn.contains(e.target)) {
    setExploreOpen(false);
  }
});
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && !exploreMenu.hidden) {
    setExploreOpen(false);
  }
});

// Explore menu actions
exploreMenu.addEventListener('click', (e) => {
  const item = e.target.closest('[data-action]');
  if (!item) return;
  const action = item.dataset.action;
  setExploreOpen(false);
  audio.playChime(523.25);

  if (action === 'gallery') {
    island.teleportTo('gallery');
    openGalleryDialog();
  } else if (action === 'letter') {
    openDialog(letterDialog);
  } else if (action === 'bonfire') {
    island.teleportTo('bonfire');
    island.setPose('sit');
    if (!audio.isPlaying) {
      audio.play();
      setMusicPlaying(true);
    }
    showToast(config.messages?.bonfire || 'You make every night feel like home.');
  } else if (action === 'cruise') {
    island.teleportTo('cruise');
    island.launchFireworks(5);
    showToast(config.messages?.fireworks || 'Every spark reminds me of your smile. ✨');
  } else if (action === 'ferris') {
    island.teleportTo('ferris');
    setTimeout(() => island.toggleFerrisRide(), 120);
  } else if (action === 'dance') {
    island.teleportTo('dance');
    island.setPose('dance');
    showToast(config.messages?.danceFloor || 'The dance floor is all yours tonight.');
  }
});

// Bottom 2x2 action pills
function togglePose(pose, msg) {
  const next = island.pose === pose ? 'idle' : pose;
  island.setPose(next);
  if (next !== 'idle') {
    audio.playChime(pose === 'hug' ? 659.25 : 587.33);
    showToast(msg);
  }
}

btnHug.addEventListener('click', () =>
  togglePose('hug', config.messages?.heartHug || 'Just you, me, and this moment. ❤️')
);
btnDance.addEventListener('click', () =>
  togglePose('dance', config.messages?.danceFloor || 'The dance floor is all yours tonight.')
);
btnSit.addEventListener('click', () =>
  togglePose('sit', config.messages?.sit || 'Right here on your shoulder is my favorite spot.')
);
btnRun.addEventListener('click', () => {
  const next = !island.isRunning;
  island.setRunning(next);
  btnRun.classList.toggle('is-active', next);
});

// Contextual floating zone action pill
contextBtn.addEventListener('click', () => {
  if (!activeZone) return;
  audio.playChime(622.25);

  switch (activeZone.id) {
    case 'heart':
      island.setPose('hug');
      showToast(config.messages?.heartHug || 'Just you, me, and this moment. ❤️');
      break;
    case 'dance':
      island.setPose('dance');
      showToast(config.messages?.danceFloor || 'The dance floor is all yours tonight.');
      break;
    case 'ferris':
      island.toggleFerrisRide();
      break;
    case 'bonfire':
      island.setPose('sit');
      if (!audio.isPlaying) {
        audio.play();
        setMusicPlaying(true);
      }
      showToast(config.messages?.bonfire || 'You make every night feel like home.');
      break;
    case 'letter':
      openDialog(letterDialog);
      break;
    case 'cruise':
      island.launchFireworks(5);
      showToast(config.messages?.fireworks || 'Every spark reminds me of your smile. ✨');
      break;
    case 'photo':
      openPhotoModal(activeZone.memoryIndex || 0);
      break;
  }
});

// Dialog helpers with light-dismiss backdrop click
function openDialog(dialogEl) {
  if (!dialogEl.open) {
    dialogEl.showModal();
  }
}

document.querySelectorAll('[data-close-dialog]').forEach((btn) => {
  btn.addEventListener('click', () => {
    const el = document.getElementById(btn.dataset.closeDialog);
    if (el && el.open) el.close();
  });
});

[photoDialog, galleryDialog, letterDialog].forEach((dlg) => {
  dlg.addEventListener('click', (e) => {
    if (e.target === dlg) dlg.close();
  });
});

// Photo Lightbox & Gallery
function updatePhotoModal(index) {
  if (!memories.length) return;
  currentPhotoIndex = ((index % memories.length) + memories.length) % memories.length;
  const mem = memories[currentPhotoIndex];
  photoImg.src = island.getMemoryDisplayUrl(currentPhotoIndex);
  photoImg.alt = mem.title || 'Our memory';
  photoDate.textContent = mem.date || '';
  photoTitle.textContent = mem.title || 'Our Memory';
  photoCaption.textContent = mem.caption || '';
  photoCounter.textContent = `${currentPhotoIndex + 1} / ${memories.length}`;
}

function openPhotoModal(index) {
  updatePhotoModal(index);
  openDialog(photoDialog);
  audio.playChime(783.99);
}

document.getElementById('photo-prev').addEventListener('click', () => updatePhotoModal(currentPhotoIndex - 1));
document.getElementById('photo-next').addEventListener('click', () => updatePhotoModal(currentPhotoIndex + 1));

function renderGalleryGrid() {
  galleryGrid.innerHTML = '';
  memories.forEach((mem, i) => {
    const card = document.createElement('button');
    card.type = 'button';
    card.className = 'gallery-card';
    const img = document.createElement('img');
    img.src = island.getMemoryDisplayUrl(i);
    img.alt = mem.title || 'Memory';
    img.loading = 'lazy';
    const label = document.createElement('span');
    label.textContent = mem.title || `Memory #${i + 1}`;
    card.appendChild(img);
    card.appendChild(label);
    card.addEventListener('click', () => {
      galleryDialog.close();
      openPhotoModal(i);
    });
    galleryGrid.appendChild(card);
  });
}

function openGalleryDialog() {
  renderGalleryGrid();
  openDialog(galleryDialog);
}

galleryQuickBtn.addEventListener('click', openGalleryDialog);
document.getElementById('walk-to-gallery-btn').addEventListener('click', () => {
  galleryDialog.close();
  island.teleportTo('gallery');
  showToast('Tap any glowing polaroid to look closer! 💖');
});

// Virtual Analog Joystick
const joystick = document.getElementById('joystick');
const knob = document.getElementById('joystick-knob');
let joyPointerId = null;
let joyCenter = { x: 0, y: 0 };
const joyMax = 34;

function updateJoystickFromClient(cx, cy) {
  const dx = cx - joyCenter.x;
  const dy = cy - joyCenter.y;
  const dist = Math.hypot(dx, dy);
  const clamped = Math.min(dist, joyMax);
  const angle = Math.atan2(dy, dx);
  const ox = Math.cos(angle) * clamped;
  const oy = Math.sin(angle) * clamped;
  knob.style.transform = `translate(${ox}px, ${oy}px)`;
  island.setInput(ox / joyMax, -oy / joyMax);
}

function resetJoystick() {
  joyPointerId = null;
  joystick.classList.remove('is-dragging');
  knob.style.transform = 'translate(0, 0)';
  island.setInput(0, 0);
}

joystick.addEventListener('pointerdown', (e) => {
  joyPointerId = e.pointerId;
  joystick.setPointerCapture(e.pointerId);
  const rect = joystick.getBoundingClientRect();
  joyCenter = { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 };
  joystick.classList.add('is-dragging');
  updateJoystickFromClient(e.clientX, e.clientY);
});

joystick.addEventListener('pointermove', (e) => {
  if (e.pointerId !== joyPointerId) return;
  updateJoystickFromClient(e.clientX, e.clientY);
});

joystick.addEventListener('pointerup', (e) => {
  if (e.pointerId === joyPointerId) resetJoystick();
});
joystick.addEventListener('pointercancel', resetJoystick);

// Camera orbit drag + tap to inspect 3D photo frames on canvas
let dragPointerId = null;
let lastDrag = { x: 0, y: 0 };
let downPos = { x: 0, y: 0 };
let didDrag = false;

canvas.addEventListener('pointerdown', (e) => {
  if (dragPointerId !== null) return;
  dragPointerId = e.pointerId;
  lastDrag = { x: e.clientX, y: e.clientY };
  downPos = { x: e.clientX, y: e.clientY };
  didDrag = false;
  canvas.setPointerCapture(e.pointerId);
});

canvas.addEventListener('pointermove', (e) => {
  if (e.pointerId !== dragPointerId) return;
  const dx = e.clientX - lastDrag.x;
  const dy = e.clientY - lastDrag.y;
  if (Math.hypot(e.clientX - downPos.x, e.clientY - downPos.y) > 6) {
    didDrag = true;
  }
  island.orbitCamera(dx, dy);
  lastDrag = { x: e.clientX, y: e.clientY };
});

canvas.addEventListener('pointerup', (e) => {
  if (e.pointerId !== dragPointerId) return;
  dragPointerId = null;
  if (!didDrag) {
    const hitIdx = island.pickPhotoAt(e.clientX, e.clientY);
    if (hitIdx >= 0) {
      openPhotoModal(hitIdx);
    }
  }
});
canvas.addEventListener('pointercancel', () => {
  dragPointerId = null;
});

// Keyboard controls for desktop (WASD / Arrow keys / Shift to run)
const keys = new Set();
function syncKeyboard() {
  if (photoDialog.open || galleryDialog.open || letterDialog.open) {
    island.setInput(0, 0);
    return;
  }
  let x = 0;
  let y = 0;
  if (keys.has('KeyA') || keys.has('ArrowLeft')) x -= 1;
  if (keys.has('KeyD') || keys.has('ArrowRight')) x += 1;
  if (keys.has('KeyW') || keys.has('ArrowUp')) y += 1;
  if (keys.has('KeyS') || keys.has('ArrowDown')) y -= 1;
  island.setInput(x, y);
  island.setRunning(keys.has('ShiftLeft') || keys.has('ShiftRight') || btnRun.classList.contains('is-active'));
}

window.addEventListener('keydown', (e) => {
  if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'KeyW', 'KeyA', 'KeyS', 'KeyD', 'ShiftLeft', 'ShiftRight'].includes(e.code)) {
    keys.add(e.code);
    syncKeyboard();
  }
});

window.addEventListener('keyup', (e) => {
  if (keys.has(e.code)) {
    keys.delete(e.code);
    syncKeyboard();
  }
});

// Welcome fireworks sparkle a moment after arriving!
setTimeout(() => {
  island.launchFireworks(2);
}, 1800);
