/* =========================================================
   光影校园 · 共用数据层
   数据全部保存在浏览器 localStorage 中，仅用于静态演示。
   ========================================================= */
(function (global) {
  'use strict';

  var KEYS = {
    works: 'campus_film_works_v1',
    messages: 'campus_film_messages_v1',
    session: 'campus_film_admin_session'
  };

  var TYPES = ['短片', '纪录片', '动画', '微电影'];

  // 演示账号（仅前端的静态校验，不具备真实安全性）
  var ADMIN = { username: 'LHL', password: '123456' };

  var SEED_WORKS = [
    {
      id: 'w1',
      title: '窗外的夏天',
      type: '短片',
      summary: '高三最后一个夏天，两个同桌用一台旧 DV 记录下教室窗外的蝉鸣、晚自习和一场没有说出口的告别。十二分钟，讲完一段安静又滚烫的青春。',
      creator: '高三(2)班 · 林晓 等',
      cover: '🎬',
      createdAt: '2026-10-12T09:00:00'
    },
    {
      id: 'w2',
      title: '旧书店的午后',
      type: '纪录片',
      summary: '校门口那家开了二十年的旧书店，老板记得每一本被翻旧的书。镜头跟着一个普通的午后，记录下纸张、灰尘和慢慢流走的时间。',
      creator: '高二(5)班 · 张一凡',
      cover: '📖',
      createdAt: '2026-10-20T14:30:00'
    },
    {
      id: 'w3',
      title: '纸飞机',
      type: '动画',
      summary: '一只折得歪歪扭扭的纸飞机，从教学楼的窗口出发，飞过操场、食堂和整座校园。手绘逐帧动画，送给所有想把心事寄出去的人。',
      creator: '动漫社 · 陈屿 等',
      cover: '🎨',
      createdAt: '2026-11-01T10:15:00'
    },
    {
      id: 'w4',
      title: '回声',
      type: '微电影',
      summary: '一个不太会表达的高一学生，在广播站的值班时间里，通过一段匿名点歌慢慢被听见。故事关于孤独，也关于伸出去的那只手。',
      creator: '校园影视社 · 王可',
      cover: '🎧',
      createdAt: '2026-11-08T16:45:00'
    },
    {
      id: 'w5',
      title: '清晨六点的操场',
      type: '纪录片',
      summary: '当校园还没有醒来，田径队已经跑完了第一圈。纪录片跟拍校田径队一周，记录汗水、喘息和那些不被看见的坚持。',
      creator: '高一(3)班 · 赵启',
      cover: '🌅',
      createdAt: '2026-11-15T07:20:00'
    },
    {
      id: 'w6',
      title: '像素星球',
      type: '动画',
      summary: '在像素构成的小星球上，一个居民每天重复着相同的生活，直到某天捡到一颗会发光的种子。一部关于好奇心与改变的小动画。',
      creator: '数字媒体社 · 周小满',
      cover: '🎞️',
      createdAt: '2026-11-24T19:10:00'
    }
  ];

  var SEED_MESSAGES = [
    {
      id: 'm1',
      workId: 'w1',
      content: '最后一个镜头里，黑板上的倒计时被擦掉的那一下，突然就想起自己的高三。',
      createdAt: '2026-11-02T20:15:00',
      viewed: true
    },
    {
      id: 'm2',
      workId: 'w1',
      content: 'DV 的画质反而很有夏天的感觉，配乐也很克制，没有煽情过头。',
      createdAt: '2026-11-05T12:40:00',
      viewed: false
    },
    {
      id: 'm3',
      workId: 'w1',
      content: '十二分钟一点都不觉得长，结尾留白很棒，看完安静了好一会儿。',
      createdAt: '2026-11-09T21:08:00',
      viewed: false
    },
    {
      id: 'm4',
      workId: 'w3',
      content: '手绘的纸飞机飞过教学楼那一段太治愈了，想知道是用什么软件做的。',
      createdAt: '2026-11-11T18:30:00',
      viewed: false
    },
    {
      id: 'm5',
      workId: 'w4',
      content: '看到主角在天台戴上耳机那场戏，情绪一下被击中了，很喜欢这种不直说的表达。',
      createdAt: '2026-11-16T22:05:00',
      viewed: true
    },
    {
      id: 'm6',
      workId: 'w5',
      content: '清晨的操场原来这么安静，镜头很温柔，让我第一次注意到田径队同学。',
      createdAt: '2026-11-20T07:20:00',
      viewed: false
    }
  ];

  /* ---------- 基础读写 ---------- */

  function readJSON(key, fallback) {
    try {
      var raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch (err) {
      console.warn('读取本地数据失败：', err);
      return fallback;
    }
  }

  function writeJSON(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
      return true;
    } catch (err) {
      console.warn('写入本地数据失败：', err);
      return false;
    }
  }

  function uid(prefix) {
    return prefix + Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
  }

  /* ---------- 数据操作 ---------- */

  var Store = {
    KEYS: KEYS,
    TYPES: TYPES,
    ADMIN: ADMIN,

    init: function () {
      if (localStorage.getItem(KEYS.works) === null) {
        writeJSON(KEYS.works, SEED_WORKS);
      }
      if (localStorage.getItem(KEYS.messages) === null) {
        writeJSON(KEYS.messages, SEED_MESSAGES);
      }
    },

    getWorks: function () {
      return readJSON(KEYS.works, []);
    },

    saveWorks: function (works) {
      return writeJSON(KEYS.works, works);
    },

    getMessages: function () {
      return readJSON(KEYS.messages, []);
    },

    saveMessages: function (messages) {
      writeJSON(KEYS.messages, messages);
    },

    getWork: function (id) {
      return this.getWorks().find(function (work) {
        return work.id === id;
      }) || null;
    },

    addWork: function (data) {
      var works = this.getWorks();
      var work = {
        id: uid('w'),
        title: data.title,
        type: data.type,
        summary: data.summary,
        creator: data.creator,
        cover: data.cover,
        createdAt: new Date().toISOString()
      };
      works.unshift(work);
      var saved = this.saveWorks(works);
      return saved ? work : null;
    },

    deleteWork: function (id) {
      this.saveWorks(this.getWorks().filter(function (work) {
        return work.id !== id;
      }));
      this.saveMessages(this.getMessages().filter(function (msg) {
        return msg.workId !== id;
      }));
    },

    clearMessages: function (workId) {
      this.saveMessages(this.getMessages().filter(function (msg) {
        return msg.workId !== workId;
      }));
    },

    addMessage: function (workId, content) {
      var messages = this.getMessages();
      var msg = {
        id: uid('m'),
        workId: workId,
        content: String(content).trim(),
        createdAt: new Date().toISOString(),
        viewed: false
      };
      messages.push(msg);
      this.saveMessages(messages);
      return msg;
    },

    countMessages: function (workId) {
      return this.getMessages().filter(function (msg) {
        return msg.workId === workId;
      }).length;
    },

    countUnviewed: function () {
      return this.getMessages().filter(function (msg) {
        return !msg.viewed;
      }).length;
    },

    setMessageViewed: function (id, viewed) {
      var messages = this.getMessages();
      var target = null;
      messages.forEach(function (msg) {
        if (msg.id === id) {
          msg.viewed = viewed;
          target = msg;
        }
      });
      if (target) this.saveMessages(messages);
      return target;
    },

    getMessagesByWork: function (workId) {
      return this.getMessages()
        .filter(function (msg) {
          return msg.workId === workId;
        })
        .sort(function (a, b) {
          return new Date(b.createdAt) - new Date(a.createdAt);
        });
    },

    /* ---------- 登录状态（仅当前浏览器会话） ---------- */

    isLoggedIn: function () {
      try {
        return sessionStorage.getItem(KEYS.session) === '1';
      } catch (err) {
        return false;
      }
    },

    login: function (username, password) {
      if (String(username).trim() === ADMIN.username && String(password) === ADMIN.password) {
        try {
          sessionStorage.setItem(KEYS.session, '1');
        } catch (err) {
          console.warn('无法保存登录状态：', err);
        }
        return true;
      }
      return false;
    },

    logout: function () {
      try {
        sessionStorage.removeItem(KEYS.session);
      } catch (err) {
        console.warn('退出登录失败：', err);
      }
    }
  };

  /* ---------- 通用工具 ---------- */

  function escapeHTML(value) {
    return String(value === null || value === undefined ? '' : value).replace(/[&<>"']/g, function (ch) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch];
    });
  }

  function formatDateTime(iso) {
    var date = new Date(iso);
    if (isNaN(date.getTime())) return String(iso || '');
    function pad(n) {
      return String(n).padStart(2, '0');
    }
    return date.getFullYear() + '-' + pad(date.getMonth() + 1) + '-' + pad(date.getDate()) +
      ' ' + pad(date.getHours()) + ':' + pad(date.getMinutes());
  }

  function isImageCover(cover) {
    return /^(https?:\/\/|data:image\/)/i.test(String(cover || '').trim());
  }

  // 封面既支持图片链接，也支持 Emoji / 文字图标
  function coverHTML(work, toneIndex) {
    var tone = 'tone-' + ((Math.abs(Number(toneIndex) || 0) % 6) + 1);
    var cover = String(work.cover || '').trim();
    if (isImageCover(cover)) {
      return '<div class="cover ' + tone + '">' +
        '<img src="' + escapeHTML(cover) + '" alt="' + escapeHTML(work.title) + ' 封面" loading="lazy">' +
        '</div>';
    }
    return '<div class="cover ' + tone + '">' +
      '<span class="cover-emoji" aria-hidden="true">' + escapeHTML(cover || '🎞️') + '</span>' +
      '</div>';
  }

  // 当封面图片链接失效时，自动回退为默认图标
  function bindCoverFallback() {
    document.addEventListener('error', function (event) {
      var img = event.target;
      if (img && img.tagName === 'IMG' && img.closest && img.closest('.cover')) {
        var cover = img.closest('.cover');
        cover.innerHTML = '<span class="cover-emoji" aria-hidden="true">🎞️</span>';
      }
    }, true);
  }

  global.Store = Store;
  global.UI = {
    escapeHTML: escapeHTML,
    formatDateTime: formatDateTime,
    coverHTML: coverHTML,
    bindCoverFallback: bindCoverFallback
  };
})(window);
