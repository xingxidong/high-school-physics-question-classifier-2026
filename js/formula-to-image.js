/**
 * 公式节点转图片（复制/组卷用）
 */
(function (g) {
  'use strict';
  if (typeof g.html2canvas === 'undefined') {
    g.FormulaToImage = {
      toImage: function () { return Promise.resolve(null); },
      replaceFormulasWithImages: function (el) { return Promise.resolve(el); },
      replaceFormulasWithImagesInPlace: function (el) { return Promise.resolve(el); }
    };
    return;
  }
  var scale = 2;
  function nodeToDataURL(node) {
    return new Promise(function (resolve) {
      var wrap = document.createElement('div');
      wrap.style.cssText = 'position:fixed;left:0;top:0;width:1px;height:1px;overflow:visible;visibility:hidden;z-index:-1;background:#fff;padding:2px 6px;display:inline-block;';
      wrap.appendChild(node.cloneNode(true));
      document.body.appendChild(wrap);
      g.html2canvas(wrap, { scale: scale, useCORS: true, allowTaint: true, backgroundColor: '#ffffff', logging: false })
        .then(function (canvas) {
          document.body.removeChild(wrap);
          try {
            resolve((canvas.width > 0 && canvas.height > 0) ? canvas.toDataURL('image/png') : null);
          } catch (e) { resolve(null); }
        })
        .catch(function () {
          if (wrap.parentNode) wrap.parentNode.removeChild(wrap);
          resolve(null);
        });
    });
  }
  function replaceFormulasWithImages(container) {
    var katexNodes = container.querySelectorAll ? container.querySelectorAll('.katex') : [];
    if (katexNodes.length === 0) return Promise.resolve(container);
    var list = Array.prototype.slice.call(katexNodes, 0);
    return Promise.all(list.map(function (n) { return nodeToDataURL(n); })).then(function (dataUrls) {
      var clone = container.cloneNode(true);
      var cloneList = clone.querySelectorAll ? clone.querySelectorAll('.katex') : [];
      for (var i = 0; i < cloneList.length && i < dataUrls.length; i++) {
        if (dataUrls[i]) {
          var img = document.createElement('img');
          img.src = dataUrls[i];
          img.setAttribute('alt', '公式');
          img.className = 'formula-as-image';
          img.style.verticalAlign = 'middle';
          cloneList[i].parentNode.replaceChild(img, cloneList[i]);
        }
      }
      return clone;
    });
  }
  function replaceFormulasWithImagesInPlace(container) {
    var katexNodes = container.querySelectorAll ? container.querySelectorAll('.katex') : [];
    if (katexNodes.length === 0) return Promise.resolve(container);
    var list = Array.prototype.slice.call(katexNodes, 0);
    return Promise.all(list.map(function (n) { return nodeToDataURL(n); })).then(function (dataUrls) {
      for (var i = 0; i < list.length && i < dataUrls.length; i++) {
        if (dataUrls[i] && list[i].parentNode) {
          var img = document.createElement('img');
          img.src = dataUrls[i];
          img.setAttribute('alt', '公式');
          img.className = 'formula-as-image';
          img.style.verticalAlign = 'middle';
          list[i].parentNode.replaceChild(img, list[i]);
        }
      }
      return container;
    });
  }
  g.FormulaToImage = { toImage: nodeToDataURL, replaceFormulasWithImages: replaceFormulasWithImages, replaceFormulasWithImagesInPlace: replaceFormulasWithImagesInPlace };
})(typeof window !== 'undefined' ? window : this);
