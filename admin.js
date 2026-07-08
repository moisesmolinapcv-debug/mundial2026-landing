// ═══════════════════════════════════════════════════════════════════════════
// ADMIN.JS — Knockout Bracket Admin Panel
// FIFA World Cup 2026 — Parley.com.ve
// ═══════════════════════════════════════════════════════════════════════════

const SUPABASE_URL = 'https://qylkttgxfaewsjelomeu.supabase.co';
const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InF5bGt0dGd4ZmFld3NqZWxvbWV1Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODIyMjA4MDksImV4cCI6MjA5Nzc5NjgwOX0.e7mobpZPq9yKv4Pd1zCKvv46L8m1rLKiVGH5s_CkOsM';
const ADMIN_PASSWORD = 'parley2026admin';

let supabaseClient = null;
let supabaseError = false;

try {
  if (typeof window.supabase !== 'undefined' && window.supabase.createClient) {
    supabaseClient = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
  } else {
    throw new Error('Supabase SDK not loaded on window');
  }
} catch (e) {
  console.error('Supabase initialization failed:', e);
  supabaseError = true;
}

// Safe localStorage wrapper to prevent crashes in private browsing or file:// protocol
const safeStorage = {
  getItem(key) {
    try {
      return localStorage.getItem(key);
    } catch (e) {
      console.warn('Storage disabled or unavailable:', e);
      return null;
    }
  },
  setItem(key, value) {
    try {
      localStorage.setItem(key, value);
    } catch (e) {
      console.warn('Storage disabled or unavailable:', e);
    }
  },
  removeItem(key) {
    try {
      localStorage.removeItem(key);
    } catch (e) {
      console.warn('Storage disabled or unavailable:', e);
    }
  }
};

// ── State ──
let allMatches = [];
let lastFinishedMatchNo = null; // for undo

// ── DOM refs ──
const loginScreen   = document.getElementById('login-screen');
const adminPanel    = document.getElementById('admin-panel');
const passwordInput = document.getElementById('password-input');
const loginBtn      = document.getElementById('login-btn');
const loginError    = document.getElementById('login-error');
const matchesContainer = document.getElementById('matches-container');
const btnUndo       = document.getElementById('btn-undo');
const btnRefresh    = document.getElementById('btn-refresh');
const btnLogout     = document.getElementById('btn-logout');

// ═══════════════════════════════════════════════════════════════════════════
// FLAG HELPER
// ═══════════════════════════════════════════════════════════════════════════
function getFlagCode(countryName) {
  if (!countryName) return 'un';
  const normalized = countryName.toLowerCase().trim()
    .normalize('NFD').replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9\s.\/]/g, '');
  const mapping = {
    'alemania': 'de', 'arabia saudita': 'sa', 'argelia': 'dz', 'argentina': 'ar',
    'australia': 'au', 'austria': 'at', 'bosnia/herzeg.': 'ba', 'brasil': 'br',
    'belgica': 'be', 'cabo verde': 'cv', 'canada': 'ca', 'checa': 'cz',
    'colombia': 'co', 'costa de marfil': 'ci', 'croacia': 'hr', 'curazao': 'cw',
    'ee.uu.': 'us', 'ecuador': 'ec', 'egipto': 'eg', 'escocia': 'gb-sct',
    'espana': 'es', 'francia': 'fr', 'ghana': 'gh', 'haiti': 'ht',
    'ir iran': 'ir', 'iran': 'ir', 'inglaterra': 'gb-eng', 'iraq': 'iq',
    'japon': 'jp', 'jordan': 'jo', 'marruecos': 'ma', 'mexico': 'mx',
    'noruega': 'no', 'nueva zelanda': 'nz', 'panama': 'pa', 'paraguay': 'py',
    'paises bajos': 'nl', 'portugal': 'pt', 'qatar': 'qa', 'rd congo': 'cd',
    'rep. de corea': 'kr', 'senegal': 'sn', 'sudafrica': 'za', 'suecia': 'se',
    'suiza': 'ch', 'turquia': 'tr', 'tunez': 'tn', 'uruguay': 'uy', 'uzbekistan': 'uz'
  };
  return mapping[normalized] || 'un';
}

function flagUrl(teamName, flagField) {
  // Use flag from DB if available, otherwise derive from name
  const code = flagField || getFlagCode(teamName);
  return `https://flagcdn.com/w40/${code}.png`;
}

