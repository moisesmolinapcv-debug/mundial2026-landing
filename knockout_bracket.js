/* ==========================================================================
   KNOCKOUT BRACKET ENGINE — FIFA WORLD CUP 2026
   Motor de renderizado del bracket de eliminación directa
   ========================================================================== */

(function () {
  'use strict';

  // ── STATE ──
  let supabase = null;
  let matchesMap = new Map(); // match_no → match data
  let activeRoundFilter = 'ALL';
  let activeDateFilter = null;

  // ── INIT ──
  function initBracket() {
    initSupabase();
    loadMatches();
    initFilters();
    initBracketModal();
  }

  // ── SUPABASE CLIENT ──
  function initSupabase() {
    if (typeof window.supabase !== 'undefined' && window.supabase.createClient) {
      supabase = window.supabase.createClient(KNOCKOUT_CONFIG.supabaseUrl, KNOCKOUT_CONFIG.supabaseKey);
      subscribeRealtime();
    }
  }

  function subscribeRealtime() {
    if (!supabase) return;
    supabase
      .channel('knockout-changes')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'knockout_matches' }, (payload) => {
        const updated = payload.new;
        if (updated && updated.match_no) {
          matchesMap.set(updated.match_no, updated);
          renderBracket();
          updateCountdownForKnockout();
        }
      })
      .subscribe();
  }

  let hasAutodirected = false;

  // ── LOAD DATA ──
  async function loadMatches() {
    let data = null;

    // Try Supabase first
    if (supabase) {
      try {
        const res = await supabase.from('knockout_matches').select('*').order('match_no');
        if (res.data && res.data.length > 0) {
          data = res.data;
        }
      } catch (e) {
        console.warn('Supabase fetch failed, using local seed data:', e);
      }
    }

    // Fallback to local seed
    if (!data) {
      data = typeof KNOCKOUT_SEED_DATA !== 'undefined' ? KNOCKOUT_SEED_DATA : [];
    }

    matchesMap.clear();
    data.forEach(m => matchesMap.set(m.match_no, m));
    renderBracket();
    updateCountdownForKnockout();

    if (!hasAutodirected) {
      hasAutodirected = true;
      runAutodirection();
    }
  }

  // ── FILTERS ──
  function initFilters() {
    // Round filter buttons
    const roundBar = document.getElementById('knockout-round-filters');
    if (roundBar) {
      roundBar.addEventListener('click', (e) => {
        const btn = e.target.closest('.ko-filter-btn');
        if (!btn) return;
        roundBar.querySelectorAll('.ko-filter-btn').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        activeRoundFilter = btn.dataset.round;
        activeDateFilter = null;
        // Clear date active
        document.querySelectorAll('.ko-date-btn').forEach(b => b.classList.remove('active'));
        applyFilters();
      });
    }

    // Date filter slider
    const dateSlider = document.getElementById('knockout-date-slider');
    if (dateSlider) {
      renderDateSlider(dateSlider);
      dateSlider.addEventListener('click', (e) => {
        const btn = e.target.closest('.ko-date-btn');
        if (!btn) return;
        dateSlider.querySelectorAll('.ko-date-btn').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        activeDateFilter = btn.dataset.date;
        activeRoundFilter = 'ALL';
        // Clear round active
        document.querySelectorAll('.ko-filter-btn').forEach(b => b.classList.remove('active'));
        document.querySelector('.ko-filter-btn[data-round="ALL"]')?.classList.add('active');
        applyFilters();
      });
    }
  }

  function renderDateSlider(container) {
    const months = ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun', 'Jul', 'Ago', 'Sep', 'Oct', 'Nov', 'Dic'];
    container.innerHTML = '';

    KNOCKOUT_DATES.forEach(dateStr => {
      const [y, m, d] = dateStr.split('-');
      const dateObj = new Date(parseInt(y), parseInt(m) - 1, parseInt(d));
      const btn = document.createElement('button');
      btn.className = 'ko-date-btn';
      btn.dataset.date = dateStr;

      // Count matches on this date
      let count = 0;
      matchesMap.forEach(match => { if (match.match_date === dateStr) count++; });

      btn.innerHTML = `
        <span class="ko-date-day">${dateObj.getDate()}</span>
        <span class="ko-date-month">${months[dateObj.getMonth()]}</span>
        ${count > 0 ? `<span class="ko-date-count">${count}</span>` : ''}
      `;
      container.appendChild(btn);
    });
  }

  function applyFilters() {
    const allCells = document.querySelectorAll('.bk-match');
    const allConnectors = document.querySelectorAll('.bk-connector');

    allCells.forEach(cell => {
      const matchNo = parseInt(cell.dataset.match);
      const match = matchesMap.get(matchNo);
      if (!match) return;

      let highlighted = true;

      if (activeRoundFilter !== 'ALL') {
        highlighted = match.round === activeRoundFilter || 
                      (activeRoundFilter === '3RD_FINAL' && (match.round === '3RD' || match.round === 'FINAL'));
      }

      if (activeDateFilter) {
        highlighted = match.match_date === activeDateFilter;
      }

      cell.classList.toggle('bk-dimmed', !highlighted);
      cell.classList.toggle('bk-highlighted', highlighted && (activeRoundFilter !== 'ALL' || activeDateFilter));
    });

    // Dim connectors too
    allConnectors.forEach(conn => {
      conn.classList.toggle('bk-dimmed', activeRoundFilter !== 'ALL' || activeDateFilter !== null);
    });

    // Filter mobile list cards & round headers elegantly
    const mobileRounds = document.querySelectorAll('.bk-mobile-round');
    mobileRounds.forEach(roundSection => {
      let visibleMatchesCount = 0;
      const roundMatches = roundSection.querySelectorAll('.bk-match');
      
      roundMatches.forEach(cell => {
        const matchNo = parseInt(cell.dataset.match);
        const match = matchesMap.get(matchNo);
        if (!match) return;

        let highlighted = true;

        if (activeRoundFilter !== 'ALL') {
          highlighted = match.round === activeRoundFilter || 
                        (activeRoundFilter === '3RD_FINAL' && (match.round === '3RD' || match.round === 'FINAL'));
        }

        if (activeDateFilter) {
          highlighted = match.match_date === activeDateFilter;
        }

        if (highlighted) {
          cell.classList.remove('bk-mobile-hidden');
          visibleMatchesCount++;
        } else {
          cell.classList.add('bk-mobile-hidden');
        }
      });

      if (visibleMatchesCount > 0) {
        roundSection.classList.remove('bk-mobile-hidden');
      } else {
        roundSection.classList.add('bk-mobile-hidden');
      }
    });
  }

  // ── BUILD HORIZONTAL BRACKET GRID ──
  function buildHorizontalBracket(bracketWrap) {
    // Render column headers
    const headerRow = document.createElement('div');
    headerRow.className = 'bk-header-row';
    BRACKET_COLUMNS.forEach((col, colIndex) => {
      const hdr = document.createElement('div');
      hdr.className = `bk-col-header bk-col-header-${col.round.toLowerCase()}`;
      hdr.textContent = col.label;
      headerRow.appendChild(hdr);

      // Add empty header for connector columns to keep grid alignment
      if (col.side === 'left' && col.round !== 'SF' && colIndex < BRACKET_COLUMNS.length - 1) {
        const nextCol = BRACKET_COLUMNS[colIndex + 1];
        if (nextCol && nextCol.side === 'left') {
          const emptyHdr = document.createElement('div');
          emptyHdr.className = 'bk-col-header-conn';
          headerRow.appendChild(emptyHdr);
        }
      }
      if (col.side === 'right' && colIndex < BRACKET_COLUMNS.length - 1) {
        const nextCol = BRACKET_COLUMNS[colIndex + 1];
        if (nextCol && nextCol.side === 'right') {
          const emptyHdr = document.createElement('div');
          emptyHdr.className = 'bk-col-header-conn';
          headerRow.appendChild(emptyHdr);
        }
      }
    });
    bracketWrap.appendChild(headerRow);

    // Render bracket body
    const bodyRow = document.createElement('div');
    bodyRow.className = 'bk-body-row';

    BRACKET_COLUMNS.forEach((col, colIndex) => {
      const columnEl = document.createElement('div');
      columnEl.className = `bk-column bk-col-${col.key}`;
      columnEl.dataset.round = col.round;
      columnEl.dataset.side = col.side;

      const matchNos = BRACKET_LAYOUT[col.key];

      if (col.key === 'center') {
        // Final and 3rd place — special layout
        const finalMatch = matchesMap.get(104);
        const thirdMatch = matchesMap.get(103);

        if (finalMatch) {
          const finalCell = createMatchCell(finalMatch, true, false);
          columnEl.appendChild(finalCell);
        }
        if (thirdMatch) {
          const thirdLabel = document.createElement('div');
          thirdLabel.className = 'bk-third-place-label';
          thirdLabel.innerHTML = '<i class="fa-solid fa-medal"></i> Tercer Puesto';
          columnEl.appendChild(thirdLabel);

          const thirdCell = createMatchCell(thirdMatch, false, false);
          columnEl.appendChild(thirdCell);
        }
      } else {
        // Standard round column with spacers
        const spacerStart = document.createElement('div');
        spacerStart.className = 'bk-spacer bk-spacer-edge';
        columnEl.appendChild(spacerStart);

        matchNos.forEach((mno, idx) => {
          const match = matchesMap.get(mno);
          if (match) {
            columnEl.appendChild(createMatchCell(match, false, false));
          }
          // Add spacer between matches (not after the last one)
          if (idx < matchNos.length - 1) {
            const spacer = document.createElement('div');
            // Between paired matches vs between pairs
            const isPairGap = idx % 2 === 1; // After 2nd match = gap between pairs
            spacer.className = `bk-spacer ${isPairGap ? 'bk-spacer-pair' : 'bk-spacer-match'}`;
            columnEl.appendChild(spacer);
          }
        });

        const spacerEnd = document.createElement('div');
        spacerEnd.className = 'bk-spacer bk-spacer-edge';
        columnEl.appendChild(spacerEnd);
      }

      // Add connector column after non-final columns
      bodyRow.appendChild(columnEl);

      // Add connectors between rounds (left side: after R32, R16, QF, SF)
      if (col.side === 'left' && col.round !== 'SF' && colIndex < BRACKET_COLUMNS.length - 1) {
        const nextCol = BRACKET_COLUMNS[colIndex + 1];
        if (nextCol && nextCol.side === 'left') {
          bodyRow.appendChild(createConnectorColumn(matchNos.length, col.round, 'left'));
        }
      }
      // Add connectors between rounds (right side: after SF, QF, R16 in rendering order)
      if (col.side === 'right' && colIndex < BRACKET_COLUMNS.length - 1) {
        const nextCol = BRACKET_COLUMNS[colIndex + 1];
        if (nextCol && nextCol.side === 'right') {
          const nextMatchNos = BRACKET_LAYOUT[nextCol.key];
          bodyRow.appendChild(createConnectorColumn(nextMatchNos.length, nextCol.round, 'right'));
        }
      }
    });

    bracketWrap.appendChild(bodyRow);
  }

  // ── RENDER BRACKET ──
  function renderBracket() {
    const container = document.getElementById('knockout-bracket');
    if (container) {
      container.innerHTML = '';

      // Desktop: horizontal bracket
      const bracketWrap = document.createElement('div');
      bracketWrap.className = 'bk-bracket-wrap';
      buildHorizontalBracket(bracketWrap);
      container.appendChild(bracketWrap);

      // Mobile: vertical list fallback
      const mobileList = document.createElement('div');
      mobileList.className = 'bk-mobile-list';
      renderMobileList(mobileList);
      container.appendChild(mobileList);
    }

    // Modal: horizontal bracket
    const modalContainer = document.getElementById('modal-bracket-container');
    if (modalContainer) {
      modalContainer.innerHTML = '';
      buildHorizontalBracket(modalContainer);
    }

    // Re-apply current filters
    if (activeRoundFilter !== 'ALL' || activeDateFilter) {
      applyFilters();
    }

    // Trigger scroll reveal animations
    setTimeout(() => {
      const observer = new IntersectionObserver((entries) => {
        entries.forEach(e => {
          if (e.isIntersecting) e.target.classList.add('revealed');
        });
      }, { threshold: 0.05 });
      document.querySelectorAll('.reveal-on-scroll').forEach(el => observer.observe(el));
    }, 100);
  }

  function createConnectorColumn(parentCount, round, side) {
    const col = document.createElement('div');
    col.className = `bk-connector-col bk-conn-${round.toLowerCase()} bk-conn-side-${side}`;
    
    const pairCount = parentCount / 2;
    
    const spacerStart = document.createElement('div');
    spacerStart.className = 'bk-spacer bk-spacer-edge';
    col.appendChild(spacerStart);

    for (let i = 0; i < pairCount; i++) {
      const group = document.createElement('div');
      group.className = 'bk-connector-group';
      group.innerHTML = `
        <div class="bk-connector bk-conn-top"></div>
        <div class="bk-connector bk-conn-mid"></div>
        <div class="bk-connector bk-conn-bot"></div>
      `;
      col.appendChild(group);

      if (i < pairCount - 1) {
        const spacer = document.createElement('div');
        spacer.className = 'bk-spacer bk-spacer-pair';
        col.appendChild(spacer);
      }
    }

    const spacerEnd = document.createElement('div');
    spacerEnd.className = 'bk-spacer bk-spacer-edge';
    col.appendChild(spacerEnd);

    return col;
  }

  // ── MATCH CELL ──
  function createMatchCell(match, isFinal, isMobile = false) {
    const cell = document.createElement('div');
    cell.className = `bk-match bk-status-${match.status} ${isFinal ? 'bk-final-match' : ''} reveal-on-scroll`;
    cell.dataset.match = match.match_no;
    cell.dataset.round = match.round;
    cell.dataset.date = match.match_date || '';

    const isFinished = match.status === 'finished';
    const isLive = match.status === 'live';

    // Header: match info
    const header = document.createElement('div');
    header.className = 'bk-match-header';

    const roundBadge = document.createElement('span');
    roundBadge.className = `bk-round-badge bk-badge-${match.round.toLowerCase()}`;
    roundBadge.textContent = match.round === '3RD' ? '3°' : match.round_label;

    const matchInfo = document.createElement('span');
    matchInfo.className = 'bk-match-info';
    matchInfo.innerHTML = `<i class="fa-solid fa-location-dot"></i> ${match.venue || 'TBD'}`;

    // Left group: badges & location
    const leftGroup = document.createElement('div');
    leftGroup.className = 'bk-match-header-left';
    leftGroup.style.display = 'flex';
    leftGroup.style.alignItems = 'center';
    leftGroup.style.gap = '6px';
    leftGroup.appendChild(roundBadge);
    leftGroup.appendChild(matchInfo);
    if (isLive) {
      const liveBadge = document.createElement('span');
      liveBadge.className = 'bk-live-badge';
      liveBadge.innerHTML = '<i class="fa-solid fa-circle"></i> EN VIVO';
      leftGroup.appendChild(liveBadge);
    }
    header.appendChild(leftGroup);

    // Right group: only the share button (render only in mobile list view)
    if (isMobile) {
      const rightGroup = document.createElement('div');
      rightGroup.style.display = 'flex';
      rightGroup.style.alignItems = 'center';

      const shareBtn = document.createElement('button');
      shareBtn.className = 'match-share-btn';
      shareBtn.dataset.id = match.match_no;
      shareBtn.title = 'Compartir este partido';
      shareBtn.innerHTML = '<i class="fa-solid fa-share-nodes"></i>';
      rightGroup.appendChild(shareBtn);
      
      header.appendChild(rightGroup);
    }
    cell.appendChild(header);

    // Teams
    const teamsWrap = document.createElement('div');
    teamsWrap.className = 'bk-teams';

    teamsWrap.appendChild(createTeamRow(match, 'team1', isFinished));
    
    const vsBar = document.createElement('div');
    vsBar.className = 'bk-vs-bar';
    if (isFinished) {
      vsBar.textContent = 'FT';
    } else if (isLive) {
      vsBar.innerHTML = '<span class="bk-live-dot"></span>';
    } else {
      vsBar.textContent = 'VS';
    }
    teamsWrap.appendChild(vsBar);
    
    teamsWrap.appendChild(createTeamRow(match, 'team2', isFinished));

    cell.appendChild(teamsWrap);

    // Footer: date/time + CTA
    const footer = document.createElement('div');
    footer.className = 'bk-match-footer';

    const timeInfo = document.createElement('span');
    timeInfo.className = 'bk-time-info';
    if (match.match_date && match.match_time) {
      const [y, m, d] = match.match_date.split('-');
      const months = ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun', 'Jul', 'Ago', 'Sep', 'Oct', 'Nov', 'Dic'];
      const dateLabel = `${parseInt(d)} ${months[parseInt(m) - 1]}`;
      const timeLabel = formatTimeTo12h(match.match_time);
      timeInfo.innerHTML = `<i class="fa-regular fa-clock"></i> ${dateLabel} · ${timeLabel}`;
    } else {
      timeInfo.textContent = 'Por definir';
    }
    footer.appendChild(timeInfo);

    // CTA button
    const isMobileDevice = /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent) || window.innerWidth <= 768;
    const bettingUrl = isMobileDevice
      ? 'https://m.parley.la/79-alt-parley-vip#/sport/66/category/1134/championship/3146'
      : 'https://parley.la/producto/79-alt-parley-vips#/overview';

    // Render Parley CTA button unconditionally for visual uniformity
    const ctaBtn = document.createElement('a');
    ctaBtn.href = bettingUrl;
    ctaBtn.target = '_blank';
    ctaBtn.className = 'bk-cta-btn';
    ctaBtn.innerHTML = '<i class="fa-solid fa-fire"></i> Parley';
    footer.appendChild(ctaBtn);

    cell.appendChild(footer);
    return cell;
  }

  function createTeamRow(match, slot, isFinished) {
    const name = match[`${slot}_name`];
    const flag = match[`${slot}_flag`];
    const score = match[`${slot}_score`];
    const source = match[`${slot}_source`];
    const isWinner = isFinished && match.winner_team === name;
    const isLoser = isFinished && name && match.winner_team && match.winner_team !== name;

    const row = document.createElement('div');
    row.className = `bk-team ${isWinner ? 'bk-winner' : ''} ${isLoser ? 'bk-loser' : ''} ${!name ? 'bk-tbd' : ''}`;

    const flagImg = document.createElement('img');
    flagImg.className = 'bk-team-flag';
    flagImg.src = flag ? `https://flagcdn.com/w40/${flag}.png` : 'https://flagcdn.com/w40/un.png';
    flagImg.alt = name || 'TBD';
    flagImg.onerror = function() { this.src = 'https://flagcdn.com/w40/un.png'; };

    const nameSpan = document.createElement('span');
    nameSpan.className = 'bk-team-name';
    nameSpan.textContent = name || 'EQUIP. POR DEFINIR';

    const scoreSpan = document.createElement('span');
    scoreSpan.className = 'bk-team-score';
    scoreSpan.textContent = score !== null && score !== undefined ? score : '-';

    row.appendChild(flagImg);
    row.appendChild(nameSpan);
    row.appendChild(scoreSpan);
    return row;
  }

  function sourceLabel(source) {
    if (!source) return 'Eq. sin asignar';
    if (source.startsWith('W')) return `G. P${source.slice(1)}`;
    if (source.startsWith('L')) return `P. P${source.slice(1)}`;
    
    // Format group stage sources nicely: "1E" -> "1° Grupo E"
    const matchGroup = source.match(/^([123])([A-L]+)$/);
    if (matchGroup) {
      const pos = matchGroup[1];
      const groups = matchGroup[2].split('').join('/');
      return `${pos}° Grupo ${groups}`;
    }
    return source;
  }

  function formatTimeTo12h(timeStr) {
    if (!timeStr) return '--:--';
    const [h, m] = timeStr.split(':');
    let hours = parseInt(h);
    const ampm = hours >= 12 ? 'PM' : 'AM';
    hours = hours % 12 || 12;
    return `${hours}:${m} ${ampm}`;
  }

  // ── MOBILE LIST RENDERING ──
  function renderMobileList(container) {
    container.innerHTML = '';
    const roundOrder = ['R32', 'R16', 'QF', 'SF', '3RD', 'FINAL'];
    const roundLabels = {
      'R32': 'Dieciseisavos de Final',
      'R16': 'Octavos de Final',
      'QF': 'Cuartos de Final',
      'SF': 'Semifinales',
      '3RD': 'Tercer Puesto',
      'FINAL': 'Gran Final'
    };

    roundOrder.forEach(round => {
      const matches = [];
      matchesMap.forEach(m => { if (m.round === round) matches.push(m); });
      matches.sort((a, b) => a.bracket_position - b.bracket_position);

      if (matches.length === 0) return;

      const section = document.createElement('div');
      section.className = 'bk-mobile-round reveal-on-scroll';

      const heading = document.createElement('h4');
      heading.className = 'bk-mobile-round-title';
      heading.innerHTML = `<i class="fa-solid fa-${getRoundIcon(round)}"></i> ${roundLabels[round]}`;
      section.appendChild(heading);

      matches.forEach(match => {
        section.appendChild(createMatchCell(match, round === 'FINAL', true));
      });

      container.appendChild(section);
    });
  }

  function getRoundIcon(round) {
    const icons = { 'R32': 'circle-play', 'R16': 'bolt', 'QF': 'fire', 'SF': 'star', '3RD': 'medal', 'FINAL': 'trophy' };
    return icons[round] || 'futbol';
  }

  // ── UPDATE COUNTDOWN ──
  function updateCountdownForKnockout() {
    const countdownTitle = document.getElementById('countdown-title');
    if (!countdownTitle) return;

    // Find next scheduled match
    const now = new Date();
    let nextMatch = null;

    const sortedMatches = Array.from(matchesMap.values())
      .filter(m => m.status === 'scheduled' && m.match_date && m.match_time)
      .sort((a, b) => {
        const da = new Date(`${a.match_date}T${a.match_time}:00-04:00`);
        const db = new Date(`${b.match_date}T${b.match_time}:00-04:00`);
        return da - db;
      });

    for (const m of sortedMatches) {
      const mt = new Date(`${m.match_date}T${m.match_time}:00-04:00`);
      if (mt > now) { nextMatch = m; break; }
    }

    if (!nextMatch) {
      countdownTitle.innerHTML = '¡LA COPA MUNDIAL 2026 HA CONCLUIDO!';
      return;
    }

    const team1 = nextMatch.team1_name || sourceLabel(nextMatch.team1_source);
    const team2 = nextMatch.team2_name || sourceLabel(nextMatch.team2_source);
    const roundLabel = nextMatch.round_label;

    countdownTitle.innerHTML = `${roundLabel.toUpperCase()} — PRÓXIMO ENCUENTRO:<br><span class="highlight-gold">${team1} VS ${team2}</span>`;

    // Update timer values
    const targetDate = new Date(`${nextMatch.match_date}T${nextMatch.match_time}:00-04:00`).getTime();

    function tick() {
      const distance = targetDate - Date.now();
      if (distance <= 0) {
        updateCountdownForKnockout(); // Refresh to find next match
        return;
      }
      const d = Math.floor(distance / 86400000);
      const h = Math.floor((distance % 86400000) / 3600000);
      const m = Math.floor((distance % 3600000) / 60000);
      const s = Math.floor((distance % 60000) / 1000);

      const de = document.getElementById('c-days');
      const he = document.getElementById('c-hours');
      const me = document.getElementById('c-minutes');
      const se = document.getElementById('c-seconds');
      if (de) de.textContent = String(d).padStart(2, '0');
      if (he) he.textContent = String(h).padStart(2, '0');
      if (me) me.textContent = String(m).padStart(2, '0');
      if (se) se.textContent = String(s).padStart(2, '0');
    }

    tick();
    if (window._knockoutCountdownInterval) clearInterval(window._knockoutCountdownInterval);
    window._knockoutCountdownInterval = setInterval(tick, 1000);
  }

  // ── AUTODIRECCION & MODAL HELPERS ──
  function getInitialKnockoutDate() {
    const params = new URLSearchParams(window.location.search);
    if (params.has("match")) {
      const matchId = params.get("match");
      const matched = matchesMap.get(parseInt(matchId));
      if (matched && matched.match_date) {
        return matched.match_date;
      }
    }

    let currentDateStr = '';
    try {
      const options = { timeZone: "America/Caracas", year: "numeric", month: "2-digit", day: "2-digit" };
      const formatter = new Intl.DateTimeFormat("en-US", options);
      const parts = formatter.formatToParts(new Date());
      let month = "", day = "", year = "";
      for (const part of parts) {
        if (part.type === "month") month = part.value;
        else if (part.type === "day") day = part.value;
        else if (part.type === "year") year = part.value;
      }
      currentDateStr = `${year}-${month}-${day}`;
    } catch (e) {
      console.error("Error al determinar la fecha actual en Venezuela:", e);
      currentDateStr = new Date().toISOString().split('T')[0];
    }

    const uniqueDates = typeof KNOCKOUT_DATES !== "undefined" ? KNOCKOUT_DATES : [];
    if (uniqueDates.includes(currentDateStr)) {
      return currentDateStr;
    }

    if (uniqueDates.length > 0) {
      let closestDateStr = uniqueDates[0];
      let minDiff = Infinity;
      const currentMs = new Date(`${currentDateStr}T12:00:00-04:00`).getTime();
      for (const dStr of uniqueDates) {
        const dMs = new Date(`${dStr}T12:00:00-04:00`).getTime();
        const diff = Math.abs(currentMs - dMs);
        if (diff < minDiff) {
          minDiff = diff;
          closestDateStr = dStr;
        }
      }
      return closestDateStr;
    }
    return "2026-06-28";
  }

  function runAutodirection() {
    activeDateFilter = getInitialKnockoutDate();
    activeRoundFilter = 'ALL';

    const dateSlider = document.getElementById('knockout-date-slider');
    if (dateSlider) {
      dateSlider.querySelectorAll('.ko-date-btn').forEach(btn => {
        if (btn.dataset.date === activeDateFilter) {
          btn.classList.add('active');
          setTimeout(() => {
            btn.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'center' });
          }, 100);
        } else {
          btn.classList.remove('active');
        }
      });
    }

    const roundBar = document.getElementById('knockout-round-filters');
    if (roundBar) {
      roundBar.querySelectorAll('.ko-filter-btn').forEach(btn => {
        if (btn.dataset.round === 'ALL') {
          btn.classList.add('active');
        } else {
          btn.classList.remove('active');
        }
      });
    }

    applyFilters();

    const isMobile = /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent) || window.innerWidth <= 768;
    if (isMobile) {
      const matchesSection = document.getElementById('matches-section-id');
      if (matchesSection) {
        setTimeout(() => {
          matchesSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }, 600);
      }
    }
  }

  function initBracketModal() {
    const bracketTrigger = document.getElementById('mobile-bracket-trigger');
    const bracketModal = document.getElementById('bracket-modal-id');
    const bracketClose = document.getElementById('bracket-modal-close-id');
    
    if (bracketTrigger && bracketModal && bracketClose) {
      bracketTrigger.addEventListener('click', () => {
        // Reset filters to show full bracket (Todo el Cuadro)
        activeRoundFilter = 'ALL';
        activeDateFilter = null;
        
        // Update stage filter UI buttons
        const roundBar = document.getElementById('knockout-round-filters');
        if (roundBar) {
          roundBar.querySelectorAll('.ko-filter-btn').forEach(btn => {
            if (btn.dataset.round === 'ALL') {
              btn.classList.add('active');
            } else {
              btn.classList.remove('active');
            }
          });
        }

        // Update date filter UI buttons
        const dateSlider = document.getElementById('knockout-date-slider');
        if (dateSlider) {
          dateSlider.querySelectorAll('.ko-date-btn').forEach(btn => {
            btn.classList.remove('active');
          });
        }

        // Re-apply filters globally so everything is un-dimmed/fully visible
        applyFilters();

        // Open the modal
        bracketModal.classList.add('active');
      });
      bracketClose.addEventListener('click', () => {
        bracketModal.classList.remove('active');
      });
      bracketModal.addEventListener('click', (e) => {
        if (e.target === bracketModal) {
          bracketModal.classList.remove('active');
        }
      });
    }
  }

  // ── PUBLIC API ──
  window.KnockoutBracket = {
    init: initBracket,
    refresh: loadMatches,
    getMatch: (no) => matchesMap.get(no)
  };

  // Auto-init when DOM ready
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initBracket);
  } else {
    initBracket();
  }

})();
