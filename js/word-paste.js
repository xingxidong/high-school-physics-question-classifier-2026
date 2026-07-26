/**
 * 从 Word 粘贴：清理 MSO、图片转 base64、OMML 占位
 */
(function (g) {
  'use strict';
  function getPastedImageFiles(clipboardData) {
    var list = [];
    if (!clipboardData) return list;
    if (clipboardData.items) {
      for (var i = 0; i < clipboardData.items.length; i++) {
        var item = clipboardData.items[i];
        if (item.kind === 'file' && item.type && item.type.indexOf('image/') === 0) {
          var file = item.getAsFile();
          if (file) list.push(file);
        }
      }
    }
    // Safari 和部分 Windows 剪贴板不会把图片放进 items，只会放进 files。
    if (clipboardData.files) {
      for (var j = 0; j < clipboardData.files.length; j++) {
        var extra = clipboardData.files[j];
        if (extra && extra.type && extra.type.indexOf('image/') === 0 && list.indexOf(extra) === -1) list.push(extra);
      }
    }
    return list;
  }
  function fileToDataUrl(file) {
    return new Promise(function (resolve) {
      var fr = new FileReader();
      fr.onload = function () { resolve(fr.result || ''); };
      fr.onerror = function () { resolve(''); };
      fr.readAsDataURL(file);
    });
  }
  function convertSrcToDataUrl(src) {
    return new Promise(function (resolve) {
      if (!src || src.indexOf('data:image') === 0) { resolve(src || ''); return; }
      if (src.indexOf('blob:') === 0) {
        var xhr = new XMLHttpRequest();
        xhr.responseType = 'blob';
        xhr.onload = function () {
          if (xhr.status !== 200 || !xhr.response) { resolve(''); return; }
          var fr = new FileReader();
          fr.onload = function () { resolve(fr.result && fr.result.indexOf('data:image') === 0 ? fr.result : ''); };
          fr.onerror = function () { resolve(''); };
          fr.readAsDataURL(xhr.response);
        };
        xhr.onerror = xhr.onabort = function () { resolve(''); };
        xhr.open('GET', src);
        xhr.send();
        return;
      }
      // Word 常给出 file: / 临时 http: 地址。这类地址依赖原应用或剪贴板缓存，
      // 绝不能保存到题库；它们会在一段时间后失效并造成乱码/破图。
      resolve('');
    });
  }

  function replaceUnembeddedImages(doc) {
    var imgs = doc.querySelectorAll('img');
    for (var i = 0; i < imgs.length; i++) {
      var src = imgs[i].getAttribute('src') || '';
      if (src.indexOf('data:image') === 0) continue;
      var note = doc.createElement('span');
      note.className = 'word-image-placeholder';
      note.textContent = '[图片未能读取，请重新粘贴该图片]';
      imgs[i].parentNode.replaceChild(note, imgs[i]);
    }
  }

  function processPlainText(text) {
    var value = String(text || '');
    if (g.FormulaHelper && g.FormulaHelper.wrapLaTeXInPastedText) {
      value = g.FormulaHelper.wrapLaTeXInPastedText(value);
    }
    // 先作为文本写入 DOM，再取回 HTML，避免纯文本中的 <、& 被当成标签执行。
    var holder = document.createElement('div');
    holder.textContent = value;
    return holder.innerHTML.replace(/\r?\n/g, '<br>');
  }
  function cleanWordPaste(html) {
    if (!html || typeof html !== 'string') return html;
    return html
      .replace(/<\/?o:p>/gi, '')
      .replace(/<w:[^>]*>/gi, '').replace(/<\/w:[^>]*>/gi, '')
      .replace(/\s*class="[^"]*mso[^"]*"/gi, '').replace(/\s*class="Mso[^"]*"/gi, '')
      .replace(/\s*style="[^"]*mso-[^"]*"/gi, '').replace(/\s*style="[^"]*mso-[^"]*[^"]*"/gi, '')
      .replace(/\s*lang="[^"]*"/gi, '')
      .replace(/<v:[^>]*>[\s\S]*?<\/v:[^>]*>/gi, '').replace(/<st1:[^>]*>[\s\S]*?<\/st1:[^>]*>/gi, '')
      .replace(/\s*mso-[a-z-]+:[^;"]+/gi, '').replace(/<span[^>]*><\/span>/gi, '');
  }
  function getOMMLBlocks(html) {
    var blocks = [];
    if (!html || typeof html !== 'string') return blocks;
    var re = /<(m:oMathPara|m:oMath)(?:\s[^>]*)?>/gi;
    var match;
    while ((match = re.exec(html)) !== null) {
      var start = match.index;
      var openEnd = match.index + match[0].length;
      var rest = html.slice(openEnd);
      var closeMatch = rest.match(/<\/(m:oMathPara|m:oMath)\s*>/i);
      if (!closeMatch) continue;
      var end = openEnd + closeMatch.index + closeMatch[0].length;
      blocks.push({ start: start, end: end });
    }
    return blocks;
  }
  var OMML_PLACEHOLDER = '<span class="word-formula-placeholder">[公式]</span>';
  function replaceOMMLWithPlaceholder(html) {
    var blocks = getOMMLBlocks(html);
    if (blocks.length === 0) return html;
    for (var j = blocks.length - 1; j >= 0; j--) {
      var b = blocks[j];
      html = html.slice(0, b.start) + OMML_PLACEHOLDER + html.slice(b.end);
    }
    return html;
  }
  function processWordPaste(html, clipboardData) {
    if (!html || typeof html !== 'string') return Promise.resolve('');
    var cleaned = cleanWordPaste(html);
    if (/<m:oMath/i.test(cleaned)) cleaned = replaceOMMLWithPlaceholder(cleaned);
    var doc = new DOMParser().parseFromString(cleaned, 'text/html');
    var imgs = doc.querySelectorAll('img');
    var pastedFiles = getPastedImageFiles(clipboardData || {});
    var fileIdx = 0;
    var promises = [];
    for (var i = 0; i < imgs.length; i++) {
      (function (imgEl) {
        var src = imgEl.getAttribute('src');
        if (src && src.indexOf('data:image') === 0) return;
        if (pastedFiles[fileIdx]) {
          promises.push(fileToDataUrl(pastedFiles[fileIdx++]).then(function (dataUrl) {
            if (dataUrl && dataUrl.indexOf('data:image') === 0) imgEl.setAttribute('src', dataUrl);
          }));
        } else {
          promises.push(convertSrcToDataUrl(src).then(function (dataUrl) {
            if (dataUrl) imgEl.setAttribute('src', dataUrl);
          }));
        }
      })(imgs[i]);
    }
    return Promise.all(promises).then(function () {
      // 只允许 data:image 写入题目。这样保存后的试题完全脱离剪贴板，
      // 即使用户随后复制其他内容、关闭 Word 或重启浏览器也不会变乱码。
      replaceUnembeddedImages(doc);
      return doc.body ? doc.body.innerHTML : cleaned;
    });
  }
  g.WordPaste = { processWordPaste: processWordPaste, processPlainText: processPlainText };
})(typeof window !== 'undefined' ? window : this);