// ═══════════════════════════════════════════════════════════════════════════
// AUTH
// ═══════════════════════════════════════════════════════════════════════════
function checkAuth() {
  const stored = safeStorage.getItem('admin_pass');
  if (stored === ADMIN_PASSWORD) {
    showAdmin();
  }
}

function handleLogin() {
  if (supabaseError) {
    loginError.textContent = 'Error: No se pudo conectar a la base de datos (Supabase SDK no cargado). Revisa tu conexión a Internet.';
    loginError.style.display = 'block';
    return;
  }
  const val = passwordInput.value.trim();
  if (val === ADMIN_PASSWORD) {
    safeStorage.setItem('admin_pass', val);
    loginError.style.display = 'none';
    showAdmin();
  } else {
    loginError.textContent = 'Contraseña incorrecta';
    loginError.style.display = 'block';
    passwordInput.value = '';
    passwordInput.focus();
  }
}

function showAdmin() {
  loginScreen.style.display = 'none';
  adminPanel.style.display = 'block';
  loadMatches();
  subscribeRealtime();
}

function logout() {
  safeStorage.removeItem('admin_pass');
  location.reload();
}

loginBtn.addEventListener('click', handleLogin);
passwordInput.addEventListener('keydown', e => { if (e.key === 'Enter') handleLogin(); });
btnLogout.addEventListener('click', logout);
btnRefresh.addEventListener('click', loadMatches);
btnUndo.addEventListener('click', undoLastResult);

// ═══════════════════════════════════════════════════════════════════════════
// LOAD MATCHES
// ═══════════════════════════════════════════════════════════════════════════
async function loadMatches() {
  matchesContainer.innerHTML = '<div class="loading-spinner"><i class="fas fa-futbol fa-spin"></i> Cargando partidos...</div>';

  if (!supabaseClient) {
    matchesContainer.innerHTML = '<p style="text-align:center;color:var(--red);padding:40px;">Error: Cliente de base de datos no inicializado (Supabase SDK no cargado)</p>';
    return;
  }

  const { data, error } = await supabaseClient
    .from('knockout_matches')
    .select('*')
    .order('match_no', { ascending: true });

  if (error) {
    toast('Error cargando partidos: ' + error.message, 'error');
    matchesContainer.innerHTML = '<p style="text-align:center;color:var(--red);padding:40px;">Error al cargar datos</p>';
    return;
  }

  allMatches = data || [];
  renderMatches();
}

// ═══════════════════════════════════════════════════════════════════════════
// RENDER
// ═══════════════════════════════════════════════════════════════════════════
const ROUND_ORDER = ['R32', 'R16', 'QF', 'SF', '3RD', 'FINAL'];

function renderMatches() {
  if (!allMatches.length) {
    matchesContainer.innerHTML = '<p style="text-align:center;color:var(--gray-muted);padding:40px;">No hay partidos en la tabla knockout_matches</p>';
    return;
  }

  // Group by round
  const groups = {};
  for (const m of allMatches) {
    if (!groups[m.round]) groups[m.round] = [];
    groups[m.round].push(m);
  }

  let html = '';
  for (const round of ROUND_ORDER) {
    const matches = groups[round];
    if (!matches || !matches.length) continue;

    const label = matches[0].round_label || round;
    html += `<div class="round-group">`;
    html += `<div class="round-title">${label} <span class="count">(${matches.length} partidos)</span></div>`;

    for (const m of matches) {
      html += renderMatchCard(m);
    }
    html += `</div>`;
  }

  matchesContainer.innerHTML = html;

  // Attach event listeners
  for (const m of allMatches) {
    const saveBtn = document.getElementById(`save-${m.match_no}`);
    if (saveBtn) saveBtn.addEventListener('click', () => saveResult(m.match_no));
  }
}

