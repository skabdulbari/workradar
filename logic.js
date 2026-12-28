// Ranking is rule-based on purpose: a manager must be able to see WHY something is at the top.
const PRIORITY_POINTS = [40, 25, 12, 5];
const daysLeft = d => Math.round((Date.parse(d) - Date.parse(TODAY)) / 86400000);
const eventsFor = id => EVENTS.filter(e => e.item === id);

function score(item) {
  const reasons = [['P' + item.p + ' priority', PRIORITY_POINTS[item.p]]];
  const left = daysLeft(item.due);
  if (left < 0) reasons.push(['Overdue by ' + -left + ' day(s)', 25]);
  else if (left === 0) reasons.push(['Due today', 20]);
  else if (left <= 2) reasons.push(['Due in ' + left + ' day(s)', 10]);
  if (item.customer) reasons.push(['Affects a customer', 15]);
  if (item.blocked) reasons.push(['Blocked ' + item.blocked.days + ' day(s)', 10 + 5 * Math.min(item.blocked.days, 4)]);
  return { total: reasons.reduce((s, r) => s + r[1], 0), reasons };
}

// "Needs attention" = the manager has something to do, not just "important work".
function attention(item) {
  const flags = [];
  const esc = eventsFor(item.id).find(e => e.kind === 'escalation' && e.day === 'today');
  if (esc) flags.push({ why: 'Customer escalation from ' + esc.who, action: 'Confirm ' + item.owner + ' will send the customer an update' });
  if (item.blocked && item.blocked.days >= 2) flags.push({ why: 'Blocked for ' + item.blocked.days + ' days', action: 'Escalate: ' + item.blocked.on });
  if (daysLeft(item.due) < 0) flags.push({ why: 'Past due date', action: 'Agree a new date with ' + item.owner });
  if (item.reviewHrs > 24) flags.push({ why: 'Review waiting ' + item.reviewHrs + ' hours', action: 'Assign a reviewer' });
  if (item.status !== 'Blocked' && item.blocked) flags.push({ why: 'Jira says "' + item.status + '" but the owner reports a blocker', action: 'Update the ticket status' });
  return flags;
}

function buildView(hidden, person) {
  const open = ITEMS.filter(i => i.status !== 'Done' && !hidden[i.id] && (!person || i.owner === person))
    .map(i => ({ ...i, ...score(i), flags: attention(i) }))
    .sort((a, b) => b.total - a.total);
  const events = EVENTS.filter(e => e.day === 'today' && (!person || ITEMS.find(i => i.id === e.item).owner === person))
    .sort((a, b) => b.time.localeCompare(a.time));
  return {
    attention: open.filter(i => i.flags.length),
    top: open.slice(0, 5),
    blocked: open.filter(i => i.blocked),
    events, open
  };
}

function ruleBrief(v) {
  if (!v.open.length) return ['No open work in this view.'];
  const lines = [];
  if (v.attention[0]) lines.push('Start with ' + v.attention[0].id + ' (' + v.attention[0].title + '): ' + v.attention[0].flags[0].action + '.');
  lines.push(v.attention.length + ' item(s) need your action and ' + v.blocked.length + ' are blocked.');
  const done = v.events.filter(e => e.kind === 'done');
  if (done.length) lines.push('Progress today: ' + done.map(e => e.item).join(', ') + '.');
  return lines;
}
if (typeof module !== 'undefined') module.exports = { score, attention, buildView, ruleBrief };
