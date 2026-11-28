(function (global) {
  'use strict';

  const appState = {
    allComics: [],
    activeCategory: 'Tất cả',
    searchQuery: '',
    currentView: 'home'
  };

  let toastTimer = null;

  const els = {};

  function cacheElements() {
    els.brandLogo = document.getElementById('brandLogo');
    els.navHomeBtn = document.getElementById('navHomeBtn');
    els.navPublishBtn = document.getElementById('navPublishBtn');
    els.searchInput = document.getElementById('searchInput');
    els.searchClearBtn = document.getElementById('searchClearBtn');

    els.homeView = document.getElementById('homeView');
    els.readerView = document.getElementById('readerView');
    els.publishView = document.getElementById('publishView');

    els.statTotalComics = document.getElementById('statTotalComics');
    els.statTotalQuizzes = document.getElementById('statTotalQuizzes');
    els.categoryTabs = document.getElementById('categoryTabs');
    els.resultsSummary = document.getElementById('resultsSummary');
    els.comicGrid = document.getElementById('comicGrid');
    els.emptyState = document.getElementById('emptyState');
    els.emptyStateMessage = document.getElementById('emptyStateMessage');
    els.resetFilterBtn = document.getElementById('resetFilterBtn');
    els.toast = document.getElementById('appToast');
  }

  function normalizeText(value) {
    return String(value || '')
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/đ/g, 'd')
      .trim();
  }

  function showToast(message) {
    clearTimeout(toastTimer);
    els.toast.textContent = message;
    els.toast.hidden = false;
    toastTimer = setTimeout(() => {
      els.toast.hidden = true;
    }, 3400);
  }

  function switchView(viewName) {
    appState.currentView = viewName;

    els.homeView.hidden = viewName !== 'home';
    els.readerView.hidden = viewName !== 'reader';
    els.publishView.hidden = viewName !== 'publish';

    els.navHomeBtn.classList.toggle('is-active', viewName === 'home' || viewName === 'reader');
    els.navPublishBtn.classList.toggle('is-active', viewName === 'publish');

    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function getFilteredComics() {
    const normalizedQuery = normalizeText(appState.searchQuery);

    return appState.allComics.filter((comic) => {
      const matchesCategory =
        appState.activeCategory === 'Tất cả' || comic.category === appState.activeCategory;
      if (!matchesCategory) return false;

      if (!normalizedQuery) return true;
      const matchesTitle = normalizeText(comic.title).includes(normalizedQuery);
      const matchesRawTitle = comic.title.toLowerCase().includes(appState.searchQuery.trim().toLowerCase());
      return matchesTitle || matchesRawTitle;
    });
  }

  function renderStats() {
    const totalComics = appState.allComics.length;
    const totalQuizzes = appState.allComics.reduce(
      (sum, comic) => sum + (Array.isArray(comic.quizzes) ? comic.quizzes.length : 0),
      0
    );

    els.statTotalComics.textContent = String(totalComics);
    els.statTotalQuizzes.textContent = String(totalQuizzes);
  }

  const CATEGORY_STICKERS = {
    'Tất cả': '🌼',
    'Kỹ năng & Bảo vệ bản thân': '🛡️',
    'Khoa học vui': '🔬',
    'Đời sống học đường': '🎒',
    'Sáng tác mới': '✨'
  };

  function renderCategoryTabs() {
    els.categoryTabs.innerHTML = '';

    global.COMIC_CATEGORIES.forEach((category) => {
      const count =
        category === 'Tất cả'
          ? appState.allComics.length
          : appState.allComics.filter((c) => c.category === category).length;

      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'category-pill';
      btn.setAttribute('role', 'tab');
      btn.setAttribute('aria-selected', String(appState.activeCategory === category));

      if (appState.activeCategory === category) {
        btn.classList.add('is-active');
      }

      const iconSpan = document.createElement('span');
      iconSpan.setAttribute('aria-hidden', 'true');
      iconSpan.textContent = CATEGORY_STICKERS[category] || '🌸';

      const nameSpan = document.createElement('span');
      nameSpan.textContent = category;

      const countSpan = document.createElement('span');
      countSpan.className = 'category-count';
      countSpan.textContent = String(count);

      btn.appendChild(iconSpan);
      btn.appendChild(nameSpan);
      btn.appendChild(countSpan);

      btn.addEventListener('click', () => {
        appState.activeCategory = category;
        renderCategoryTabs();
        renderComicGrid();
      });

      els.categoryTabs.appendChild(btn);
    });
  }

  function renderComicGrid() {
    const filtered = getFilteredComics();
    els.comicGrid.innerHTML = '';

    const queryLabel = appState.searchQuery.trim();
    if (queryLabel) {
      els.resultsSummary.textContent = `Tìm thấy ${filtered.length} truyện cho từ khóa "${queryLabel}" trong mục "${appState.activeCategory}".`;
    } else {
      els.resultsSummary.textContent = `Đang hiển thị ${filtered.length} bộ truyện thuộc mục "${appState.activeCategory}".`;
    }

    if (filtered.length === 0) {
      els.emptyState.hidden = false;
      els.emptyStateMessage.textContent = queryLabel
        ? `Không có truyện nào khớp với "${queryLabel}" trong thể loại "${appState.activeCategory}".`
        : `Hiện chưa có truyện nào trong mục "${appState.activeCategory}". Hãy là người đầu tiên đăng truyện mới!`;
      return;
    }

    els.emptyState.hidden = true;

    filtered.forEach((comic) => {
      const card = document.createElement('article');
      card.className = 'comic-card';

      const coverWrap = document.createElement('div');
      coverWrap.className = 'comic-cover-wrap';

      const coverImg = document.createElement('img');
      coverImg.className = 'comic-cover-img';
      coverImg.src = comic.coverUrl;
      coverImg.alt = `Ảnh bìa truyện ${comic.title}`;
      coverImg.loading = 'lazy';
      coverWrap.appendChild(coverImg);

      if (Array.isArray(comic.quizzes) && comic.quizzes.length > 0) {
        const quizBadge = document.createElement('span');
        quizBadge.className = 'comic-quiz-badge';
        quizBadge.textContent = `${comic.quizzes.length} câu hỏi tương tác`;
        coverWrap.appendChild(quizBadge);
      }

      const pageBadge = document.createElement('span');
      pageBadge.className = 'comic-page-badge';
      pageBadge.textContent = `${comic.pageUrls.length} trang`;
      coverWrap.appendChild(pageBadge);

      const body = document.createElement('div');
      body.className = 'comic-card-body';

      const cardSticker = document.createElement('span');
      cardSticker.className = 'comic-card-sticker';
      cardSticker.setAttribute('aria-hidden', 'true');
      cardSticker.textContent = CATEGORY_STICKERS[comic.category] || '🌸';

      const catLabel = document.createElement('span');
      catLabel.className = 'comic-category-label';
      catLabel.dataset.cat = comic.category;
      catLabel.textContent = comic.category;

      const title = document.createElement('h3');
      title.className = 'comic-title';
      title.textContent = comic.title;

      const author = document.createElement('p');
      author.className = 'comic-author';
      author.textContent = `Tác giả: ${comic.author}`;

      const desc = document.createElement('p');
      desc.className = 'comic-desc';
      desc.textContent = comic.description;

      const footer = document.createElement('div');
      footer.className = 'comic-card-footer';

      const readBtn = document.createElement('button');
      readBtn.type = 'button';
      readBtn.className = 'btn btn-primary btn-read-now';
      readBtn.textContent = 'Đọc ngay';
      readBtn.addEventListener('click', () => openComicReader(comic));
      footer.appendChild(readBtn);

      if (!comic.isBuiltIn) {
        const delBtn = document.createElement('button');
        delBtn.type = 'button';
        delBtn.className = 'btn-delete-comic';
        delBtn.textContent = 'Xóa';
        delBtn.title = 'Xóa truyện đã đăng này';
        delBtn.addEventListener('click', () => handleDeleteUserComic(comic));
        footer.appendChild(delBtn);
      }

      body.appendChild(cardSticker);
      body.appendChild(catLabel);
      body.appendChild(title);
      body.appendChild(author);
      body.appendChild(desc);
      body.appendChild(footer);

      card.appendChild(coverWrap);
      card.appendChild(body);
      els.comicGrid.appendChild(card);
    });
  }

  function openComicReader(comic) {
    global.ComicReader.openComic(comic);
    switchView('reader');
  }

  async function handleDeleteUserComic(comic) {
    const confirmed = window.confirm(`Bạn có chắc chắn muốn xóa truyện "${comic.title}" không?`);
    if (!confirmed) return;

    await global.ComicStorage.deleteComic(comic.id);
    global.ComicStorage.revokeComicObjectUrls(comic);
    appState.allComics = appState.allComics.filter((item) => item.id !== comic.id);

    renderStats();
    renderCategoryTabs();
    renderComicGrid();
    showToast(`Đã xóa truyện "${comic.title}".`);
  }

  function bindHeaderEvents() {
    els.brandLogo.addEventListener('click', (e) => {
      e.preventDefault();
      switchView('home');
    });

    els.navHomeBtn.addEventListener('click', () => {
      switchView('home');
    });

    els.navPublishBtn.addEventListener('click', () => {
      switchView('publish');
    });

    els.searchInput.addEventListener('input', (e) => {
      appState.searchQuery = e.target.value;
      els.searchClearBtn.hidden = !appState.searchQuery;
      if (appState.currentView !== 'home') {
        switchView('home');
      }
      renderComicGrid();
    });

    els.searchClearBtn.addEventListener('click', () => {
      appState.searchQuery = '';
      els.searchInput.value = '';
      els.searchClearBtn.hidden = true;
      renderComicGrid();
      els.searchInput.focus();
    });

    els.resetFilterBtn.addEventListener('click', () => {
      appState.activeCategory = 'Tất cả';
      appState.searchQuery = '';
      els.searchInput.value = '';
      els.searchClearBtn.hidden = true;
      renderCategoryTabs();
      renderComicGrid();
    });
  }

  async function bootstrap() {
    cacheElements();
    bindHeaderEvents();

    global.ComicReader.init({
      onClose: () => switchView('home')
    });

    global.ComicPublisher.init({
      onCancel: () => switchView('home'),
      onPublished: (newComic) => {
        appState.allComics.unshift(newComic);
        appState.activeCategory = newComic.category;
        appState.searchQuery = '';
        els.searchInput.value = '';
        els.searchClearBtn.hidden = true;

        renderStats();
        renderCategoryTabs();
        renderComicGrid();
        switchView('home');
        showToast(`Đã đăng thành công "${newComic.title}" vào mục "${newComic.category}"!`);
      }
    });

    const userComics = await global.ComicStorage.getUserComics();
    appState.allComics = userComics.concat(global.BUILT_IN_COMICS);

    renderStats();
    renderCategoryTabs();
    renderComicGrid();
  }

  document.addEventListener('DOMContentLoaded', bootstrap);
})(window);
