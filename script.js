// ============================
// BUNIYOD // BAR BEAST — script.js
// ============================

const TOTAL_PHOTOS = 10;

// localStorage keys
const STORAGE_KEY = 'buniyod_reactions';

function loadReactions() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : {};
  } catch (e) {
    return {};
  }
}

function saveReactions(data) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch (e) { /* ignore */ }
}

let reactions = loadReactions();

function getEntry(id) {
  if (!reactions[id]) {
    reactions[id] = { like: false, heart: false, likeCount: 0, heartCount: 0 };
  }
  return reactions[id];
}

// Base counts so the gallery doesn't look empty on first load
const BASE_COUNTS = {
  1: { like: 24, heart: 41 },
  2: { like: 18, heart: 33 },
  3: { like: 31, heart: 52 },
  4: { like: 12, heart: 19 },
  5: { like: 27, heart: 38 },
  6: { like: 15, heart: 22 },
  7: { like: 9,  heart: 14 },
  8: { like: 21, heart: 29 },
  9: { like: 33, heart: 47 },
  10:{ like: 19, heart: 26 }
};

function displayCount(id, type) {
  const entry = getEntry(id);
  const base = BASE_COUNTS[id] ? BASE_COUNTS[id][type] : 0;
  const userAdd = entry[type] ? 1 : 0;
  return base + userAdd;
}

// ===== BUILD GALLERY =====
const galleryGrid = document.getElementById('galleryGrid');

const captions = [
  "warm-up? never heard of her",
  "gravity called, it's losing",
  "main character energy on the bar",
  "no cap, this took years",
  "built in the park, not the gym",
  "rest day is a myth",
  "form so clean it's illegal",
  "this is the content you came for",
  "still not flexing, just training",
  "next level loading..."
];

for (let i = 1; i <= TOTAL_PHOTOS; i++) {
  const card = document.createElement('div');
  card.className = 'photo-card reveal';
  card.dataset.id = i;

  card.innerHTML = `
    <span class="photo-index">#${String(i).padStart(2,'0')}</span>
    <img src="images/photo${i}.jpg" alt="Buniyod Sobirjanov — ${captions[i-1]}" loading="lazy">
    <div class="photo-overlay">
      <div class="reactions-row">
        <button class="react-btn like" data-id="${i}" data-type="like" aria-label="Like this photo">
          <span class="react-emoji">👍</span><span class="react-count">${displayCount(i,'like')}</span>
        </button>
        <button class="react-btn heart" data-id="${i}" data-type="heart" aria-label="Heart this photo">
          <span class="react-emoji">❤️</span><span class="react-count">${displayCount(i,'heart')}</span>
        </button>
      </div>
    </div>
  `;

  galleryGrid.appendChild(card);
}

// ===== REACTION LOGIC (grid buttons) =====
function refreshButton(btn) {
  const id = btn.dataset.id;
  const type = btn.dataset.type;
  const entry = getEntry(id);
  const countEl = btn.querySelector('.react-count');
  countEl.textContent = displayCount(id, type);
  btn.classList.toggle('active', !!entry[type]);
}

function handleReactionClick(btn) {
  const id = btn.dataset.id;
  const type = btn.dataset.type;
  const entry = getEntry(id);
  entry[type] = !entry[type];
  saveReactions(reactions);
  refreshButton(btn);
  btn.classList.add('pulse');
  setTimeout(() => btn.classList.remove('pulse'), 350);

  // keep lightbox buttons in sync if open on same photo
  if (lightbox.classList.contains('open') && currentPhotoId === id) {
    syncLightboxButtons();
  }
}

galleryGrid.addEventListener('click', (e) => {
  const reactBtn = e.target.closest('.react-btn');
  if (reactBtn) {
    e.stopPropagation();
    handleReactionClick(reactBtn);
    return;
  }
  const card = e.target.closest('.photo-card');
  if (card) {
    openLightbox(card.dataset.id);
  }
});

// ===== LIGHTBOX =====
const lightbox = document.getElementById('lightbox');
const lightboxImg = document.getElementById('lightboxImg');
const lightboxClose = document.getElementById('lightboxClose');
const lbLike = document.getElementById('lbLike');
const lbHeart = document.getElementById('lbHeart');
const lbLikeCount = document.getElementById('lbLikeCount');
const lbHeartCount = document.getElementById('lbHeartCount');

let currentPhotoId = null;

function syncLightboxButtons() {
  const entry = getEntry(currentPhotoId);
  lbLikeCount.textContent = displayCount(currentPhotoId, 'like');
  lbHeartCount.textContent = displayCount(currentPhotoId, 'heart');
  lbLike.classList.toggle('active', !!entry.like);
  lbHeart.classList.toggle('active', !!entry.heart);
}

function openLightbox(id) {
  currentPhotoId = String(id);
  lightboxImg.src = `images/photo${id}.jpg`;
  lightboxImg.alt = `Buniyod Sobirjanov — ${captions[id-1]}`;
  syncLightboxButtons();
  lightbox.classList.add('open');
  document.body.style.overflow = 'hidden';
}

function closeLightbox() {
  lightbox.classList.remove('open');
  document.body.style.overflow = '';
}

lightboxClose.addEventListener('click', closeLightbox);
lightbox.addEventListener('click', (e) => {
  if (e.target === lightbox) closeLightbox();
});
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') closeLightbox();
});

lbLike.addEventListener('click', () => {
  const entry = getEntry(currentPhotoId);
  entry.like = !entry.like;
  saveReactions(reactions);
  syncLightboxButtons();
  lbLike.classList.add('pulse');
  setTimeout(() => lbLike.classList.remove('pulse'), 350);
  const gridBtn = galleryGrid.querySelector(`.react-btn.like[data-id="${currentPhotoId}"]`);
  if (gridBtn) refreshButton(gridBtn);
});

lbHeart.addEventListener('click', () => {
  const entry = getEntry(currentPhotoId);
  entry.heart = !entry.heart;
  saveReactions(reactions);
  syncLightboxButtons();
  lbHeart.classList.add('pulse');
  setTimeout(() => lbHeart.classList.remove('pulse'), 350);
  const gridBtn = galleryGrid.querySelector(`.react-btn.heart[data-id="${currentPhotoId}"]`);
  if (gridBtn) refreshButton(gridBtn);
});

// ===== SCROLL REVEAL =====
const revealEls = document.querySelectorAll('.reveal, .about-card, .photo-card, .link-card');
const observer = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add('in-view');
      observer.unobserve(entry.target);
    }
  });
}, { threshold: 0.1 });

document.querySelectorAll('.about-card, .photo-card, .link-card').forEach(el => {
  el.classList.add('reveal');
  observer.observe(el);
});
