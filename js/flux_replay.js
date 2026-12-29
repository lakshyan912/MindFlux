/**
 * 4. FLUX REPLAY — Your Week, Month & Year in Ideas (Pastel Pink Theme #FFD6E8)
 * - Spotify-Wrapped style colorful animated swipeable recap cards
 * - Real activity tracking across ideas captured, tasks completed, XP earned, achievements & unfinished goals
 * - Personalized upcoming-week priority suggestions with 1-click Pin to Desk
 * - Exports crisp 1080x1350 PNG recap card + shareable text summary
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

  function cutoffMsForPeriod(period) {
    const now = Date.now();
    if (period === 'month') return now - 30 * 86400000;
    if (period === 'year') return now - 365 * 86400000;
    return now - 7 * 86400000;
  }

  function computeReplayData(period) {
    const bridge = global.MindfluxAppBridge;
    const snap = bridge ? bridge.getSnapshot() : {
      xp: 0, rank: 'Spark Hatchling', stickiesCount: 0, bigNotesCount: 0,
      missionsTotal: 0, missionsDone: 0, pendingReminders: [], activityLog: [],
      xpLedger: [], projects: [], unfinishedMissions: [], topKeywords: [],
    };
    const capStats = global.MindfluxCapsule?.getStats ? global.MindfluxCapsule.getStats() : { total: 0, opened: 0, ready: 0, items: [] };
    const vaultStats = global.MindfluxVault?.getStats ? global.MindfluxVault.getStats() : { total: 0, items: [] };
    const cutoff = cutoffMsForPeriod(period);
    const periodLabel = period === 'month' ? 'THIS MONTH' : (period === 'year' ? 'THIS YEAR' : 'THIS WEEK');

    const getTs = (e) => Number(e?.at ?? e?.timestamp ?? e?.ts ?? 0) || 0;
    const periodEvents = (snap.activityLog || []).filter((e) => getTs(e) >= cutoff);
    const ledgerPeriod = (snap.xpLedger || []).filter((e) => getTs(e) >= cutoff);
    const periodXp = ledgerPeriod.reduce((sum, x) => sum + (Number(x?.amount) || 0), 0);

    const ideaKinds = new Set(['press', 'sticky', 'bignote', 'snap_captured', 'project_group', 'capsule_created']);
    const doneKinds = new Set(['mission_done', 'desk_done', 'reminder_done', 'together_done', 'study_session']);

    const ideasCaptured = periodEvents.filter((e) => ideaKinds.has(e.kind)).length;
    const tasksCompleted = periodEvents.filter((e) => doneKinds.has(e.kind)).length;

    const periodCapsulesOpened = (capStats.items || []).filter((c) => c.opened && c.openedAt && new Date(c.openedAt).getTime() >= cutoff).length;
    const periodVaultCount = (vaultStats.items || []).filter((v) => {
      const ts = new Date(v.createdAt || v.completedDate || 0).getTime();
      return Number.isFinite(ts) && ts >= cutoff;
    }).length;

    const unfinished = (snap.unfinishedMissions || []).slice(0, 3);
    const activeOpen = unfinished.length + (snap.pendingReminders || []).length;
    const denom = tasksCompleted + activeOpen;
    const completionPct = denom > 0 ? Math.min(100, Math.round((tasksCompleted / denom) * 100)) : (tasksCompleted > 0 ? 100 : 0);

    const topKws = (snap.topKeywords || []).slice(0, 4);
    const activeDays = new Set(periodEvents.map((e) => {
      const dt = new Date(getTs(e));
      return `${dt.getFullYear()}-${dt.getMonth() + 1}-${dt.getDate()}`;
    })).size;

    let insightText = `No completed sessions logged yet in ${periodLabel.toLowerCase()} — finish 1 quest or flashcard deck to light up your stats!`;
    if (tasksCompleted > 0 || ideasCaptured > 0) {
      if (unfinished.length > 0) {
        insightText = `In ${periodLabel.toLowerCase()}, you completed ${tasksCompleted} task(s) across ${activeDays} active day(s) and earned ${periodXp} XP. Up next: "${unfinished[0]}".`;
      } else {
        insightText = `Awesome ${periodLabel.toLowerCase()}! ${tasksCompleted} task(s) completed, ${periodXp} XP earned across ${activeDays} active day(s), and zero open mission backlog.`;
      }
    }

    const nextPriorities = [];
    if (unfinished[0]) nextPriorities.push(`Finish "${unfinished[0]}"`);
    if ((snap.pendingReminders || [])[0]) nextPriorities.push(`Handle reminder: "${snap.pendingReminders[0].title}"`);
    if (capStats.ready > 0) nextPriorities.push(`Open your ${capStats.ready} ready Time Capsule(s)`);
    if (!nextPriorities.length && (snap.projects || []).length) {
      const inProg = snap.projects.find((p) => p.status !== 'completed');
      if (inProg) nextPriorities.push(`Resume project "${inProg.name}"`);
    }
    if (!nextPriorities.length) nextPriorities.push('Capture your next focus goal in Idea Playground');

    return {
      period,
      periodLabel,
      xp: periodXp,
      totalXp: snap.xp,
      activeDays,
      rank: snap.rank,
      ideasCaptured,
      tasksCompleted,
      completionPct,
      vaultCount: periodVaultCount,
      totalVaultCount: vaultStats.total,
      capsulesTotal: capStats.total,
      capsulesOpened: periodCapsulesOpened,
      unfinished,
      topKws,
      insightText,
      nextPriorities: nextPriorities.slice(0, 3),
    };
  }

  function exportReplayPng(data) {
    const canvas = document.createElement('canvas');
    canvas.width = 1080;
    canvas.height = 1350;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const grad = ctx.createLinearGradient(0, 0, 1080, 1350);
    grad.addColorStop(0, '#FFD6E8');
    grad.addColorStop(0.5, '#E3D5FF');
    grad.addColorStop(1, '#CFE8FF');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 1080, 1350);

    // Neo-brutalist frame
    ctx.fillStyle = '#FFFFFF';
    ctx.strokeStyle = '#111111';
    ctx.lineWidth = 10;
    ctx.fillRect(72, 72, 936, 1206);
    ctx.strokeRect(72, 72, 936, 1206);

    ctx.fillStyle = '#111111';
    ctx.fillRect(110, 118, 280, 52);
    ctx.fillStyle = '#D6FF3E';
    ctx.font = 'bold 26px monospace';
    ctx.fillText(`MINDFLUX REPLAY · ${data.periodLabel}`, 128, 152);

    ctx.fillStyle = '#111111';
    ctx.font = 'bold 64px sans-serif';
    ctx.fillText('Your Creative Wrapped', 110, 252);
    ctx.font = 'bold 34px sans-serif';
    ctx.fillText(`Rank: ${data.rank}`, 110, 312);

    const cards = [
      { label: 'IDEAS CAPTURED', val: String(data.ideasCaptured), bg: '#CFE8FF' },
      { label: 'TASKS COMPLETED', val: String(data.tasksCompleted), bg: '#D9F9EC' },
      { label: 'TOTAL XP EARNED', val: `${data.xp} XP`, bg: '#D6FF3E' },
      { label: 'VAULT TROPHIES', val: String(data.vaultCount), bg: '#FFF4B8' },
    ];
    cards.forEach((c, idx) => {
      const col = idx % 2;
      const row = Math.floor(idx / 2);
      const x = 110 + col * 440;
      const y = 370 + row * 240;
      ctx.fillStyle = c.bg;
      ctx.fillRect(x, y, 410, 200);
      ctx.strokeRect(x, y, 410, 200);
      ctx.fillStyle = '#111111';
      ctx.font = 'bold 24px monospace';
      ctx.fillText(c.label, x + 28, y + 54);
      ctx.font = 'bold 78px sans-serif';
      ctx.fillText(c.val, x + 28, y + 148);
    });

    ctx.fillStyle = '#FFD6E8';
    ctx.fillRect(110, 880, 860, 220);
    ctx.strokeRect(110, 880, 860, 220);
    ctx.fillStyle = '#111111';
    ctx.font = 'bold 28px monospace';
    ctx.fillText('NEXT WEEK TOP PRIORITIES:', 140, 932);
    ctx.font = 'bold 28px sans-serif';
    data.nextPriorities.forEach((p, idx) => {
      ctx.fillText(`${idx + 1}. ${p.slice(0, 48)}`, 140, 984 + idx * 42);
    });

    ctx.font = 'bold 24px monospace';
    ctx.fillText('MindFlux — Bring Your Ideas to Life', 110, 1218);

    const url = canvas.toDataURL('image/png');
    const a = document.createElement('a');
    a.href = url;
    a.download = `mindflux-replay-${data.period}.png`;
    document.body.appendChild(a);
    a.click();
    a.remove();
  }

  function initReplayModule() {
    const modal = document.getElementById('replayModal');
    const openBtns = document.querySelectorAll('[data-open-ecosystem="replay"]');
    const closeBtn = document.getElementById('closeReplayBtn');
    const periodBtns = document.querySelectorAll('[data-replay-period]');
    const progressDotsEl = document.getElementById('replayDotsRow');
    const stageEl = document.getElementById('replayCardStage');
    const prevBtn = document.getElementById('replayPrevBtn');
    const nextBtn = document.getElementById('replayNextBtn');
    const exportPngBtn = document.getElementById('replayExportPngBtn');
    const shareTextBtn = document.getElementById('replayShareTextBtn');

    if (!modal || !stageEl) return null;

    let period = 'week';
    let slideIdx = 0;
    let pointerStartX = null;

    function buildSlides(d) {
      return [
        {
          bg: 'linear-gradient(145deg, #FFD6E8 0%, #FFE8F2 100%)',
          tag: `✨ ${d.periodLabel} ERA`,
          big: `+${d.xp} XP`,
          title: `${d.rank} (Total: ${d.totalXp} XP)`,
          body: `In ${d.periodLabel.toLowerCase()}, you captured ${d.ideasCaptured} ideas and completed ${d.tasksCompleted} tasks across ${d.activeDays} active day(s).`,
        },
        {
          bg: 'linear-gradient(145deg, #CFE8FF 0%, #E3D5FF 100%)',
          tag: '💡 IDEA CAPTURE',
          big: `${d.ideasCaptured}`,
          title: 'Brain Dumps & Stickies Captured',
          body: d.topKws.length
            ? `Your biggest creative themes: ${d.topKws.map((k) => `#${k}`).join('  ')}`
            : 'Keep dropping messy thoughts into MindFlux to uncover your favorite creative themes!',
        },
        {
          bg: 'linear-gradient(145deg, #D9F9EC 0%, #D8F6D0 100%)',
          tag: '⚡ EXECUTION SCORE',
          big: `${d.completionPct}%`,
          title: `${d.tasksCompleted} Wins Checked Off`,
          body: d.unfinished.length
            ? `Still waiting on deck: ${d.unfinished.map((u) => `"${u}"`).join(', ')}`
            : 'Awesome follow-through — zero unfinished mission backlog!',
        },
        {
          bg: 'linear-gradient(145deg, #FFF4B8 0%, #FFE4B5 100%)',
          tag: '🏆 TROPHIES & CAPSULES',
          big: `${d.vaultCount} 🏆`,
          title: `Portfolio + ${d.capsulesTotal} Time Capsules`,
          body: `${d.vaultCount} milestone(s) saved in Flux Vault and ${d.capsulesOpened} future capsule(s) unlocked!`,
        },
        {
          bg: 'linear-gradient(145deg, #FFD6E8 0%, #FFF4B8 100%)',
          tag: '🧠 AI COACH INSIGHT',
          big: 'NEXT UP →',
          title: 'Suggested Priorities for Next Week',
          body: d.insightText,
          priorities: d.nextPriorities,
        },
      ];
    }

    function renderSlide() {
      const data = computeReplayData(period);
      const slides = buildSlides(data);
      slideIdx = ((slideIdx % slides.length) + slides.length) % slides.length;
      const cur = slides[slideIdx];

      if (progressDotsEl) {
        progressDotsEl.innerHTML = slides.map((_, idx) => `
          <button type="button" class="replay-dot ${idx === slideIdx ? 'active' : ''}" data-rdot="${idx}" aria-label="Slide ${idx + 1}"></button>
        `).join('');
        progressDotsEl.querySelectorAll('[data-rdot]').forEach((b) => {
          b.addEventListener('click', () => {
            slideIdx = Number(b.dataset.rdot);
            renderSlide();
          });
        });
      }

      stageEl.style.background = cur.bg;
      stageEl.classList.remove('replay-flip-in');
      void stageEl.offsetWidth;
      stageEl.classList.add('replay-flip-in');

      stageEl.innerHTML = `
        <span class="badge-brutal">${escapeHtml(cur.tag)}</span>
        <div class="replay-big-stat">${escapeHtml(cur.big)}</div>
        <h3 class="replay-slide-title">${escapeHtml(cur.title)}</h3>
        <p class="replay-slide-body">${escapeHtml(cur.body)}</p>
        ${cur.priorities ? `
          <div class="replay-priority-list">
            ${cur.priorities.map((p, idx) => `
              <div class="replay-priority-item">
                <span>${idx + 1}. ${escapeHtml(p)}</span>
                <button type="button" class="mini-btn" data-pin-pri="${escapeHtml(p)}">📌 Pin</button>
              </div>
            `).join('')}
          </div>
        ` : ''}
      `;

      stageEl.querySelectorAll('[data-pin-pri]').forEach((btn) => {
        btn.addEventListener('click', () => {
          if (global.MindfluxAppBridge) {
            global.MindfluxAppBridge.addNote(btn.dataset.pinPri, true);
            global.MindfluxAppBridge.showToast('📌 Pinned priority to your Desk!');
          }
        });
      });
    }

    function openModal() {
      slideIdx = 0;
      renderSlide();
      modal.classList.remove('hidden');
      if (global.MindfluxAudio) global.MindfluxAudio.playVictory();
    }

    function closeModal() {
      modal.classList.add('hidden');
    }

    periodBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        period = btn.dataset.replayPeriod || 'week';
        periodBtns.forEach((b) => b.classList.toggle('active', b === btn));
        slideIdx = 0;
        renderSlide();
      });
    });

    prevBtn?.addEventListener('click', () => { slideIdx -= 1; renderSlide(); });
    nextBtn?.addEventListener('click', () => { slideIdx += 1; renderSlide(); });

    stageEl.addEventListener('pointerdown', (e) => { pointerStartX = e.clientX; });
    stageEl.addEventListener('pointerup', (e) => {
      if (pointerStartX === null) return;
      const dx = e.clientX - pointerStartX;
      pointerStartX = null;
      if (Math.abs(dx) > 45) {
        slideIdx += dx < 0 ? 1 : -1;
        renderSlide();
      }
    });

    exportPngBtn?.addEventListener('click', () => {
      const data = computeReplayData(period);
      exportReplayPng(data);
      if (global.MindfluxAppBridge) global.MindfluxAppBridge.showToast('🖼️ Exported Replay Recap PNG!');
    });

    shareTextBtn?.addEventListener('click', () => {
      const d = computeReplayData(period);
      const summary = [
        `🎞️ My MindFlux Replay (${d.periodLabel})`,
        `💎 Rank: ${d.rank} (${d.xp} XP)`,
        `💡 Ideas Captured: ${d.ideasCaptured} | ✅ Tasks Completed: ${d.tasksCompleted} (${d.completionPct}%)`,
        `🎯 Next Week Priorities: ${d.nextPriorities.join(' · ')}`,
      ].join('\n');
      if (navigator.share) {
        navigator.share({ title: 'My MindFlux Replay', text: summary }).catch(() => {});
      } else if (global.MindfluxAppBridge) {
        global.MindfluxAppBridge.copyText(summary, '🎞️ Copied Replay summary to clipboard!');
      }
    });

    openBtns.forEach((b) => b.addEventListener('click', openModal));
    closeBtn?.addEventListener('click', closeModal);
    modal.addEventListener('click', (e) => { if (e.target === modal) closeModal(); });

    return { openModal, closeModal };
  }

  global.MindfluxReplay = { init: initReplayModule, computeReplayData };
})(window);
