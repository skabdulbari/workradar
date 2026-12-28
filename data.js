// All data is fictional. It imitates what Jira, GitHub, Slack and Email connectors would return.
const TODAY = '2026-12-28';
const TEAM = ['Aisha', 'Ben', 'Carlos', 'Divya', 'Ethan', 'Farah'];
// p: priority 0-3 | due: date | blocked: {on, days} | customer: affects a customer | reviewHrs: hours a PR has waited
const ITEMS = [
  {id:'PAY-142', title:'Checkout fails for some saved cards', owner:'Ben', p:0, due:'2026-12-28', status:'In Progress', customer:true},
  {id:'AUTH-88', title:'SSO login rollout for Acme', owner:'Aisha', p:1, due:'2026-12-29', status:'Blocked', customer:true, blocked:{on:'Acme IT to send the SAML certificate', days:3}},
  {id:'DATA-57', title:'Nightly billing export job', owner:'Carlos', p:1, due:'2026-12-27', status:'In Progress', blocked:{on:'DevOps to grant database access', days:2}},
  {id:'MOB-31', title:'Android crash on notifications tab', owner:'Divya', p:1, due:'2026-12-30', status:'In Review', reviewHrs:30},
  {id:'PAY-150', title:'Refund API for support team', owner:'Ethan', p:2, due:'2026-12-31', status:'In Progress', blocked:{on:'Ben to review the API contract', days:1}},
  {id:'WEB-204', title:'New pricing page', owner:'Farah', p:2, due:'2026-12-28', status:'In Review', reviewHrs:5},
  {id:'OPS-19', title:'Alert delay on production monitoring', owner:'Carlos', p:1, due:'2026-12-31', status:'In Progress'},
  {id:'WEB-198', title:'Dashboard load time improvement', owner:'Farah', p:2, due:'2027-01-05', status:'In Progress'},
  {id:'MOB-29', title:'Fingerprint login', owner:'Divya', p:2, due:'2026-12-28', status:'Done'},
  {id:'DOC-12', title:'API docs for webhooks', owner:'Aisha', p:3, due:'2027-01-08', status:'To Do'}
];
// kind: done | blocker | escalation | request | update
const EVENTS = [
  {day:'today', time:'08:05', source:'Email', who:'Priya (Acme)', item:'PAY-142', kind:'escalation', text:'Our customers still cannot pay with saved cards. We need an update by 2 PM.'},
  {day:'today', time:'08:40', source:'Slack', who:'Ben', item:'PAY-142', kind:'update', text:'Found the cause: expired card tokens. Fix is in progress.'},
  {day:'today', time:'09:10', source:'GitHub', who:'Ben', item:'PAY-142', kind:'update', text:'Opened draft PR #412: refresh expired card tokens.'},
  {day:'today', time:'09:15', source:'Slack', who:'Carlos', item:'DATA-57', kind:'blocker', text:'Still no database access. The export failed again last night.'},
  {day:'today', time:'09:30', source:'Jira', who:'Divya', item:'MOB-29', kind:'done', text:'Moved MOB-29 to Done.'},
  {day:'today', time:'09:45', source:'GitHub', who:'Divya', item:'MOB-31', kind:'request', text:'PR #398 is waiting for review since yesterday.'},
  {day:'today', time:'10:05', source:'Slack', who:'Aisha', item:'AUTH-88', kind:'blocker', text:'Acme IT has not sent the certificate. I followed up twice.'},
  {day:'today', time:'10:20', source:'GitHub', who:'Farah', item:'WEB-204', kind:'request', text:'PR #405 for the pricing page is ready for review.'},
  {day:'today', time:'10:45', source:'Slack', who:'Ethan', item:'PAY-150', kind:'blocker', text:'Waiting for Ben to review the refund API contract. He is on the checkout bug.'},
  {day:'today', time:'11:00', source:'GitHub', who:'Carlos', item:'OPS-19', kind:'done', text:'Merged PR #401: shorter alert check interval.'},
  {day:'today', time:'11:30', source:'Slack', who:'Farah', item:'WEB-198', kind:'update', text:'Load time is down from 8s to 5s on staging.'},
  {day:'yesterday', time:'16:00', source:'Jira', who:'Aisha', item:'AUTH-88', kind:'blocker', text:'Status changed to Blocked.'},
  {day:'yesterday', time:'17:10', source:'Jira', who:'Carlos', item:'DATA-57', kind:'update', text:'Status: In Progress.'}
];
