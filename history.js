const todayInTaipei = () => new Intl.DateTimeFormat('sv-SE', { timeZone: 'Asia/Taipei' }).format(new Date());

export function historyPage({ state, escapeHTML, fmtDate, eventTargets, section }) {
  const query = (window.historySearch || '').trim().toLowerCase();
  const records = state.events
    .filter(event => event.participation === '已參加')
    .filter(event => !query || `${event.title} ${event.type} ${event.location} ${eventTargets(event, state)} ${event.note}`.toLowerCase().includes(query))
    .sort((a, b) => recordDate(b).localeCompare(recordDate(a)));

  const rows = records.map(event => {
    const date = recordDate(event);
    return `<tr>
      <td>${date ? fmtDate(date, { year: 'numeric', month: 'short', day: 'numeric' }) : '—'}</td>
      <td><button class="table-link" data-open-event="${event.id}">${escapeHTML(event.title)}</button></td>
      <td>${escapeHTML(event.type)}</td>
      <td>${escapeHTML(eventTargets(event, state))}</td>
      <td>${escapeHTML(event.location || '—')}</td>
      <td>${escapeHTML(event.note || '—')}</td>
      <td><button class="soft-btn" data-open-event="${event.id}">查看</button></td>
    </tr>`;
  }).join('');

  const empty = query ? '沒有符合的參與紀錄' : '尚無參與紀錄。新增一筆已參加的演出或活動後，會顯示在這張表格。';
  return `<div class="page-head"><div><p class="eyebrow">ATTENDANCE JOURNAL</p><h1>參與紀錄</h1><p>記下並查閱已參加的演出與活動。</p></div><button class="primary-btn" data-action="add-attendance">＋ 新增參與紀錄</button></div>
    <section class="card">${section('已參與活動', `<span class="tag">${records.length} 筆紀錄</span>`)}
      <div class="toolbar"><input class="field" id="history-search" placeholder="搜尋活動、對象或地點" value="${escapeHTML(window.historySearch || '')}"></div>
      <div class="history-table-wrap"><table class="table history-table"><thead><tr><th>活動日期</th><th>演出／活動</th><th>類型</th><th>追蹤對象</th><th>地點</th><th>備註</th><th></th></tr></thead>
      <tbody>${rows || `<tr><td colspan="7"><div class="empty">${empty}</div></td></tr>`}</tbody></table></div>
    </section>`;
}

function recordDate(event) {
  const schedules = [...event.schedules].sort((a, b) => a.date.localeCompare(b.date));
  return schedules.find(item => item.type === '活動日期' || item.type === '演出開始')?.date || schedules[0]?.date || '';
}

export function attendanceForm({ state, selectOptions, targetChecks, tagChecks }) {
  return `<p class="muted small">儲存後會加入活動資料，參與狀態自動設為「已參加」。</p>
    <div class="form-grid">
      <div class="span-2"><label class="input-label">演出／活動名稱</label><input class="field" name="title" required placeholder="例如：巡迴演唱會・台北場"></div>
      <div><label class="input-label">活動類型</label><select class="select" name="type">${selectOptions(['演唱會','見面會','簽售','專輯／回歸','周邊販售','旅程','其他'],'演唱會')}</select></div>
      <div><label class="input-label">活動日期</label><input class="field" type="date" name="attendanceDate" required value="${todayInTaipei()}"></div>
      <div><label class="input-label">活動時間（選填）</label><input class="field" type="time" name="attendanceTime"></div>
      <div><label class="input-label">票券狀態</label><select class="select" name="ticket">${selectOptions(['未開賣','待購票','已購票','未購票','不適用'],'已購票')}</select></div>
      <div class="span-2"><label class="input-label">地點</label><input class="field" name="location" placeholder="場館或線上"></div>
      <div class="span-2"><label class="input-label">追蹤對象</label>${targetChecks(state)}</div>
      <div class="span-2"><label class="input-label">標籤</label>${tagChecks(state)}</div>
      <div class="span-2"><label class="input-label">備註</label><textarea class="textarea" name="note" placeholder="演出心得、座位或同行者等"></textarea></div>
    </div>`;
}
