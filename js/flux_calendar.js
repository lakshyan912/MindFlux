/**
 * MINDFLUX CALENDAR & TODAY / THIS WEEK SCHEDULE ORGANIZER
 * - Organizes Sticky Notes, Big Notes, Hero Board Missions & Reminders across dates
 * - Clearly differentiates every card by Category Pastel + Bold Accent + Importance Level
 * - Powers both the compact Today / This Week panel beside the Playground and the full interactive Calendar tab
 * - Purely built into MindFlux (zero Google Calendar or Apple Calendar integrations)
 */
(function (global) {
  'use strict';

  function escapeHtml(s) {
    return String(s || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function dateKeyFromDate(d) {
    const dt = d instanceof Date ? d : new Date(d);
    if (Number.isNaN(dt.getTime())) return todayKey();
    const y = dt.getFullYear();
    const m = String(dt.getMonth() + 1).padStart(2, '0');
    const day = String(dt.getDate()).padStart(2, '0');
    return `${y}-${m}-${day}`;
  }

  function todayKey() {
    return dateKeyFromDate(new Date());
  }

  function addDaysKey(baseKey, offsetDays) {
    const [y, m, d] = (baseKey || todayKey()).split('-').map(Number);
    const dt = new Date(y, (m || 1) - 1, d || 1);
    dt.setDate(dt.getDate() + offsetDays);
    return dateKeyFromDate(dt);
  }

  function seasonMetaForMonth(monthIdx) {
    if (monthIdx === 11 || monthIdx <= 1) {
      return {
        label: '❄️ Winter Quest',
        grad: 'linear-gradient(135deg, #DBEAFE 0%, #E0E7FF 52%, #FCE7F3 100%)',
      };
    }
    if (monthIdx <= 4) {
      return {
        label: '🌸 Spring Bloom',
        grad: 'linear-gradient(135deg, #D1FAE5 0%, #FCE7F3 55%, #FEF9C3 100%)',
      };
    }
    if (monthIdx <= 7) {
      return {
        label: '☀️ Summer Adventure',
        grad: 'linear-gradient(135deg, #FEF08A 0%, #BAE6FD 55%, #FED7AA 100%)',
      };
    }
    return {
      label: '🍂 Autumn Focus',
      grad: 'linear-gradient(135deg, #FFEDD5 0%, #FEF3C7 52%, #E9D5FF 100%)',
    };
  }

  function formatPrettyDate(key) {
    const [y, m, d] = (key || todayKey()).split('-').map(Number);
    const dt = new Date(y, (m || 1) - 1, d || 1);
    const tk = todayKey();
    if (key === tk) return '☀️ Today';
    if (key === addDaysKey(tk, 1)) return '🌅 Tomorrow';
    return dt.toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' });
  }

  function importanceMeta(imp) {
    if (imp === 'high') return { label: '🔥 HIGH', color: '#DC2626', bg: '#FEE2E2', rank: 3 };
    if (imp === 'medium') return { label: '🎯 MEDIUM', color: '#2563EB', bg: '#DBEAFE', rank: 2 };
    return { label: '📌 STICKY', color: '#059669', bg: '#D1FAE5', rank: 1 };
  }

  function initCalendarModule(adapter) {
    const modal = document.getElementById('calendarModal');
    const openBtns = document.querySelectorAll('[data-open-ecosystem="calendar"]');
    const closeBtn = document.getElementById('closeCalendarBtn');
    const navCountEl = document.getElementById('calendarNavCount');

    // Modal Calendar elements
    const monthLabelEl = document.getElementById('calMonthLabel');
    const gridEl = document.getElementById('calMonthGrid');
    const dayInspectorEl = document.getElementById('calDayInspector');
    const prevMonthBtn = document.getElementById('calPrevMonthBtn');
    const nextMonthBtn = document.getElementById('calNextMonthBtn');
    const todayMonthBtn = document.getElementById('calTodayBtn');
    const autoScheduleBtn = document.getElementById('calAutoScheduleBtn');

    // My Schedule panel elements (above Stickies & Big Notes)
    const agendaListEl = document.getElementById('todayWeekList');
    const agendaTitleEl = document.getElementById('todayWeekSummary');
    const agendaModeBtns = document.querySelectorAll('[data-agenda-mode]');
    const agendaCalBtn = document.getElementById('openFullCalendarBtn');
    const agendaAutoPlanBtn = document.getElementById('agendaAutoPlanBtn');

    // Inline Expandable Calendar Panel elements (next to Idea Playground)
    const heroPanelEl = document.getElementById('heroCalendarPanel');
    const heroBannerEl = document.getElementById('heroCalBanner');
    const heroSeasonBadgeEl = document.getElementById('heroCalSeasonBadge');
    const heroProgressFillEl = document.getElementById('heroCalProgressFill');
    const heroProgressBadgeEl = document.getElementById('heroCalProgressBadge');
    const heroMonthLabelEl = document.getElementById('heroCalMonthLabel');
    const heroCountPillEl = document.getElementById('heroCalCountPill');
    const heroGridEl = document.getElementById('heroCalMonthGrid');
    const heroDayPanelEl = document.getElementById('heroCalDayPanel');
    const heroPrevBtn = document.getElementById('heroCalPrevBtn');
    const heroNextBtn = document.getElementById('heroCalNextBtn');
    const heroTodayBtn = document.getElementById('heroCalTodayBtn');
    const heroAutoPlanBtn = document.getElementById('heroCalAutoPlanBtn');
    const expandCalBtn = document.getElementById('expandCalendarBtn');

    const expandSvg = '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round" style="vertical-align:-2px; margin-right:4px;"><polyline points="15 3 21 3 21 9"/><polyline points="9 21 3 21 3 15"/><line x1="21" y1="3" x2="14" y2="10"/><line x1="3" y1="21" x2="10" y2="14"/></svg>';
    const unexpandSvg = '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round" style="vertical-align:-2px; margin-right:4px;"><polyline points="4 14 10 14 10 20"/><polyline points="20 10 14 10 14 4"/><line x1="14" y1="10" x2="21" y2="3"/><line x1="10" y1="14" x2="3" y2="21"/></svg>';

    let viewYear = new Date().getFullYear();
    let viewMonth = new Date().getMonth(); // 0..11
    let selectedDateKey = todayKey();
    let calendarExpanded = false;
    let agendaMode = 'today'; // 'today' | 'week'
    let filterImp = 'ALL';

    function getItems() {
      return adapter ? adapter.collectWorkItems() : [];
    }

    function autoScheduleAll() {
      if (!adapter) return 0;
      const changed = adapter.autoScheduleAllWork(todayKey(), addDaysKey);
      renderAll();
      return changed;
    }

    function renderCompactAgenda(items) {
      if (!agendaListEl) return;
      const all = items || getItems();
      const tk = todayKey();
      const weekEnd = addDaysKey(tk, 6);

      const list = all.filter((it) => {
        const d = it.dateKey || tk;
        if (agendaMode === 'today') return d === tk;
        return d >= tk && d <= weekEnd;
      }).sort((a, b) => Number(a.done) - Number(b.done) || importanceMeta(b.importance).rank - importanceMeta(a.importance).rank || (a.dateKey || '').localeCompare(b.dateKey || ''));

      const openCount = list.filter((x) => !x.done).length;
      if (agendaTitleEl) {
        agendaTitleEl.textContent = agendaMode === 'today'
          ? `☀️ ${openCount} open for Today`
          : `🗓️ ${openCount} across Next 7 Days`;
      }

      if (!list.length) {
        agendaListEl.innerHTML = `
          <div class="agenda-empty-fun">
            <div style="font-size:1.5rem;">🌈</div>
            <strong>${agendaMode === 'today' ? 'Today’s schedule is open!' : 'Week schedule is clear!'}</strong>
            <span>Tap <strong>✨ AUTO-PLAN</strong> or add stickies/missions to fill your schedule.</span>
          </div>
        `;
        return;
      }

      agendaListEl.innerHTML = list.slice(0, 7).map((it) => {
        const imp = importanceMeta(it.importance);
        return `
          <article class="agenda-task-row ${it.done ? 'is-done' : ''}" style="background:${escapeHtml(it.bgHex)}; border-left:6px solid ${escapeHtml(it.accentHex)};">
            <button type="button" class="mini-btn agenda-check" data-sched-toggle="${escapeHtml(it.kind)}:${escapeHtml(it.id)}" title="Toggle complete">${it.done ? '✓' : '○'}</button>
            <div class="agenda-task-main">
              <div class="agenda-task-title">${escapeHtml(it.emoji)} ${escapeHtml(it.title)}</div>
              <div class="agenda-task-meta">
                <span class="agenda-imp-pill" style="background:${imp.bg}; color:${imp.color}; border-color:${imp.color};">${imp.label}</span>
                <span class="agenda-cat-pill" style="border-color:${escapeHtml(it.accentHex)};">${escapeHtml(it.catLabel)}</span>
                <span class="agenda-date-chip">${escapeHtml(formatPrettyDate(it.dateKey))}</span>
              </div>
            </div>
            <button type="button" class="mini-btn" data-sched-nextday="${escapeHtml(it.kind)}:${escapeHtml(it.id)}" title="Move to next day">➡️ +1d</button>
          </article>
        `;
      }).join('');

      agendaListEl.querySelectorAll('[data-sched-toggle]').forEach((b) => {
        b.addEventListener('click', () => {
          const [kind, id] = b.dataset.schedToggle.split(':');
          adapter.toggleItemDone(kind, id);
          renderAll();
        });
      });

      agendaListEl.querySelectorAll('[data-sched-nextday]').forEach((b) => {
        b.addEventListener('click', () => {
          const [kind, id] = b.dataset.schedNextday.split(':');
          const curItem = all.find((x) => x.kind === kind && x.id === id);
          const nextKey = addDaysKey(curItem?.dateKey || tk, 1);
          adapter.setItemSchedule(kind, id, nextKey, curItem?.importance);
          renderAll();
        });
      });
    }

    function syncExpandedChrome() {
      if (heroPanelEl) {
        heroPanelEl.classList.toggle('calendar-expanded', calendarExpanded);
      }
      if (expandCalBtn) {
        expandCalBtn.innerHTML = calendarExpanded ? `${unexpandSvg} UNEXPAND` : `${expandSvg} EXPAND`;
        expandCalBtn.className = calendarExpanded ? 'btn btn-lime btn-xs' : 'btn btn-yellow btn-xs';
      }
      if (adapter && typeof adapter.onExpandChange === 'function') {
        adapter.onExpandChange(calendarExpanded);
      }
    }

    function renderMonthGridInto(targetGridEl, targetLabelEl, items, compactView) {
      if (!targetGridEl || !targetLabelEl) return;
      const firstOfMonth = new Date(viewYear, viewMonth, 1);
      const startWeekday = firstOfMonth.getDay();
      const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();
      const tk = todayKey();

      targetLabelEl.textContent = firstOfMonth.toLocaleDateString(undefined, { month: 'long', year: 'numeric' });

      const weekdays = [
        { label: 'Sun', wknd: true },
        { label: 'Mon', wknd: false },
        { label: 'Tue', wknd: false },
        { label: 'Wed', wknd: false },
        { label: 'Thu', wknd: false },
        { label: 'Fri', wknd: false },
        { label: 'Sat', wknd: true },
      ];
      let html = weekdays.map((w) => `<div class="cal-weekday ${w.wknd ? 'is-weekend' : ''}">${w.label}</div>`).join('');

      for (let blank = 0; blank < startWeekday; blank += 1) {
        html += `<div class="cal-day-cell is-blank ${compactView ? 'is-compact' : ''}"></div>`;
      }

      const maxChips = compactView ? 1 : 3;
      for (let d = 1; d <= daysInMonth; d += 1) {
        const key = `${viewYear}-${String(viewMonth + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
        const weekdayIdx = new Date(viewYear, viewMonth, d).getDay();
        const isWeekend = weekdayIdx === 0 || weekdayIdx === 6;
        const dayItems = items
          .filter((it) => it.dateKey === key)
          .sort((a, b) => Number(a.done) - Number(b.done) || importanceMeta(b.importance).rank - importanceMeta(a.importance).rank);
        const topItem = dayItems[0] || null;
        const topEmoji = topItem?.emoji || '';
        const isToday = key === tk;
        const isSelected = key === selectedDateKey;
        const openDayCount = dayItems.filter((it) => !it.done).length;
        const allDoneDay = dayItems.length > 0 && openDayCount === 0;

        const emojiSet = [];
        dayItems.forEach((it) => {
          if (it.emoji && !emojiSet.includes(it.emoji) && emojiSet.length < 2) {
            emojiSet.push(it.emoji);
          }
        });

        const cellTintStyle = topItem && !isToday
          ? `--cell-tint:${escapeHtml(topItem.bgHex)}; --cell-accent:${escapeHtml(topItem.accentHex)};`
          : '';

        const countTag = compactView && dayItems.length
          ? `<div class="hero-day-badges">${emojiSet.map((em) => `<span class="hero-day-emoji">${escapeHtml(em)}</span>`).join('')}<span class="cal-day-count-pill" style="background:${escapeHtml(topItem?.accentHex || '#2563eb')};">${allDoneDay ? '✓' : dayItems.length}</span></div>`
          : '';

        html += `
          <button type="button" class="cal-day-cell ${compactView ? 'is-compact' : ''} ${isWeekend ? 'is-weekend' : ''} ${isToday ? 'is-today' : ''} ${isSelected ? 'is-selected' : ''} ${dayItems.length ? 'has-items' : ''} ${allDoneDay ? 'is-all-done' : ''}" data-cal-day="${key}" style="${cellTintStyle}">
            <div class="cal-cell-head">
              <span class="cal-cell-num">${d}</span>
              <span class="cal-cell-emoji">${isToday ? '☀️' : (!compactView && topEmoji ? escapeHtml(topEmoji) : (allDoneDay ? '✅' : ''))}</span>
            </div>
            ${countTag}
            <div class="cal-cell-pills">
              ${dayItems.slice(0, maxChips).map((it) => `
                <span class="cal-mini-chip ${it.done ? 'is-done' : ''}" style="background:${escapeHtml(it.bgHex)}; border-left:4px solid ${escapeHtml(it.accentHex)};">
                  ${it.importance === 'high' ? '🔥' : (it.importance === 'medium' ? '🎯' : '📌')} ${escapeHtml(it.title.slice(0, compactView ? 10 : 14))}
                </span>
              `).join('')}
              ${dayItems.length > maxChips ? `<span class="cal-more-tag">+${dayItems.length - maxChips} more</span>` : ''}
            </div>
          </button>
        `;
      }

      targetGridEl.innerHTML = html;
      targetGridEl.querySelectorAll('[data-cal-day]').forEach((cell) => {
        cell.addEventListener('click', () => {
          selectedDateKey = cell.dataset.calDay;
          renderAll();
        });
      });
    }

    function renderDayInspectorInto(containerEl, items, compactView, prefix) {
      if (!containerEl) return;
      const dtLabel = formatPrettyDate(selectedDateKey);
      const dayItems = items
        .filter((it) => it.dateKey === selectedDateKey)
        .filter((it) => (compactView ? true : (filterImp === 'ALL' || it.importance === filterImp)))
        .sort((a, b) => Number(a.done) - Number(b.done) || importanceMeta(b.importance).rank - importanceMeta(a.importance).rank);

      if (compactView) {
        containerEl.innerHTML = `
          <div class="cal-inspector-head cal-compact-summary">
            <div style="display:flex; align-items:center; gap:8px; flex-wrap:wrap;">
              <span class="step-stamp">SELECTED DAY</span>
              <strong>${escapeHtml(dtLabel)} (${escapeHtml(selectedDateKey)})</strong>
              <span class="badge-brutal">${dayItems.length} ${dayItems.length === 1 ? 'item' : 'items'}</span>
            </div>
            <button type="button" class="mini-btn cal-compact-expand-btn" id="${prefix}CompactExpandBtn">✨ Plan Day ↗</button>
          </div>
        `;
        document.getElementById(`${prefix}CompactExpandBtn`)?.addEventListener('click', () => {
          if (global.MindfluxAudio) global.MindfluxAudio.playPop();
          setExpanded(true);
        });
        return;
      }
      const filterBar = compactView ? '' : `
        <div style="display:flex; gap:6px; flex-wrap:wrap;">
          <button type="button" class="mini-btn ${filterImp === 'ALL' ? 'active' : ''}" data-cal-imp="ALL">All</button>
          <button type="button" class="mini-btn ${filterImp === 'high' ? 'active' : ''}" data-cal-imp="high">🔥 High</button>
          <button type="button" class="mini-btn ${filterImp === 'medium' ? 'active' : ''}" data-cal-imp="medium">🎯 Med</button>
          <button type="button" class="mini-btn ${filterImp === 'low' ? 'active' : ''}" data-cal-imp="low">📌 Sticky</button>
        </div>
      `;

      const formHtml = compactView
        ? `
          <form id="${prefix}QuickAddForm" class="hero-cal-quick-add">
            <input id="${prefix}QuickAddInput" class="ask-prompt-input" type="text" placeholder="Add idea or task to ${escapeHtml(dtLabel)}..." required />
            <button type="submit" class="btn btn-lime btn-xs">+ ADD</button>
          </form>
        `
        : `
          <form id="${prefix}QuickAddForm" class="cal-quick-add">
            <input id="${prefix}QuickAddInput" class="ask-prompt-input" type="text" placeholder="Add new sticky or big goal directly to ${escapeHtml(dtLabel)}..." required />
            <select id="${prefix}QuickCatSelect" class="select-brutal">
              <option value="BUILD">🏫 School &amp; Study</option>
              <option value="CONTENT">🎨 Games &amp; Crafts</option>
              <option value="PEOPLE">🤝 Friends &amp; Sports</option>
              <option value="MONEY">🐶 Pets &amp; Chores</option>
              <option value="LIFE">🧃 Snacks &amp; Breaks</option>
              <option value="IDEA">🌟 Wild Ideas</option>
            </select>
            <select id="${prefix}QuickImpSelect" class="select-brutal">
              <option value="high">🔥 High (Big Note)</option>
              <option value="medium" selected>🎯 Medium</option>
              <option value="low">📌 Small Sticky</option>
            </select>
            <button type="submit" class="btn btn-lime btn-xs">+ ADD TO DAY</button>
          </form>
        `;

      containerEl.innerHTML = `
        <div class="cal-inspector-head">
          <div style="display:flex; align-items:center; gap:8px; flex-wrap:wrap;">
            <span class="step-stamp">${compactView ? 'SELECTED DAY' : 'DAY PLANNER'}</span>
            <strong>${escapeHtml(dtLabel)} (${escapeHtml(selectedDateKey)})</strong>
            <span class="badge-brutal">${dayItems.length} ${dayItems.length === 1 ? 'item' : 'items'}</span>
          </div>
          ${filterBar}
        </div>
        ${formHtml}
        <div class="${compactView ? 'hero-cal-day-list' : 'cal-day-cards'}">
          ${dayItems.length ? dayItems.map((it) => {
            const imp = importanceMeta(it.importance);
            return `
              <article class="cal-day-card ${compactView ? 'is-compact-row' : ''} ${it.done ? 'is-done' : ''}" style="background:${escapeHtml(it.bgHex)}; border-left:6px solid ${escapeHtml(it.accentHex)};">
                <div class="cal-day-card-body">
                  <button type="button" class="mini-btn" data-cal-toggle="${escapeHtml(it.kind)}:${escapeHtml(it.id)}" title="Toggle complete">${it.done ? '✓' : '○'}</button>
                  <strong class="hero-day-card-title">${escapeHtml(it.emoji)} ${escapeHtml(it.title)}</strong>
                  <span class="agenda-imp-pill" style="background:${imp.bg}; color:${imp.color}; border-color:${imp.color};">${imp.label}</span>
                  ${compactView ? '' : `<span class="agenda-cat-pill" style="border-color:${escapeHtml(it.accentHex)};">${escapeHtml(it.catLabel)}</span>`}
                </div>
                ${compactView ? '' : `
                  <div class="cal-day-card-controls">
                    <label class="mono-meta" style="font-size:0.7rem;">Move:
                      <input type="date" class="cal-inline-date" value="${escapeHtml(it.dateKey)}" data-cal-move="${escapeHtml(it.kind)}:${escapeHtml(it.id)}" />
                    </label>
                    <button type="button" class="mini-btn" data-cal-boost="${escapeHtml(it.kind)}:${escapeHtml(it.id)}">⬆ Priority</button>
                  </div>
                `}
              </article>
            `;
          }).join('') : `<div class="empty-mini">🌟 Free day on ${escapeHtml(dtLabel)} — add a task above or let Idea Playground drop one here!</div>`}
        </div>
      `;

      containerEl.querySelectorAll('[data-cal-imp]').forEach((b) => {
        b.addEventListener('click', () => {
          filterImp = b.dataset.calImp;
          renderAll();
        });
      });

      document.getElementById(`${prefix}QuickAddForm`)?.addEventListener('submit', (e) => {
        e.preventDefault();
        const title = document.getElementById(`${prefix}QuickAddInput`)?.value.trim();
        const cat = document.getElementById(`${prefix}QuickCatSelect`)?.value || 'BUILD';
        const imp = document.getElementById(`${prefix}QuickImpSelect`)?.value || 'medium';
        if (!title) return;
        adapter.createScheduledNote({ title, categoryId: cat, importance: imp, dateKey: selectedDateKey });
        renderAll();
      });

      containerEl.querySelectorAll('[data-cal-toggle]').forEach((b) => {
        b.addEventListener('click', () => {
          const [kind, id] = b.dataset.calToggle.split(':');
          adapter.toggleItemDone(kind, id);
          renderAll();
        });
      });

      containerEl.querySelectorAll('[data-cal-move]').forEach((inp) => {
        inp.addEventListener('change', () => {
          const [kind, id] = inp.dataset.calMove.split(':');
          if (inp.value) {
            adapter.setItemSchedule(kind, id, inp.value, null);
            selectDate(inp.value);
          }
        });
      });

      containerEl.querySelectorAll('[data-cal-boost]').forEach((b) => {
        b.addEventListener('click', () => {
          const [kind, id] = b.dataset.calBoost.split(':');
          const cur = items.find((x) => x.kind === kind && x.id === id);
          const nextImp = cur?.importance === 'low' ? 'medium' : (cur?.importance === 'medium' ? 'high' : 'low');
          adapter.setItemSchedule(kind, id, cur?.dateKey || selectedDateKey, nextImp);
          renderAll();
        });
      });
    }

    function renderHeroCalendar(items) {
      const season = seasonMetaForMonth(viewMonth);
      if (heroSeasonBadgeEl) heroSeasonBadgeEl.textContent = season.label;
      if (heroBannerEl) heroBannerEl.style.setProperty('--cal-season-grad', season.grad);
      const total = items.length;
      const doneCount = items.filter((x) => x.done).length;
      const open = total - doneCount;
      const pct = total ? Math.round((doneCount / total) * 100) : 0;
      if (heroCountPillEl) heroCountPillEl.textContent = `${open} PLANNED`;
      if (heroProgressFillEl) heroProgressFillEl.style.width = `${pct}%`;
      if (heroProgressBadgeEl) heroProgressBadgeEl.textContent = `🏁 ${doneCount}/${total} DONE`;
      renderMonthGridInto(heroGridEl, heroMonthLabelEl, items, !calendarExpanded);
      renderDayInspectorInto(heroDayPanelEl, items, !calendarExpanded, 'heroCal');
    }

    function renderFullCalendar(items) {
      const list = items || getItems();
      renderMonthGridInto(gridEl, monthLabelEl, list, false);
      renderDayInspectorInto(dayInspectorEl, list, false, 'cal');
    }

    function selectDate(k) {
      if (!k || !/^\d{4}-\d{2}-\d{2}$/.test(k)) return;
      selectedDateKey = k;
      const [y, m] = k.split('-').map(Number);
      if (y && m) {
        viewYear = y;
        viewMonth = m - 1;
      }
      renderAll();
    }

    function stepMonth(delta) {
      viewMonth += delta;
      if (viewMonth < 0) { viewMonth = 11; viewYear -= 1; }
      if (viewMonth > 11) { viewMonth = 0; viewYear += 1; }
      renderAll();
    }

    function jumpToday() {
      const now = new Date();
      viewYear = now.getFullYear();
      viewMonth = now.getMonth();
      selectedDateKey = todayKey();
      renderAll();
    }

    function renderAll() {
      syncExpandedChrome();
      const items = getItems();
      if (navCountEl) navCountEl.textContent = String(items.length);
      renderCompactAgenda(items);
      renderHeroCalendar(items);
      renderFullCalendar(items);
    }

    function setExpanded(flag) {
      calendarExpanded = Boolean(flag);
      renderAll();
    }

    function openModal() {
      renderAll();
      if (modal) modal.classList.remove('hidden');
      if (global.MindfluxAudio) global.MindfluxAudio.playClick();
    }

    function closeModal() {
      if (modal) modal.classList.add('hidden');
    }

    agendaModeBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        agendaMode = btn.dataset.agendaMode || 'today';
        agendaModeBtns.forEach((b) => b.classList.toggle('active', b === btn));
        renderCompactAgenda();
      });
    });

    openBtns.forEach((btn) => btn.addEventListener('click', openModal));
    agendaCalBtn?.addEventListener('click', () => {
      if (global.MindfluxAudio) global.MindfluxAudio.playPop();
      setExpanded(true);
    });
    closeBtn?.addEventListener('click', closeModal);
    modal?.addEventListener('click', (e) => { if (e.target === modal) closeModal(); });

    expandCalBtn?.addEventListener('click', () => {
      if (global.MindfluxAudio) global.MindfluxAudio.playPop();
      setExpanded(!calendarExpanded);
    });

    const handleAutoPlanClick = () => {
      const n = autoScheduleAll();
      if (global.MindfluxAudio) global.MindfluxAudio.playVictory();
      if (global.MindfluxAppBridge) global.MindfluxAppBridge.showToast(`🗓️ Scheduled ${n} item(s) across calendar dates!`);
    };

    agendaAutoPlanBtn?.addEventListener('click', handleAutoPlanClick);
    heroAutoPlanBtn?.addEventListener('click', handleAutoPlanClick);
    autoScheduleBtn?.addEventListener('click', handleAutoPlanClick);
    heroPrevBtn?.addEventListener('click', () => stepMonth(-1));
    prevMonthBtn?.addEventListener('click', () => stepMonth(-1));
    heroNextBtn?.addEventListener('click', () => stepMonth(1));
    nextMonthBtn?.addEventListener('click', () => stepMonth(1));
    heroTodayBtn?.addEventListener('click', jumpToday);
    todayMonthBtn?.addEventListener('click', jumpToday);

    renderAll();

    return {
      renderAll,
      openModal,
      closeModal,
      autoScheduleAll,
      selectDate,
      setExpanded,
      isExpanded: () => calendarExpanded,
    };
  }

  global.MindfluxCalendar = { init: initCalendarModule, dateKeyFromDate, todayKey, addDaysKey, formatPrettyDate };
})(window);
