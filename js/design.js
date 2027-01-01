/* Preview design on top of the real app screens. The app's data and click handlers are reused,
   the original list stays (hidden) and each path button clicks the original item. Load after app.js. */
(function(){
  const main = document.getElementById('main');
  const ITEM = /vocabOpenLesson\(|openUnit\('gram'|skmGo\('lesson'/;
  const X = [50,66,70,60,40,32];
  let seen = [];
  try { const s = JSON.parse(localStorage.getItem('nz-path')); if (Array.isArray(s)) seen = s; } catch (e) {}
  const el = (tag, cls, text) => { const n = document.createElement(tag); n.className = cls; if (text) n.textContent = text; return n; };

  function makePath(box){
    const items = [...box.children];
    if (!items.length || !items.every(i => ITEM.test(i.getAttribute('onclick') || ''))) return;
    const book = main.querySelector('h1')?.textContent || '';
    const path = el('div','nzp'); let current = false;
    items.forEach((item, i) => {
      const key = S.level + '|' + book + '|' + item.getAttribute('onclick');
      const title = (item.querySelector('.kl-title, .main b') || item).textContent;
      const sub = (item.querySelector('.kl-meta, .main span') || {}).textContent || '';
      const x = X[i % 6], done = seen.includes(key), now = !done && !current;
      if (now) current = true;
      const step = el('div','nzp-step');
      const node = el('button','nzp-node' + (done ? ' done' : now ? ' now' : ''), done ? '✓' : String(i + 1));
      node.style.left = x + '%';
      node.setAttribute('aria-label', title);
      node.onclick = () => {
        if (!seen.includes(key)) seen.push(key);
        try { localStorage.setItem('nz-path', JSON.stringify(seen)); } catch (e) {}
        item.click();
      };
      const label = el('div','nzp-label', title);
      label.append(el('small','',sub));
      if (x > 50) { label.style.right = `calc(${100 - x}% + 50px)`; label.style.textAlign = 'right'; }
      else label.style.left = `calc(${x}% + 50px)`;
      step.append(node, label);
      if (i < items.length - 1) step.insertAdjacentHTML('beforeend',
        `<svg viewBox="0 0 100 40" preserveAspectRatio="none"><path d="M${x} 0L${X[(i+1)%6]} 40" vector-effect="non-scaling-stroke"/></svg>`);
      path.append(step);
    });
    box.style.display = 'none';
    box.dataset.nzp = '1';
    box.after(path);
  }

  function apply(){
    main.querySelectorAll('.kl-grid:not([data-nzp]), .list:not([data-nzp])').forEach(makePath);
    if (S.section === 'reading') main.querySelector('.card[style*="font-size:19px"]')?.classList.add('passage');
    const input = document.getElementById('chatIn');
    if (S.section === 'conversation' && input && !main.querySelector('.replies')) {
      const box = el('div','replies');
      ['朝ごはんを食べました。','まだ何も食べていません。','お茶を飲みました。'].forEach(t => {
        const b = el('button','jp',t);
        b.onclick = () => { input.value = t; sendChat(); };
        box.append(b);
      });
      input.parentElement.before(box);
    }
  }
  new MutationObserver(apply).observe(main, {childList:true, subtree:true});
  apply();
})();
