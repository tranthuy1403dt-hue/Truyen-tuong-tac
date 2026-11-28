(function (global) {
  'use strict';

  const DB_NAME = 'InteractiveComicReaderDB';
  const DB_VERSION = 1;
  const STORE_NAME = 'comics';

  let memoryFallback = [];

  function openDatabase() {
    return new Promise((resolve, reject) => {
      if (!('indexedDB' in global)) {
        reject(new Error('Trình duyệt không hỗ trợ IndexedDB.'));
        return;
      }

      const request = global.indexedDB.open(DB_NAME, DB_VERSION);

      request.onupgradeneeded = function (event) {
        const db = event.target.result;
        if (!db.objectStoreNames.contains(STORE_NAME)) {
          db.createObjectStore(STORE_NAME, { keyPath: 'id' });
        }
      };

      request.onsuccess = function (event) {
        resolve(event.target.result);
      };

      request.onerror = function () {
        reject(request.error || new Error('Không thể mở cơ sở dữ liệu IndexedDB.'));
      };
    });
  }

  function hydrateComicRecord(record) {
    const coverUrl = record.coverBlob
      ? URL.createObjectURL(record.coverBlob)
      : record.coverUrl || '';

    const pageUrls = Array.isArray(record.pageBlobs)
      ? record.pageBlobs.map((blob) => URL.createObjectURL(blob))
      : record.pageUrls || [];

    return {
      id: record.id,
      title: record.title,
      category: record.category,
      author: record.author,
      description: record.description,
      coverUrl: coverUrl,
      pageUrls: pageUrls,
      quizzes: Array.isArray(record.quizzes) ? record.quizzes : [],
      createdAt: record.createdAt || 0,
      isBuiltIn: false
    };
  }

  function revokeComicObjectUrls(comic) {
    if (!comic || comic.isBuiltIn) return;
    if (comic.coverUrl && comic.coverUrl.startsWith('blob:')) {
      URL.revokeObjectURL(comic.coverUrl);
    }
    if (Array.isArray(comic.pageUrls)) {
      comic.pageUrls.forEach((url) => {
        if (url && url.startsWith('blob:')) {
          URL.revokeObjectURL(url);
        }
      });
    }
  }

  async function getUserComics() {
    try {
      const db = await openDatabase();
      return await new Promise((resolve, reject) => {
        const tx = db.transaction(STORE_NAME, 'readonly');
        const store = tx.objectStore(STORE_NAME);
        const req = store.getAll();

        req.onsuccess = function () {
          const rows = Array.isArray(req.result) ? req.result : [];
          rows.sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
          resolve(rows.map(hydrateComicRecord));
        };

        req.onerror = function () {
          reject(req.error || new Error('Lỗi đọc danh sách truyện từ IndexedDB.'));
        };
      });
    } catch (err) {
      console.warn('Sử dụng bộ nhớ tạm cho truyện mới:', err);
      return memoryFallback.map(hydrateComicRecord);
    }
  }

  async function saveComic(comicPayload) {
    const record = {
      id: comicPayload.id || 'comic-' + Date.now() + '-' + Math.random().toString(36).slice(2, 7),
      title: comicPayload.title.trim(),
      category: comicPayload.category,
      author: comicPayload.author.trim(),
      description: comicPayload.description.trim(),
      coverBlob: comicPayload.coverBlob,
      pageBlobs: comicPayload.pageBlobs,
      quizzes: comicPayload.quizzes || [],
      createdAt: Date.now()
    };

    try {
      const db = await openDatabase();
      await new Promise((resolve, reject) => {
        const tx = db.transaction(STORE_NAME, 'readwrite');
        const store = tx.objectStore(STORE_NAME);
        const req = store.put(record);

        req.onsuccess = function () {
          resolve();
        };
        req.onerror = function () {
          reject(req.error || new Error('Không thể lưu truyện vào IndexedDB.'));
        };
      });
    } catch (err) {
      console.warn('Lưu vào bộ nhớ tạm vì IndexedDB không khả dụng:', err);
      memoryFallback.unshift(record);
    }

    return hydrateComicRecord(record);
  }

  async function deleteComic(comicId) {
    try {
      const db = await openDatabase();
      await new Promise((resolve, reject) => {
        const tx = db.transaction(STORE_NAME, 'readwrite');
        const store = tx.objectStore(STORE_NAME);
        const req = store.delete(comicId);
        req.onsuccess = function () {
          resolve();
        };
        req.onerror = function () {
          reject(req.error);
        };
      });
    } catch (err) {
      memoryFallback = memoryFallback.filter((item) => item.id !== comicId);
    }
  }

  const naturalCollator = new Intl.Collator('vi', {
    numeric: true,
    sensitivity: 'base'
  });

  function sortFilesNaturally(files) {
    return Array.from(files).sort((a, b) => naturalCollator.compare(a.name, b.name));
  }

  global.ComicStorage = {
    getUserComics,
    saveComic,
    deleteComic,
    revokeComicObjectUrls,
    sortFilesNaturally
  };
})(window);