function renderMatchCard(m) {
  const statusClass = m.status === 'live' ? 'status-live' : m.status === 'finished' ? 'status-finished' : '';
  const badgeClass = m.status === 'live' ? 'badge-live' : m.status === 'finished' ? 'badge-finished' : 'badge-scheduled';
  const statusLabel = m.status === 'live' ? 'EN VIVO' : m.status === 'finished' ? 'FINALIZADO' : 'PROGRAMADO';

  const t1Name = m.team1_name || m.team1_source || 'Eq. sin asignar';
  const t2Name = m.team2_name || m.team2_source || 'Eq. sin asignar';
  const t1Flag = flagUrl(m.team1_name, m.team1_flag);
  const t2Flag = flagUrl(m.team2_name, m.team2_flag);
  const t1Tbd = !m.team1_name ? 'tbd' : '';
  const t2Tbd = !m.team2_name ? 'tbd' : '';

  const s1 = m.team1_score != null ? m.team1_score : '';
  const s2 = m.team2_score != null ? m.team2_score : '';

  const metaParts = [];
  if (m.match_date) metaParts.push(m.match_date);
  if (m.match_time) metaParts.push(m.match_time);
  if (m.venue) metaParts.push(m.venue);

  // Both teams must be set to allow editing
  const disabled = (!m.team1_name || !m.team2_name) ? 'disabled' : '';

  // Check if scores are tied (for penalty winner selector)
  const isTied = s1 !== '' && s2 !== '' && Number(s1) === Number(s2);

  return `
    <div class="match-card ${statusClass}" data-match-no="${m.match_no}">
      <div class="match-header">
        <span class="match-no">Partido #${m.match_no}</span>
        <span class="badge ${badgeClass}">${statusLabel}</span>
        <span class="match-meta">${metaParts.join(' · ')}</span>
      </div>

      <div class="teams-row">
        <div class="team-side">
          <img src="${t1Flag}" alt="${t1Name}" onerror="this.src='https://flagcdn.com/w40/un.png'">
          <span class="team-name ${t1Tbd}">${t1Name}</span>
          <input type="number" class="score-input" id="s1-${m.match_no}" value="${s1}" min="0" max="99" ${disabled}>
        </div>

        <div class="vs-divider">VS</div>

        <div class="team-side right">
          <input type="number" class="score-input" id="s2-${m.match_no}" value="${s2}" min="0" max="99" ${disabled}>
          <span class="team-name ${t2Tbd}">${t2Name}</span>
          <img src="${t2Flag}" alt="${t2Name}" onerror="this.src='https://flagcdn.com/w40/un.png'">
        </div>
      </div>

      <div class="match-actions">
        <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">
          <select class="status-select" id="status-${m.match_no}" ${disabled}>
            <option value="scheduled" ${m.status === 'scheduled' ? 'selected' : ''}>Programado</option>
            <option value="live" ${m.status === 'live' ? 'selected' : ''}>En Vivo</option>
            <option value="finished" ${m.status === 'finished' ? 'selected' : ''}>Finalizado</option>
          </select>

          <select class="winner-select" id="winner-${m.match_no}" style="display:none;" ${disabled}>
            <option value="">— Seleccionar Ganador —</option>
            ${m.team1_name ? `<option value="${m.team1_name}">${m.team1_name}</option>` : ''}
            ${m.team2_name ? `<option value="${m.team2_name}">${m.team2_name}</option>` : ''}
          </select>

          ${m.feeds_match_no ? `<span style="font-size:11px;color:var(--gray-muted);"><i class="fas fa-arrow-right"></i> → P#${m.feeds_match_no} (${m.feeds_slot})</span>` : ''}
        </div>

        <button class="btn btn-red btn-sm" id="save-${m.match_no}" ${disabled}>
          <i class="fas fa-save"></i> Guardar Resultado
        </button>
      </div>
    </div>
  `;
}

// ═══════════════════════════════════════════════════════════════════════════
// TIED SCORE DETECTION — show winner dropdown
// ═══════════════════════════════════════════════════════════════════════════
document.addEventListener('input', (e) => {
  if (!e.target.classList.contains('score-input')) return;

  const id = e.target.id; // s1-XX or s2-XX
  const matchNo = id.split('-')[1];
  const s1El = document.getElementById(`s1-${matchNo}`);
  const s2El = document.getElementById(`s2-${matchNo}`);
  const winnerEl = document.getElementById(`winner-${matchNo}`);
  const statusEl = document.getElementById(`status-${matchNo}`);

  if (!s1El || !s2El || !winnerEl) return;

  const s1 = s1El.value.trim();
  const s2 = s2El.value.trim();
  const status = statusEl ? statusEl.value : 'scheduled';

  // Show winner dropdown if scores are tied and status is finished
  if (s1 !== '' && s2 !== '' && Number(s1) === Number(s2) && status === 'finished') {
    winnerEl.style.display = 'inline-block';
  } else {
    winnerEl.style.display = 'none';
  }
});

document.addEventListener('change', (e) => {
  if (!e.target.classList.contains('status-select')) return;

  const matchNo = e.target.id.replace('status-', '');
  const s1El = document.getElementById(`s1-${matchNo}`);
  const s2El = document.getElementById(`s2-${matchNo}`);
  const winnerEl = document.getElementById(`winner-${matchNo}`);

  if (!s1El || !s2El || !winnerEl) return;

  const s1 = s1El.value.trim();
  const s2 = s2El.value.trim();

  if (s1 !== '' && s2 !== '' && Number(s1) === Number(s2) && e.target.value === 'finished') {
    winnerEl.style.display = 'inline-block';
  } else {
    winnerEl.style.display = 'none';
  }
});

// ═══════════════════════════════════════════════════════════════════════════
// SAVE RESULT
// ═══════════════════════════════════════════════════════════════════════════
async function saveResult(matchNo) {
  const match = allMatches.find(m => m.match_no === matchNo);
  if (!match) return toast('Partido no encontrado', 'error');

  const s1El = document.getElementById(`s1-${matchNo}`);
  const s2El = document.getElementById(`s2-${matchNo}`);
  const statusEl = document.getElementById(`status-${matchNo}`);
  const winnerEl = document.getElementById(`winner-${matchNo}`);

  const score1 = s1El.value.trim() !== '' ? parseInt(s1El.value) : null;
  const score2 = s2El.value.trim() !== '' ? parseInt(s2El.value) : null;
  const status = statusEl.value;

  // Determine winner
  let winner = null;
  if (status === 'finished' && score1 != null && score2 != null) {
    if (score1 > score2) {
      winner = match.team1_name;
    } else if (score2 > score1) {
      winner = match.team2_name;
    } else {
      // Tied — need manual winner selection (penalties)
      winner = winnerEl.value;
      if (!winner) {
        toast('Empate en eliminatoria: selecciona un ganador (penales)', 'error');
        winnerEl.style.display = 'inline-block';
        return;
      }
    }
  }

  // Build update payload
  const update = {
    team1_score: score1,
    team2_score: score2,
    status: status,
    winner_team: winner,
    updated_at: new Date().toISOString()
  };

  const saveBtn = document.getElementById(`save-${matchNo}`);
  saveBtn.disabled = true;
  saveBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Guardando...';

  // 1. Update the match
  const { error: updateError } = await supabaseClient
    .from('knockout_matches')
    .update(update)
    .eq('match_no', matchNo);

  if (updateError) {
    toast(`Error guardando P#${matchNo}: ${updateError.message}`, 'error');
    saveBtn.disabled = false;
    saveBtn.innerHTML = '<i class="fas fa-save"></i> Guardar Resultado';
    return;
  }

  toast(`P#${matchNo} actualizado correctamente`, 'success');

  // 2. Propagate winner if finished and match feeds into another
  if (status === 'finished' && winner && match.feeds_match_no && match.feeds_slot) {
    await propagateWinner(match, winner);
  }

  // Track last finished match for undo
  if (status === 'finished') {
    lastFinishedMatchNo = matchNo;
  }

  // Reload
  await loadMatches();
}

