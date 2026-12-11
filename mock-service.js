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
