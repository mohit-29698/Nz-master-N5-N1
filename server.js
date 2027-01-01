// Run: FEED_URL="https://your-permitted-feed/rss.xml" node server.js  (Node 18+)
// Fetches on demand. Writes nothing to disk or a database; no article cache.
const http = require('http'), fs = require('fs'), path = require('path');
const FEED = process.env.FEED_URL, PORT = process.env.PORT || 3000;
// Only these files are public. server.js, src/ and everything else stay private.
const TYPES = {'.html':'text/html', '.js':'text/javascript', '.css':'text/css'};
const PUBLIC = /^\/((index|login)\.html|(css|js|config)\/[\w\/-]+\.(js|css))$/;
const text = (x, tag) => ((x.match(new RegExp(`<${tag}[^>]*>([\\s\\S]*?)</${tag}>`)) || [])[1] || '')
  .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1').replace(/<[^>]*>/g, '')
  .replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&amp;/g, '&').trim();
const send = (res, code, type, body) => { res.writeHead(code, {'Content-Type': type, 'Cache-Control': 'no-store'}); res.end(body); };
http.createServer(async (req, res) => {
  const url = req.url.split('?')[0];
  if (url !== '/api/news') {
    const file = url === '/' ? '/index.html' : url;
    if (!PUBLIC.test(file)) return send(res, 404, 'text/plain', 'Not found');
    return fs.readFile(path.join(__dirname, file), (err, data) => err
      ? send(res, 404, 'text/plain', 'Not found')
      : send(res, 200, TYPES[path.extname(file)] + '; charset=utf-8', data));
  }
  try {
    if (!FEED) throw new Error('FEED_URL is not set');
    const r = await fetch(FEED, {signal: AbortSignal.timeout(8000)});
    if (!r.ok) throw new Error('Feed returned ' + r.status);
    const items = ((await r.text()).match(/<item[\s>][\s\S]*?<\/item>/g) || []).slice(0, 10)
      .map(x => ({title: text(x, 'title'), summary: text(x, 'description'), link: text(x, 'link'), date: text(x, 'pubDate')}));
    send(res, 200, 'application/json; charset=utf-8', JSON.stringify(items));
  } catch (e) { send(res, 502, 'application/json', JSON.stringify({error: e.message})); }
}).listen(PORT, () => console.log('http://localhost:' + PORT));
