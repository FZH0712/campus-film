/* =========================================================
   光影校园 · 后台逻辑
   ========================================================= */
(function () {
  'use strict';

  Store.init();
  UI.bindCoverFallback();

  var esc = UI.escapeHTML;

  var loginView = document.getElementById('loginView');
  var dashboardView = document.getElementById('dashboardView');
  var logoutBtn = document.getElementById('logoutBtn');
  var loginForm = document.getElementById('loginForm');
  var usernameInput = document.getElementById('username');
  var passwordInput = document.getElementById('password');
  var loginError = document.getElementById('loginError');

  var adminStatWorks = document.getElementById('adminStatWorks');
  var adminStatMessages = document.getElementById('adminStatMessages');
  var adminStatUnviewed = document.getElementById('adminStatUnviewed');

  var tabs = document.querySelectorAll('.tab');
  var tabWorks = document.getElementById('tabWorks');
  var tabMessages = document.getElementById('tabMessages');

  var worksTable = document.getElementById('worksTable');
  var worksTableWrap = document.getElementById('worksTableWrap');
  var adminWorksEmpty = document.getElementById('adminWorksEmpty');
  var messagesTable = document.getElementById('messagesTable');
  var messagesTableWrap = document.getElementById('messagesTableWrap');
  var adminMessagesEmpty = document.getElementById('adminMessagesEmpty');
  var msgFilter = document.getElementById('msgFilter');

  var workFormModal = document.getElementById('workFormModal');
  var workForm = document.getElementById('workForm');
  var workFormClose = document.getElementById('workFormClose');
  var openWorkFormBtn = document.getElementById('openWorkFormBtn');
  var workTitle = document.getElementById('workTitle');
  var workType = document.getElementById('workType');
  var workCreator = document.getElementById('workCreator');
  var workCover = document.getElementById('workCover');
  var workSummary = document.getElementById('workSummary');
  var workCoverFile = document.getElementById('workCoverFile');
  var coverPreviewImg = document.getElementById('coverPreviewImg');
  var coverPlaceholder = document.getElementById('coverPlaceholder');
  var pickCoverBtn = document.getElementById('pickCoverBtn');
  var clearCoverBtn = document.getElementById('clearCoverBtn');

  var coverDataURL = '';

  /* ---------- 视图切换 ---------- */

  function showLogin() {
    loginView.hidden = false;
    dashboardView.hidden = true;
    logoutBtn.hidden = true;
    loginForm.reset();
    loginError.hidden = true;
  }

  function showDashboard() {
    loginView.hidden = true;
    dashboardView.hidden = false;
    logoutBtn.hidden = false;
    renderAll();
  }

  /* ---------- 渲染 ---------- */

  function renderStats() {
    adminStatWorks.textContent = Store.getWorks().length;
    adminStatMessages.textContent = Store.getMessages().length;
    adminStatUnviewed.textContent = Store.countUnviewed();
  }

  function renderWorksTable() {
    var works = Store.getWorks();
    var tbody = worksTable.querySelector('tbody');

    tbody.innerHTML = works.map(function (work) {
      return '' +
        '<tr>' +
          '<td data-label="作品">' +
            '<div class="cell-main">' +
              '<div class="cell-title">' + esc(work.title) + '</div>' +
              '<div class="cell-sub">' + esc(work.creator || '主创信息待补充') + '</div>' +
            '</div>' +
          '</td>' +
          '<td data-label="类型"><span class="type-tag">' + esc(work.type) + '</span></td>' +
          '<td data-label="留言数量"><span class="count-pill">' + Store.countMessages(work.id) + '</span></td>' +
          '<td data-label="操作" class="cell-actions">' +
            '<button class="btn btn-sm btn-ghost" type="button" data-action="clear" data-id="' + work.id + '">清零留言</button>' +
            '<button class="btn btn-sm btn-danger-ghost" type="button" data-action="delete" data-id="' + work.id + '">删除作品</button>' +
          '</td>' +
        '</tr>';
    }).join('');

    worksTableWrap.hidden = works.length === 0;
    adminWorksEmpty.hidden = works.length > 0;
  }

  function renderMessagesTable() {
    var works = Store.getWorks();
    var workMap = {};
    works.forEach(function (work) {
      workMap[work.id] = work;
    });

    var filter = msgFilter.value;
    var messages = Store.getMessages()
      .slice()
      .sort(function (a, b) {
        return new Date(b.createdAt) - new Date(a.createdAt);
      })
      .filter(function (msg) {
        if (filter === 'viewed') return !!msg.viewed;
        if (filter === 'unviewed') return !msg.viewed;
        return true;
      });

    var tbody = messagesTable.querySelector('tbody');
    tbody.innerHTML = messages.map(function (msg) {
      var work = workMap[msg.workId];
      return '' +
        '<tr>' +
          '<td data-label="所属作品">' +
            '<div class="cell-main">' +
              '<div class="cell-title">' + esc(work ? work.title : '作品已删除') + '</div>' +
              '<div class="cell-sub">' + esc(work ? work.type : '') + '</div>' +
            '</div>' +
          '</td>' +
          '<td data-label="留言内容"><p class="msg-content">' + esc(msg.content) + '</p></td>' +
          '<td data-label="提交时间"><time>' + UI.formatDateTime(msg.createdAt) + '</time></td>' +
          '<td data-label="状态">' +
            '<div class="cell-main cell-status">' +
              '<span class="badge ' + (msg.viewed ? 'badge-viewed' : 'badge-unviewed') + '">' +
                (msg.viewed ? '已查看' : '未查看') +
              '</span>' +
              '<button class="btn btn-sm btn-ghost" type="button" data-action="toggle-view" ' +
                'data-id="' + msg.id + '" data-viewed="' + (msg.viewed ? '1' : '0') + '">' +
                (msg.viewed ? '标为未查看' : '标为已查看') +
              '</button>' +
            '</div>' +
          '</td>' +
        '</tr>';
    }).join('');

    messagesTableWrap.hidden = messages.length === 0;
    adminMessagesEmpty.hidden = messages.length > 0;
  }

  function renderAll() {
    renderStats();
    renderWorksTable();
    renderMessagesTable();
  }

  /* ---------- 标签页 ---------- */

  function switchTab(name) {
    Array.prototype.forEach.call(tabs, function (tab) {
      var isActive = tab.getAttribute('data-tab') === name;
      tab.classList.toggle('active', isActive);
      tab.setAttribute('aria-selected', isActive ? 'true' : 'false');
    });
    tabWorks.hidden = name !== 'works';
    tabMessages.hidden = name !== 'messages';
  }

  Array.prototype.forEach.call(tabs, function (tab) {
    tab.addEventListener('click', function () {
      switchTab(tab.getAttribute('data-tab'));
    });
  });

  /* ---------- 登录 / 退出 ---------- */

  loginForm.addEventListener('submit', function (event) {
    event.preventDefault();

    if (Store.login(usernameInput.value, passwordInput.value)) {
      loginError.hidden = true;
      showDashboard();
      switchTab('works');
    } else {
      loginError.hidden = false;
      passwordInput.select();
    }
  });

  logoutBtn.addEventListener('click', function () {
    Store.logout();
    showLogin();
    usernameInput.focus();
  });

  /* ---------- 作品操作 ---------- */

  worksTable.addEventListener('click', function (event) {
    var btn = event.target.closest('button[data-action]');
    if (!btn) return;

    var id = btn.getAttribute('data-id');
    var work = Store.getWork(id);
    if (!work) return;

    if (btn.getAttribute('data-action') === 'delete') {
      var okDelete = window.confirm('确定删除《' + work.title + '》吗？该作品下的全部留言也会一并删除。');
      if (okDelete) {
        Store.deleteWork(id);
        renderAll();
      }
    }

    if (btn.getAttribute('data-action') === 'clear') {
      var count = Store.countMessages(id);
      if (count === 0) {
        window.alert('该作品当前没有留言。');
        return;
      }
      var okClear = window.confirm('确定将《' + work.title + '》的 ' + count + ' 条留言全部清零吗？此操作不可恢复。');
      if (okClear) {
        Store.clearMessages(id);
        renderAll();
      }
    }
  });

  /* ---------- 留言操作 ---------- */

  messagesTable.addEventListener('click', function (event) {
    var btn = event.target.closest('button[data-action="toggle-view"]');
    if (!btn) return;

    var viewed = btn.getAttribute('data-viewed') === '1';
    Store.setMessageViewed(btn.getAttribute('data-id'), !viewed);
    renderAll();
  });

  msgFilter.addEventListener('change', renderMessagesTable);

  /* ---------- 新增作品弹窗 ---------- */

  function resetCoverPicker() {
    coverDataURL = '';
    coverPreviewImg.hidden = true;
    coverPreviewImg.removeAttribute('src');
    coverPlaceholder.hidden = false;
    clearCoverBtn.hidden = true;
    workCoverFile.value = '';
  }

  function showCoverPreview(dataUrl) {
    coverDataURL = dataUrl;
    coverPreviewImg.src = dataUrl;
    coverPreviewImg.hidden = false;
    coverPlaceholder.hidden = true;
    clearCoverBtn.hidden = false;
  }

  // 读取本机图片，压缩后转为 data URL，避免占用过多 localStorage 空间
  function readCoverFile(file) {
    if (!file) return;

    if (!/^image\//.test(file.type)) {
      window.alert('请选择图片文件。');
      return;
    }
    if (file.size > 10 * 1024 * 1024) {
      window.alert('图片不能超过 10MB，请先压缩后再选择。');
      return;
    }

    var reader = new FileReader();
    reader.onload = function () {
      var img = new Image();
      img.onload = function () {
        var maxSize = 1000;
        var width = img.naturalWidth || img.width;
        var height = img.naturalHeight || img.height;
        var scale = Math.min(1, maxSize / Math.max(width, height));

        var canvas = document.createElement('canvas');
        canvas.width = Math.max(1, Math.round(width * scale));
        canvas.height = Math.max(1, Math.round(height * scale));

        var ctx = canvas.getContext('2d');
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);

        showCoverPreview(canvas.toDataURL('image/jpeg', 0.82));
        workCover.value = '';
      };
      img.onerror = function () {
        window.alert('图片读取失败，请换一张图片试试。');
      };
      img.src = reader.result;
    };
    reader.onerror = function () {
      window.alert('图片读取失败，请重试。');
    };
    reader.readAsDataURL(file);
  }

  function openWorkForm() {
    workForm.reset();
    resetCoverPicker();
    workFormModal.hidden = false;
    document.body.classList.add('modal-open');
    workTitle.focus();
  }

  function closeWorkForm() {
    workFormModal.hidden = true;
    document.body.classList.remove('modal-open');
    openWorkFormBtn.focus();
  }

  openWorkFormBtn.addEventListener('click', openWorkForm);
  workFormClose.addEventListener('click', closeWorkForm);

  pickCoverBtn.addEventListener('click', function () {
    workCoverFile.click();
  });

  workCoverFile.addEventListener('change', function () {
    readCoverFile(workCoverFile.files[0]);
  });

  clearCoverBtn.addEventListener('click', resetCoverPicker);

  // 手动填写链接或图标时，优先使用手动内容
  workCover.addEventListener('input', function () {
    if (!workCover.value.trim() || !coverDataURL) return;
    coverDataURL = '';
    coverPreviewImg.hidden = true;
    coverPreviewImg.removeAttribute('src');
    coverPlaceholder.hidden = false;
    clearCoverBtn.hidden = true;
    workCoverFile.value = '';
  });

  workFormModal.addEventListener('click', function (event) {
    if (event.target.closest('[data-close-form]')) closeWorkForm();
  });

  document.addEventListener('keydown', function (event) {
    if (event.key === 'Escape' && !workFormModal.hidden) closeWorkForm();
  });

  workForm.addEventListener('submit', function (event) {
    event.preventDefault();

    var title = workTitle.value.trim();
    var summary = workSummary.value.trim();
    if (!title || !summary) return;

    var added = Store.addWork({
      title: title,
      type: workType.value,
      summary: summary,
      creator: workCreator.value.trim() || '主创信息待补充',
      cover: coverDataURL || workCover.value.trim() || '🎞️'
    });

    if (!added) {
      window.alert('保存失败：浏览器本地存储空间可能不足，请删除部分作品或换一张更小的图片。');
      return;
    }

    closeWorkForm();
    switchTab('works');
    renderAll();
  });

  /* ---------- 跨标签页同步 ---------- */

  window.addEventListener('storage', function (event) {
    if (event.key === Store.KEYS.works || event.key === Store.KEYS.messages) {
      if (!dashboardView.hidden) renderAll();
    }
  });

  /* ---------- 初始化 ---------- */

  if (Store.isLoggedIn()) {
    showDashboard();
  } else {
    showLogin();
  }
})();
