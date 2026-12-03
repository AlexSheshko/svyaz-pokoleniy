document.addEventListener('DOMContentLoaded', () => {
  const urlParams = new URLSearchParams(window.location.search);
  const storyId = urlParams.get('id');
  const container = document.getElementById('hero-content');

  if (!storyId) {
    container.innerHTML = '<h1>Ошибка: Герой не выбран</h1><a href="index.html" class="back-link">← Вернуться на главную</a>';
    return;
  }

  const story = STORIES.find(s => s.id === storyId);

  if (!story) {
    container.innerHTML = '<h1>Ошибка: Герой не найден</h1><a href="index.html" class="back-link">← Вернуться на главную</a>';
    return;
  }

  document.title = `${story.veteran.name} | Связь поколений`;

  const photoHtml = story.veteran.photo 
    ? `<img src="${story.veteran.photo}" class="hero-photo-large" alt="${story.veteran.name}">` 
    : `<div class="hero-photo-large" style="display:flex;align-items:center;justify-content:center;color:var(--muted);">Нет фото</div>`;

   // Блок с кнопкой-ссылкой на источник
  const sourceHtml = story.source 
    ? `<a href="${story.source}" target="_blank" rel="noopener noreferrer" class="btn-source">📖 Читать первоисточник ↗</a>` 
    : '';

  container.innerHTML = `
    <div class="hero-header">
      ${photoHtml}
      <div class="hero-info">
        <h1>${story.veteran.name}</h1>
        <div class="role">${story.veteran.role} (${story.veteran.years})</div>
        <p class="hero-bio-full">${story.bio}</p>
        
        <!-- БЛОК С КНОПКАМИ -->
        <div class="action-buttons">
          <a href="index.html#map" class="btn-back">← Вернуться на карту</a>
          ${sourceHtml}
        </div>
        
      </div>
    </div>

    <div class="descendant-block">
      <h3>Связь поколений</h3>
      <p><strong>${story.descendant.name}</strong> — <em>${story.descendant.role}</em></p>
      <p>${story.descendant.action}</p>
      <p style="margin-top: 15px; font-size: 0.9rem; color: var(--muted);">📍 ${story.location}</p>
    </div>
  `;
  // === ДОБАВЛЯЕМ ФУНКЦИЮ ОЗВУЧКИ ===
  const speechBtn = document.createElement('button');
  speechBtn.className = 'btn-speech';
  speechBtn.innerHTML = '🔊 Прослушать историю';
  
  let isSpeaking = false;
  
  speechBtn.addEventListener('click', () => {
    if (isSpeaking) {
      window.speechSynthesis.cancel();
      speechBtn.innerHTML = '🔊 Прослушать историю';
      isSpeaking = false;
      return;
    }

    const textToRead = `${story.veteran.name}. ${story.veteran.role}. ${story.bio}. Связь поколений: ${story.descendant.name}. ${story.descendant.action}`;
    const utterance = new SpeechSynthesisUtterance(textToRead);
    utterance.lang = 'ru-RU';
    utterance.rate = 0.9; // Чуть медленнее для выразительности
    
    utterance.onend = () => {
      speechBtn.innerHTML = '🔊 Прослушать историю';
      isSpeaking = false;
    };

    window.speechSynthesis.speak(utterance);
    speechBtn.innerHTML = '⏹ Остановить чтение';
    isSpeaking = true;
  });

  // Вставляем кнопку рядом с кнопками действия
  const actionButtons = container.querySelector('.action-buttons');
  if (actionButtons) {
    actionButtons.appendChild(speechBtn);
  }
});