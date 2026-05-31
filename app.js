const STORAGE_KEY = 'bookmarks';

function loadBookmarks() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];
  } catch {
    return [];
  }
}

function saveBookmarks(bookmarks) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(bookmarks));
}

function normalizeUrl(raw) {
  const trimmed = raw.trim();
  if (!trimmed) return null;
  try {
    return new URL(trimmed).href;
  } catch {
    try {
      return new URL('https://' + trimmed).href;
    } catch {
      return null;
    }
  }
}

function getFaviconUrl(url) {
  try {
    const { origin } = new URL(url);
    return `https://www.google.com/s2/favicons?sz=32&domain_url=${origin}`;
  } catch {
    return '';
  }
}

function escHtml(str) {
  return str.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;')
            .replace(/"/g,'&quot;').replace(/'/g,'&#39;');
}

function renderBookmarks(query = '') {
  const all = loadBookmarks();
  const q = query.trim().toLowerCase();
  const bookmarks = q ? all.filter(bm => bm.title.toLowerCase().includes(q)) : all;
  const list = document.getElementById('bookmark-list');
  const badge = document.getElementById('count-badge');

  badge.textContent = bookmarks.length;

  if (all.length === 0) {
    list.innerHTML = `
      <li class="empty-state">
        <div class="icon">🔖</div>
        <p>No bookmarks yet. Add your first one above!</p>
      </li>`;
    return;
  }

  if (bookmarks.length === 0) {
    list.innerHTML = `
      <li class="empty-state">
        <div class="icon">🔍</div>
        <p>No bookmarks match "<strong>${escHtml(query.trim())}</strong>".</p>
      </li>`;
    return;
  }

  list.innerHTML = bookmarks.map((bm) => `
    <li class="bookmark-item" data-index="${all.indexOf(bm)}">
      <img class="favicon" src="${getFaviconUrl(bm.url)}" alt="" aria-hidden="true"
           onerror="this.style.visibility='hidden'" />
      <div class="bookmark-info">
        <a class="bookmark-title" href="${escHtml(bm.url)}" target="_blank" rel="noopener noreferrer"
           title="${escHtml(bm.title)}">${escHtml(bm.title)}</a>
        <span class="bookmark-url">${escHtml(bm.url)}</span>
      </div>
      <button class="btn-delete" data-index="${all.indexOf(bm)}" aria-label="Delete ${escHtml(bm.title)}" title="Delete">&#x2715;</button>
    </li>
  `).join('');
}

document.getElementById('add-form').addEventListener('submit', (e) => {
  e.preventDefault();
  const urlInput = document.getElementById('url-input');
  const titleInput = document.getElementById('title-input');
  const errorMsg = document.getElementById('error-msg');

  const url = normalizeUrl(urlInput.value);
  const title = titleInput.value.trim() || url;

  if (!url) {
    errorMsg.textContent = 'Please enter a valid URL.';
    urlInput.focus();
    return;
  }

  errorMsg.textContent = '';

  const bookmarks = loadBookmarks();
  bookmarks.unshift({ url, title, added: Date.now() });
  saveBookmarks(bookmarks);

  document.getElementById('search-input').value = '';
  renderBookmarks();

  urlInput.value = '';
  titleInput.value = '';
  urlInput.focus();
});

document.getElementById('bookmark-list').addEventListener('click', (e) => {
  const btn = e.target.closest('.btn-delete');
  if (!btn) return;
  const idx = parseInt(btn.dataset.index, 10);
  const bookmarks = loadBookmarks();
  bookmarks.splice(idx, 1);
  saveBookmarks(bookmarks);
  renderBookmarks(document.getElementById('search-input').value);
});

document.getElementById('search-input').addEventListener('input', (e) => {
  renderBookmarks(e.target.value);
});

renderBookmarks();