// ═══════════════════════════════════════════════════════════════════════════
// PROPAGATE WINNER
// ═══════════════════════════════════════════════════════════════════════════
async function propagateWinner(match, winnerName) {
  const destMatchNo = match.feeds_match_no;
  const slot = match.feeds_slot; // 'team1' or 'team2'

  // Determine winner's flag
  let winnerFlag = null;
  if (winnerName === match.team1_name) {
    winnerFlag = match.team1_flag || getFlagCode(match.team1_name);
  } else {
    winnerFlag = match.team2_flag || getFlagCode(match.team2_name);
  }

  const propagation = {};
  if (slot === 'team1') {
    propagation.team1_name = winnerName;
    propagation.team1_flag = winnerFlag;
  } else {
    propagation.team2_name = winnerName;
    propagation.team2_flag = winnerFlag;
  }
  propagation.updated_at = new Date().toISOString();

  const { error } = await supabaseClient
    .from('knockout_matches')
    .update(propagation)
    .eq('match_no', destMatchNo);

  if (error) {
    toast(`Error propagando ganador a P#${destMatchNo}: ${error.message}`, 'error');
  } else {
    toast(`✓ ${winnerName} propagado a P#${destMatchNo} (${slot})`, 'success');
  }
}

// ═══════════════════════════════════════════════════════════════════════════
// UNDO LAST RESULT
// ═══════════════════════════════════════════════════════════════════════════
async function undoLastResult() {
  if (!lastFinishedMatchNo) {
    toast('No hay resultado reciente para deshacer', 'info');
    return;
  }

  const match = allMatches.find(m => m.match_no === lastFinishedMatchNo);
  if (!match) {
    toast('Partido no encontrado', 'error');
    return;
  }

  btnUndo.disabled = true;
  btnUndo.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Deshaciendo...';

  // 1. Clear the match result
  const { error: clearError } = await supabaseClient
    .from('knockout_matches')
    .update({
      team1_score: null,
      team2_score: null,
      winner_team: null,
      status: 'scheduled',
      updated_at: new Date().toISOString()
    })
    .eq('match_no', lastFinishedMatchNo);

  if (clearError) {
    toast(`Error deshaciendo P#${lastFinishedMatchNo}: ${clearError.message}`, 'error');
    btnUndo.disabled = false;
    btnUndo.innerHTML = '<i class="fas fa-undo"></i> Deshacer';
    return;
  }

  // 2. Clear propagated winner from destination match if applicable
  if (match.feeds_match_no && match.feeds_slot) {
    const clearPropagation = { updated_at: new Date().toISOString() };
    if (match.feeds_slot === 'team1') {
      clearPropagation.team1_name = null;
      clearPropagation.team1_flag = null;
    } else {
      clearPropagation.team2_name = null;
      clearPropagation.team2_flag = null;
    }

    const { error: propError } = await supabaseClient
      .from('knockout_matches')
      .update(clearPropagation)
      .eq('match_no', match.feeds_match_no);

    if (propError) {
      toast(`Error limpiando propagación en P#${match.feeds_match_no}: ${propError.message}`, 'error');
    } else {
      toast(`Propagación limpiada en P#${match.feeds_match_no}`, 'info');
    }
  }

  toast(`P#${lastFinishedMatchNo} deshecho correctamente`, 'success');
  lastFinishedMatchNo = null;

  btnUndo.disabled = false;
  btnUndo.innerHTML = '<i class="fas fa-undo"></i> Deshacer';

  await loadMatches();
}

