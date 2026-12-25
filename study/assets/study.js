/* EGN 6430 Study Exercise: shared behavior for all modules. Each module page defines window.MODULE. */
(() => {
const M = window.MODULE, $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const FACT = {F:'Fundamental skills', A:'Authentic learning', C:'Conceptual understanding', T:'critical Thinking'};
const ltr = i => String.fromCharCode(97 + i);
const les = id => M.lessons.find(l => l.id === id);
let st; try { st = JSON.parse(localStorage.getItem(M.key) || '{}') } catch (e) { st = {} }
st.ex = st.ex || {}; st.qz = st.qz || {}; st.fc = st.fc || {};
const save = () => { try { localStorage.setItem(M.key, JSON.stringify(st)) } catch (e) {} };
/* a long equation gets its own scrolling line on small screens */
const fit = () => $$('mjx-container').forEach(c => { const g = c.querySelector('svg'); if (!g || !c.offsetParent) return; c.classList.remove('wide');
  let b = c.parentElement; while (b && getComputedStyle(b).display === 'inline') b = b.parentElement;
  if (g.getBoundingClientRect().right > b.getBoundingClientRect().right + 1 || g.getBoundingClientRect().width > b.clientWidth) c.classList.add('wide') });
const math = el => { if (window.MathJax && MathJax.typesetPromise) MathJax.typesetPromise([el]).then(fit).catch(() => {}) };
const badge = f => `<span class="fact ${f}" role="img" aria-label="${f}: ${FACT[f]}" title="${FACT[f]}">${f}</span>`;
const link = (o, arrow) => o ? (o.href ? `<a href="${o.href}">${arrow < 0 ? '← ' : ''}${o.text}${arrow > 0 ? ' →' : ''}</a>` : `<span aria-disabled="true">${arrow < 0 ? '← ' : ''}${o.text}${arrow > 0 ? ' →' : ''}</span>`) : '';
const nav = `<nav class="mnav" aria-label="Modules">${link(M.prev, -1)}<a href="../">☰ All modules</a>${link(M.next, 1)}</nav>`;

$('#app').innerHTML = `
<header class="top"><div class="wrap">${nav}<h1>${M.title}</h1><p>${M.intro}</p>
<div class="stats"><span><b id="sE"></b>exercises correct</span><span><b id="sQ"></b>quiz correct</span><span><b id="sF"></b>cards known</span></div></div></header>
<div class="tabs"><div class="wrap" role="tablist">${M.notes ? '<button role="tab" data-t="nt" aria-selected="false">Review</button>' : ''}<button role="tab" data-t="ex" aria-selected="true">Exercises</button><button role="tab" data-t="qz" aria-selected="false">Quiz</button><button role="tab" data-t="fc" aria-selected="false">Flashcards</button></div></div>
<main><div class="wrap">
<div class="chips" id="lessons" role="group" aria-label="Choose a lesson"></div>
${M.notes ? '<section id="nt" hidden><p class="lead">Read the short review first. Then try the exercise and the quiz question of the same lesson.</p>' + M.notes.map(n => `<article class="box note" data-l="${n.l}"><h3>${n.t}</h3>${n.b}</article>`).join('') + '</section>' : ''}
<section id="ex"><p class="lead">Solve on paper, choose your answer, then press <b>Check</b>. Open a hint only if you're stuck, and the solution last.</p>
<div class="legend"><details><summary>What do F, A, C and T mean?</summary><ul>
<li>${badge('F')}<span><b>Fundamental skills.</b> Solve it yourself with pencil and paper.</span></li>
<li>${badge('A')}<span><b>Authentic learning.</b> Use the topic in real work, such as your own job or research.</span></li>
<li>${badge('C')}<span><b>Conceptual understanding.</b> Explain the idea, not just the calculation.</span></li>
<li>${badge('T')}<span><b>critical Thinking.</b> Judge a situation and defend your decision.</span></li></ul>
<p>Using AI to study: try F and C problems without AI first, because homework and the final exam test them without AI. For A and T, AI can help you explore, but you check its answer and make the decision.</p></details></div>
<div id="exL"></div></section>
<section id="qz" hidden><p class="lead">One quick question per lesson, based on a flashcard.</p><div id="qzL"></div><button class="btn" id="qR">Reset quiz</button></section>
<section id="fc" hidden><p class="lead">Click the card or press Space to flip it. Use the arrow keys to move.</p>
<div class="card" id="card" tabindex="0" role="button" aria-live="polite"></div>
<div class="ctl"><button class="btn" id="fP">← Back</button><button class="btn" id="fB">Still learning</button><button class="btn pri" id="fG">I know it</button><button class="btn" id="fN">Next →</button></div>
<p class="lead center" id="fPos" style="margin-top:10px"></p>
<div class="ctl"><button class="chip" id="fRev" aria-pressed="false">Still learning only</button><button class="chip" id="fSh">Shuffle</button></div></section>
</div></main><footer class="foot">${nav}</footer>`;

/* ---------- lesson choice, shared by the three tabs ---------- */
let tab = M.notes ? 'nt' : 'ex', cur = 'all';
const list = {nt: M.notes || [], ex: M.ex, qz: M.qz, fc: M.fc}, ids = M.notes ? ['nt', 'ex', 'qz', 'fc'] : ['ex', 'qz', 'fc'];
const inLesson = o => cur === 'all' || o.l === cur;
const lessonDone = id => { const e = M.ex.filter(x => x.l === id && x.p); return e.length && e.every(x => st.ex[x.id]) };
function chips() {
  const ls = M.lessons.filter(l => list[tab].some(o => o.l === l.id));
  if (cur !== 'all' && !ls.some(l => l.id === cur)) cur = 'all';
  $('#lessons').innerHTML = [{id:'all', short:'All'}, ...ls].map(l => `<button class="chip" data-l="${l.id}" aria-pressed="${l.id === cur}">${l.short}${tab === 'ex' && l.id !== 'all' && lessonDone(l.id) ? '<span class="ck1" aria-label="done">✓</span>' : ''}</button>`).join('');
}
function apply() {
  chips();
  $$('#exL [data-l], #qzL [data-l], #nt [data-l]').forEach(n => n.hidden = !(cur === 'all' || n.dataset.l.split(' ').includes(cur)));
  ids.forEach(id => $('#' + id).hidden = id !== tab);
  $$('.tabs button').forEach(b => b.setAttribute('aria-selected', b.dataset.t === tab));
  if (tab === 'fc') { pos = 0; back = false; card() } else fit();
}
$('#lessons').addEventListener('click', e => { const b = e.target.closest('.chip'); if (!b) return; cur = b.dataset.l;
  try { history.replaceState(null, '', cur === 'all' ? location.pathname + location.search : '#' + cur) } catch (x) {}
  apply(); $(`#lessons [data-l="${cur}"]`).focus({preventScroll: true}) });
$$('.tabs button').forEach(b => b.addEventListener('click', () => { tab = b.dataset.t; apply() }));

function stats() {
  const sc = M.ex.filter(e => e.p);
  $('#sE').textContent = sc.filter(e => st.ex[e.id]).length + '/' + sc.length;
  $('#sQ').textContent = M.qz.filter(q => st.qz[q.id] === q.a).length + '/' + M.qz.length;
  $('#sF').textContent = M.fc.filter(c => st.fc[c.t] === 1).length + '/' + M.fc.length;
}

/* ---------- exercises ---------- */
const fold = (cls, title, body) => `<details class="${cls}"><summary>${title}</summary><div class="dv">${body}</div></details>`;
let group = '';
$('#exL').innerHTML = M.ex.map(e => {
  const L = les(e.l); let h = '';
  if (L.group !== group) { group = L.group; h = `<h2 class="lesson" data-l="${M.lessons.filter(x => x.group === group).map(x => x.id).join(' ')}">${group}</h2>` }
  const parts = (e.p || []).map((p, k) => `<div class="part${k === 0 && e.q ? ' sep' : ''}" data-k="${k}"><div class="q">${p.q}</div><div class="how">${p.a.length > 1 || p.multi ? 'Select all correct answers' : 'Select one answer'}</div><div class="opts">${p.o.map((o, j) => `<label class="ck"><input type="${p.a.length > 1 || p.multi ? 'checkbox' : 'radio'}" name="${e.id}-${k}"><span>${ltr(j)}) ${o}</span><span class="mk"></span></label>`).join('')}</div></div>`).join('');
  return h + `<article class="box${st.ex[e.id] ? ' done' : ''}" data-l="${e.l}" id="${e.id}"><div class="bh">${badge(e.f)}<div><h3>${e.t}</h3><p class="sub">${L.full}${e.m ? ' · ' + e.m : ''}</p></div></div>${e.q ? `<div class="q">${e.q}</div>` : ''}${parts}${e.p ? `<div class="row"><button class="btn pri" data-do="check">Check</button><button class="btn" data-do="again">Try again</button></div><p class="fb" role="status"></p>` : ''}${(e.h || []).map((x, i) => fold('', e.h.length > 1 ? 'Hint ' + (i + 1) : 'Hint', x)).join('')}${(e.more || []).map(x => fold('', x[0], x[1])).join('')}${e.s ? fold('sol', 'Solution', e.s) : ''}</article>`;
}).join('');
const clear = box => box.querySelectorAll('.ck').forEach(l => { l.classList.remove('r', 'w'); l.querySelector('.mk').textContent = '' });
$('#exL').addEventListener('click', ev => {
  const b = ev.target.closest('[data-do]'); if (!b) return;
  const box = b.closest('.box'), e = M.ex.find(x => x.id === box.id), fb = box.querySelector('.fb');
  clear(box);
  if (b.dataset.do === 'again') { box.querySelectorAll('input').forEach(i => i.checked = false); fb.textContent = ''; return }
  let wrong = 0, missing = 0, blank = 0;
  e.p.forEach((p, k) => { const ins = [...box.querySelectorAll(`.part[data-k="${k}"] input`)];
    if (!ins.some(i => i.checked)) { blank++; return }
    ins.forEach((i, j) => { const good = p.a.includes(j), lab = i.closest('.ck');
      if (i.checked) { lab.classList.add(good ? 'r' : 'w'); lab.querySelector('.mk').textContent = good ? '✓ correct' : '✗ not correct'; if (!good) wrong++ }
      else if (good && (p.a.length > 1 || p.multi)) missing++ }) });
  if (!wrong && !missing && !blank) { fb.innerHTML = '<b class="r">Correct!</b> Open the solution to compare your steps.'; st.ex[e.id] = true; box.classList.add('done') }
  else { const m = [];
    if (wrong) m.push(`${wrong} marked ✗ to rethink`); if (missing) m.push(`${missing} more correct answer${missing > 1 ? 's' : ''} to find`); if (blank) m.push(`${blank} question${blank > 1 ? 's' : ''} not answered yet`);
    fb.innerHTML = `<b class="w">Not yet:</b> ${m.join(', ')}.` }
  save(); stats(); chips();
});

/* ---------- quiz ---------- */
function quiz() {
  $('#qzL').innerHTML = M.qz.map(q => { const a = st.qz[q.id], d = a !== undefined;
    return `<article class="box" data-l="${q.l}" id="${q.id}"><div class="bh">${badge(q.f)}<div><h3>${les(q.l).short}</h3><p class="sub">Flashcard: ${q.c}</p></div></div><div class="q">${q.q}</div><div class="opts">${q.o.map((o, j) => `<button class="opt${d && j === q.a ? ' r' : ''}${d && j === a && a !== q.a ? ' w' : ''}" data-j="${j}"${d ? ' disabled' : ''}>${ltr(j)}) ${o}</button>`).join('')}</div>${d ? `<p class="fb"><b class="${a === q.a ? 'r' : 'w'}">${a === q.a ? 'Correct.' : 'Not quite.'}</b> ${q.e}</p>` : fold('', 'Hint', q.h)}</article>` }).join('');
  math($('#qzL'));
}
$('#qzL').addEventListener('click', e => { const b = e.target.closest('.opt'); if (!b || b.disabled) return; st.qz[b.closest('.box').id] = +b.dataset.j; save(); quiz(); stats(); apply() });
$('#qR').addEventListener('click', () => { st.qz = {}; save(); quiz(); stats(); apply() });

