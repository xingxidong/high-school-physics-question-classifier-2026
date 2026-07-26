/**
 * 微信式复制试题（公式转图片）
 */
(function (g) {
  'use strict';
  function getTextFromNode(node) {
    if (!node) return '';
    if (node.nodeType === Node.TEXT_NODE) return node.textContent || '';
    if (node.nodeType !== Node.ELEMENT_NODE) return '';
    var tag = (node.tagName || '').toLowerCase();
    if (tag === 'img') return '[公式]';
    var out = '';
    for (var i = 0; i < node.childNodes.length; i++) out += getTextFromNode(node.childNodes[i]);
    if (tag === 'br' || tag === 'p' || tag === 'div') out += '\n';
    return out;
  }
  function htmlToPlainText(htmlEl) {
    return htmlEl ? getTextFromNode(htmlEl).replace(/\n{3,}/g, '\n\n').trim() : '';
  }
  function setClipboard(html, plainText) {
    plainText = plainText || htmlToPlainText(html);
    var blob = new Blob([html], { type: 'text/html;charset=utf-8' });
    var plainBlob = new Blob([plainText], { type: 'text/plain;charset=utf-8' });
    return navigator.clipboard.write([new ClipboardItem({ 'text/html': blob, 'text/plain': plainBlob })]);
  }
  function copyQuestionWechat(cardEl) {
    if (!cardEl || !cardEl.cloneNode) return Promise.reject(new Error('无效的试题节点'));
    var F = g.FormulaToImage;
    if (!F || !F.replaceFormulasWithImages) return setClipboard(cardEl.innerHTML, htmlToPlainText(cardEl));
    return F.replaceFormulasWithImages(cardEl).then(function (clone) {
      var w = document.createElement('div');
      w.className = 'formula-content';
      w.style.cssText = 'font-family:"PingFang SC","Microsoft YaHei",sans-serif;font-size:15px;line-height:1.6;';
      w.innerHTML = clone.innerHTML;
      return setClipboard(w.innerHTML, htmlToPlainText(w));
    });
  }
  g.CopyWechat = { copyQuestion: copyQuestionWechat, htmlToPlainText: htmlToPlainText };
})(typeof window !== 'undefined' ? window : this);