// ═══════════════════════════════════════════════════════════════════════════
// REALTIME SUBSCRIPTION
// ═══════════════════════════════════════════════════════════════════════════
function subscribeRealtime() {
  supabaseClient
    .channel('admin-knockout-changes')
    .on('postgres_changes',
      { event: '*', schema: 'public', table: 'knockout_matches' },
      (payload) => {
        console.log('[Realtime]', payload.eventType, payload.new);

        // Update local state
        if (payload.eventType === 'UPDATE' && payload.new) {
          const idx = allMatches.findIndex(m => m.id === payload.new.id);
          if (idx !== -1) {
            allMatches[idx] = payload.new;
          }
        } else if (payload.eventType === 'INSERT' && payload.new) {
          allMatches.push(payload.new);
          allMatches.sort((a, b) => a.match_no - b.match_no);
        }

        renderMatches();
      }
    )
    .subscribe();
}

// ═══════════════════════════════════════════════════════════════════════════
// TOAST NOTIFICATIONS
// ═══════════════════════════════════════════════════════════════════════════
function toast(message, type = 'info') {
  const container = document.getElementById('toast-container');
  const el = document.createElement('div');
  el.className = `toast toast-${type}`;
  el.textContent = message;
  container.appendChild(el);

  setTimeout(() => {
    el.style.transition = 'opacity 0.3s';
    el.style.opacity = '0';
    setTimeout(() => el.remove(), 300);
  }, 4000);
}

// ═══════════════════════════════════════════════════════════════════════════
// INIT
// ═══════════════════════════════════════════════════════════════════════════
try {
  const statusEl = document.getElementById('admin-status');
  if (statusEl) {
    if (supabaseError) {
      statusEl.innerHTML = '<span style="color:var(--red);"><i class="fas fa-exclamation-triangle"></i> Error: Supabase SDK no cargó</span>';
    } else {
      statusEl.innerHTML = '<span style="color:var(--green);"><i class="fas fa-check-circle"></i> Panel listo</span>';
    }
  }
  checkAuth();
} catch (e) {
  console.error('Initialization failed:', e);
}
