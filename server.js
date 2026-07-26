/**
 * 本地服务：静态页面 + 题目数据 API
 * 题目数据读写：项目目录下 data/questions.json
 * 运行：npm install 后执行 node server.js，浏览器访问 http://localhost:3000
 */
const http = require('http');
const fs = require('fs');
const path = require('path');

const PORT = 3000;
const ROOT = path.join(__dirname);
const DATA_FILE = path.join(ROOT, 'data', 'questions.json');

function ensureDataFile() {
  const dir = path.dirname(DATA_FILE);
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
  if (!fs.existsSync(DATA_FILE)) fs.writeFileSync(DATA_FILE, '[]', 'utf8');
}

function getMime(ext) {
  const map = { '.html': 'text/html', '.css': 'text/css', '.js': 'application/javascript', '.json': 'application/json', '.ico': 'image/x-icon' };
  return map[ext] || 'application/octet-stream';
}

const server = http.createServer(function (req, res) {
  const url = req.url.split('?')[0];
  const isGetQuestions = req.method === 'GET' && (url === '/api/questions' || url === '/api/questions/');
  const isSaveQuestions = req.method === 'POST' && (url === '/api/questions' || url === '/api/questions/');

  if (isGetQuestions) {
    ensureDataFile();
    try {
      const raw = fs.readFileSync(DATA_FILE, 'utf8');
      const data = JSON.parse(raw);
      res.setHeader('Content-Type', 'application/json; charset=utf-8');
      res.setHeader('Access-Control-Allow-Origin', '*');
      res.end(JSON.stringify(Array.isArray(data) ? data : []));
    } catch (e) {
      res.setHeader('Content-Type', 'application/json; charset=utf-8');
      res.setHeader('Access-Control-Allow-Origin', '*');
      res.statusCode = 500;
      res.end(JSON.stringify([]));
    }
    return;
  }

  if (isSaveQuestions) {
    let body = '';
    req.on('data', function (chunk) { body += chunk; });
    req.on('end', function () {
      ensureDataFile();
      try {
        const list = JSON.parse(body);
        if (!Array.isArray(list)) throw new Error('not array');
        fs.writeFileSync(DATA_FILE, JSON.stringify(list, null, 2), 'utf8');
        res.setHeader('Content-Type', 'application/json; charset=utf-8');
        res.setHeader('Access-Control-Allow-Origin', '*');
        res.statusCode = 200;
        res.end(JSON.stringify({ ok: true }));
      } catch (e) {
        res.setHeader('Content-Type', 'application/json; charset=utf-8');
        res.setHeader('Access-Control-Allow-Origin', '*');
        res.statusCode = 400;
        res.end(JSON.stringify({ ok: false }));
      }
    });
    return;
  }

  // 静态文件
  let filePath = path.join(ROOT, url === '/' ? 'index.html' : url.replace(/^\//, ''));
  if (!path.normalize(filePath).startsWith(ROOT)) {
    res.statusCode = 403;
    res.end();
    return;
  }
  if (fs.existsSync(filePath) && fs.statSync(filePath).isFile()) {
    const ext = path.extname(filePath);
    res.setHeader('Content-Type', getMime(ext));
    res.end(fs.readFileSync(filePath));
    return;
  }
  res.statusCode = 404;
  res.end('Not Found');
});

ensureDataFile();
server.listen(PORT, function () {
  console.log('高中物理试题分类系统 已启动: http://localhost:' + PORT);
  console.log('题目数据文件: data/questions.json');
});
