const fs = require('fs');
const path = require('path');

// 把多文件站点打包成单个自包含 HTML（可直接双击打开、可分享）
let html = fs.readFileSync('index.html', 'utf8');

// 0. 版本号：根目录 VERSION 是唯一来源，构建时写入 <meta name="yike-version">
const version = fs.readFileSync('VERSION', 'utf8').trim();
if (!/^\d+\.\d+\.\d+$/.test(version)) throw new Error('VERSION 内容应为 x.y.z 形式的单行版本号');
if (!html.includes('content="__YIKE_VERSION__"')) throw new Error('找不到版本占位 __YIKE_VERSION__');
html = html.replace('content="__YIKE_VERSION__"', 'content="' + version + '"');

// 1. 样式内联
const css = fs.readFileSync('css/main.css', 'utf8');
if (!html.includes('<link rel="stylesheet" href="css/main.css">')) throw new Error('找不到样式引用');
html = html.replace('<link rel="stylesheet" href="css/main.css">', '<style>\n' + css + '\n</style>');

// 2. 图标内联为 data URI；manifest / apple-touch-icon 在单文件里移除
const favicon = fs.readFileSync('assets/favicon.svg', 'utf8');
const faviconUri = 'data:image/svg+xml;base64,' + Buffer.from(favicon).toString('base64');
html = html.replace(/<link rel="icon"[^>]*>/, '<link rel="icon" href="' + faviconUri + '" type="image/svg+xml">');
html = html.replace(/[ \t]*<link rel="apple-touch-icon"[^>]*>\r?\n/, '');
html = html.replace(/[ \t]*<link rel="manifest"[^>]*>\r?\n/, '');

// 3. 脚本内联：用区间切片替换整段，避免正则转义问题
const files = ['js/data.js', 'js/store.js', 'js/ui.js', 'js/games.js', 'js/app.js'];
const startTag = '<script src="js/data.js"></script>';
const endTag = '<script src="js/app.js"></script>';
const start = html.indexOf(startTag);
const end = html.indexOf(endTag);
if (start < 0 || end < 0) throw new Error('找不到脚本标签');
let scripts = '';
for (const f of files) {
  const code = fs.readFileSync(f, 'utf8').replace(/<\/script>/gi, '<\\/script>');
  scripts += '\n<script>\n' + code + '\n</script>';
}
html = html.slice(0, start) + scripts.trimStart() + html.slice(end + endTag.length);

if (/<(script src|link rel="stylesheet")/.test(html)) throw new Error('打包后仍有外部资源引用');
fs.mkdirSync('dist', { recursive: true });
const out = path.join('dist', '忆刻.html');
fs.writeFileSync(out, html);
console.log('built', out, fs.statSync(out).size, 'bytes');