/* ---------- flashcards ---------- */
let order = M.fc.slice(), pos = 0, back = false, rev = false;
const deck = () => order.filter(c => inLesson(c) && (!rev || st.fc[c.t] !== 1));
function card() {
  const d = deck(), el = $('#card');
  if (!d.length) { el.className = 'card'; el.innerHTML = '<div>You marked every card here as known. Turn off "Still learning only" to review them again.</div>'; $('#fPos').textContent = ''; return }
  pos = (pos + d.length) % d.length; const c = d[pos], s = st.fc[c.t];
  el.className = 'card' + (back ? ' back' : '');
  el.innerHTML = `<div><small>${les(c.l).short} · ${back ? 'Answer' : 'Term'}${s === 1 ? ' · known' : s === 0 ? ' · still learning' : ''}</small>${back ? c.d : c.t}</div>`;
  $('#fPos').textContent = `Card ${pos + 1} of ${d.length}`; math(el);
}
const flip = () => { back = !back; card() }, go = n => { pos += n; back = false; card() };
const mark = v => { const d = deck(); if (!d.length) return; st.fc[d[pos].t] = v; save(); stats(); if (rev && v === 1) { back = false; card() } else go(1) };
$('#card').addEventListener('click', flip);
$('#fP').addEventListener('click', () => go(-1)); $('#fN').addEventListener('click', () => go(1));
$('#fG').addEventListener('click', () => mark(1)); $('#fB').addEventListener('click', () => mark(0));
$('#fRev').addEventListener('click', e => { rev = !rev; e.currentTarget.setAttribute('aria-pressed', rev); pos = 0; back = false; card() });
$('#fSh').addEventListener('click', () => { for (let i = order.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [order[i], order[j]] = [order[j], order[i]] } pos = 0; back = false; card() });
document.addEventListener('keydown', e => { if (tab !== 'fc') return;
  if (e.key === 'ArrowRight') go(1); else if (e.key === 'ArrowLeft') go(-1);
  else if ((e.key === ' ' || e.key === 'Enter') && e.target.id === 'card') { e.preventDefault(); flip() }
  else if (e.key === ' ' && e.target === document.body) { e.preventDefault(); flip() } });

const fromHash = () => { const h = location.hash.slice(1); cur = les(h) ? h : 'all'; apply() };
window.addEventListener('hashchange', fromHash);
document.addEventListener('toggle', fit, true); window.addEventListener('resize', fit); window.addEventListener('load', () => { if (window.MathJax && MathJax.startup) MathJax.startup.promise.then(fit) });
quiz(); stats(); fromHash();
})();
