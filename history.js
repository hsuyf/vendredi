const todayInTaipei = () => new Intl.DateTimeFormat('sv-SE', { timeZone: 'Asia/Taipei' }).format(new Date());

export function historyPage({ state, escapeHTML, fmtDate, eventTargets, section }) {
  const query = (window.historySearch || '').trim().toLowerCase();
  const records = state.events
    .filter(event => event.participation === '已參加')
    .filter(event => !query || `${event.title} ${event.type} ${event.location} ${eventTargets(event, state)} ${event.note || ''} ${event.seat || ''}`.toLowerCase().includes(query))
    .sort((a, b) => recordDate(b).localeCompare(recordDate(a)));

  const tickets = records.map(event => {
    const schedule = recordSchedule(event);
    const date = schedule?.date || '';
    const displayDate = date ? fmtDate(date, { year: 'numeric', month: 'short', day: 'numeric' }) : '日期未設定';
    const time = schedule?.time || '';
    const coverImage = event.coverImage || '';
    const seat = (event.seat || '').trim();
    const note = (event.note || '').trim();

    return `<button class="memory-ticket" data-has-background="${coverImage ? 'true' : 'false'}" type="button" data-open-event="${event.id}" aria-label="查看 ${escapeHTML(event.title)} 的參與紀錄">
      <span class="ticket-stub${coverImage ? ' ticket-stub-art' : ''}">
        ${coverImage ? `<img class="ticket-stub-image" src="${escapeHTML(coverImage)}" alt="">` : '<span class="ticket-stub-label">ATTENDED</span>'}
      </span>
      <span class="ticket-content">
        <span class="ticket-topline"><span class="tag ticket-kind">${escapeHTML(event.type)}</span><span class="ticket-status">✓ 已參加</span></span>
        <strong class="ticket-title">${escapeHTML(event.title)}</strong>
        <span class="ticket-info">
          <span class="ticket-info-line"><span class="ticket-info-icon">◷</span>${escapeHTML(`${displayDate}${time ? ` · ${time}` : ''}`)}</span>
          <span class="ticket-info-line"><span class="ticket-info-icon">⌖</span>${escapeHTML(event.location || '地點未設定')}</span>
          <span class="ticket-info-line"><span class="ticket-info-icon">☆</span>${escapeHTML(eventTargets(event, state))}</span>
          ${seat ? `<span class="ticket-info-line"><span class="ticket-info-icon">▣</span>${escapeHTML(seat)}</span>` : ''}
        </span>
        ${note ? `<span class="ticket-note">${escapeHTML(note)}</span>` : ''}
        <span class="ticket-footer">打開活動紀錄 <span aria-hidden="true">↗</span></span>
      </span>
    </button>`;
  }).join('');

  const empty = query ? '沒有符合的參與紀錄' : '尚無參與紀錄。新增一筆已參加的演出或活動後，票券會收藏在這裡。';
  return `<div class="page-head"><div><p class="eyebrow">ATTENDANCE JOURNAL</p><h1>參與紀錄</h1><p>把每場演出與活動，收藏成一張張回憶票券。</p></div><button class="primary-btn" data-action="add-attendance">＋ 新增參與紀錄</button></div>
    <section class="card">${section('已參與活動', `<span class="tag">${records.length} 張票券</span>`)}
      <div class="toolbar"><input class="field" id="history-search" placeholder="搜尋活動、對象或地點" value="${escapeHTML(window.historySearch || '')}"></div>
      ${tickets ? `<div class="ticket-grid">${tickets}</div>` : `<div class="empty ticket-empty">${empty}</div>`}
    </section>`;
}

function recordSchedule(event) {
  const schedules = [...(event.schedules || [])].sort((a, b) => a.date.localeCompare(b.date));
  return schedules.find(item => item.type === '活動日期' || item.type === '演出開始') || schedules[0] || null;
}

function recordDate(event) {
  return recordSchedule(event)?.date || '';
}

export function attendanceForm({ state, selectOptions, targetChecks, tagChecks }) {
  return `<p class="muted small">儲存後會加入活動資料，參與狀態自動設為「已參加」。</p>
    <div class="form-grid">
      <div class="span-2"><label class="input-label">演出／活動名稱</label><input class="field" name="title" required placeholder="例如：巡迴演唱會・台北場"></div>
      <div><label class="input-label">活動類型</label><select class="select" name="type">${selectOptions(['演唱會','見面會','簽售','專輯／回歸','周邊販售','旅程','其他'],'演唱會')}</select></div>
      <div><label class="input-label">活動日期</label><input class="field" type="date" name="attendanceDate" required value="${todayInTaipei()}"></div>
      <div><label class="input-label">活動時間（選填）</label><input class="field" type="time" name="attendanceTime"></div>
      <div><label class="input-label">座位（選填）</label><input class="field" name="seat" placeholder="例如：A 區 12 排 8 號"></div>
      <div><label class="input-label">票券狀態</label><select class="select" name="ticket">${selectOptions(['未開賣','待購票','已購票','未購票','不適用'],'已購票')}</select></div>
      <div class="span-2"><label class="input-label">地點</label><input class="field" name="location" placeholder="場館或線上"></div>
      <div class="span-2"><label class="input-label">追蹤對象</label>${targetChecks(state)}</div>
      <div class="span-2"><label class="input-label">標籤</label>${tagChecks(state)}</div>
      <div class="span-2 cover-upload"><label class="input-label">演唱會視覺圖（選填）</label><input class="field cover-input" type="file" name="coverImage" accept="image/*"><p class="muted small">上傳後會作為這張參與票券背景。圖片會縮小並保存在此瀏覽器，不會上傳到雲端。</p><div class="cover-preview" id="cover-preview"><span>尚未選擇圖片</span></div></div>
      <div class="span-2"><label class="input-label">備註</label><textarea class="textarea" name="note" placeholder="演出心得、座位或同行者等"></textarea></div>
    </div>`;
}
