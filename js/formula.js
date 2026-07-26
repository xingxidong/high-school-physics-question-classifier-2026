/**
 * 公式渲染：$...$、$$...$$、\(...\) 及 **粗体**，基于 KaTeX
 */
(function (g) {
  'use strict';
  function escapeHtml(s) {
    if (s == null) return '';
    var d = document.createElement('div');
    d.textContent = s;
    return d.innerHTML;
  }
  function bold(s) {
    if (s == null || s === '') return '';
    var parts = String(s).split(/\*\*/);
    var out = '';
    for (var i = 0; i < parts.length; i++)
      out += (i % 2 === 1) ? '<strong>' + escapeHtml(parts[i]) + '</strong>' : escapeHtml(parts[i]);
    return out;
  }
  function renderOne(latex, display) {
    if (typeof g.katex === 'undefined') return '<span class="latex-raw">' + escapeHtml(latex) + '</span>';
    try {
      return g.katex.renderToString((latex || '').trim(), { throwOnError: false, displayMode: display, output: 'html' });
    } catch (e) {
      return '<span class="latex-raw">' + escapeHtml(latex) + '</span>';
    }
  }
  function renderToHtml(text, forDownload) {
    if (!text || typeof text !== 'string') return '';
    var s = text;
    s = s.replace(/<img[\s\S]*?src="(data:image\/[^"]+)"[\s\S]*?>/gi, function (_, src) {
      return '![图片](' + src + ')';
    });
    s = s.replace(/!\[([^\]]*)\]\((data:image\/[^)]+)\)/g, function (_, alt, src) {
      return '<img src="' + src.replace(/"/g, '&quot;') + '" alt="' + escapeHtml(alt) + '" class="formula-inline-img">';
    });
    var out = '', i = 0, len = s.length, buf = '';
    var inBlock = false, inParen = false, inDollar = false;
    while (i < len) {
      if (inBlock) {
        if (s.substr(i, 2) === '$$') { out += renderOne(buf, true); buf = ''; inBlock = false; i += 2; continue; }
        buf += s[i++]; continue;
      }
      if (inParen) {
        if (s[i] === '\\' && s[i + 1] === ')') { out += renderOne(buf, false); buf = ''; inParen = false; i += 2; continue; }
        buf += s[i++]; continue;
      }
      if (inDollar) {
        if (s[i] === '$') { out += renderOne(buf, false); buf = ''; inDollar = false; i++; continue; }
        buf += s[i++]; continue;
      }
      if (s.substr(i, 2) === '$$') { out += bold(buf); buf = ''; inBlock = true; i += 2; continue; }
      if (s.substr(i, 2) === '\\(') { out += bold(buf); buf = ''; inParen = true; i += 2; continue; }
      if (s[i] === '$') { out += bold(buf); buf = ''; inDollar = true; i++; continue; }
      buf += s[i++];
    }
    if (inBlock) out += escapeHtml('$$' + buf);
    else if (inParen) out += escapeHtml('\\(' + buf);
    else if (inDollar) out += escapeHtml('$' + buf);
    else out += bold(buf);
    out = out.replace(/\n/g, '<br>\n');
    return forDownload ? '<div class="formula-content">' + out + '</div>' : out;
  }
  /** 判断一段文本是否像纯 LaTeX（无 $ 包裹的公式行） */
  function looksLikeBareLatex(text) {
    if (!text || text.indexOf('\\') === -1) return false;
    var t = text.trim();
    if (!t) return false;
    return /^[\s\w\\{}^_=\-+.,();\[\]\/\*]+$/.test(t) && /\\[a-zA-Z]+/.test(t);
  }

  /** 单行内：将“像公式”的片段用 $...$ 包裹（用于中英混排、AI 回答等） */
  function wrapInlineLatexInLine(line) {
    if (!line || /\$/.test(line)) return line;
    return line.replace(/([A-Za-z0-9\\\s{}^_=\-+.,();\/\[\]*]+)/g, function (m) {
      var t = m.trim();
      if (t.length < 1) return m;
      if ((/\\/.test(t) || /_[a-zA-Z0-9]|\^[a-zA-Z0-9]/.test(t)) && /^[A-Za-z0-9\\\s{}^_=\-+.,();\/\[\]*]+$/.test(t))
        return '$' + t + '$';
      return m;
    });
  }

  /**
   * 对粘贴的纯文本做 LaTeX 标注：整行公式用 $$...$$，行内公式用 $...$
   * 支持：纯 LaTeX、中英混排、AI 生成的回答（含公式的段落）
   */
  function wrapLaTeXInPastedText(text) {
    if (!text || typeof text !== 'string') return text;
    if (text.indexOf('\\') === -1 && !/_[a-zA-Z0-9]|\^[a-zA-Z0-9]/.test(text)) return text;
    var lines = text.split(/\r?\n/);
    var out = [];
    for (var i = 0; i < lines.length; i++) {
      var line = lines[i];
      if (/\$/.test(line)) {
        out.push(line);
      } else if (looksLikeBareLatex(line)) {
        out.push('$$' + line + '$$');
      } else {
        out.push(wrapInlineLatexInLine(line));
      }
    }
    return out.join('\n');
  }

  /** 在 HTML 字符串中把 $...$、$$...$$ 以及“裸” LaTeX 行替换为 KaTeX 渲染结果 */
  function renderLatexInHtml(html) {
    if (!html || typeof html !== 'string') return '';
    var s = String(html);
    s = s.replace(/&#36;/g, '$').replace(/&dollar;/gi, '$');
    s = s.replace(/\$\$([\s\S]*?)\$\$/g, function (_, latex) { return renderOne(latex, true); });
    s = s.replace(/\$([^$]+)\$/g, function (_, latex) { return renderOne(latex, false); });
    s = s.replace(/>([^<]+)</g, function (_, text) {
      var t = text.trim();
      if (looksLikeBareLatex(t)) {
        try { return '>' + renderOne(t, t.indexOf('\n') !== -1) + '<'; } catch (e) { return '>' + text + '<'; }
      }
      return '>' + text + '<';
    });
    return s;
  }

  g.FormulaHelper = { renderToHtml: renderToHtml, renderLatexInHtml: renderLatexInHtml, renderOne: renderOne, escapeHtml: escapeHtml, wrapLaTeXInPastedText: wrapLaTeXInPastedText };
})(typeof window !== 'undefined' ? window : this);
