import { store } from './store.js';

export const mockService = {
  async signIn() { await new Promise(r => setTimeout(r, 180)); return store.getState().profile; },
  async answer(question) {
    await new Promise(r => setTimeout(r, 320));
    const { events, expenses, targets } = store.getState();
    const q = question.toLowerCase();
    let event = events.find(e => q.includes(e.title.toLowerCase()) || q.includes(e.title.split(/[ ·]/)[0].toLowerCase()));
    const target = targets.find(t => q.includes(t.name.toLowerCase()));
    if (!event && target) event = events.find(e => e.targetIds.includes(target.id));
    if (!event && /售票|售票日|開賣/.test(question)) event = events.flatMap(e => e.schedules.map(s => ({ e, s }))).filter(x => /售票|開賣/.test(x.s.type)).sort((a,b) => a.s.date.localeCompare(b.s.date))[0]?.e;
    if (!event && /下一場|行程|時間|地點|演出/.test(question)) event = events.filter(e => e.schedules.some(s => s.date >= '2026-12-04')).sort((a,b) => a.schedules.map(s=>s.date).sort()[0].localeCompare(b.schedules.map(s=>s.date).sort()[0]))[0];
    if (event) {
      const schedule = [...event.schedules].sort((a,b) => a.date.localeCompare(b.date))[0];
      const answer = /售票|開賣/.test(question) ? `${event.title}的${schedule.type}時間是 ${schedule.date} ${schedule.time}。` : `${event.title}目前記錄的地點是${event.location}；${schedule.type}時間為 ${schedule.date} ${schedule.time}。參與狀態：${event.participation}。`;
      return { text: answer, sources: [{ id: event.id, kind: 'event', label: event.title, detail: '活動與重要時程' }] };
    }
    if (/花費|支出|多少錢|記帳/.test(question)) {
      const month = question.match(/(\d{4})年?(\d{1,2})月/); const period = month ? `${month[1]}-${String(month[2]).padStart(2,'0')}` : '2026-12';
      const matches = expenses.filter(x => x.date.startsWith(period));
      if (!matches.length) return { text: `${period.slice(0,4)} 年 ${Number(period.slice(5))} 月尚無支出紀錄。`, sources: [] };
      const groups = [...new Set(matches.map(x => x.currency))].map(currency => `${currency} ${matches.filter(x=>x.currency===currency).reduce((sum,x)=>sum+x.amount,0).toLocaleString('zh-TW')}`);
      return { text: `${period.slice(0,4)} 年 ${Number(period.slice(5))} 月共 ${matches.length} 筆支出：${groups.join('、')}。保留各筆原幣金額，未進行匯率換算。`, sources: matches.map(x => ({ id: x.id, kind: 'expense', label: x.title, detail: `${x.date} · ${x.currency} ${x.amount}` })) };
    }
    const matched = events.filter(e => /參加|今年|歷史/.test(question) ? e.participation === '已參加' : false);
    if (matched.length) return { text: `找到 ${matched.length} 筆已參加活動：${matched.map(e=>e.title).join('、')}。`, sources: matched.map(e=>({id:e.id,kind:'event',label:e.title,detail:'活動紀錄'})) };
    return { text: '在目前保存的活動與支出紀錄中查無相關資料。你可以先新增紀錄，再回來查詢。', sources: [] };
  }
};

// CSV export keeps all values in their original currency and selected data categories.
export function exportCSV(state, selected) {
  const quote = value => `"${String(value ?? '').replaceAll('"','""')}"`;
  const csv = [];
  if (selected.includes('targets')) { csv.push('追蹤對象'); csv.push(['名稱','類型','備註','標籤'].map(quote).join(',')); state.targets.forEach(x=>csv.push([x.name,x.type,x.note,(x.tags||[]).join(' / ')].map(quote).join(','))); csv.push(''); }
  if (selected.includes('events')) { csv.push('活動'); csv.push(['名稱','類型','地點','參與狀態','票券狀態','追蹤對象','標籤','備註'].map(quote).join(',')); state.events.forEach(x=>csv.push([x.title,x.type,x.location,x.participation,x.ticket,x.targetIds.map(id=>state.targets.find(t=>t.id===id)?.name).filter(Boolean).join(' / '),(x.tags||[]).join(' / '),x.note].map(quote).join(','))); csv.push(''); csv.push('活動時程'); csv.push(['活動','時程類型','日期','時間','提醒'].map(quote).join(',')); state.events.forEach(e=>e.schedules.forEach(s=>csv.push([e.title,s.type,s.date,s.time,s.reminder].map(quote).join(',')))); csv.push(''); }
  if (selected.includes('expenses')) { csv.push('支出'); csv.push(['名稱','日期','原幣金額','幣別','類別','關聯活動','追蹤對象','備註'].map(quote).join(',')); state.expenses.forEach(x=>csv.push([x.title,x.date,x.amount,x.currency,x.category,state.events.find(e=>e.id===x.eventId)?.title||'',x.targetIds.map(id=>state.targets.find(t=>t.id===id)?.name).filter(Boolean).join(' / '),x.note].map(quote).join(','))); csv.push(''); }
  if (selected.includes('tags')) { csv.push('標籤'); csv.push(['名稱'].map(quote).join(',')); state.tags.forEach(x=>csv.push(quote(x))); }
  const blob = new Blob(['\ufeff'+csv.join('\r\n')],{type:'text/csv;charset=utf-8'}); const url=URL.createObjectURL(blob); const a=document.createElement('a'); a.href=url; a.download='startrail-export.csv'; a.click(); URL.revokeObjectURL(url);
}
