/* =========================================================
   光影校园 · 前台逻辑
   ========================================================= */
(function () {
  'use strict';

  Store.init();
  UI.bindCoverFallback();

  var grid = document.getElementById('workGrid');
  var worksEmpty = document.getElementById('worksEmpty');
  var filterBar = document.getElementById('filterBar');
  var modal = document.getElementById('workModal');
  var modalBody = document.getElementById('modalBody');
  var modalClose = document.getElementById('modalClose');
  var statWorks = document.getElementById('statWorks');
  var statMessages = document.getElementById('statMessages');

  var currentFilter = '全部';
  var currentWorkId = null;
  var feedbackTimer = null;

  function workToneIndex(workId) {
    var index = Store.getWorks().findIndex(function (work) {
      return work.id === workId;
    });
    return index < 0 ? 0 : index;
  }

  function renderStats() {
    statWorks.textContent = Store.getWorks().length;
    statMessages.textContent = Store.getMessages().length;
  }

  function cardMarkup(work) {
    var count = Store.countMessages(work.id);
    return '' +
      '<article class="work-card">' +
        UI.coverHTML(work, workToneIndex(work.id)) +
        '<div class="card-body">' +
          '<div class="card-top">' +
            '<span class="type-tag">' + UI.escapeHTML(work.type) + '</span>' +
            '<span class="msg-count">留言 ' + count + ' 条</span>' +
          '</div>' +
          '<h3>' + UI.escapeHTML(work.title) + '</h3>' +
          '<p class="creator">' + UI.escapeHTML(work.creator || '主创信息待补充') + '</p>' +
          '<p class="summary">' + UI.escapeHTML(work.summary || '暂无作品简介。') + '</p>' +
          '<button class="btn btn-primary" type="button" data-action="open" data-id="' + work.id + '">查看详情 / 留言</button>' +
        '</div>' +
      '</article>';
  }

  function renderWorks() {
    var allWorks = Store.getWorks();
    var list = currentFilter === '全部' ? allWorks : allWorks.filter(function (work) {
      return work.type === currentFilter;
    });

    grid.innerHTML = list.map(cardMarkup).join('');
    worksEmpty.hidden = list.length > 0;
  }

  function renderComments() {
    if (!currentWorkId) return;

    var listEl = document.getElementById('commentList');
    var countEl = document.getElementById('modalCount');
    if (!listEl || !countEl) return;

    var messages = Store.getMessagesByWork(currentWorkId);
    countEl.textContent = messages.length + ' 条';

    if (messages.length === 0) {
      listEl.innerHTML = '<li class="comment-empty">还没有留言，来写下第一条观后感吧。</li>';
      return;
    }

    listEl.innerHTML = messages.map(function (msg) {
      return '' +
        '<li class="comment-item">' +
          '<div class="comment-meta">' +
            '<span>观众留言</span>' +
            '<time>' + UI.formatDateTime(msg.createdAt) + '</time>' +
          '</div>' +
          '<p>' + UI.escapeHTML(msg.content) + '</p>' +
        '</li>';
    }).join('');
  }

  function openWork(workId) {
    var work = Store.getWork(workId);
    if (!work) return;

    currentWorkId = workId;

    modalBody.innerHTML = '' +
      UI.coverHTML(work, workToneIndex(work.id)) +
      '<div class="modal-body">' +
        '<div class="modal-meta-row">' +
          '<span class="type-tag">' + UI.escapeHTML(work.type) + '</span>' +
          '<span class="muted">' + UI.escapeHTML(work.creator || '主创信息待补充') + '</span>' +
        '</div>' +
        '<h2 id="modalTitle">' + UI.escapeHTML(work.title) + '</h2>' +
        '<p class="modal-summary">' + UI.escapeHTML(work.summary || '暂无作品简介。') + '</p>' +
        '<div class="comment-head">' +
          '<h3>留言与观后感</h3>' +
          '<span class="msg-count" id="modalCount">0 条</span>' +
        '</div>' +
        '<ul class="comment-list" id="commentList"></ul>' +
        '<form class="comment-form" id="commentForm">' +
          '<label for="commentInput">写下你的观后感</label>' +
          '<textarea id="commentInput" name="comment" rows="4" maxlength="300" required ' +
            'placeholder="这部作品哪里打动了你？"></textarea>' +
          '<div class="form-foot">' +
            '<span class="hint">留言将保存在当前浏览器本地</span>' +
            '<button class="btn btn-primary" type="submit">提交留言</button>' +
          '</div>' +
          '<p class="form-feedback" id="commentFeedback" hidden>留言已提交，感谢你的分享。</p>' +
        '</form>' +
      '</div>';

    renderComments();
    modal.hidden = false;
    document.body.classList.add('modal-open');
    modalClose.focus();
  }

  function closeModal() {
    modal.hidden = true;
    modalBody.innerHTML = '';
    currentWorkId = null;
    document.body.classList.remove('modal-open');
    clearTimeout(feedbackTimer);
  }

  /* ---------- 事件 ---------- */

  filterBar.addEventListener('click', function (event) {
    var btn = event.target.closest('.filter-btn');
    if (!btn) return;

    currentFilter = btn.getAttribute('data-type');
    Array.prototype.forEach.call(filterBar.children, function (item) {
      item.classList.toggle('active', item === btn);
    });
    renderWorks();
  });

  grid.addEventListener('click', function (event) {
    var btn = event.target.closest('[data-action="open"]');
    if (!btn) return;
    openWork(btn.getAttribute('data-id'));
  });

  modal.addEventListener('click', function (event) {
    if (event.target.closest('[data-close]') || event.target === modal) {
      closeModal();
    }
  });

  modalClose.addEventListener('click', closeModal);

  document.addEventListener('keydown', function (event) {
    if (event.key === 'Escape' && !modal.hidden) closeModal();
  });

  modalBody.addEventListener('submit', function (event) {
    if (!event.target.matches('#commentForm')) return;
    event.preventDefault();

    if (!currentWorkId || !Store.getWork(currentWorkId)) {
      closeModal();
      return;
    }

    var input = document.getElementById('commentInput');
    var content = input.value.trim();
    if (!content) return;

    Store.addMessage(currentWorkId, content);
    input.value = '';

    renderComments();
    renderWorks();
    renderStats();

    var feedback = document.getElementById('commentFeedback');
    feedback.hidden = false;
    clearTimeout(feedbackTimer);
    feedbackTimer = setTimeout(function () {
      feedback.hidden = true;
    }, 3000);
  });

  // 多标签页 / 多窗口之间同步数据
  window.addEventListener('storage', function (event) {
    if (event.key !== Store.KEYS.works && event.key !== Store.KEYS.messages) return;

    if (currentWorkId && !Store.getWork(currentWorkId)) {
      closeModal();
    }
    renderStats();
    renderWorks();
    renderComments();
  });

  renderStats();
  renderWorks();
})();
