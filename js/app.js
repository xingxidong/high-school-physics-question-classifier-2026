/**
 * 高中物理试题分类系统：登录、试题列表（分类筛选）、试题篮、组卷输出、Word 粘贴
 */
(function () {
  'use strict';

  var STORAGE_KEY = 'physics_questions';
  var VIEW_MODE_KEY = 'physics_questions_view_mode';
  var CUSTOM_CATEGORIES_KEY = 'physics_custom_categories';
  var OPTIONS_CATEGORY = [];
  var OPTIONS_TYPE = ['单选题', '多选题', '填空题', '实验题', '解答题'];
  var OPTIONS_DIFFICULTY = ['一星', '二星', '三星', '四星', '五星'];
  var loginLayer = document.getElementById('loginLayer');
  var appLayer = document.getElementById('appLayer');
  var loginForm = document.getElementById('loginForm');
  var loginUser = document.getElementById('loginUser');
  var loginPass = document.getElementById('loginPass');
  var userName = document.getElementById('userName');
  var btnLogout = document.getElementById('btnLogout');
  var viewList = document.getElementById('viewList');
  var viewBasket = document.getElementById('viewBasket');
  var viewWord = document.getElementById('viewWord');
  var questionList = document.getElementById('questionList');
  var basketList = document.getElementById('basketList');
  var resultCountEl = document.getElementById('resultCount');
  var basketCountEl = document.getElementById('basketCount');
  var basketResultCount = document.getElementById('basketResultCount');
  var filterCategory = document.getElementById('filterCategory') || document.getElementById('sidebarCategoryL1');
  var filterType = document.getElementById('filterType') || document.getElementById('sidebarType');
  var filterDifficulty = document.getElementById('filterDifficulty') || document.getElementById('sidebarDifficulty');
  var searchInput = document.getElementById('searchInput');
  var sidebarCategoryL1 = document.getElementById('sidebarCategoryL1');
  var sidebarCategoryL2 = document.getElementById('sidebarCategoryL2');
  var sidebarCategoryL3 = document.getElementById('sidebarCategoryL3');
  var sidebarCategoryL4 = document.getElementById('sidebarCategoryL4');
  var sidebarType = document.getElementById('sidebarType');
  var sidebarDifficulty = document.getElementById('sidebarDifficulty');
  var btnResetFilter = document.getElementById('btnResetFilter');
  var btnManageCategories = document.getElementById('btnManageCategories');
  var emptyState = document.getElementById('emptyState');
  var btnViewGrid = document.getElementById('btnViewGrid');
  var btnViewList = document.getElementById('btnViewList');
  var checkAll = document.getElementById('checkAll');
  var btnAddToBasket = document.getElementById('btnAddToBasket');
  var btnAdd = document.getElementById('btnAdd');
  var btnFromWord = document.getElementById('btnFromWord');
  var btnExportPaper = document.getElementById('btnExportPaper');
  var btnExportWord = document.getElementById('btnExportWord');
  var btnClearBasket = document.getElementById('btnClearBasket');
  var btnBatchDelete = document.getElementById('btnBatchDelete');
  var formulaLatex = document.getElementById('formulaLatex');
  var formulaPreview = document.getElementById('formulaPreview');
  var formulaInsertContent = document.getElementById('formulaInsertContent');
  var formulaInsertAnswer = document.getElementById('formulaInsertAnswer');
  var formulaInsertThenClose = document.getElementById('formulaInsertThenClose');
  var toastEl = document.getElementById('toast');
  var saveRecovery = document.getElementById('saveRecovery');
  var saveRecoveryText = document.getElementById('saveRecoveryText');
  var bankOperationInProgress = false;
  var unsavedQuestions = null;
  var modalOverlay = document.getElementById('modalOverlay');
  var modalTitle = document.getElementById('modalTitle');
  var modalClose = document.getElementById('modalClose');
  var btnCancel = document.getElementById('btnCancel');
  var form = document.getElementById('questionForm');
  var editIdEl = document.getElementById('editId');
  var qCategoryL1 = document.getElementById('qCategoryL1');
  var qCategoryL2 = document.getElementById('qCategoryL2');
  var qCategoryL3 = document.getElementById('qCategoryL3');
  var qCategoryL4 = document.getElementById('qCategoryL4');
  var qType = document.getElementById('qType');
  var qDifficulty = document.getElementById('qDifficulty');
  var qTags = document.getElementById('qTags');
  var qContentHtml = document.getElementById('qContentHtml');
  var qAnswerHtml = document.getElementById('qAnswerHtml');
  var formulaEditorPopover = document.getElementById('formulaEditorPopover');
  var formulaPopoverClose = document.getElementById('formulaPopoverClose');
  var formulaOcrZone = document.getElementById('formulaOcrZone');
  var formulaOcrPreview = document.getElementById('formulaOcrPreview');
  var formulaOcrInsertContent = document.getElementById('formulaOcrInsertContent');
  var formulaOcrInsertAnswer = document.getElementById('formulaOcrInsertAnswer');
  var formulaOcrClear = document.getElementById('formulaOcrClear');
  var lastFormulaTarget = 'content';
  var formulaOcrImageDataUrl = null;
  var savedFormulaInsertRange = null;
  var insertImagePopover = document.getElementById('insertImagePopover');
  var insertImagePasteZone = document.getElementById('insertImagePasteZone');
  var insertImagePopoverClose = document.getElementById('insertImagePopoverClose');
  var lastImageTarget = 'content';
  var formulaImageZoomOverlay = document.getElementById('formulaImageZoomOverlay');
  var formulaZoomImage = document.getElementById('formulaZoomImage');
  var formulaZoomScaleEl = document.getElementById('formulaZoomScale');
  var formulaZoomIn = document.getElementById('formulaZoomIn');
  var formulaZoomOut = document.getElementById('formulaZoomOut');
  var formulaZoomClose = document.getElementById('formulaZoomClose');
  var formulaZoomBackdrop = document.getElementById('formulaZoomBackdrop');
  var formulaZoomCurrentScale = 1;
  var formulaOcrInsertScale = 1;
  var formulaZoomIsSettingInsertScale = false;
  var formulaOcrScaleDisplay = document.getElementById('formulaOcrScaleDisplay');
  var wordPasteZoneContent = document.getElementById('wordPasteZoneContent');
  var wordPastePreviewContentWrap = document.getElementById('wordPastePreviewContentWrap');
  var wordPastePreviewContent = document.getElementById('wordPastePreviewContent');
  var wordPasteZoneAnswer = document.getElementById('wordPasteZoneAnswer');
  var wordPastePreviewAnswerWrap = document.getElementById('wordPastePreviewAnswerWrap');
  var wordPastePreviewAnswer = document.getElementById('wordPastePreviewAnswer');
  var wpCategoryL1 = document.getElementById('wpCategoryL1');
  var wpCategoryL2 = document.getElementById('wpCategoryL2');
  var wpCategoryL3 = document.getElementById('wpCategoryL3');
  var wpCategoryL4 = document.getElementById('wpCategoryL4');
  var wpType = document.getElementById('wpType');
  var wpDifficulty = document.getElementById('wpDifficulty');
  var wpTags = document.getElementById('wpTags');
  var wpAddToBank = document.getElementById('wpAddToBank');
  var btnOpenFile = document.getElementById('btnOpenFile');
  var btnSaveFileAs = document.getElementById('btnSaveFileAs');
  var btnExportFile = document.getElementById('btnExportFile');
  var btnImportFile = document.getElementById('btnImportFile');
  var inputImportFile = document.getElementById('inputImportFile');
  var dataFileStatus = document.getElementById('dataFileStatus');
  var categoryManageOverlay = document.getElementById('categoryManageOverlay');
  var categoryManageList = document.getElementById('categoryManageList');
  var categoryManageClose = document.getElementById('categoryManageClose');

  function sanitizeHtmlForDisplay(html) {
    if (!html || typeof html !== 'string') return '';
    var div = document.createElement('div');
    div.innerHTML = html;
    var dangerousAttrs = /^(on\w+|formaction|action|javascript:)/i;
    function walk(node) {
      if (node.nodeType === 3) return;
      if (node.nodeType !== 1) return;
      var tag = (node.tagName || '').toLowerCase();
      if (tag === 'script' || tag === 'style' || tag === 'iframe' || tag === 'object' || tag === 'embed' || tag === 'base') {
        if (node.parentNode) node.parentNode.removeChild(node);
        return;
      }
      if (tag === 'img') {
        var src = (node.getAttribute('src') || '').trim();
        // 题库中的图片必须是已内嵌的图片，不能再依赖 Word/浏览器的临时 blob 或本地路径。
        if (src && !/^data:image\/[a-z0-9.+-]+;base64,/i.test(src)) {
          var note = document.createTextNode('[图片未能保存，请重新粘贴]');
          if (node.parentNode) node.parentNode.replaceChild(note, node);
          return;
        }
      }
      var attrs = node.attributes;
      if (attrs) {
        for (var a = attrs.length - 1; a >= 0; a--) {
          var name = (attrs[a].name || '').toLowerCase();
          var val = (attrs[a].value || '');
          if (dangerousAttrs.test(name) || (name === 'href' && val.indexOf('javascript:') === 0) || (name === 'style' && val.indexOf('expression') !== -1)) {
            node.removeAttribute(attrs[a].name);
          }
        }
      }
      for (var i = 0; i < node.childNodes.length; i++) walk(node.childNodes[i]);
    }
    walk(div);
    return div.innerHTML;
  }

  function escapeHtml(value) {
    var div = document.createElement('div');
    div.textContent = value == null ? '' : String(value);
    return div.innerHTML;
  }

  function isContentHtml(q) {
    if (q.contentMode === 'html') return true;
    var c = (q.content || '').trim();
    if (c.indexOf('<') !== 0) return false;
    return c.indexOf('<img') !== -1 || c.indexOf('</p>') !== -1 || c.indexOf('</div>') !== -1 || c.indexOf('class=') !== -1;
  }

  /** 题干/答案展示用：统一渲染 LaTeX（无论存的是纯文本还是 HTML），避免界面显示代码或空白 */
  function getContentDisplayHtml(content, isHtml) {
    if (!content) return '';
    if (typeof FormulaHelper === 'undefined') return (content || '').replace(/\n/g, '<br>\n');
    if (isHtml) {
      var withLatex = FormulaHelper.renderLatexInHtml ? FormulaHelper.renderLatexInHtml(content) : content;
      return sanitizeHtmlForDisplay(withLatex);
    }
    return FormulaHelper.renderToHtml ? FormulaHelper.renderToHtml(content) : (content || '').replace(/\n/g, '<br>\n');
  }

  function isAnswerHtml(q) {
    if (q.answerMode === 'html') return true;
    var a = (q.answer || '').trim();
    if (a.indexOf('<') !== 0) return false;
    return a.indexOf('<img') !== -1 || a.indexOf('</p>') !== -1 || a.indexOf('</div>') !== -1;
  }

  function showToast(msg) {
    if (!toastEl) return;
    toastEl.textContent = msg;
    toastEl.classList.add('show');
    clearTimeout(showToast._t);
    showToast._t = setTimeout(function () { toastEl.classList.remove('show'); }, 2000);
  }

  /** 题目列表：优先用本地文件加载的内存列表，否则用 localStorage */
  function getList() {
    if (typeof window.__questionList !== 'undefined' && Array.isArray(window.__questionList))
      return window.__questionList;
    try {
      var raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        var list = JSON.parse(raw);
        if (Array.isArray(list)) return list;
      }
    } catch (e) {}
    return (typeof window.QUESTION_LIST !== 'undefined' && Array.isArray(window.QUESTION_LIST)) ? window.QUESTION_LIST.slice() : [];
  }

  async function runBankOperation(operation, failureMessage) {
    if (bankOperationInProgress) {
      showToast('正在处理题库，请稍后再试。');
      return false;
    }
    bankOperationInProgress = true;
    try {
      await operation();
      return true;
    } catch (error) {
      showToast(error && error.name === 'AbortError' ? '已取消' : failureMessage);
      return false;
    } finally {
      bankOperationInProgress = false;
    }
  }

  async function writeQuestionFile(handle, list) {
    var writable = await handle.createWritable();
    try {
      await writable.write(JSON.stringify(list, null, 2));
      await writable.close();
    } catch (error) {
      try { await writable.abort(); } catch (_) {}
      throw error;
    }
  }

  function clearSaveRecovery() {
    unsavedQuestions = null;
    saveRecovery.hidden = true;
  }

  function saveList(list) {
    return runBankOperation(async function () {
      var handle = window.__dataFileHandle;
      try {
        if (handle) {
          await writeQuestionFile(handle, list);
        } else {
          localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
        }
      } catch (error) {
        unsavedQuestions = list;
        saveRecoveryText.textContent = handle
          ? '写入题库文件失败，原题库仍在。可以重试或下载本次修改。'
          : error && error.name === 'QuotaExceededError'
            ? '浏览器存储已满，题库未更新。请下载本次修改。'
            : '无法写入浏览器存储，题库未更新。可以重试或下载本次修改。';
        saveRecovery.hidden = false;
        throw error;
      }
      if (handle || Array.isArray(window.__questionList)) {
        window.__questionList = list;
      }
      clearSaveRecovery();
      updateDataFileStatus();
    }, '保存失败。');
  }

  function updateDataFileStatus() {
    if (!dataFileStatus) return;
    if (window.__dataFileHandle) dataFileStatus.textContent = '当前：本地文件';
    else if (window.__questionList !== undefined) dataFileStatus.textContent = '当前：本次导入的数据';
    else dataFileStatus.textContent = '当前：浏览器存储';
  }

  function nextId(list) {
    var max = 0;
    list.forEach(function (q) {
      var n = parseInt((q.id || '').replace(/^q_/, ''), 10);
      if (!isNaN(n) && n > max) max = n;
    });
    return 'q_' + (max + 1);
  }

  function stripHtml(html) {
    if (!html || typeof html !== 'string') return '';
    var div = document.createElement('div');
    div.innerHTML = html;
    return (div.textContent || div.innerText || '').trim();
  }

  function getCategoryL1(q) { return (q.categoryL1 != null && q.categoryL1 !== '') ? q.categoryL1 : ((q.category != null && q.category !== '') ? q.category : ''); }
  function getCategoryL2(q) { return (q.categoryL2 != null && q.categoryL2 !== '') ? q.categoryL2 : ''; }
  function getCategoryL3(q) { return (q.categoryL3 != null && q.categoryL3 !== '') ? q.categoryL3 : ''; }
  function getCategoryL4(q) { return (q.categoryL4 != null && q.categoryL4 !== '') ? q.categoryL4 : ''; }

  function getFilteredList() {
    var list = getList();
    var cat1 = (sidebarCategoryL1 && sidebarCategoryL1.value) || (filterCategory && filterCategory.value) || '';
    var cat2 = (sidebarCategoryL2 && sidebarCategoryL2.value) || '';
    var cat3 = (sidebarCategoryL3 && sidebarCategoryL3.value) || '';
    var cat4 = (sidebarCategoryL4 && sidebarCategoryL4.value) || '';
    var typ = (sidebarType && sidebarType.value) || (filterType && filterType.value) || '';
    var dif = (sidebarDifficulty && sidebarDifficulty.value) || (filterDifficulty && filterDifficulty.value) || '';
    var kw = (searchInput && searchInput.value) ? searchInput.value.trim().toLowerCase() : '';
    return list.filter(function (q) {
      if (cat1 && getCategoryL1(q) !== cat1) return false;
      if (cat2 && getCategoryL2(q) !== cat2) return false;
      if (cat3 && getCategoryL3(q) !== cat3) return false;
      if (cat4 && getCategoryL4(q) !== cat4) return false;
      if (typ && (q.type || '') !== typ) return false;
      if (dif && (q.difficulty || '') !== dif) return false;
      if (kw) {
        var contentText = stripHtml(q.content || '');
        var answerText = stripHtml(q.answer || '');
        var tagsText = (q.tags || '').toLowerCase();
        if (contentText.toLowerCase().indexOf(kw) === -1 && answerText.toLowerCase().indexOf(kw) === -1 && tagsText.indexOf(kw) === -1) return false;
      }
      return true;
    });
  }

  function fillSelectFromArray(el, defaultText, arr) {
    if (!el) return;
    var cur = el.value;
    el.innerHTML = '<option value="">' + defaultText + '</option>';
    arr.forEach(function (k) {
      var o = document.createElement('option');
      o.value = k;
      o.textContent = k;
      el.appendChild(o);
    });
    el.value = cur || '';
  }

  /** 四级知识点分类：存 localStorage，每项 { l1, l2, l3, l4 }；兼容旧版 */
  function getCustomCategories() {
    try {
      var raw = localStorage.getItem(CUSTOM_CATEGORIES_KEY);
      if (raw) {
        var arr = JSON.parse(raw);
        if (Array.isArray(arr)) {
          return arr.map(function (x) {
            if (typeof x === 'string') return { l1: x, l2: '', l3: '', l4: '' };
            return { l1: x.l1 || '', l2: x.l2 || '', l3: x.l3 || '', l4: x.l4 || '' };
          });
        }
      }
    } catch (e) {}
    return [];
  }
  function saveCustomCategories(arr) {
    try { localStorage.setItem(CUSTOM_CATEGORIES_KEY, JSON.stringify(arr)); } catch (e) {}
  }

  function getL1Options() {
    var set = {};
    OPTIONS_CATEGORY.forEach(function (c) { if (c) set[c] = true; });
    getCustomCategories().forEach(function (x) { if (x.l1) set[x.l1] = true; });
    getList().forEach(function (q) { var c = getCategoryL1(q); if (c) set[c] = true; });
    return Object.keys(set).sort();
  }
  function getL2Options(l1) {
    if (!l1) return [];
    var set = {};
    getCustomCategories().forEach(function (x) { if (x.l1 === l1 && x.l2) set[x.l2] = true; });
    getList().forEach(function (q) { if (getCategoryL1(q) === l1) { var c = getCategoryL2(q); if (c) set[c] = true; } });
    return Object.keys(set).sort();
  }
  function getL3Options(l1, l2) {
    if (!l1 || !l2) return [];
    var set = {};
    getCustomCategories().forEach(function (x) { if (x.l1 === l1 && x.l2 === l2 && x.l3) set[x.l3] = true; });
    getList().forEach(function (q) { if (getCategoryL1(q) === l1 && getCategoryL2(q) === l2) { var c = getCategoryL3(q); if (c) set[c] = true; } });
    return Object.keys(set).sort();
  }
  function getL4Options(l1, l2, l3) {
    if (!l1 || !l2 || !l3) return [];
    var set = {};
    getCustomCategories().forEach(function (x) { if (x.l1 === l1 && x.l2 === l2 && x.l3 === l3 && x.l4) set[x.l4] = true; });
    getList().forEach(function (q) { if (getCategoryL1(q) === l1 && getCategoryL2(q) === l2 && getCategoryL3(q) === l3) { var c = getCategoryL4(q); if (c) set[c] = true; } });
    return Object.keys(set).sort();
  }

  function fillCategoryL1Select(el, defaultText, allowNew) {
    if (!el) return;
    var opts = getL1Options();
    var cur = el.value;
    el.innerHTML = '<option value="">' + defaultText + '</option>';
    opts.forEach(function (k) {
      var o = document.createElement('option');
      o.value = k;
      o.textContent = k;
      el.appendChild(o);
    });
    if (allowNew) { var oNew = document.createElement('option'); oNew.value = '__new__'; oNew.textContent = '＋ 新建'; el.appendChild(oNew); }
    if (cur && opts.indexOf(cur) !== -1) el.value = cur; else el.value = '';
  }
  function fillCategoryL2Select(el, l1, defaultText, allowNew) {
    if (!el) return;
    var opts = l1 ? getL2Options(l1) : [];
    var cur = el.value;
    el.innerHTML = '<option value="">' + defaultText + '</option>';
    opts.forEach(function (k) {
      var o = document.createElement('option');
      o.value = k;
      o.textContent = k;
      el.appendChild(o);
    });
    if (allowNew && l1) { var oNew = document.createElement('option'); oNew.value = '__new__'; oNew.textContent = '＋ 新建'; el.appendChild(oNew); }
    if (cur && opts.indexOf(cur) !== -1) el.value = cur; else el.value = '';
  }
  function fillCategoryL3Select(el, l1, l2, defaultText, allowNew) {
    if (!el) return;
    var opts = (l1 && l2) ? getL3Options(l1, l2) : [];
    var cur = el.value;
    el.innerHTML = '<option value="">' + defaultText + '</option>';
    opts.forEach(function (k) {
      var o = document.createElement('option');
      o.value = k;
      o.textContent = k;
      el.appendChild(o);
    });
    if (allowNew && l1 && l2) { var oNew = document.createElement('option'); oNew.value = '__new__'; oNew.textContent = '＋ 新建'; el.appendChild(oNew); }
    if (cur && opts.indexOf(cur) !== -1) el.value = cur; else el.value = '';
  }
  function fillCategoryL4Select(el, l1, l2, l3, defaultText, allowNew) {
    if (!el) return;
    var opts = (l1 && l2 && l3) ? getL4Options(l1, l2, l3) : [];
    var cur = el.value;
    el.innerHTML = '<option value="">' + defaultText + '</option>';
    opts.forEach(function (k) {
      var o = document.createElement('option');
      o.value = k;
      o.textContent = k;
      el.appendChild(o);
    });
    if (allowNew && l1 && l2 && l3) { var oNew = document.createElement('option'); oNew.value = '__new__'; oNew.textContent = '＋ 新建'; el.appendChild(oNew); }
    if (cur && opts.indexOf(cur) !== -1) el.value = cur; else el.value = '';
  }

  function initFixedOptions() {
    var sL1 = (sidebarCategoryL1 && sidebarCategoryL1.value) || '';
    var sL2 = (sidebarCategoryL2 && sidebarCategoryL2.value) || '';
    var sL3 = (sidebarCategoryL3 && sidebarCategoryL3.value) || '';
    fillCategoryL1Select(sidebarCategoryL1, '全部分类', false);
    fillCategoryL2Select(sidebarCategoryL2, sL1, '全部分类', false);
    fillCategoryL3Select(sidebarCategoryL3, sL1, sL2, '全部分类', false);
    fillCategoryL4Select(sidebarCategoryL4, sL1, sL2, sL3, '全部分类', false);
    fillSelectFromArray(sidebarType, '全部题型', OPTIONS_TYPE);
    fillSelectFromArray(sidebarDifficulty, '全部难度', OPTIONS_DIFFICULTY);
    var qL1 = (qCategoryL1 && qCategoryL1.value) || '';
    var qL2 = (qCategoryL2 && qCategoryL2.value) || '';
    var qL3 = (qCategoryL3 && qCategoryL3.value) || '';
    fillCategoryL1Select(qCategoryL1, '请选择', true);
    fillCategoryL2Select(qCategoryL2, qL1, '请选择', true);
    fillCategoryL3Select(qCategoryL3, qL1, qL2, '请选择', true);
    fillCategoryL4Select(qCategoryL4, qL1, qL2, qL3, '请选择', true);
    fillSelectFromArray(qType, '请选择', OPTIONS_TYPE);
    fillSelectFromArray(qDifficulty, '请选择', OPTIONS_DIFFICULTY);
    var wL1 = (wpCategoryL1 && wpCategoryL1.value) || '';
    var wL2 = (wpCategoryL2 && wpCategoryL2.value) || '';
    var wL3 = (wpCategoryL3 && wpCategoryL3.value) || '';
    fillCategoryL1Select(wpCategoryL1, '请选择', true);
    fillCategoryL2Select(wpCategoryL2, wL1, '请选择', true);
    fillCategoryL3Select(wpCategoryL3, wL1, wL2, '请选择', true);
    fillCategoryL4Select(wpCategoryL4, wL1, wL2, wL3, '请选择', true);
    fillSelectFromArray(wpType, '请选择', OPTIONS_TYPE);
    fillSelectFromArray(wpDifficulty, '请选择', OPTIONS_DIFFICULTY);
  }

  function fillSelect(el, defaultText, opts) {
    if (!el) return;
    var cur = el.value;
    el.innerHTML = '<option value="">' + defaultText + '</option>';
    Object.keys(opts).sort().forEach(function (k) {
      var o = document.createElement('option');
      o.value = k;
      o.textContent = k;
      el.appendChild(o);
    });
    el.value = cur || '';
  }

  function refreshFilterOptions() {
    var sL1 = (sidebarCategoryL1 && sidebarCategoryL1.value) || '';
    var sL2 = (sidebarCategoryL2 && sidebarCategoryL2.value) || '';
    var sL3 = (sidebarCategoryL3 && sidebarCategoryL3.value) || '';
    fillCategoryL1Select(sidebarCategoryL1, '全部分类', false);
    fillCategoryL2Select(sidebarCategoryL2, sL1, '全部分类', false);
    fillCategoryL3Select(sidebarCategoryL3, sL1, sL2, '全部分类', false);
    fillCategoryL4Select(sidebarCategoryL4, sL1, sL2, sL3, '全部分类', false);
    fillSelectFromArray(sidebarType, '全部题型', OPTIONS_TYPE);
    fillSelectFromArray(sidebarDifficulty, '全部难度', OPTIONS_DIFFICULTY);
  }

  function switchView(name) {
    if (name === 'add') { openModal(null); return; }
    if (viewList) viewList.classList.toggle('view-active', name === 'list');
    if (viewBasket) viewBasket.classList.toggle('view-active', name === 'basket');
    if (viewWord) viewWord.classList.toggle('view-active', name === 'word');
    document.querySelectorAll('.nav-link, .sidebar-link, .topbar-link').forEach(function (a) {
      a.classList.toggle('active', (a.getAttribute('data-view') || '') === name);
    });
    if (name === 'basket') refreshBasketList();
  }

  function openModal(question) {
    if (bankOperationInProgress) return;
    modalTitle.textContent = question ? '编辑试题' : '添加试题';
    editIdEl.value = question ? (question.id || '') : '';
    var qL1 = question ? getCategoryL1(question) : '';
    var qL2 = question ? getCategoryL2(question) : '';
    var qL3 = question ? getCategoryL3(question) : '';
    var qL4 = question ? getCategoryL4(question) : '';
    fillCategoryL1Select(qCategoryL1, '请选择', true);
    if (qCategoryL1) qCategoryL1.value = qL1;
    fillCategoryL2Select(qCategoryL2, qL1, '请选择', true);
    if (qCategoryL2) qCategoryL2.value = qL2;
    fillCategoryL3Select(qCategoryL3, qL1, qL2, '请选择', true);
    if (qCategoryL3) qCategoryL3.value = qL3;
    fillCategoryL4Select(qCategoryL4, qL1, qL2, qL3, '请选择', true);
    if (qCategoryL4) qCategoryL4.value = qL4;
    qType.value = question ? (question.type || '') : '';
    qDifficulty.value = question ? (question.difficulty || '') : '';
    if (qTags) qTags.value = question ? (question.tags || '') : '';
    if (formulaLatex) formulaLatex.value = '';
    if (typeof updateFormulaPreview === 'function') updateFormulaPreview();
    var contentHtml = question && question.content
      ? (isContentHtml(question) ? sanitizeHtmlForDisplay(question.content) : (typeof FormulaHelper !== 'undefined' && FormulaHelper.renderToHtml ? FormulaHelper.renderToHtml(question.content) : question.content))
      : '';
    var answerHtml = question && question.answer
      ? (isAnswerHtml(question) ? sanitizeHtmlForDisplay(question.answer) : (typeof FormulaHelper !== 'undefined' && FormulaHelper.renderToHtml ? FormulaHelper.renderToHtml(question.answer) : question.answer))
      : '';
    if (qContentHtml) qContentHtml.innerHTML = contentHtml;
    if (qAnswerHtml) qAnswerHtml.innerHTML = answerHtml;
    if (formulaEditorPopover) formulaEditorPopover.hidden = true;
    if (insertImagePopover) insertImagePopover.hidden = true;
    modalOverlay.hidden = false;
  }

  function closeModal() {
    if (!bankOperationInProgress) modalOverlay.hidden = true;
  }

  function renderQuestion(q, index, opts) {
    opts = opts || {};
    var id = q.id || ('q_' + index);
    var catParts = [getCategoryL1(q), getCategoryL2(q), getCategoryL3(q), getCategoryL4(q)].filter(Boolean);
    var metaParts = (catParts.length ? [catParts.join(' / ')] : []).concat([q.type || '', q.difficulty || '']).filter(Boolean);
    if (q.tags && q.tags.trim()) metaParts.push('标签: ' + q.tags.trim());
    var meta = metaParts.join(' · ') || '物理';
    var safeId = escapeHtml(id);
    var contentHtml = getContentDisplayHtml(q.content, isContentHtml(q));
    var answerHtml = q.answer ? getContentDisplayHtml(q.answer, isAnswerHtml(q)) : '';

    var card = document.createElement('div');
    card.className = 'question-card';
    card.dataset.id = id;

    var checkboxHtml = opts.checkbox ? '<input type="checkbox" class="card-checkbox" data-id="' + safeId + '">' : '';
    var actionsHtml = '';
    if (opts.basketRemove) {
      actionsHtml = '<button type="button" class="btn btn-sm btn-delete btn-remove-basket" data-id="' + id + '">从试题篮移除</button>';
    } else {
      actionsHtml = '<button type="button" class="btn btn-sm btn-add-basket" data-id="' + id + '" title="加入试题篮">&#128722; 加入试题篮</button><button type="button" class="btn btn-sm btn-edit" data-index="' + index + '">编辑</button><button type="button" class="btn btn-sm btn-copy" data-index="' + index + '">复制</button><button type="button" class="btn btn-sm btn-delete" data-index="' + index + '">删除</button>';
    }

    card.innerHTML =
      '<div class="card-head">' + checkboxHtml +
        '<span class="card-meta">' + escapeHtml(meta) + '</span>' +
        '<div class="card-actions">' + actionsHtml + '</div>' +
      '</div>' +
      '<div class="card-body">' +
        '<div class="question-content"></div>' +
        (q.answer ? '<div class="answer-section"><strong>答案/解析：</strong><span class="answer-content"></span></div>' : '') +
      '</div>';

    var contentDiv = card.querySelector('.question-content');
    var answerContentSpan = card.querySelector('.answer-content');
    if (contentDiv) contentDiv.innerHTML = contentHtml;
    if (q.answer && answerContentSpan) answerContentSpan.innerHTML = answerHtml;

    if (!opts.basketRemove) {
      var btnAddBasket = card.querySelector('.btn-add-basket');
      var btnEdit = card.querySelector('.btn-edit');
      var btnCopy = card.querySelector('.btn-copy');
      var btnDelete = card.querySelector('.btn-delete');
      var list = getList();
      if (btnAddBasket) btnAddBasket.addEventListener('click', function () {
        if (typeof Basket !== 'undefined') Basket.addToBasket([id]);
        refreshBasketCount();
        showToast('已加入试题篮');
      });
      var idx = list.findIndex(function (x) { return (x.id || '') === id; });
      var qObj = idx >= 0 ? list[idx] : q;
      if (btnEdit) btnEdit.addEventListener('click', function () { openModal(qObj); });
      if (btnCopy) {
        btnCopy.addEventListener('click', function () {
          btnCopy.disabled = true;
          if (typeof CopyWechat !== 'undefined' && CopyWechat.copyQuestion) {
            CopyWechat.copyQuestion(card).then(function () { showToast('已复制到剪贴板'); }).catch(function () { showToast('复制失败'); }).then(function () { btnCopy.disabled = false; });
          } else { btnCopy.disabled = false; }
        });
      }
      if (btnDelete) {
        btnDelete.addEventListener('click', async function () {
          if (!confirm('确定删除本题？')) return;
          var list = getList().filter(function (item) { return (item.id || '') !== id; });
          if (!await saveList(list)) return;
          refreshList();
          if (typeof Basket !== 'undefined') Basket.removeFromBasket(id);
          refreshBasketCount();
          showToast('已删除');
        });
      }
    } else {
      var btnRemove = card.querySelector('.btn-remove-basket');
      if (btnRemove) btnRemove.addEventListener('click', function () {
        if (typeof Basket !== 'undefined') Basket.removeFromBasket(id);
        refreshBasketList();
        refreshBasketCount();
        showToast('已从试题篮移除');
      });
    }

    return card;
  }

  function refreshList() {
    refreshFilterOptions();
    var list = getFilteredList();
    if (resultCountEl) resultCountEl.textContent = '共 ' + list.length + ' 题';
    questionList.innerHTML = '';
    if (list.length === 0) {
      if (emptyState) emptyState.hidden = false;
      return;
    }
    if (emptyState) emptyState.hidden = true;
    list.forEach(function (q, i) {
      var card = renderQuestion(q, i, { checkbox: true });
      questionList.appendChild(card);
    });
  }

  function refreshBasketCount() {
    var n = typeof Basket !== 'undefined' ? Basket.getBasketIds().length : 0;
    if (basketCountEl) basketCountEl.textContent = n;
  }

  function refreshBasketList() {
    var ids = typeof Basket !== 'undefined' ? Basket.getBasketIds() : [];
    var list = getList();
    var inBasket = list.filter(function (q) { return ids.indexOf(q.id || '') !== -1; });
    if (basketResultCount) basketResultCount.textContent = '试题篮 ' + inBasket.length + ' 题';
    basketList.innerHTML = '';
    if (inBasket.length === 0) {
      basketList.innerHTML = '<p class="loading">试题篮为空，请在试题列表中勾选题目后点击「加入试题篮」。</p>';
      return;
    }
    inBasket.forEach(function (q, i) {
      var card = renderQuestion(q, i, { basketRemove: true });
      basketList.appendChild(card);
    });
  }

  function buildPaperHtml() {
    var ids = typeof Basket !== 'undefined' ? Basket.getBasketIds() : [];
    var list = getList();
    var inBasket = list.filter(function (q) { return ids.indexOf(q.id || '') !== -1; });
    var parts = ['<html><head><meta charset="utf-8"><title>物理试卷</title><style>body{font-family:"PingFang SC",sans-serif;padding:24px;max-width:720px;margin:0 auto;} .q-item{margin-bottom:24px;} .q-num{font-weight:bold;margin-bottom:8px;} .q-body,.q-ans{margin-bottom:8px;overflow-x:auto;} .q-ans{font-size:0.9em;color:#555;} .katex-display{overflow-x:auto;}</style></head><body><h1>高中物理试卷</h1>'];
    inBasket.forEach(function (q, i) {
      var contentHtml = getContentDisplayHtml(q.content, isContentHtml(q));
      var answerHtml = q.answer ? getContentDisplayHtml(q.answer, isAnswerHtml(q)) : '';
      parts.push('<div class="q-item"><div class="q-num">第' + (i + 1) + '题</div><div class="q-body">' + contentHtml + '</div>' + (q.answer ? '<div class="q-ans">答案/解析：' + answerHtml + '</div>' : '') + '</div>');
    });
    parts.push('</body></html>');
    return parts.join('');
  }

  form.addEventListener('submit', async function (e) {
    e.preventDefault();
    if (bankOperationInProgress) return;
    var id = editIdEl.value.trim();
    var content = qContentHtml ? sanitizeHtmlForDisplay(qContentHtml.innerHTML).trim() : '';
    var answer = qAnswerHtml ? sanitizeHtmlForDisplay(qAnswerHtml.innerHTML).trim() : '';
    if (!content) { showToast('请填写题干'); return; }
    var list = getList().slice();
    var c1 = (qCategoryL1 && qCategoryL1.value.trim()) || '';
    var c2 = (qCategoryL2 && qCategoryL2.value.trim()) || '';
    var c3 = (qCategoryL3 && qCategoryL3.value.trim()) || '';
    var c4 = (qCategoryL4 && qCategoryL4.value.trim()) || '';
    if (c1 === '__new__') c1 = '';
    if (c2 === '__new__') c2 = '';
    if (c3 === '__new__') c3 = '';
    if (c4 === '__new__') c4 = '';
    var item = {
      id: id || nextId(list),
      categoryL1: c1,
      categoryL2: c2,
      categoryL3: c3,
      categoryL4: c4,
      type: qType.value.trim(),
      difficulty: qDifficulty.value.trim(),
      tags: (qTags && qTags.value.trim()) || '',
      content: content,
      contentMode: 'html',
      answer: answer,
      answerMode: 'html'
    };
    var idx = list.findIndex(function (q) { return (q.id || '') === id; });
    if (idx >= 0) {
      list[idx] = item;
    } else {
      list.push(item);
    }
    form.inert = true;
    var saved = await saveList(list);
    form.inert = false;
    if (!saved) return;
    showToast(idx >= 0 ? '已更新' : '已添加');
    closeModal();
    refreshList();
  });

  function onCategoryNewChosen(level, selectEl, parentL1, parentL2, parentL3) {
    if (!selectEl || selectEl.value !== '__new__') return;
    var name = (prompt('请输入新分类名称：') || '').trim();
    if (!name) { selectEl.value = ''; return; }
    var custom = getCustomCategories();
    if (level === 1) {
      custom.push({ l1: name, l2: '', l3: '', l4: '' });
    } else if (level === 2 && parentL1) {
      custom.push({ l1: parentL1, l2: name, l3: '', l4: '' });
    } else if (level === 3 && parentL1 && parentL2) {
      custom.push({ l1: parentL1, l2: parentL2, l3: name, l4: '' });
    } else if (level === 4 && parentL1 && parentL2 && parentL3) {
      custom.push({ l1: parentL1, l2: parentL2, l3: parentL3, l4: name });
    }
    saveCustomCategories(custom);
    refreshFilterOptions();
    var qL1 = (qCategoryL1 && qCategoryL1.value) || '';
    var qL2 = (qCategoryL2 && qCategoryL2.value) || '';
    var qL3 = (qCategoryL3 && qCategoryL3.value) || '';
    fillCategoryL1Select(qCategoryL1, '请选择', true);
    fillCategoryL2Select(qCategoryL2, qL1, '请选择', true);
    fillCategoryL3Select(qCategoryL3, qL1, qL2, '请选择', true);
    fillCategoryL4Select(qCategoryL4, qL1, qL2, qL3, '请选择', true);
    fillCategoryL1Select(wpCategoryL1, '请选择', true);
    fillCategoryL2Select(wpCategoryL2, (wpCategoryL1 && wpCategoryL1.value) || '', '请选择', true);
    fillCategoryL3Select(wpCategoryL3, (wpCategoryL1 && wpCategoryL1.value) || '', (wpCategoryL2 && wpCategoryL2.value) || '', '请选择', true);
    fillCategoryL4Select(wpCategoryL4, (wpCategoryL1 && wpCategoryL1.value) || '', (wpCategoryL2 && wpCategoryL2.value) || '', (wpCategoryL3 && wpCategoryL3.value) || '', '请选择', true);
    selectEl.value = name;
  }
  function refillFormCategoryL2L3L4() {
    var l1 = (qCategoryL1 && qCategoryL1.value) || '';
    var l2 = (qCategoryL2 && qCategoryL2.value) || '';
    var l3 = (qCategoryL3 && qCategoryL3.value) || '';
    fillCategoryL2Select(qCategoryL2, l1, '请选择', true);
    if (qCategoryL2) qCategoryL2.value = l2;
    fillCategoryL3Select(qCategoryL3, l1, (qCategoryL2 && qCategoryL2.value) || '', '请选择', true);
    if (qCategoryL3) qCategoryL3.value = l3;
    fillCategoryL4Select(qCategoryL4, l1, (qCategoryL2 && qCategoryL2.value) || '', (qCategoryL3 && qCategoryL3.value) || '', '请选择', true);
  }
  function refillWpCategoryL2L3L4() {
    var l1 = (wpCategoryL1 && wpCategoryL1.value) || '';
    var l2 = (wpCategoryL2 && wpCategoryL2.value) || '';
    var l3 = (wpCategoryL3 && wpCategoryL3.value) || '';
    fillCategoryL2Select(wpCategoryL2, l1, '请选择', true);
    if (wpCategoryL2) wpCategoryL2.value = l2;
    fillCategoryL3Select(wpCategoryL3, l1, (wpCategoryL2 && wpCategoryL2.value) || '', '请选择', true);
    if (wpCategoryL3) wpCategoryL3.value = l3;
    fillCategoryL4Select(wpCategoryL4, l1, (wpCategoryL2 && wpCategoryL2.value) || '', (wpCategoryL3 && wpCategoryL3.value) || '', '请选择', true);
  }
  if (qCategoryL1) {
    qCategoryL1.addEventListener('change', function () {
      if (qCategoryL1.value === '__new__') { onCategoryNewChosen(1, qCategoryL1); return; }
      refillFormCategoryL2L3L4();
    });
  }
  if (qCategoryL2) {
    qCategoryL2.addEventListener('change', function () {
      if (qCategoryL2.value === '__new__') { onCategoryNewChosen(2, qCategoryL2, (qCategoryL1 && qCategoryL1.value) || '', '', ''); return; }
      fillCategoryL3Select(qCategoryL3, (qCategoryL1 && qCategoryL1.value) || '', (qCategoryL2 && qCategoryL2.value) || '', '请选择', true);
      fillCategoryL4Select(qCategoryL4, (qCategoryL1 && qCategoryL1.value) || '', (qCategoryL2 && qCategoryL2.value) || '', (qCategoryL3 && qCategoryL3.value) || '', '请选择', true);
    });
  }
  if (qCategoryL3) {
    qCategoryL3.addEventListener('change', function () {
      if (qCategoryL3.value === '__new__') { onCategoryNewChosen(3, qCategoryL3, (qCategoryL1 && qCategoryL1.value) || '', (qCategoryL2 && qCategoryL2.value) || '', ''); return; }
      fillCategoryL4Select(qCategoryL4, (qCategoryL1 && qCategoryL1.value) || '', (qCategoryL2 && qCategoryL2.value) || '', (qCategoryL3 && qCategoryL3.value) || '', '请选择', true);
    });
  }
  if (qCategoryL4) {
    qCategoryL4.addEventListener('change', function () {
      if (qCategoryL4.value === '__new__') { onCategoryNewChosen(4, qCategoryL4, (qCategoryL1 && qCategoryL1.value) || '', (qCategoryL2 && qCategoryL2.value) || '', (qCategoryL3 && qCategoryL3.value) || ''); }
    });
  }
  if (wpCategoryL1) {
    wpCategoryL1.addEventListener('change', function () {
      if (wpCategoryL1.value === '__new__') { onCategoryNewChosen(1, wpCategoryL1); return; }
      refillWpCategoryL2L3L4();
    });
  }
  if (wpCategoryL2) {
    wpCategoryL2.addEventListener('change', function () {
      if (wpCategoryL2.value === '__new__') { onCategoryNewChosen(2, wpCategoryL2, (wpCategoryL1 && wpCategoryL1.value) || '', '', ''); return; }
      fillCategoryL3Select(wpCategoryL3, (wpCategoryL1 && wpCategoryL1.value) || '', (wpCategoryL2 && wpCategoryL2.value) || '', '请选择', true);
      fillCategoryL4Select(wpCategoryL4, (wpCategoryL1 && wpCategoryL1.value) || '', (wpCategoryL2 && wpCategoryL2.value) || '', (wpCategoryL3 && wpCategoryL3.value) || '', '请选择', true);
    });
  }
  if (wpCategoryL3) {
    wpCategoryL3.addEventListener('change', function () {
      if (wpCategoryL3.value === '__new__') { onCategoryNewChosen(3, wpCategoryL3, (wpCategoryL1 && wpCategoryL1.value) || '', (wpCategoryL2 && wpCategoryL2.value) || '', ''); return; }
      fillCategoryL4Select(wpCategoryL4, (wpCategoryL1 && wpCategoryL1.value) || '', (wpCategoryL2 && wpCategoryL2.value) || '', (wpCategoryL3 && wpCategoryL3.value) || '', '请选择', true);
    });
  }
  if (wpCategoryL4) {
    wpCategoryL4.addEventListener('change', function () {
      if (wpCategoryL4.value === '__new__') { onCategoryNewChosen(4, wpCategoryL4, (wpCategoryL1 && wpCategoryL1.value) || '', (wpCategoryL2 && wpCategoryL2.value) || '', (wpCategoryL3 && wpCategoryL3.value) || ''); }
    });
  }
  if (sidebarCategoryL1) {
    sidebarCategoryL1.addEventListener('change', function () {
      fillCategoryL2Select(sidebarCategoryL2, (sidebarCategoryL1 && sidebarCategoryL1.value) || '', '全部分类', false);
      sidebarCategoryL2.value = '';
      fillCategoryL3Select(sidebarCategoryL3, (sidebarCategoryL1 && sidebarCategoryL1.value) || '', '', '全部分类', false);
      sidebarCategoryL3.value = '';
      fillCategoryL4Select(sidebarCategoryL4, (sidebarCategoryL1 && sidebarCategoryL1.value) || '', '', '', '全部分类', false);
      sidebarCategoryL4.value = '';
      refreshList();
    });
  }
  if (sidebarCategoryL2) {
    sidebarCategoryL2.addEventListener('change', function () {
      fillCategoryL3Select(sidebarCategoryL3, (sidebarCategoryL1 && sidebarCategoryL1.value) || '', (sidebarCategoryL2 && sidebarCategoryL2.value) || '', '全部分类', false);
      sidebarCategoryL3.value = '';
      fillCategoryL4Select(sidebarCategoryL4, (sidebarCategoryL1 && sidebarCategoryL1.value) || '', (sidebarCategoryL2 && sidebarCategoryL2.value) || '', '', '全部分类', false);
      sidebarCategoryL4.value = '';
      refreshList();
    });
  }
  if (sidebarCategoryL3) {
    sidebarCategoryL3.addEventListener('change', function () {
      fillCategoryL4Select(sidebarCategoryL4, (sidebarCategoryL1 && sidebarCategoryL1.value) || '', (sidebarCategoryL2 && sidebarCategoryL2.value) || '', (sidebarCategoryL3 && sidebarCategoryL3.value) || '', '全部分类', false);
      sidebarCategoryL4.value = '';
      refreshList();
    });
  }
  if (sidebarCategoryL4) sidebarCategoryL4.addEventListener('change', function () { refreshList(); });

  function insertAtCursor(ta, text) {
    if (!ta) return;
    var start = ta.selectionStart, end = ta.selectionEnd;
    var val = ta.value;
    ta.value = val.slice(0, start) + text + val.slice(end);
    ta.selectionStart = ta.selectionEnd = start + text.length;
    ta.focus();
  }

  function insertHtmlAtContenteditable(el, html, useSavedRange) {
    if (!el || !el.contentEditable) return;
    var sel = window.getSelection();
    var range = null;
    if (useSavedRange && savedFormulaInsertRange && el.contains(savedFormulaInsertRange.startContainer)) {
      range = savedFormulaInsertRange;
      savedFormulaInsertRange = null;
      el.focus();
      sel.removeAllRanges();
      sel.addRange(range);
    } else {
      el.focus();
      range = sel && sel.rangeCount ? sel.getRangeAt(0) : null;
    }
    if (!range) return;
    try {
      if (document.execCommand && document.execCommand('insertHTML', false, html)) return;
    } catch (e) {}
    var frag = document.createRange().createContextualFragment(html);
    range.deleteContents();
    range.insertNode(frag);
    range.collapse(false);
    sel.removeAllRanges();
    sel.addRange(range);
  }

  function clipboardHasImage(dt) {
    if (!dt || !dt.items) return false;
    for (var i = 0; i < dt.items.length; i++) {
      if (dt.items[i].kind === 'file' && dt.items[i].type && dt.items[i].type.indexOf('image/') === 0) return true;
    }
    return false;
  }

  function getClipboardImageFile(dt) {
    if (!dt) return null;
    if (dt.items) {
      for (var i = 0; i < dt.items.length; i++) {
        var item = dt.items[i];
        if (item.kind === 'file' && item.type && item.type.indexOf('image/') === 0) return item.getAsFile();
      }
    }
    if (dt.files) {
      for (var j = 0; j < dt.files.length; j++) {
        var file = dt.files[j];
        if (file && file.type && file.type.indexOf('image/') === 0) return file;
      }
    }
    return null;
  }

  function looksLikeLatex(text) {
    if (!text || typeof text !== 'string') return false;
    var t = text.trim();
    if (t.indexOf('\\') === -1) return false;
    return /\\(frac|sqrt|omega|alpha|beta|theta|gamma|delta|lambda|sum|int|Delta|nabla|infty|times|leq|geq|neq|cdot|vec|overline|underline|left|right|begin|end|text)/i.test(t) ||
      /\^[^{]|_[^{]|\^\{|_\{/.test(t);
  }

  function bindPasteWithImages(editableEl) {
    if (!editableEl) return;
    editableEl.addEventListener('paste', function (e) {
      var dt = e.clipboardData;
      if (!dt) return;
      var html = dt.getData('text/html');
      var plain = dt.getData('text/plain') || '';
      var hasImage = clipboardHasImage(dt);
      var hasImgInHtml = html && html.indexOf('<img') !== -1;
      if (hasImage || hasImgInHtml) {
        e.preventDefault();
        if (html && typeof WordPaste !== 'undefined' && WordPaste.processWordPaste) {
          WordPaste.processWordPaste(html, dt).then(function (processed) {
            if (processed) insertHtmlAtContenteditable(editableEl, processed);
            else if (plain) document.execCommand('insertText', false, plain);
          }).catch(function () {
            if (html) document.execCommand('insertHTML', false, html);
            else if (plain) document.execCommand('insertText', false, plain);
          });
        } else if (hasImage) {
          var file = getClipboardImageFile(dt);
          if (file && file.type && file.type.indexOf('image/') === 0) {
            var fr = new FileReader();
            fr.onload = function () {
              var dataUrl = fr.result;
              if (dataUrl) insertHtmlAtContenteditable(editableEl, '<img src="' + dataUrl + '" alt="图片" style="max-width:100%;height:auto;">');
            };
            fr.readAsDataURL(file);
          }
        } else if (html) {
          document.execCommand('insertHTML', false, html);
        }
      } else if (plain) {
        var processed = (typeof FormulaHelper !== 'undefined' && FormulaHelper.wrapLaTeXInPastedText)
          ? FormulaHelper.wrapLaTeXInPastedText(plain)
          : plain;
        if (processed !== plain) {
          e.preventDefault();
          insertHtmlAtContenteditable(editableEl, processed);
          showToast('已识别并标注公式，支持 AI 生成内容');
        }
      }
    });
  }
  bindPasteWithImages(qContentHtml);
  bindPasteWithImages(qAnswerHtml);

  function getFormulaDisplayMode() {
    var radio = document.querySelector('input[name="formulaDisplayMode"]:checked');
    return (radio && radio.value === 'block') ? 'block' : 'inline';
  }
  function updateFormulaPreview() {
    if (!formulaPreview) return;
    var latex = (formulaLatex && formulaLatex.value) ? formulaLatex.value.trim() : '';
    formulaPreview.innerHTML = '';
    if (!latex) { formulaPreview.textContent = '输入 LaTeX 后显示预览'; return; }
    var displayMode = getFormulaDisplayMode() === 'block' || (latex.indexOf('\n') !== -1);
    try {
      if (typeof katex !== 'undefined') {
        formulaPreview.innerHTML = katex.renderToString(latex, { throwOnError: false, displayMode: displayMode });
      } else {
        formulaPreview.textContent = latex;
      }
    } catch (e) {
      formulaPreview.textContent = '公式有误';
    }
  }

  if (formulaLatex) {
    formulaLatex.addEventListener('input', updateFormulaPreview);
    formulaLatex.addEventListener('keyup', updateFormulaPreview);
  }
  document.querySelectorAll('input[name="formulaDisplayMode"]').forEach(function (radio) {
    radio.addEventListener('change', updateFormulaPreview);
  });
  document.querySelectorAll('.formula-sym').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var insert = btn.getAttribute('data-insert');
      if (!insert || !formulaLatex) return;
      if (btn.classList.contains('formula-tpl')) {
        formulaLatex.value = insert;
        formulaLatex.focus();
      } else {
        var start = formulaLatex.selectionStart, end = formulaLatex.selectionEnd;
        var val = formulaLatex.value;
        formulaLatex.value = val.slice(0, start) + insert + val.slice(end);
        formulaLatex.selectionStart = formulaLatex.selectionEnd = start + insert.length;
        formulaLatex.focus();
      }
      updateFormulaPreview();
    });
  });
  function showFormulaPopover() {
    if (formulaEditorPopover) formulaEditorPopover.hidden = false;
  }
  function hideFormulaPopover() {
    if (formulaEditorPopover) formulaEditorPopover.hidden = true;
  }
  document.querySelectorAll('.btn-formula-trigger').forEach(function (btn) {
    btn.addEventListener('mousedown', function () {
      var sel = window.getSelection();
      if (sel && sel.rangeCount) {
        var r = sel.getRangeAt(0);
        var inContent = qContentHtml && qContentHtml.contains(r.startContainer);
        var inAnswer = qAnswerHtml && qAnswerHtml.contains(r.startContainer);
        if (inContent || inAnswer) savedFormulaInsertRange = r.cloneRange();
      }
      lastFormulaTarget = btn.getAttribute('data-target') || 'content';
    });
    btn.addEventListener('click', function () {
      showFormulaPopover();
    });
  });
  if (qContentHtml) qContentHtml.addEventListener('focus', function () { lastFormulaTarget = 'content'; });
  if (qAnswerHtml) qAnswerHtml.addEventListener('focus', function () { lastFormulaTarget = 'answer'; });
  if (formulaPopoverClose) formulaPopoverClose.addEventListener('click', hideFormulaPopover);
  if (modalOverlay) {
    modalOverlay.addEventListener('click', function (e) {
      if (formulaEditorPopover && !formulaEditorPopover.contains(e.target) && !e.target.closest('.btn-formula-trigger')) hideFormulaPopover();
      if (insertImagePopover && !insertImagePopover.contains(e.target) && !e.target.closest('.btn-insert-image')) hideInsertImagePopover();
    });
  }

  function showInsertImagePopover() {
    if (insertImagePopover) insertImagePopover.hidden = false;
    if (insertImagePasteZone) {
      insertImagePasteZone.innerHTML = '';
      insertImagePasteZone.focus();
    }
  }
  function hideInsertImagePopover() {
    if (insertImagePopover) insertImagePopover.hidden = true;
  }
  document.querySelectorAll('.btn-insert-image').forEach(function (btn) {
    btn.addEventListener('click', function () {
      lastImageTarget = btn.getAttribute('data-target') || 'content';
      if (lastImageTarget === 'content' && qContentHtml) qContentHtml.focus();
      if (lastImageTarget === 'answer' && qAnswerHtml) qAnswerHtml.focus();
      showInsertImagePopover();
    });
  });
  if (qContentHtml) qContentHtml.addEventListener('focus', function () { lastImageTarget = 'content'; });
  if (qAnswerHtml) qAnswerHtml.addEventListener('focus', function () { lastImageTarget = 'answer'; });
  if (insertImagePopoverClose) insertImagePopoverClose.addEventListener('click', hideInsertImagePopover);
  if (insertImagePasteZone) {
    insertImagePasteZone.addEventListener('paste', function (e) {
      var dt = e.clipboardData;
      if (!dt) return;
      e.preventDefault();
      var file = null;
      if (dt.items) {
        for (var i = 0; i < dt.items.length; i++) {
          if (dt.items[i].kind === 'file' && dt.items[i].type && dt.items[i].type.indexOf('image/') === 0) {
            file = dt.items[i].getAsFile();
            break;
          }
        }
      }
      if (!file && dt.files && dt.files.length) file = dt.files[0];
      if (!file || !file.type || file.type.indexOf('image/') !== 0) {
        showToast('请粘贴图片（Ctrl+V 粘贴截图或图片文件）');
        return;
      }
      var fr = new FileReader();
      fr.onload = function () {
        var dataUrl = fr.result;
        if (!dataUrl) return;
        var target = lastImageTarget === 'answer' ? qAnswerHtml : qContentHtml;
        insertHtmlAtContenteditable(target, '<img src="' + dataUrl + '" alt="图片" style="max-width:100%;height:auto;">');
        hideInsertImagePopover();
        showToast('已插入图片');
      };
      fr.readAsDataURL(file);
    });
  }

  function doInsertFormula(targetEl, toAnswer) {
    var latex = (formulaLatex && formulaLatex.value) ? formulaLatex.value.trim() : '';
    if (!latex) { showToast('请先输入或选择公式'); return; }
    var wrap = getFormulaDisplayMode() === 'block' ? '$$' : '$';
    var toInsert = wrap + latex + wrap;
    insertHtmlAtContenteditable(targetEl, toInsert, true);
    showToast('已插入到' + (toAnswer ? '答案' : '题干'));
    if (formulaInsertThenClose && formulaInsertThenClose.checked) {
      hideFormulaPopover();
      if (targetEl) targetEl.focus();
    } else if (formulaLatex) {
      formulaLatex.value = '';
      updateFormulaPreview();
    }
  }
  if (formulaInsertContent) {
    formulaInsertContent.addEventListener('click', function () {
      var target = lastFormulaTarget === 'answer' ? qAnswerHtml : qContentHtml;
      doInsertFormula(target, lastFormulaTarget === 'answer');
    });
  }
  if (formulaInsertAnswer) {
    formulaInsertAnswer.addEventListener('click', function () {
      doInsertFormula(qAnswerHtml, true);
    });
  }

  function setFormulaOcrImage(dataUrl) {
    formulaOcrImageDataUrl = dataUrl;
    if (formulaOcrPreview) {
      formulaOcrPreview.innerHTML = '<img src="' + dataUrl.replace(/"/g, '&quot;') + '" alt="公式截图" class="formula-ocr-preview-img">';
      formulaOcrPreview.hidden = false;
    }
    updateFormulaOcrScaleDisplay();
    if (formulaOcrZone) formulaOcrZone.classList.add('has-image');
    if (formulaOcrInsertContent) formulaOcrInsertContent.disabled = false;
    if (formulaOcrInsertAnswer) formulaOcrInsertAnswer.disabled = false;
  }
  function clearFormulaOcrImage() {
    formulaOcrImageDataUrl = null;
    if (formulaOcrPreview) { formulaOcrPreview.innerHTML = ''; formulaOcrPreview.hidden = true; }
    if (formulaOcrZone) formulaOcrZone.classList.remove('has-image');
    if (formulaOcrInsertContent) formulaOcrInsertContent.disabled = true;
    if (formulaOcrInsertAnswer) formulaOcrInsertAnswer.disabled = true;
  }
  function getFormulaOcrInsertMode() {
    var r = document.querySelector('input[name="formulaOcrInsertMode"]:checked');
    return (r && r.value === 'block') ? 'block' : 'inline';
  }
  function updateFormulaOcrScaleDisplay() {
    if (formulaOcrScaleDisplay) formulaOcrScaleDisplay.textContent = Math.round(formulaOcrInsertScale * 100) + '%';
  }
  function insertFormulaScreenshotAsImage(targetEl, toAnswer) {
    if (!formulaOcrImageDataUrl || !targetEl) return;
    var src = formulaOcrImageDataUrl.replace(/"/g, '&quot;');
    var scale = formulaOcrInsertScale;
    var blockMode = getFormulaOcrInsertMode() === 'block';
    var inlineHeight = (1.2 * scale).toFixed(2) + 'em';
    var blockWidth = Math.min(100, 100 * scale).toFixed(1) + '%';
    var imgHtml = blockMode
      ? '<img src="' + src + '" alt="公式" class="formula-screenshot-img formula-screenshot-block-img" style="width:' + blockWidth + ';max-width:100%;height:auto;vertical-align:middle">'
      : '<img src="' + src + '" alt="公式" class="formula-screenshot-img formula-screenshot-inline-img" style="height:' + inlineHeight + ';width:auto;max-width:280px;vertical-align:middle;object-fit:contain;display:inline-block">';
    var html = blockMode
      ? '<div class="formula-screenshot-block" style="display:block;text-align:center;margin:0.6em 0">' + imgHtml + '</div>'
      : imgHtml;
    insertHtmlAtContenteditable(targetEl, html, true);
    showToast('已插入到' + (toAnswer ? '答案' : '题干'));
    if (formulaInsertThenClose && formulaInsertThenClose.checked) {
      hideFormulaPopover();
      if (targetEl) targetEl.focus();
    } else {
      clearFormulaOcrImage();
    }
  }
  if (formulaOcrPreview) {
    formulaOcrPreview.addEventListener('click', function (e) {
      if (e.target && e.target.classList && e.target.classList.contains('formula-ocr-preview-img') && formulaOcrImageDataUrl) {
        e.preventDefault();
        e.stopPropagation();
        openFormulaImageZoom(formulaOcrImageDataUrl, true);
      }
    });
  }
  if (formulaOcrZone) {
    formulaOcrZone.addEventListener('paste', function (e) {
      var dt = e.clipboardData;
      if (!dt) return;
      var file = null;
      if (dt.items) {
        for (var i = 0; i < dt.items.length; i++) {
          if (dt.items[i].kind === 'file' && dt.items[i].type && dt.items[i].type.indexOf('image/') === 0) {
            file = dt.items[i].getAsFile();
            break;
          }
        }
      }
      if (!file) return;
      e.preventDefault();
      var fr = new FileReader();
      fr.onload = function () { if (fr.result) setFormulaOcrImage(fr.result); };
      fr.readAsDataURL(file);
    });
    formulaOcrZone.addEventListener('dragover', function (e) { e.preventDefault(); e.dataTransfer.dropEffect = 'copy'; });
    formulaOcrZone.addEventListener('drop', function (e) {
      e.preventDefault();
      var file = e.dataTransfer.files && e.dataTransfer.files[0];
      if (!file || !file.type || file.type.indexOf('image/') !== 0) return;
      var fr = new FileReader();
      fr.onload = function () { if (fr.result) setFormulaOcrImage(fr.result); };
      fr.readAsDataURL(file);
    });
  }
  if (formulaOcrClear) {
    formulaOcrClear.addEventListener('click', function () { clearFormulaOcrImage(); });
  }
  if (formulaOcrInsertContent) {
    formulaOcrInsertContent.addEventListener('click', function () {
      var target = lastFormulaTarget === 'answer' ? qAnswerHtml : qContentHtml;
      if (!formulaOcrImageDataUrl) { showToast('请先粘贴或拖入公式截图'); return; }
      insertFormulaScreenshotAsImage(target, lastFormulaTarget === 'answer');
    });
  }
  if (formulaOcrInsertAnswer) {
    formulaOcrInsertAnswer.addEventListener('click', function () {
      if (!formulaOcrImageDataUrl) { showToast('请先粘贴或拖入公式截图'); return; }
      insertFormulaScreenshotAsImage(qAnswerHtml, true);
    });
  }
  function openFormulaImageZoom(src, forInsertScale) {
    if (!formulaImageZoomOverlay || !formulaZoomImage) return;
    formulaZoomIsSettingInsertScale = !!forInsertScale;
    formulaZoomCurrentScale = forInsertScale ? formulaOcrInsertScale : 1;
    formulaZoomImage.src = src;
    formulaZoomImage.style.transform = 'scale(' + formulaZoomCurrentScale + ')';
    if (formulaZoomScaleEl) formulaZoomScaleEl.textContent = Math.round(formulaZoomCurrentScale * 100) + '%';
    formulaImageZoomOverlay.hidden = false;
  }
  function closeFormulaImageZoom() {
    if (formulaZoomIsSettingInsertScale) {
      formulaOcrInsertScale = formulaZoomCurrentScale;
      updateFormulaOcrScaleDisplay();
      formulaZoomIsSettingInsertScale = false;
    }
    if (formulaImageZoomOverlay) formulaImageZoomOverlay.hidden = true;
  }
  function applyFormulaZoomScale() {
    if (formulaZoomImage) formulaZoomImage.style.transform = 'scale(' + formulaZoomCurrentScale + ')';
    if (formulaZoomScaleEl) formulaZoomScaleEl.textContent = Math.round(formulaZoomCurrentScale * 100) + '%';
  }
  document.body.addEventListener('click', function (e) {
    var img = e.target && e.target.closest && e.target.closest('.formula-screenshot-img');
    if (img && img.src) {
      e.preventDefault();
      e.stopPropagation();
      openFormulaImageZoom(img.src);
    }
  });
  if (formulaZoomIn) {
    formulaZoomIn.addEventListener('click', function () {
      formulaZoomCurrentScale = Math.min(3, formulaZoomCurrentScale * 1.25);
      applyFormulaZoomScale();
    });
  }
  if (formulaZoomOut) {
    formulaZoomOut.addEventListener('click', function () {
      formulaZoomCurrentScale = Math.max(0.5, formulaZoomCurrentScale / 1.25);
      applyFormulaZoomScale();
    });
  }
  if (formulaZoomClose) formulaZoomClose.addEventListener('click', closeFormulaImageZoom);
  if (formulaZoomBackdrop) formulaZoomBackdrop.addEventListener('click', closeFormulaImageZoom);
  if (modalClose) modalClose.addEventListener('click', closeModal);
  if (btnCancel) btnCancel.addEventListener('click', closeModal);
  if (modalOverlay) modalOverlay.addEventListener('click', function (e) { if (e.target === modalOverlay) closeModal(); });

  if (loginForm) {
    loginForm.addEventListener('submit', function (e) {
      e.preventDefault();
      if (typeof Auth === 'undefined') {
        alert('登录模块未加载，请确保 js/auth.js 已正确加载（或刷新页面重试）');
        return;
      }
      var user = loginUser ? loginUser.value : '';
      var pass = loginPass ? loginPass.value : '';
      if (Auth.login(user, pass)) {
        if (loginLayer) loginLayer.setAttribute('hidden', '');
        if (appLayer) appLayer.removeAttribute('hidden');
        if (userName) userName.textContent = '当前: ' + (Auth.getUsername() || '');
        refreshList();
        refreshBasketCount();
        try {
          var savedView = localStorage.getItem(VIEW_MODE_KEY);
          applyListViewMode(savedView === 'list' ? 'list' : 'grid');
        } catch (e) {}
      } else {
        showToast('账号或密码错误，默认：admin / 123456');
      }
    });
  }

  if (btnLogout) {
    btnLogout.addEventListener('click', function () {
      if (typeof Auth !== 'undefined') Auth.logout();
      if (appLayer) appLayer.setAttribute('hidden', '');
      if (loginLayer) loginLayer.removeAttribute('hidden');
    });
  }

  document.querySelectorAll('.nav-link, .sidebar-link, .topbar-link').forEach(function (a) {
    a.addEventListener('click', function (e) {
      e.preventDefault();
      switchView(a.getAttribute('data-view') || 'list');
    });
  });

  if (searchInput) {
    searchInput.addEventListener('input', function () { refreshList(); });
    searchInput.addEventListener('keyup', function (e) { if (e.key === 'Enter') refreshList(); });
  }
  [sidebarCategoryL1, sidebarCategoryL2, sidebarCategoryL3, sidebarCategoryL4, sidebarType, sidebarDifficulty].forEach(function (el) {
    if (el) el.addEventListener('change', function () { refreshList(); });
  });
  if (btnResetFilter) {
    btnResetFilter.addEventListener('click', function () {
      if (sidebarCategoryL1) sidebarCategoryL1.value = '';
      if (sidebarCategoryL2) sidebarCategoryL2.value = '';
      if (sidebarCategoryL3) sidebarCategoryL3.value = '';
      if (sidebarCategoryL4) sidebarCategoryL4.value = '';
      if (sidebarType) sidebarType.value = '';
      if (sidebarDifficulty) sidebarDifficulty.value = '';
      if (searchInput) searchInput.value = '';
      refreshFilterOptions();
      refreshList();
    });
  }
  function openCategoryManage() {
    if (!categoryManageList || !categoryManageOverlay) return;
    var custom = getCustomCategories();
    categoryManageList.innerHTML = '';
    if (custom.length === 0) {
      categoryManageList.innerHTML = '<p class="category-manage-empty">暂无自定义分类，可在添加试题时选择「＋ 新建」。</p>';
    } else {
      custom.forEach(function (entry, i) {
        var label = [entry.l1, entry.l2, entry.l3, entry.l4].filter(Boolean).join(' / ') || '(未命名)';
        var row = document.createElement('div');
        row.className = 'category-manage-row';
        row.innerHTML = '<span class="category-manage-label">' + (label.replace(/</g, '&lt;')) + '</span><button type="button" class="btn btn-sm btn-delete category-manage-delete" data-i="' + i + '">删除</button>';
        var btn = row.querySelector('.category-manage-delete');
        if (btn) {
          btn.addEventListener('click', function () {
            var idx = parseInt(btn.getAttribute('data-i'), 10);
            custom = getCustomCategories();
            if (idx >= 0 && idx < custom.length) {
              custom.splice(idx, 1);
              saveCustomCategories(custom);
              refreshFilterOptions();
              fillCategoryL1Select(qCategoryL1, '请选择', true);
              fillCategoryL2Select(qCategoryL2, (qCategoryL1 && qCategoryL1.value) || '', '请选择', true);
              fillCategoryL3Select(qCategoryL3, (qCategoryL1 && qCategoryL1.value) || '', (qCategoryL2 && qCategoryL2.value) || '', '请选择', true);
              fillCategoryL4Select(qCategoryL4, (qCategoryL1 && qCategoryL1.value) || '', (qCategoryL2 && qCategoryL2.value) || '', (qCategoryL3 && qCategoryL3.value) || '', '请选择', true);
              fillCategoryL1Select(wpCategoryL1, '请选择', true);
              fillCategoryL2Select(wpCategoryL2, (wpCategoryL1 && wpCategoryL1.value) || '', '请选择', true);
              fillCategoryL3Select(wpCategoryL3, (wpCategoryL1 && wpCategoryL1.value) || '', (wpCategoryL2 && wpCategoryL2.value) || '', '请选择', true);
              fillCategoryL4Select(wpCategoryL4, (wpCategoryL1 && wpCategoryL1.value) || '', (wpCategoryL2 && wpCategoryL2.value) || '', (wpCategoryL3 && wpCategoryL3.value) || '', '请选择', true);
              openCategoryManage();
            }
          });
        }
        categoryManageList.appendChild(row);
      });
    }
    categoryManageOverlay.hidden = false;
  }
  if (categoryManageClose) categoryManageClose.addEventListener('click', function () { if (categoryManageOverlay) categoryManageOverlay.hidden = true; });
  if (btnManageCategories) btnManageCategories.addEventListener('click', openCategoryManage);
  function applyListViewMode(mode) {
    if (!questionList) return;
    var isList = mode === 'list';
    if (isList) {
      questionList.classList.remove('view-mode-grid');
      questionList.classList.add('view-mode-list');
      if (btnViewGrid) btnViewGrid.classList.remove('active');
      if (btnViewList) btnViewList.classList.add('active');
    } else {
      questionList.classList.add('view-mode-grid');
      questionList.classList.remove('view-mode-list');
      if (btnViewGrid) btnViewGrid.classList.add('active');
      if (btnViewList) btnViewList.classList.remove('active');
    }
    try { localStorage.setItem(VIEW_MODE_KEY, isList ? 'list' : 'grid'); } catch (e) {}
  }
  if (btnViewGrid) {
    btnViewGrid.addEventListener('click', function () { applyListViewMode('grid'); });
  }
  if (btnViewList) {
    btnViewList.addEventListener('click', function () { applyListViewMode('list'); });
  }

  if (checkAll) checkAll.addEventListener('change', function () {
    questionList.querySelectorAll('.card-checkbox').forEach(function (cb) { cb.checked = checkAll.checked; });
  });

  if (btnAddToBasket) {
    btnAddToBasket.addEventListener('click', function () {
      var ids = [];
      questionList.querySelectorAll('.card-checkbox:checked').forEach(function (cb) { ids.push(cb.getAttribute('data-id')); });
      if (ids.length === 0) { showToast('请先勾选要加入的题目'); return; }
      if (typeof Basket !== 'undefined') Basket.addToBasket(ids);
      refreshBasketCount();
      showToast('已加入试题篮 ' + ids.length + ' 题');
    });
  }
  if (btnBatchDelete) {
    btnBatchDelete.addEventListener('click', async function () {
      var ids = [];
      questionList.querySelectorAll('.card-checkbox:checked').forEach(function (cb) { ids.push(cb.getAttribute('data-id')); });
      if (ids.length === 0) { showToast('请先勾选要删除的题目'); return; }
      if (!confirm('确定删除已选中的 ' + ids.length + ' 道题目？此操作不可恢复。')) return;
      var list = getList().filter(function (q) { return ids.indexOf(q.id || '') === -1; });
      if (!await saveList(list)) return;
      ids.forEach(function (id) { if (typeof Basket !== 'undefined') Basket.removeFromBasket(id); });
      refreshList();
      refreshBasketCount();
      showToast('已批量删除 ' + ids.length + ' 题');
    });
  }

  if (btnExportPaper) {
    btnExportPaper.addEventListener('click', function () {
      var ids = typeof Basket !== 'undefined' ? Basket.getBasketIds() : [];
      if (ids.length === 0) { showToast('试题篮为空'); return; }
      var html = buildPaperHtml();
      var w = window.open('', '_blank');
      w.document.write(html);
      w.document.close();
      w.focus();
      setTimeout(function () { w.print(); }, 300);
      showToast('已打开打印窗口，可打印或另存为 PDF');
    });
  }
  if (btnExportWord) {
    btnExportWord.addEventListener('click', function () {
      var ids = typeof Basket !== 'undefined' ? Basket.getBasketIds() : [];
      if (ids.length === 0) { showToast('试题篮为空'); return; }
      var html = buildPaperHtml();
      var blob = new Blob(['\ufeff' + html], { type: 'application/msword' });
      var a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = '物理试卷.doc';
      a.click();
      URL.revokeObjectURL(a.href);
      showToast('已下载 Word 试卷');
    });
  }

  if (btnClearBasket) {
    btnClearBasket.addEventListener('click', function () {
      if (!confirm('确定清空试题篮？')) return;
      if (typeof Basket !== 'undefined') Basket.clearBasket();
      refreshBasketList();
      refreshBasketCount();
      showToast('已清空试题篮');
    });
  }

  if (btnAdd) btnAdd.addEventListener('click', function () { openModal(null); });
  if (btnFromWord) btnFromWord.addEventListener('click', function () { switchView('word'); });

  function bindWordPasteZone(zoneEl, previewWrap, previewContent) {
    if (!zoneEl) return;
    zoneEl.addEventListener('paste', function (e) {
      var dt = e.clipboardData;
      if (!dt) return;
      var html = dt.getData('text/html');
      var plain = dt.getData('text/plain') || '';
      if (!html && !plain) return;
      e.preventDefault();
      zoneEl.innerHTML = '';
      if (typeof WordPaste !== 'undefined' && WordPaste.processWordPaste) {
        var processing = html
          ? WordPaste.processWordPaste(html, dt)
          : Promise.resolve(WordPaste.processPlainText ? WordPaste.processPlainText(plain) : plain);
        processing.then(function (processed) {
          if (processed && previewContent) {
            previewContent.innerHTML = sanitizeHtmlForDisplay(processed);
            if (previewWrap) previewWrap.hidden = false;
            showToast('已粘贴并保留图片与公式');
          }
        }).catch(function () { showToast('处理粘贴失败'); });
      } else if (previewContent) {
        previewContent.textContent = plain;
        if (previewWrap) previewWrap.hidden = false;
      }
    });
  }

  bindWordPasteZone(wordPasteZoneContent, wordPastePreviewContentWrap, wordPastePreviewContent);
  bindWordPasteZone(wordPasteZoneAnswer, wordPastePreviewAnswerWrap, wordPastePreviewAnswer);

  if (wpAddToBank) {
    wpAddToBank.addEventListener('click', async function () {
      if (bankOperationInProgress) return;
      var content = wordPastePreviewContent ? sanitizeHtmlForDisplay(wordPastePreviewContent.innerHTML).trim() : '';
      if (!content) { showToast('请先粘贴题目'); return; }
      var answer = wordPastePreviewAnswer ? sanitizeHtmlForDisplay(wordPastePreviewAnswer.innerHTML).trim() : '';
      var list = getList().slice();
      var w1 = (wpCategoryL1 && wpCategoryL1.value) ? wpCategoryL1.value.trim() : '';
      var w2 = (wpCategoryL2 && wpCategoryL2.value) ? wpCategoryL2.value.trim() : '';
      var w3 = (wpCategoryL3 && wpCategoryL3.value) ? wpCategoryL3.value.trim() : '';
      var w4 = (wpCategoryL4 && wpCategoryL4.value) ? wpCategoryL4.value.trim() : '';
      if (w1 === '__new__') w1 = '';
      if (w2 === '__new__') w2 = '';
      if (w3 === '__new__') w3 = '';
      if (w4 === '__new__') w4 = '';
      var item = {
        id: nextId(list),
        categoryL1: w1,
        categoryL2: w2,
        categoryL3: w3,
        categoryL4: w4,
        type: (wpType && wpType.value) ? wpType.value.trim() : '',
        difficulty: (wpDifficulty && wpDifficulty.value) ? wpDifficulty.value.trim() : '',
        tags: (wpTags && wpTags.value.trim()) || '',
        content: content,
        contentMode: 'html',
        answer: answer,
        answerMode: answer ? 'html' : undefined
      };
      list.push(item);
      viewWord.inert = true;
      var saved = await saveList(list);
      viewWord.inert = false;
      if (!saved) return;
      refreshList();
      showToast('已添加到试题库');
      wordPastePreviewContent.innerHTML = '';
      wordPastePreviewAnswer.innerHTML = '';
      if (wordPastePreviewContentWrap) wordPastePreviewContentWrap.hidden = true;
      if (wordPastePreviewAnswerWrap) wordPastePreviewAnswerWrap.hidden = true;
    });
  }

  async function loadQuestionFile(file, handle) {
    var list = JSON.parse(await file.text());
    if (!Array.isArray(list)) throw new Error('不是有效的题目列表');
    window.__questionList = list;
    window.__dataFileHandle = handle;
    refreshList();
    refreshBasketCount();
    updateDataFileStatus();
    return list.length;
  }

  function openDataFileWithHandle() {
    if (typeof window.showOpenFilePicker === 'undefined') {
      showToast('当前浏览器不支持，请用「导入 JSON」');
      return;
    }
    runBankOperation(async function () {
      var handles = await window.showOpenFilePicker({ types: [{ description: 'JSON', accept: { 'application/json': ['.json'] } }], multiple: false });
      var file = await handles[0].getFile();
      var count = await loadQuestionFile(file, handles[0]);
      showToast('已从文件加载 ' + count + ' 题，后续保存将写入该文件');
    }, '打开失败，请选择有效的题库文件。');
  }

  function saveDataFileAs() {
    if (typeof window.showSaveFilePicker === 'undefined') {
      showToast('当前浏览器不支持，请用「导出 JSON」保存到电脑');
      return;
    }
    runBankOperation(async function () {
      var list = getList();
      var handle = await window.showSaveFilePicker({ suggestedName: 'questions.json', types: [{ description: 'JSON', accept: { 'application/json': ['.json'] } }] });
      await writeQuestionFile(handle, list);
      window.__dataFileHandle = handle;
      window.__questionList = list;
      updateDataFileStatus();
      showToast('已另存为本地文件');
    }, '另存失败，仍在使用原来的题库。');
  }

  function downloadQuestionList(list, filename) {
    var blob = new Blob([JSON.stringify(list, null, 2)], { type: 'application/json' });
    var a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = filename;
    a.click();
    URL.revokeObjectURL(a.href);
  }

  function exportDataFile() {
    downloadQuestionList(getList(), 'questions.json');
    showToast('已导出 questions.json');
  }

  document.getElementById('downloadUnsavedQuestions').addEventListener('click', function () {
    if (unsavedQuestions) downloadQuestionList(unsavedQuestions, 'questions-unsaved.json');
  });
  document.getElementById('closeSaveRecovery').addEventListener('click', clearSaveRecovery);

  function importDataFile() {
    if (inputImportFile) inputImportFile.click();
  }

  if (inputImportFile) {
    inputImportFile.addEventListener('change', function () {
      var file = inputImportFile.files && inputImportFile.files[0];
      inputImportFile.value = '';
      if (!file) return;
      runBankOperation(async function () {
        var count = await loadQuestionFile(file, null);
        showToast('已导入 ' + count + ' 题（保存将写入浏览器，若需写入文件请用「另存为」）');
      }, '文件格式错误。');
    });
  }

  if (btnOpenFile) btnOpenFile.addEventListener('click', openDataFileWithHandle);
  if (btnSaveFileAs) btnSaveFileAs.addEventListener('click', saveDataFileAs);
  if (btnExportFile) btnExportFile.addEventListener('click', exportDataFile);
  if (btnImportFile) btnImportFile.addEventListener('click', importDataFile);

  initFixedOptions();
  if (typeof Auth !== 'undefined' && Auth.isLoggedIn()) {
    if (loginLayer) loginLayer.setAttribute('hidden', '');
    if (appLayer) appLayer.removeAttribute('hidden');
    if (userName) userName.textContent = '当前: ' + (Auth.getUsername() || '');
    refreshList();
    refreshBasketCount();
    updateDataFileStatus();
    try {
      var savedView = localStorage.getItem(VIEW_MODE_KEY);
      applyListViewMode(savedView === 'list' ? 'list' : 'grid');
    } catch (e) {}
  } else {
    if (loginLayer) loginLayer.removeAttribute('hidden');
    if (appLayer) appLayer.setAttribute('hidden', '');
  }
})();
