const KEY_PREFIX = 'startrail.user.v1.';
const seed = {
  profile: { id: 'demo-user', name: '星友', email: 'starfriend@example.test', timezone: 'Asia/Taipei', reminders: true },
  targets: [
    { id: 't-nova', name: 'NOVA', type: '團體', note: '喜歡他們的現場演出', tags: ['年度必看'] },
    { id: 't-yuna', name: 'Yuna', type: '成員', note: '主舞', tags: ['個人活動'] },
    { id: 't-aurora', name: 'Aurora', type: '團體', note: '', tags: ['新發現'] }
  ],
  tags: ['年度必看', '個人活動', '新發現', '旅行'],
  events: [
    { id: 'e-nova', title: 'NOVA TOUR 2026 · 台北場', type: '演唱會', location: '台北流行音樂中心', targetIds: ['t-nova'], tags: ['年度必看'], participation: '待購票', ticket: '待購票', note: '記得準備會員碼', schedules: [{ id: 's-1', type: '正式售票', date: '2026-12-08', time: '12:00', reminder: '提前 1 小時' }, { id: 's-2', type: '演出開始', date: '2026-12-20', time: '19:30', reminder: '提前 1 天' }] },
    { id: 'e-yuna', title: 'Yuna 冬日簽售會', type: '簽售', location: '台北信義區', targetIds: ['t-yuna'], tags: ['個人活動'], participation: '計畫中', ticket: '未開賣', note: '', schedules: [{ id: 's-3', type: '報名截止', date: '2026-12-12', time: '23:59', reminder: '提前 1 天' }] },
    { id: 'e-aurora', title: 'Aurora 新專輯發行', type: '專輯／回歸', location: '線上', targetIds: ['t-aurora'], tags: ['新發現'], participation: '已參加', ticket: '不適用', note: '數位專輯已收藏', schedules: [{ id: 's-4', type: '發售', date: '2026-11-29', time: '18:00', reminder: '' }] },
    { id: 'e-trip', title: '首爾追星小旅行', type: '旅程', location: '韓國首爾', targetIds: ['t-nova'], tags: ['旅行'], participation: '計畫中', ticket: '不適用', note: '', schedules: [{ id: 's-5', type: '出發', date: '2027-01-15', time: '09:00', reminder: '提前 1 天' }] }
  ],
  expenses: [
    { id: 'x-1', title: 'NOVA 台北場門票', date: '2026-11-23', amount: 5280, currency: 'TWD', category: '門票', eventId: 'e-nova', targetIds: ['t-nova'], note: '搖滾區' },
    { id: 'x-2', title: '官方周邊', date: '2026-11-20', amount: 31000, currency: 'KRW', category: '周邊與專輯', eventId: '', targetIds: ['t-nova'], note: '' },
    { id: 'x-3', title: '演出交通', date: '2026-11-18', amount: 320, currency: 'TWD', category: '交通與住宿', eventId: 'e-nova', targetIds: ['t-nova'], note: '' },
    { id: 'x-4', title: '數位專輯', date: '2026-11-29', amount: 12.99, currency: 'USD', category: '門票', eventId: 'e-aurora', targetIds: ['t-aurora'], note: '' },
    { id: 'x-5', title: '咖啡應援', date: '2026-12-02', amount: 180, currency: 'TWD', category: '其他', eventId: '', targetIds: ['t-yuna'], note: '和朋友一起' }
  ]
};

function copy(value) { return JSON.parse(JSON.stringify(value)); }
let currentUid = 'demo-user';
function read() {
  const key = KEY_PREFIX + currentUid;
  try { const saved = JSON.parse(localStorage.getItem(key)); if (saved?.profile?.id) return saved; } catch { /* use seed */ }
  const initial = copy(seed);
  initial.profile.id = currentUid;
  localStorage.setItem(key, JSON.stringify(initial)); return initial;
}
let state = read();
const listeners = new Set();
function persist() { localStorage.setItem(KEY_PREFIX + currentUid, JSON.stringify(state)); listeners.forEach(fn => fn(copy(state))); }
function owned(collection, id) { return state[collection].find(row => row.id === id && (!row.ownerId || row.ownerId === state.profile.id)); }
function withOwner(value) { return { ...value, ownerId: state.profile.id }; }
export const store = {
  getState: () => copy(state),
  setUser(user) {
    currentUid = user.uid;
    state = read();
    state.profile = { ...state.profile, id: user.uid, name: user.displayName || state.profile.name, email: user.email || '' };
    persist();
  },
  subscribe(fn) { listeners.add(fn); return () => listeners.delete(fn); },
  addTarget(value) { const row = withOwner({ ...value, id: crypto.randomUUID() }); state.targets.push(row); persist(); return row; },
  updateTarget(id, patch) { const row = owned('targets', id); if (!row) return false; Object.assign(row, patch); persist(); return true; },
  deleteTarget(id) { if (!owned('targets', id)) return false; state.targets = state.targets.filter(x => x.id !== id); [...state.events, ...state.expenses].forEach(x => { x.targetIds = (x.targetIds || []).filter(targetId => targetId !== id); }); persist(); return true; },
  addEvent(value) { const row = withOwner({ ...value, id: crypto.randomUUID(), schedules: (value.schedules || []).map(s => ({ ...s, id: crypto.randomUUID() })) }); state.events.push(row); persist(); return row; },
  updateEvent(id, patch) { const row = owned('events', id); if (!row) return false; Object.assign(row, patch); persist(); return true; },
  deleteEvent(id) { if (!owned('events', id)) return false; state.events = state.events.filter(x => x.id !== id); state.expenses.forEach(x => { if (x.eventId === id) x.eventId = ''; }); persist(); return true; },
  addSchedule(eventId, value) { const row = owned('events', eventId); if (!row) return false; row.schedules.push({ ...value, id: crypto.randomUUID() }); persist(); return true; },
  deleteSchedule(eventId, scheduleId) { const row = owned('events', eventId); if (!row) return false; const next = row.schedules.filter(x => x.id !== scheduleId); if (next.length === row.schedules.length) return false; row.schedules = next; persist(); return true; },
  addExpense(value) { const row = withOwner({ ...value, id: crypto.randomUUID() }); state.expenses.push(row); persist(); return row; },
  deleteExpense(id) { if (!owned('expenses', id)) return false; state.expenses = state.expenses.filter(x => x.id !== id); persist(); return true; },
  updateProfile(patch) { state.profile = { ...state.profile, ...patch }; persist(); },
  addTag(tag) { if (tag && !state.tags.includes(tag)) { state.tags.push(tag); persist(); } },
  replaceTag(oldTag, newTag) { if (!newTag || state.tags.includes(newTag)) return; state.tags = state.tags.map(t => t === oldTag ? newTag : t); [...state.targets, ...state.events].forEach(row => { row.tags = (row.tags || []).map(t => t === oldTag ? newTag : t); }); persist(); },
  deleteTag(tag) { state.tags = state.tags.filter(t => t !== tag); [...state.targets, ...state.events].forEach(row => { row.tags = (row.tags || []).filter(t => t !== tag); }); persist(); return true; },
  deleteProfile() { localStorage.removeItem(KEY_PREFIX + currentUid); state = copy({ ...seed, profile: { ...seed.profile, id: currentUid, name: '星友' } }); persist(); }
};
