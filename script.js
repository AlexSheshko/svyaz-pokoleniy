// Границы карты (lat/lng → проценты на картинке)
const MAP_BOUNDS = {
  minLat: 51.2, maxLat: 56.2,
  minLng: 23.2, maxLng: 32.8
};

let currentFilter = 'all';

// Инициализация при загрузке
document.addEventListener('DOMContentLoaded', () => {
  renderTimeline();
  setupFilters();
  renderStories();
  initMap();
  
  // Закрытие модального окна при клике на фон
  document.getElementById('bio-modal').addEventListener('click', (e) => {
    if (e.target.id === 'bio-modal') closeModal();
  });
});

// Таймлайн
function renderTimeline() {
  const track = document.getElementById('timeline-track');
  track.innerHTML = TIMELINE.map(item => `
    <div class="timeline-item">
      <div class="timeline-year">${item.year}</div>
      <div class="timeline-dot"></div>
      <div class="timeline-text">${item.text}</div>
    </div>
  `).join('');
}

// Карта
function latLngToPercent(lat, lng) {
  const x = ((lng - MAP_BOUNDS.minLng) / (MAP_BOUNDS.maxLng - MAP_BOUNDS.minLng)) * 100;
  const y = ((MAP_BOUNDS.maxLat - lat) / (MAP_BOUNDS.maxLat - MAP_BOUNDS.minLat)) * 100;
  return { x, y };
}

function initMap() {
  const layer = document.getElementById('markers-layer');
  if (!layer) return;
  layer.innerHTML = '';

  STORIES.forEach(story => {
    if (typeof story.lat !== 'number' || typeof story.lng !== 'number') return;

    const { x, y } = latLngToPercent(story.lat, story.lng);
    const marker = document.createElement('button');
    marker.className = 'marker';
    marker.style.left = x + '%';
    marker.style.top = y + '%';
    marker.setAttribute('aria-label', story.title);
    marker.title = story.veteran.name;

    marker.addEventListener('click', (e) => {
      e.stopPropagation();
      showMapPopup(story, x, y);
    });

    layer.appendChild(marker);
  });

  document.getElementById('static-map').addEventListener('click', (e) => {
    if (e.target.id === 'static-map' || e.target.id === 'map-image') {
      closeMapPopup();
    }
  });
}

function closeMapPopup() {
  const old = document.querySelector('.map-popup');
  if (old) old.remove();
}

function showMapPopup(story, x, y) {
  closeMapPopup();
  const map = document.getElementById('static-map');
  const popup = document.createElement('div');
  popup.className = 'map-popup';
  
  // Чтобы окно не уходило за края карты по бокам
  let leftPos = x;
  if (x < 20) leftPos = 20;
  if (x > 80) leftPos = 80;
  
  popup.style.left = leftPos + '%';
  popup.style.top = y + '%';
  
  // НОВАЯ ПРОВЕРКА: если точка находится близко к верхнему краю (меньше 30%),
  // открываем окошко снизу, чтобы оно не обрезалось.
  if (y < 30) {
    popup.classList.add('bottom');
  }
  
  popup.innerHTML = `
    <button class="close" aria-label="Закрыть">×</button>
    <h4>${escapeHtml(story.veteran.name)}</h4>
    <div class="years">${escapeHtml(story.veteran.years)}</div>
    <div>${escapeHtml(story.veteran.story)}</div>
    <p style="margin-top:8px;">
      <a onclick="openModal('${story.id}')">Читать подробнее →</a>
    </p>
  `;
  map.appendChild(popup);

  popup.querySelector('.close').addEventListener('click', closeMapPopup);
}

// Истории (Рендер карточек)
function setupFilters() {
  document.getElementById('filters').addEventListener('click', (e) => {
    const btn = e.target.closest('.filter');
    if (!btn) return;
    document.querySelectorAll('.filter').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    currentFilter = btn.dataset.filter;
    renderStories();
  });
}

function renderStories() {
  const grid = document.getElementById('stories-grid');
  const filtered = currentFilter === 'all'
    ? STORIES
    : STORIES.filter(s => (s.tags || []).includes(currentFilter));

  if (filtered.length === 0) {
    grid.innerHTML = '<p class="small">По этому фильтру пока нет историй.</p>';
    return;
  }

  grid.innerHTML = filtered.map(story => `
    <article class="story-card" data-card-id="${escapeHtml(story.id)}">
      <div class="story-veteran">
        ${story.veteran.photo ? `<img src="${escapeHtml(story.veteran.photo)}" class="story-photo" alt="${escapeHtml(story.veteran.name)}">` : ''}
        <span class="story-tag">${escapeHtml((story.tags || []).join(' · '))}</span>
        <h3 class="story-title">${escapeHtml(story.title)}</h3>
        <div class="story-person">
          <strong>${escapeHtml(story.veteran.name)}</strong> 
          <span class="years">(${escapeHtml(story.veteran.years)})</span><br>
          <em>${escapeHtml(story.veteran.role)}</em>
        </div>
        <p class="story-short">${escapeHtml(story.veteran.story)}</p>
      </div>

      <div class="story-connector"><span>Связь поколений</span></div>

      <div class="story-descendant">
        <div class="story-person">
          <strong>${escapeHtml(story.descendant.name)}</strong><br>
          <em>${escapeHtml(story.descendant.role)}</em>
        </div>
        <p class="story-short">${escapeHtml(story.descendant.action)}</p>
        <button class="btn-read-more" onclick="openModal('${story.id}')">Подробнее о подвиге →</button>
        <div class="story-location">📍 ${escapeHtml(story.location)}</div>
      </div>
    </article>
  `).join('');
}

// Модальное окно
function openModal(id) {
  const story = STORIES.find(s => s.id === id);
  if (!story) return;

  const modal = document.getElementById('bio-modal');
  const body = document.getElementById('modal-body');

  body.innerHTML = `
    <a href="hero.html?id=${story.id}" class="btn-next-page">На страницу героя →</a>
    <h3 class="modal-title">${escapeHtml(story.veteran.name)}</h3>
    <div class="modal-subtitle">
      ${escapeHtml(story.veteran.role)} | ${escapeHtml(story.veteran.years)}
    </div>
    <div class="modal-body-text">
      ${escapeHtml(story.bio)}
    </div>
    <div style="background: var(--bg-alt); padding: 15px; border-left: 3px solid var(--accent);">
      <strong>Связь поколений:</strong><br>
      ${escapeHtml(story.descendant.name)} (${escapeHtml(story.descendant.role)}):<br>
      ${escapeHtml(story.descendant.action)}
    </div>
  `;

  modal.classList.add('active');
  document.body.style.overflow = 'hidden';
}

function closeModal() {
  document.getElementById('bio-modal').classList.remove('active');
  document.body.style.overflow = '';
}

function escapeHtml(str) {
  if (str === null || str === undefined) return '';
  return String(str)
    .replace(/&/g, '&amp;').replace(/</g, '&lt;')
    .replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');
}