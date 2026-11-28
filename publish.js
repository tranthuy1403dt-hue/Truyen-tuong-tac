(function (global) {
  'use strict';

  const formState = {
    coverFile: null,
    coverPreviewUrl: '',
    pageFiles: [],
    pagePreviewUrls: [],
    questionCount: 0
  };

  let onPublishedCallback = null;
  let onCancelCallback = null;

  const els = {};

  function cacheElements() {
    els.form = document.getElementById('publishForm');
    els.cancelBtn = document.getElementById('cancelPublishBtn');
    els.resetBtn = document.getElementById('resetPublishFormBtn');
    els.submitBtn = document.getElementById('submitPublishBtn');

    els.titleInput = document.getElementById('comicTitleInput');
    els.categoryInput = document.getElementById('comicCategoryInput');
    els.authorInput = document.getElementById('comicAuthorInput');
    els.descInput = document.getElementById('comicDescInput');

    els.coverInput = document.getElementById('coverFileInput');
    els.coverPreviewWrap = document.getElementById('coverPreviewWrap');
    els.coverPreviewImg = document.getElementById('coverPreviewImg');
    els.coverFileName = document.getElementById('coverFileName');

    els.pagesInput = document.getElementById('pagesFileInput');
    els.pagesPreviewMeta = document.getElementById('pagesPreviewMeta');
    els.pagesCountText = document.getElementById('pagesCountText');
    els.clearPagesBtn = document.getElementById('clearPagesBtn');
    els.pagesPreviewGrid = document.getElementById('pagesPreviewGrid');

    els.addQuestionBtn = document.getElementById('addQuestionBuilderBtn');
    els.questionList = document.getElementById('questionBuildersList');
    els.emptyQuestionsNote = document.getElementById('emptyQuestionsNote');
    els.feedback = document.getElementById('publishFeedback');
  }

  function showError(message) {
    els.feedback.textContent = message;
    els.feedback.className = 'form-feedback is-error';
    els.feedback.hidden = false;
    els.feedback.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }

  function clearError() {
    els.feedback.hidden = true;
    els.feedback.textContent = '';
  }

  function revokePreviewUrls() {
    if (formState.coverPreviewUrl) {
      URL.revokeObjectURL(formState.coverPreviewUrl);
      formState.coverPreviewUrl = '';
    }
    formState.pagePreviewUrls.forEach((url) => URL.revokeObjectURL(url));
    formState.pagePreviewUrls = [];
  }

  function renderPagesPreview() {
    formState.pagePreviewUrls.forEach((url) => URL.revokeObjectURL(url));
    formState.pagePreviewUrls = [];
    els.pagesPreviewGrid.innerHTML = '';

    if (formState.pageFiles.length === 0) {
      els.pagesPreviewMeta.hidden = true;
      els.pagesPreviewGrid.hidden = true;
      return;
    }

    els.pagesPreviewMeta.hidden = false;
    els.pagesPreviewGrid.hidden = false;
    els.pagesCountText.textContent = `Đã chọn ${formState.pageFiles.length} trang truyện (sắp xếp theo thứ tự đọc)`;

    formState.pageFiles.forEach((file, idx) => {
      const url = URL.createObjectURL(file);
      formState.pagePreviewUrls.push(url);

      const card = document.createElement('div');
      card.className = 'page-thumb-card';

      const img = document.createElement('img');
      img.src = url;
      img.alt = `Trang ${idx + 1}: ${file.name}`;

      const bar = document.createElement('div');
      bar.className = 'page-thumb-bar';

      const label = document.createElement('span');
      label.textContent = `Trang ${idx + 1}`;

      const actions = document.createElement('div');
      actions.className = 'page-thumb-actions';

      if (idx > 0) {
        const upBtn = document.createElement('button');
        upBtn.type = 'button';
        upBtn.className = 'mini-icon-btn';
        upBtn.textContent = '←';
        upBtn.title = 'Đưa lên trước';
        upBtn.addEventListener('click', () => movePage(idx, idx - 1));
        actions.appendChild(upBtn);
      }

      if (idx < formState.pageFiles.length - 1) {
        const downBtn = document.createElement('button');
        downBtn.type = 'button';
        downBtn.className = 'mini-icon-btn';
        downBtn.textContent = '→';
        downBtn.title = 'Đưa xuống sau';
        downBtn.addEventListener('click', () => movePage(idx, idx + 1));
        actions.appendChild(downBtn);
      }

      const delBtn = document.createElement('button');
      delBtn.type = 'button';
      delBtn.className = 'mini-icon-btn mini-icon-btn-del';
      delBtn.textContent = '×';
      delBtn.title = 'Xóa trang này';
      delBtn.addEventListener('click', () => removePage(idx));
      actions.appendChild(delBtn);

      bar.appendChild(label);
      bar.appendChild(actions);
      card.appendChild(img);
      card.appendChild(bar);
      els.pagesPreviewGrid.appendChild(card);
    });
  }

  function movePage(fromIdx, toIdx) {
    const updated = formState.pageFiles.slice();
    const [moved] = updated.splice(fromIdx, 1);
    updated.splice(toIdx, 0, moved);
    formState.pageFiles = updated;
    renderPagesPreview();
  }

  function removePage(idx) {
    formState.pageFiles.splice(idx, 1);
    renderPagesPreview();
  }

  function updateEmptyQuestionsNote() {
    const cards = els.questionList.querySelectorAll('.question-builder-card');
    els.emptyQuestionsNote.hidden = cards.length > 0;
  }

  function createQuestionBuilder() {
    formState.questionCount += 1;
    const idx = formState.questionCount;

    const card = document.createElement('div');
    card.className = 'question-builder-card';
    card.dataset.builderId = String(idx);

    const suggestedPage = Math.max(1, Math.min(formState.pageFiles.length || 1, idx));

    card.innerHTML = `
      <div class="question-builder-top">
        <strong>Câu hỏi tương tác #${idx}</strong>
        <button type="button" class="btn-link-danger js-remove-question">Xóa câu hỏi</button>
      </div>
      <div class="form-grid">
        <div class="form-group">
          <label>Gắn vào số trang <span class="required">*</span></label>
          <input type="number" class="js-q-page" min="1" value="${suggestedPage}" required />
        </div>
        <div class="form-group">
          <label>Đáp án đúng <span class="required">*</span></label>
          <select class="js-q-correct" required>
            <option value="A">Đáp án A</option>
            <option value="B">Đáp án B</option>
            <option value="C">Đáp án C</option>
            <option value="D">Đáp án D</option>
          </select>
        </div>
        <div class="form-group form-group-full">
          <label>Nội dung câu hỏi tình huống <span class="required">*</span></label>
          <textarea class="js-q-text" rows="2" placeholder="Nhập tình huống thực tế liên quan đến trang truyện này..." required></textarea>
        </div>
        <div class="form-group">
          <label>Đáp án A <span class="required">*</span></label>
          <input type="text" class="js-q-opt-a" placeholder="Nội dung lựa chọn A" required />
        </div>
        <div class="form-group">
          <label>Đáp án B <span class="required">*</span></label>
          <input type="text" class="js-q-opt-b" placeholder="Nội dung lựa chọn B" required />
        </div>
        <div class="form-group">
          <label>Đáp án C <span class="required">*</span></label>
          <input type="text" class="js-q-opt-c" placeholder="Nội dung lựa chọn C" required />
        </div>
        <div class="form-group">
          <label>Đáp án D <span class="required">*</span></label>
          <input type="text" class="js-q-opt-d" placeholder="Nội dung lựa chọn D" required />
        </div>
        <div class="form-group form-group-full">
          <label>Đáp án &amp; Lời giải thích từ nhóm thực hiện dự án <span class="required">*</span></label>
          <textarea class="js-q-explanation" rows="2" placeholder="Giải thích kiến thức/kỹ năng để người đọc hiểu vì sao đáp án đó đúng..." required></textarea>
        </div>
      </div>
    `;

    card.querySelector('.js-remove-question').addEventListener('click', () => {
      card.remove();
      updateEmptyQuestionsNote();
    });

    els.questionList.appendChild(card);
    updateEmptyQuestionsNote();
  }

  function collectQuizzes(totalPages) {
    const cards = Array.from(els.questionList.querySelectorAll('.question-builder-card'));
    const quizzes = [];
    const usedPages = new Set();

    for (let i = 0; i < cards.length; i++) {
      const card = cards[i];
      const page = Number(card.querySelector('.js-q-page').value);
      const correct = card.querySelector('.js-q-correct').value;
      const question = card.querySelector('.js-q-text').value.trim();
      const optA = card.querySelector('.js-q-opt-a').value.trim();
      const optB = card.querySelector('.js-q-opt-b').value.trim();
      const optC = card.querySelector('.js-q-opt-c').value.trim();
      const optD = card.querySelector('.js-q-opt-d').value.trim();
      const explanation = card.querySelector('.js-q-explanation').value.trim();

      if (!Number.isInteger(page) || page < 1 || page > totalPages) {
        throw new Error(`Câu hỏi #${i + 1}: Số trang phải nằm trong khoảng từ 1 đến ${totalPages}.`);
      }

      if (usedPages.has(page)) {
        throw new Error(`Trang ${page} đang có hơn một câu hỏi. Mỗi trang chỉ nên gắn tối đa 1 câu hỏi tương tác.`);
      }
      usedPages.add(page);

      if (!question || !optA || !optB || !optC || !optD || !explanation) {
        throw new Error(`Câu hỏi ở Trang ${page}: Vui lòng điền đầy đủ nội dung câu hỏi, 4 đáp án A/B/C/D và lời giải thích.`);
      }

      quizzes.push({
        page,
        question,
        options: { A: optA, B: optB, C: optC, D: optD },
        correct,
        explanation
      });
    }

    return quizzes;
  }

  function resetForm() {
    els.form.reset();
    clearError();
    revokePreviewUrls();
    formState.coverFile = null;
    formState.pageFiles = [];
    formState.questionCount = 0;

    els.coverPreviewWrap.hidden = true;
    els.coverPreviewImg.removeAttribute('src');
    els.coverFileName.textContent = '';

    renderPagesPreview();
    els.questionList.querySelectorAll('.question-builder-card').forEach((card) => card.remove());
    updateEmptyQuestionsNote();
  }

  async function handleSubmit(event) {
    event.preventDefault();
    clearError();

    const title = els.titleInput.value.trim();
    const category = els.categoryInput.value;
    const author = els.authorInput.value.trim();
    const description = els.descInput.value.trim();

    if (!title) {
      showError('Vui lòng nhập Tên truyện.');
      els.titleInput.focus();
      return;
    }
    if (!category) {
      showError('Vui lòng chọn Thể loại truyện.');
      els.categoryInput.focus();
      return;
    }
    if (!author) {
      showError('Vui lòng nhập tên Tác giả.');
      els.authorInput.focus();
      return;
    }
    if (!description) {
      showError('Vui lòng nhập Mô tả ngắn cho truyện.');
      els.descInput.focus();
      return;
    }
    if (!formState.coverFile) {
      showError('Vui lòng tải lên 1 ảnh bìa truyện.');
      return;
    }
    if (formState.pageFiles.length === 0) {
      showError('Vui lòng tải lên ít nhất 1 ảnh trang nội dung truyện.');
      return;
    }

    let quizzes = [];
    try {
      quizzes = collectQuizzes(formState.pageFiles.length);
    } catch (err) {
      showError(err.message);
      return;
    }

    els.submitBtn.disabled = true;
    els.submitBtn.textContent = 'Đang lưu truyện...';

    try {
      const savedComic = await global.ComicStorage.saveComic({
        title,
        category,
        author,
        description,
        coverBlob: formState.coverFile,
        pageBlobs: formState.pageFiles,
        quizzes
      });

      resetForm();
      if (onPublishedCallback) {
        onPublishedCallback(savedComic);
      }
    } catch (err) {
      showError('Đã xảy ra lỗi khi lưu truyện vào trình duyệt. Vui lòng thử lại.');
      console.error(err);
    } finally {
      els.submitBtn.disabled = false;
      els.submitBtn.textContent = 'Đăng truyện ngay';
    }
  }

  function init(options) {
    onPublishedCallback = options && options.onPublished ? options.onPublished : null;
    onCancelCallback = options && options.onCancel ? options.onCancel : null;
    cacheElements();

    els.coverInput.addEventListener('change', (e) => {
      const file = e.target.files && e.target.files[0];
      if (!file) return;
      if (formState.coverPreviewUrl) {
        URL.revokeObjectURL(formState.coverPreviewUrl);
      }
      formState.coverFile = file;
      formState.coverPreviewUrl = URL.createObjectURL(file);
      els.coverPreviewImg.src = formState.coverPreviewUrl;
      els.coverFileName.textContent = file.name;
      els.coverPreviewWrap.hidden = false;
      clearError();
    });

    els.pagesInput.addEventListener('change', (e) => {
      const files = e.target.files;
      if (!files || files.length === 0) return;
      const sorted = global.ComicStorage.sortFilesNaturally(files);
      formState.pageFiles = formState.pageFiles.concat(sorted);
      els.pagesInput.value = '';
      renderPagesPreview();
      clearError();
    });

    els.clearPagesBtn.addEventListener('click', () => {
      formState.pageFiles = [];
      els.pagesInput.value = '';
      renderPagesPreview();
    });

    els.addQuestionBtn.addEventListener('click', createQuestionBuilder);
    els.resetBtn.addEventListener('click', resetForm);
    els.cancelBtn.addEventListener('click', () => {
      if (onCancelCallback) onCancelCallback();
    });
    els.form.addEventListener('submit', handleSubmit);
  }

  global.ComicPublisher = {
    init,
    resetForm
  };
})(window);
