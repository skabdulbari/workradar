const $ = id => document.getElementById(id);
const esc = s => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const store = {
  get(k) { try { return JSON.parse(localStorage.getItem(k)); } catch { return null; } },
  set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} }
};
let hidden = store.get('wr-hidden') || {}, person = '', view;

const chips = id => [...new Set(eventsFor(id).map(e => e.source))].map(s => `<span class="chip ${s}">${s}</span>`).join('');
const card = (i, extra) => `<button class="card p${i.p}" data-id="${i.id}">
  <span class="row"><b>${esc(i.title)}</b><span class="tag">P${i.p}</span></span>
  <span class="meta">${i.id} · ${esc(i.owner)} · ${esc(i.status)} · due ${new Date(i.due + 'T12:00').toLocaleDateString('en-GB', {day:'numeric', month:'short'})}</span>
  ${extra}<span class="chips">${chips(i.id)}</span></button>`;
const list = (el, arr, fn, empty) => $(el).innerHTML = arr.length ? arr.map(fn).join('') : `<p class="empty">${empty}</p>`;

function render() {
  view = buildView(hidden, person);
  $('k-att').textContent = view.attention.length;
  $('k-blk').textContent = view.blocked.length;
  $('k-top').textContent = view.top.length;
  $('k-upd').textContent = view.events.length;
  $('team').innerHTML = ['', ...TEAM].map(n => `<button class="pill ${n === person ? 'on' : ''}" data-person="${n}">${n || 'Whole team'}</button>`).join('');
  list('attention', view.attention, i => card(i, `<span class="why">${esc(i.flags[0].why)}</span><span class="next">→ ${esc(i.flags[0].action)}</span>`), 'Nothing needs your action.');
  list('top', view.top, (i, n) => card(i, `<span class="meta">Rank ${n + 1} · score ${i.total}</span>`), 'No open work.');
  list('blocked', view.blocked, i => card(i, `<span class="why">Waiting on ${esc(i.blocked.on)} · ${i.blocked.days} day(s)</span>`), 'Nobody is blocked.');
  list('timeline', view.events, e => `<li><time>${e.time}</time><div><span class="chip ${e.source}">${e.source}</span> <b>${esc(e.who)}</b> · <button class="link" data-id="${e.item}">${e.item}</button><br>${esc(e.text)}</div></li>`, 'No updates today.');
  $('brief').textContent = ruleBrief(view).join('\n');
  $('brief-label').textContent = 'Rule-based summary';
  $('hidden-note').textContent = Object.keys(hidden).length ? Object.keys(hidden).length + ' item(s) marked handled' : '';
}

function openItem(id) {
  const i = { ...ITEMS.find(x => x.id === id) }; Object.assign(i, score(i), { flags: attention(i) });
  const to = i.blocked ? i.blocked.on.split(' to ')[0] : i.owner;
  const draft = i.blocked ? `Hi ${to}, ${i.id} (${i.title}) has been waiting ${i.blocked.days} day(s). Could you ${i.blocked.on.slice(i.blocked.on.indexOf(' to ') + 4)}? When can we expect this?`
    : `Hi ${i.owner}, could you share a quick update on ${i.id} (${i.title}) today? Anything you need from me?`;
  $('d-body').innerHTML = `<h2>${esc(i.title)}</h2><p class="meta">${i.id} · ${esc(i.owner)} · ${esc(i.status)}</p>
    ${i.flags.map(f => `<p class="why">${esc(f.why)} → ${esc(f.action)}</p>`).join('')}
    <h3>Why it is ranked here (score ${i.total})</h3><ul>${i.reasons.map(r => `<li>${esc(r[0])} <b>+${r[1]}</b></li>`).join('')}</ul>
    <h3>Evidence from your tools</h3><ul>${eventsFor(id).map(e => `<li><span class="chip ${e.source}">${e.source}</span> ${e.day} ${e.time}, ${esc(e.who)}: ${esc(e.text)}</li>`).join('') || '<li>No recent activity.</li>'}</ul>
    <h3>Draft follow-up (you review before sending)</h3><textarea id="draft" rows="4">${esc(draft)}</textarea>
    <div class="row"><button class="btn" id="copy">Copy message</button><button class="btn ghost" id="handle">Mark handled</button></div>`;
  $('copy').onclick = () => navigator.clipboard.writeText($('draft').value).then(() => $('copy').textContent = 'Copied ✓', () => { $('draft').select(); $('copy').textContent = 'Press Ctrl+C'; });
  $('handle').onclick = () => { hidden[id] = true; store.set('wr-hidden', hidden); $('drawer').close(); render(); };
  $('drawer').showModal();
}

async function ask(question) {
  const key = $('key').value.trim();
  if (!key) { $('brief-label').textContent = 'Rule-based summary (add a Gemini key under "AI settings" to ask AI)'; $('settings').open = true; return; }
  const v = view;
  $('brief-label').textContent = 'AI is thinking…'; $('ask-btn').disabled = $('ai-btn').disabled = true;
  try {
    const answer = await askGemini(question, v, key);
    if (v !== view) return;   // the filter changed while waiting
    $('brief').textContent = answer; $('brief-label').textContent = 'AI answer (Gemini) · verify before acting';
  } catch (e) {
    if (v === view) $('brief-label').textContent = 'AI unavailable: ' + e.message + '. Showing the last summary.';
  } finally { $('ask-btn').disabled = $('ai-btn').disabled = false; }
}

document.addEventListener('click', e => {
  const item = e.target.closest('[data-id]'), who = e.target.closest('[data-person]');
  if (item) openItem(item.dataset.id);
  if (who) { person = who.dataset.person; render(); }
});
$('ai-btn').onclick = () => ask('Give me my morning brief: what needs my action first, who is blocked, and what progressed.');
$('ask-form').onsubmit = e => { e.preventDefault(); if ($('q').value.trim()) ask($('q').value.trim()); };
$('close').onclick = () => $('drawer').close();
$('reset').onclick = () => { hidden = {}; store.set('wr-hidden', hidden); render(); };
render();
