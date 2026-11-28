(function (global) {
  'use strict';

  const state = {
    comic: null,
    currentPageIndex: 0,
    isTheatre: false,
    answeredPages: {},
    activeQuiz: null,
    selectedOption: null,
    touchStartX: null
  };

  let onCloseCallback = null;

  const els = {};

  function cacheElements() {
    els.shell = document.getElementById('readerShell');
    els.backHomeBtn = document.getElementById('backHomeBtn');
    els.categoryTag = document.getElementById('readerCategoryTag');
    els.comicTitle = document.getElementById('readerComicTitle');
    els.openQuizBtn = document.getElementById('openQuizBtn');
    els.floatingQuizBtn = document.getElementById('floatingQuizBtn');
    els.floatingHint = document.getElementById('quizFloatingHint');
    els.toggleFullscreenBtn = document.getElementById('toggleFullscreenBtn');
    els.fullscreenBtnLabel = document.getElementById('fullscreenBtnLabel');

    els.stage = document.getElementById('readerStage');
    els.pageImage = document.getElementById('readerPageImage');
    els.pageLoader = document.getElementById('pageLoader');
    els.stagePrevBtn = document.getElementById('stagePrevBtn');
    els.stageNextBtn = document.getElementById('stageNextBtn');
    els.prevPageBtn = document.getElementById('prevPageBtn');
    els.nextPageBtn = document.getElementById('nextPageBtn');
    els.pageSelect = document.getElementById('pageSelect');
    els.pageDotsBar = document.getElementById('pageDotsBar');

    els.quizModal = document.getElementById('quizModal');
    els.closeQuizModalBtn = document.getElementById('closeQuizModalBtn');
    els.quizPageBadge = document.getElementById('quizPageBadge');
    els.quizQuestionText = document.getElementById('quizQuestionText');
    els.quizOptionsList = document.getElementById('quizOptionsList');
    els.quizWarning = document.getElementById('quizWarning');
    els.checkAnswerBtn = document.getElementById('checkAnswerBtn');
    els.quizResultBox = document.getElementById('quizResultBox');
    els.quizStatusBanner = document.getElementById('quizStatusBanner');
    els.quizCorrectLine = document.getElementById('quizCorrectLine');
    els.quizExplanationText = document.getElementById('quizExplanationText');
  }

  function getQuizForPage(pageNumber) {
    if (!state.comic || !Array.isArray(state.comic.quizzes)) return null;
    return state.comic.quizzes.find((q) => Number(q.page) === Number(pageNumber)) || null;
  }

  function preloadAdjacentPages() {
    if (!state.comic) return;
    const urls = state.comic.pageUrls;
    [state.currentPageIndex - 1, state.currentPageIndex + 1].forEach((idx) => {
      if (idx >= 0 && idx < urls.length) {
        const img = new Image();
        img.src = urls[idx];
      }
    });
  }

  function renderPageSelector() {
    const total = state.comic.pageUrls.length;
    els.pageSelect.innerHTML = '';

    for (let i = 0; i < total; i++) {
      const pageNum = i + 1;
      const opt = document.createElement('option');
      opt.value = String(i);
      const hasQuiz = Boolean(getQuizForPage(pageNum));
      opt.textContent = `Trang ${pageNum} / ${total}${hasQuiz ? ' ★ (Câu hỏi)' : ''}`;
      els.pageSelect.appendChild(opt);
    }

    els.pageDotsBar.innerHTML = '';
    for (let i = 0; i < total; i++) {
      const pageNum = i + 1;
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'page-dot-btn';
      btn.textContent = String(pageNum);
      btn.dataset.index = String(i);
      btn.title = getQuizForPage(pageNum)
        ? `Trang ${pageNum} (Có câu hỏi tương tác)`
        : `Chuyển tới trang ${pageNum}`;

      if (getQuizForPage(pageNum)) {
        btn.classList.add('has-quiz');
      }

      btn.addEventListener('click', () => goToPage(i));
      els.pageDotsBar.appendChild(btn);
    }
  }

  function updateControlsState() {
    const total = state.comic.pageUrls.length;
    const pageNum = state.currentPageIndex + 1;

    const atStart = state.currentPageIndex <= 0;
    const atEnd = state.currentPageIndex >= total - 1;

    els.prevPageBtn.disabled = atStart;
    els.stagePrevBtn.disabled = atStart;
    els.nextPageBtn.disabled = atEnd;
    els.stageNextBtn.disabled = atEnd;

    els.pageSelect.value = String(state.currentPageIndex);

    const dots = els.pageDotsBar.querySelectorAll('.page-dot-btn');
    dots.forEach((dot, idx) => {
      dot.classList.toggle('is-current', idx === state.currentPageIndex);
    });

    const quiz = getQuizForPage(pageNum);
    const hasQuiz = Boolean(quiz);
    els.openQuizBtn.hidden = !hasQuiz;
    els.floatingHint.hidden = !hasQuiz;
  }

  function renderCurrentPage() {
    const url = state.comic.pageUrls[state.currentPageIndex];
    const pageNum = state.currentPageIndex + 1;
    let loaderTimer = null;

    els.pageImage.classList.add('is-transitioning');
    loaderTimer = setTimeout(() => {
      els.pageLoader.hidden = false;
    }, 120);

    const img = els.pageImage;
    img.onload = function () {
      clearTimeout(loaderTimer);
      els.pageLoader.hidden = true;
      requestAnimationFrame(() => {
        img.classList.remove('is-transitioning');
      });
    };
    img.onerror = function () {
      clearTimeout(loaderTimer);
      els.pageLoader.hidden = true;
      img.classList.remove('is-transitioning');
    };

    img.alt = `${state.comic.title} - Trang ${pageNum}`;
    img.src = url;

    updateControlsState();
    preloadAdjacentPages();
  }

  function goToPage(index) {
    if (!state.comic) return;
    const maxIndex = state.comic.pageUrls.length - 1;
    const clamped = Math.max(0, Math.min(index, maxIndex));
    if (clamped === state.currentPageIndex && els.pageImage.getAttribute('src')) {
      return;
    }
    state.currentPageIndex = clamped;
    renderCurrentPage();
  }

  function setTheatreMode(enabled) {
    state.isTheatre = enabled;
    els.shell.classList.toggle('is-theatre', enabled);
    document.body.classList.toggle('is-theatre-mode', enabled);
    els.toggleFullscreenBtn.setAttribute('aria-pressed', String(enabled));
    els.fullscreenBtnLabel.textContent = enabled ? 'Thu gọn trình chiếu' : 'Phóng to trình chiếu';
  }

  function toggleFullscreenMode() {
    const nextState = !state.isTheatre;
    setTheatreMode(nextState);

    if (nextState) {
      if (els.shell.requestFullscreen && !document.fullscreenElement) {
        els.shell.requestFullscreen().catch(() => {
          // Vẫn giữ chế độ phóng to CSS (.is-theatre) nếu trình duyệt chặn Fullscreen API
        });
      }
    } else if (document.fullscreenElement) {
      document.exitFullscreen().catch(() => {});
    }
  }

  function openQuizModal() {
    const pageNum = state.currentPageIndex + 1;
    const quiz = getQuizForPage(pageNum);
    if (!quiz) return;

    state.activeQuiz = quiz;
    state.selectedOption = state.answeredPages[pageNum]?.selected || null;

    els.quizPageBadge.textContent = `Trang ${pageNum}`;
    els.quizQuestionText.textContent = quiz.question;
    els.quizWarning.hidden = true;
    els.quizResultBox.hidden = true;
    els.checkAnswerBtn.disabled = false;

    renderQuizOptions(quiz, state.answeredPages[pageNum] || null);

    if (state.answeredPages[pageNum]) {
      showQuizEvaluation(quiz, state.answeredPages[pageNum].selected);
    }

    els.quizModal.hidden = false;
  }

  function renderQuizOptions(quiz, previousAttempt) {
    els.quizOptionsList.innerHTML = '';
    const keys = ['A', 'B', 'C', 'D'];

    keys.forEach((key) => {
      const text = quiz.options[key];
      if (!text) return;

      const label = document.createElement('label');
      label.className = 'quiz-option-label';
      label.dataset.optionKey = key;

      const radio = document.createElement('input');
      radio.type = 'radio';
      radio.name = 'quizOption';
      radio.value = key;
      radio.checked = state.selectedOption === key;

      if (radio.checked) {
        label.classList.add('is-selected');
      }

      if (previousAttempt) {
        if (key === quiz.correct) {
          label.classList.add('is-correct');
        } else if (key === previousAttempt.selected && previousAttempt.selected !== quiz.correct) {
          label.classList.add('is-wrong');
        }
      }

      radio.addEventListener('change', () => {
        state.selectedOption = key;
        els.quizWarning.hidden = true;
        els.quizOptionsList.querySelectorAll('.quiz-option-label').forEach((item) => {
          item.classList.toggle('is-selected', item.dataset.optionKey === key);
          item.classList.remove('is-correct', 'is-wrong');
        });
        els.quizResultBox.hidden = true;
      });

      const keySpan = document.createElement('span');
      keySpan.className = 'quiz-option-key';
      keySpan.textContent = `${key}.`;

      const textSpan = document.createElement('span');
      textSpan.textContent = text;

      label.appendChild(radio);
      label.appendChild(keySpan);
      label.appendChild(textSpan);
      els.quizOptionsList.appendChild(label);
    });
  }

  function showQuizEvaluation(quiz, selectedKey) {
    const isCorrect = selectedKey === quiz.correct;

    els.quizOptionsList.querySelectorAll('.quiz-option-label').forEach((label) => {
      const key = label.dataset.optionKey;
      label.classList.remove('is-correct', 'is-wrong');
      if (key === quiz.correct) {
        label.classList.add('is-correct');
      } else if (key === selectedKey && !isCorrect) {
        label.classList.add('is-wrong');
      }
    });

    els.quizStatusBanner.className = 'quiz-status-banner ' + (isCorrect ? 'is-correct' : 'is-wrong');
    els.quizStatusBanner.textContent = isCorrect
      ? 'Chính xác! Bạn đã chọn đúng phương án xử lý tình huống.'
      : `Chưa chính xác! Bạn đã chọn đáp án ${selectedKey}. Hãy xem đáp án đúng và lời giải thích bên dưới nhé.`;

    els.quizCorrectLine.textContent = `Đáp án đúng: ${quiz.correct}. ${quiz.options[quiz.correct]}`;
    els.quizExplanationText.textContent = quiz.explanation;
    els.quizResultBox.hidden = false;
  }

  function handleCheckAnswer() {
    if (!state.activeQuiz) return;
    if (!state.selectedOption) {
      els.quizWarning.hidden = false;
      return;
    }

    const pageNum = state.currentPageIndex + 1;
    state.answeredPages[pageNum] = { selected: state.selectedOption };
    els.quizWarning.hidden = true;
    showQuizEvaluation(state.activeQuiz, state.selectedOption);
  }

  function closeQuizModal() {
    els.quizModal.hidden = true;
    state.activeQuiz = null;
  }

  function handleKeydown(event) {
    const readerView = document.getElementById('readerView');
    if (!readerView || readerView.hidden) return;

    if (!els.quizModal.hidden) {
      if (event.key === 'Escape') closeQuizModal();
      return;
    }

    if (event.key === 'ArrowLeft') {
      goToPage(state.currentPageIndex - 1);
    } else if (event.key === 'ArrowRight') {
      goToPage(state.currentPageIndex + 1);
    } else if (event.key === 'Escape' && state.isTheatre) {
      setTheatreMode(false);
    }
  }

  function init(options) {
    onCloseCallback = options && options.onClose ? options.onClose : null;
    cacheElements();

    els.backHomeBtn.addEventListener('click', () => {
      setTheatreMode(false);
      if (document.fullscreenElement) {
        document.exitFullscreen().catch(() => {});
      }
      closeQuizModal();
      if (onCloseCallback) onCloseCallback();
    });

    els.prevPageBtn.addEventListener('click', () => goToPage(state.currentPageIndex - 1));
    els.stagePrevBtn.addEventListener('click', () => goToPage(state.currentPageIndex - 1));
    els.nextPageBtn.addEventListener('click', () => goToPage(state.currentPageIndex + 1));
    els.stageNextBtn.addEventListener('click', () => goToPage(state.currentPageIndex + 1));

    els.pageSelect.addEventListener('change', (e) => {
      goToPage(Number(e.target.value));
    });

    els.toggleFullscreenBtn.addEventListener('click', toggleFullscreenMode);
    els.openQuizBtn.addEventListener('click', openQuizModal);
    els.floatingQuizBtn.addEventListener('click', openQuizModal);
    els.closeQuizModalBtn.addEventListener('click', closeQuizModal);
    els.checkAnswerBtn.addEventListener('click', handleCheckAnswer);

    els.quizModal.addEventListener('click', (e) => {
      if (e.target === els.quizModal) {
        closeQuizModal();
      }
    });

    document.addEventListener('fullscreenchange', () => {
      if (!document.fullscreenElement && state.isTheatre) {
        setTheatreMode(false);
      }
    });

    document.addEventListener('keydown', handleKeydown);

    els.stage.addEventListener('touchstart', (e) => {
      if (e.changedTouches && e.changedTouches.length > 0) {
        state.touchStartX = e.changedTouches[0].clientX;
      }
    }, { passive: true });

    els.stage.addEventListener('touchend', (e) => {
      if (state.touchStartX === null || !e.changedTouches || e.changedTouches.length === 0) return;
      const diffX = e.changedTouches[0].clientX - state.touchStartX;
      state.touchStartX = null;
      if (Math.abs(diffX) > 45) {
        if (diffX < 0) {
          goToPage(state.currentPageIndex + 1);
        } else {
          goToPage(state.currentPageIndex - 1);
        }
      }
    }, { passive: true });
  }

  function openComic(comic) {
    state.comic = comic;
    state.currentPageIndex = 0;
    state.answeredPages = {};
    setTheatreMode(false);
    closeQuizModal();

    els.categoryTag.textContent = comic.category;
    els.comicTitle.textContent = comic.title;

    renderPageSelector();
    renderCurrentPage();
  }

  global.ComicReader = {
    init,
    openComic
  };
})(window);
