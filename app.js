// State Management
let state = {
  saints: [],
  prayers: [],
  activeTab: 'view-saints',
  searchQuerySaint: '',
  searchQueryPrayer: '',
  prayerFilter: 'all',
  theme: 'light',
  calendarDate: new Date(),
  selectedDate: new Date()
};

// DOM References
const scrollContainer = document.getElementById('scrollContainer');
const compactHeader = document.getElementById('compactHeader');
const largeHeader = document.getElementById('largeHeader');
const headerSummary = document.getElementById('headerSummary');

const saintsList = document.getElementById('saintsList');
const prayersList = document.getElementById('prayersList');
const saintsCount = document.getElementById('saintsCount');

const searchSaintInput = document.getElementById('searchSaintInput');
const clearSaintSearchBtn = document.getElementById('clearSaintSearchBtn');
const searchPrayerInput = document.getElementById('searchPrayerInput');
const clearPrayerSearchBtn = document.getElementById('clearPrayerSearchBtn');

const filterAllCount = document.getElementById('filterAllCount');
const filterActiveCount = document.getElementById('filterActiveCount');
const filterAnsweredCount = document.getElementById('filterAnsweredCount');

const darkModeToggle = document.getElementById('darkModeToggle');
const themeColorMeta = document.getElementById('theme-color-meta');

const fab = document.getElementById('fab');
const bottomNavItems = document.querySelectorAll('.bottom-nav .nav-item');

// Settings stats
const statsSaints = document.getElementById('statsSaints');
const statsActive = document.getElementById('statsActive');
const statsAnswered = document.getElementById('statsAnswered');
const statsRate = document.getElementById('statsRate');

// Modals
const saintModal = document.getElementById('saintModal');
const prayerModal = document.getElementById('prayerModal');
const prayerDetailModal = document.getElementById('prayerDetailModal');

// Form Actions
const saveSaintBtn = document.getElementById('saveSaintBtn');
const savePrayerBtn = document.getElementById('savePrayerBtn');
const saveAnswerBtn = document.getElementById('saveAnswerBtn');
const deletePrayerBtn = document.getElementById('deletePrayerBtn');

// Backup/Import Elements
const exportDataBtn = document.getElementById('exportDataBtn');
const importTriggerBtn = document.getElementById('importTriggerBtn');
const importFileInput = document.getElementById('importFileInput');

// Calendar Elements
const calendarMonthTitle = document.getElementById('calendarMonthTitle');
const calendarDaysGrid = document.getElementById('calendarDaysGrid');
const calendarPrayersList = document.getElementById('calendarPrayersList');
const prevMonthBtn = document.getElementById('prevMonthBtn');
const nextMonthBtn = document.getElementById('nextMonthBtn');
const selectedDateTitle = document.getElementById('selectedDateTitle');
const selectedDateCount = document.getElementById('selectedDateCount');

// Initialize Application
document.addEventListener('DOMContentLoaded', () => {
  loadData();
  setupTheme();
  setupEventListeners();
  renderAll();
  updateGlobalStats();
});

// Load data from LocalStorage
function loadData() {
  try {
    const savedSaints = localStorage.getItem('prayer_app_saints');
    const savedPrayers = localStorage.getItem('prayer_app_prayers');
    state.saints = savedSaints ? JSON.parse(savedSaints) : [];
    state.prayers = savedPrayers ? JSON.parse(savedPrayers) : [];
  } catch (error) {
    console.error('데이터 로드 실패:', error);
    showToast('데이터를 불러오지 못했습니다.');
  }
}

// Save data to LocalStorage
function saveData() {
  try {
    localStorage.setItem('prayer_app_saints', JSON.stringify(state.saints));
    localStorage.setItem('prayer_app_prayers', JSON.stringify(state.prayers));
    updateGlobalStats();
  } catch (error) {
    console.error('데이터 저장 실패:', error);
    showToast('데이터 저장 중 오류가 발생했습니다.');
  }
}

// Setup Theme (Light / Dark Mode)
function setupTheme() {
  const savedTheme = localStorage.getItem('prayer_app_theme');
  
  if (savedTheme) {
    state.theme = savedTheme;
  } else {
    // Default to light mode as requested by the user
    state.theme = 'light';
  }

  applyTheme(state.theme);
  darkModeToggle.checked = state.theme === 'dark';
}

function applyTheme(theme) {
  document.documentElement.setAttribute('data-theme', theme);
  state.theme = theme;
  localStorage.setItem('prayer_app_theme', theme);
  
  // Update browser mobile navigation color (white for light theme)
  themeColorMeta.setAttribute('content', theme === 'dark' ? '#000000' : '#ffffff');
}

// Event Listeners
function setupEventListeners() {
  // Theme toggle switch
  darkModeToggle.addEventListener('change', (e) => {
    applyTheme(e.target.checked ? 'dark' : 'light');
    showToast(e.target.checked ? '다크 모드가 켜졌습니다.' : '라이트 모드가 켜졌습니다.');
  });

  // Scroll handler for collapsing One UI header
  scrollContainer.addEventListener('scroll', () => {
    const scrollTop = scrollContainer.scrollTop;
    if (scrollTop > 60) {
      compactHeader.classList.add('visible');
    } else {
      compactHeader.classList.remove('visible');
    }
  });

  // Tab navigation clicks
  bottomNavItems.forEach(item => {
    item.addEventListener('click', () => {
      const targetTab = item.getAttribute('data-tab');
      switchTab(targetTab);
    });
  });

  // Floating Action Button click
  fab.addEventListener('click', () => {
    if (state.activeTab === 'view-saints') {
      openAddSaintModal();
    } else if (state.activeTab === 'view-prayers' || state.activeTab === 'view-calendar') {
      openAddPrayerModal();
    } else {
      // If on settings tab, switch to saints and open add saint
      switchTab('view-saints');
      setTimeout(() => openAddSaintModal(), 150);
    }
  });

  // Search input events
  searchSaintInput.addEventListener('input', (e) => {
    state.searchQuerySaint = e.target.value.trim().toLowerCase();
    clearSaintSearchBtn.style.display = state.searchQuerySaint ? 'block' : 'none';
    renderSaints();
  });

  clearSaintSearchBtn.addEventListener('click', () => {
    searchSaintInput.value = '';
    state.searchQuerySaint = '';
    clearSaintSearchBtn.style.display = 'none';
    renderSaints();
  });

  searchPrayerInput.addEventListener('input', (e) => {
    state.searchQueryPrayer = e.target.value.trim().toLowerCase();
    clearPrayerSearchBtn.style.display = state.searchQueryPrayer ? 'block' : 'none';
    renderPrayers();
  });

  clearPrayerSearchBtn.addEventListener('click', () => {
    searchPrayerInput.value = '';
    state.searchQueryPrayer = '';
    clearPrayerSearchBtn.style.display = 'none';
    renderPrayers();
  });

  // Filter Pills events
  const filterPills = document.querySelectorAll('.filter-pill');
  filterPills.forEach(pill => {
    pill.addEventListener('click', () => {
      filterPills.forEach(p => p.classList.remove('active'));
      pill.classList.add('active');
      state.prayerFilter = pill.getAttribute('data-filter');
      renderPrayers();
    });
  });

  // Modal actions
  saveSaintBtn.addEventListener('click', handleSaveSaint);
  savePrayerBtn.addEventListener('click', handleSavePrayer);
  saveAnswerBtn.addEventListener('click', handleSaveAnswer);
  deletePrayerBtn.addEventListener('click', handleDeletePrayer);

  // Backup/Restore buttons
  exportDataBtn.addEventListener('click', exportData);
  importTriggerBtn.addEventListener('click', () => importFileInput.click());
  importFileInput.addEventListener('change', importData);

  // Calendar month navigation
  prevMonthBtn.addEventListener('click', () => {
    state.calendarDate.setMonth(state.calendarDate.getMonth() - 1);
    renderCalendar();
  });

  nextMonthBtn.addEventListener('click', () => {
    state.calendarDate.setMonth(state.calendarDate.getMonth() + 1);
    renderCalendar();
  });

  // Add touch effects for mobile sheets
  const overlays = document.querySelectorAll('.modal-overlay');
  overlays.forEach(overlay => {
    overlay.addEventListener('click', (e) => {
      if (e.target === overlay) {
        closeModal(overlay.id);
      }
    });
  });
}

// Switch Tabs
function switchTab(tabId) {
  state.activeTab = tabId;
  
  // Update views active classes
  const views = document.querySelectorAll('.tab-view');
  views.forEach(view => {
    view.classList.remove('active');
  });
  document.getElementById(tabId).classList.add('active');

  // Update nav item active classes
  bottomNavItems.forEach(item => {
    if (item.getAttribute('data-tab') === tabId) {
      item.classList.add('active');
    } else {
      item.classList.remove('active');
    }
  });

  // Render calendar if active
  if (tabId === 'view-calendar') {
    renderCalendar();
    renderCalendarPrayers();
  }

  // FAB icon rotation/morph
  if (tabId === 'view-settings') {
    fab.style.transform = 'scale(0) rotate(90deg)';
    fab.style.opacity = '0';
    fab.style.pointerEvents = 'none';
  } else {
    fab.style.transform = 'scale(1) rotate(0)';
    fab.style.opacity = '1';
    fab.style.pointerEvents = 'auto';
  }

  // Scroll back to top smoothly when switching tabs
  scrollContainer.scrollTo({ top: 0, behavior: 'smooth' });
}

// Open / Close Modals
function openModal(modalId) {
  const modal = document.getElementById(modalId);
  modal.classList.add('visible');
  
  // Auto-focus first input after animation
  setTimeout(() => {
    const input = modal.querySelector('.form-input:not([readonly])');
    if (input) input.focus();
  }, 200);
}

window.closeModal = function(modalId) {
  const modal = document.getElementById(modalId);
  modal.classList.remove('visible');
};

// TOAST MESSAGES
function showToast(message) {
  const container = document.getElementById('toastContainer');
  const toast = document.createElement('div');
  toast.className = 'toast';
  toast.innerText = message;
  container.appendChild(toast);

  // Remove toast from DOM after animation completes (3s)
  setTimeout(() => {
    toast.remove();
  }, 3000);
}

// Global Stats updates
function updateGlobalStats() {
  const totalSaints = state.saints.length;
  const activePrayers = state.prayers.filter(p => p.status === 'active').length;
  const answeredPrayers = state.prayers.filter(p => p.status === 'answered').length;
  const totalPrayers = state.prayers.length;
  const rate = totalPrayers > 0 ? Math.round((answeredPrayers / totalPrayers) * 100) : 0;

  // Header subtitle update
  headerSummary.innerText = `기도 중인 제목 ${activePrayers}개 · 응답 ${answeredPrayers}개`;

  // Settings statistics tab
  if (statsSaints) statsSaints.innerText = totalSaints;
  if (statsActive) statsActive.innerText = activePrayers;
  if (statsAnswered) statsAnswered.innerText = answeredPrayers;
  if (statsRate) statsRate.innerText = `${rate}%`;

  // Filter Pills counts
  if (filterAllCount) filterAllCount.innerText = totalPrayers;
  if (filterActiveCount) filterActiveCount.innerText = activePrayers;
  if (filterAnsweredCount) filterAnsweredCount.innerText = answeredPrayers;
}

// RENDER ALL VIEWS
function renderAll() {
  renderSaints();
  renderPrayers();
}

// ----------------------------------------------------
// TAB 1: SAINTS VIEW LOGIC & RENDERING
// ----------------------------------------------------
function renderSaints() {
  saintsCount.innerText = `${state.saints.length}명`;

  if (state.saints.length === 0) {
    saintsList.innerHTML = `
      <div class="empty-state">
        <div class="empty-icon">
          <svg viewBox="0 0 24 24" width="48" height="48" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">
            <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"></path>
            <circle cx="9" cy="7" r="4"></circle>
            <path d="M23 21v-2a4 4 0 0 0-3-3.87"></path>
            <path d="M16 3.13a4 4 0 0 1 0 7.75"></path>
          </svg>
        </div>
        <p>등록된 성도가 없습니다.</p>
        <p class="empty-subtext">오른쪽 아래 '+' 버튼을 눌러 성도를 등록해 주세요.</p>
      </div>
    `;
    return;
  }

  // Filter saints by query
  const filteredSaints = state.saints.filter(s => 
    s.name.toLowerCase().includes(state.searchQuerySaint) ||
    (s.relation && s.relation.toLowerCase().includes(state.searchQuerySaint))
  );

  if (filteredSaints.length === 0) {
    saintsList.innerHTML = `
      <div class="empty-state">
        <p>검색 결과가 없습니다.</p>
      </div>
    `;
    return;
  }

  // Sort saints by name alphabetically
  filteredSaints.sort((a, b) => a.name.localeCompare(b.name, 'ko'));

  saintsList.innerHTML = filteredSaints.map(saint => {
    const saintPrayers = state.prayers.filter(p => p.saintId === saint.id);
    const activeCount = saintPrayers.filter(p => p.status === 'active').length;
    const answeredCount = saintPrayers.filter(p => p.status === 'answered').length;

    // Build subtext and badges
    const avatarChar = saint.name.charAt(0);
    const relationBadge = saint.relation ? `<span class="saint-relation">${saint.relation}</span>` : '';

    return `
      <div class="saint-card" id="saint-card-${saint.id}">
        <div class="saint-card-header" onclick="toggleSaintCard('${saint.id}')">
          <div class="saint-info-block">
            <div class="saint-avatar">${avatarChar}</div>
            <div class="saint-name-row">
              <span class="saint-name">${saint.name}</span>
              ${relationBadge}
            </div>
          </div>
          <div class="saint-stats-block">
            ${activeCount > 0 ? `<span class="saint-badge active-count">기도중 ${activeCount}</span>` : ''}
            ${answeredCount > 0 ? `<span class="saint-badge answered-count">응답 ${answeredCount}</span>` : ''}
            <svg class="expand-arrow" viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
              <polyline points="6 9 12 15 18 9"></polyline>
            </svg>
          </div>
        </div>
        <div class="saint-card-body" id="saint-body-${saint.id}">
          <div class="expanded-inner">
            <div class="card-actions-row">
              <button class="btn btn-secondary btn-mini" onclick="openEditSaintModal('${saint.id}')">성도 수정</button>
              <button class="btn btn-danger btn-mini" onclick="handleDeleteSaint('${saint.id}')">성도 삭제</button>
              <button class="btn btn-primary btn-mini" onclick="openAddPrayerFromSaint('${saint.id}')">기도 등록</button>
            </div>
            <div class="mini-prayer-list" id="mini-prayer-list-${saint.id}">
              ${renderMiniPrayers(saint.id, saintPrayers)}
            </div>
          </div>
        </div>
      </div>
    `;
  }).join('');
}

// Render the list of prayers inside a collapsed card
function renderMiniPrayers(saintId, saintPrayers) {
  if (saintPrayers.length === 0) {
    return `<p class="empty-subtext" style="text-align: center; padding: 12px 0;">등록된 기도제목이 없습니다.</p>`;
  }

  // Sort: Active first, then by creation date descending
  saintPrayers.sort((a, b) => {
    if (a.status !== b.status) {
      return a.status === 'active' ? -1 : 1;
    }
    return new Date(b.createdAt) - new Date(a.createdAt);
  });

  return saintPrayers.map(prayer => {
    const isAnswered = prayer.status === 'answered';
    const checkIcon = `
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">
        <polyline points="20 6 9 17 4 12"></polyline>
      </svg>
    `;

    return `
      <div class="prayer-item-card ${isAnswered ? 'answered' : ''}">
        <div class="prayer-checkbox" onclick="togglePrayerStatus('${prayer.id}', event)">
          ${checkIcon}
        </div>
        <div class="prayer-item-info" onclick="openPrayerDetail('${prayer.id}')">
          <div class="prayer-item-title">${escapeHtml(prayer.title)}</div>
          <div class="prayer-item-meta">
            <span>시작일: ${formatDate(prayer.createdAt)}</span>
            ${isAnswered ? `<span class="prayer-item-tag">응답완료 (${formatDate(prayer.answeredAt)})</span>` : ''}
          </div>
        </div>
      </div>
    `;
  }).join('');
}

// Toggle Saint Card Expand/Collapse
window.toggleSaintCard = function(saintId) {
  const card = document.getElementById(`saint-card-${saintId}`);
  const body = document.getElementById(`saint-body-${saintId}`);
  
  if (card.classList.contains('expanded')) {
    body.style.maxHeight = '0px';
    card.classList.remove('expanded');
  } else {
    // Collapse all other expanded cards first (One UI accordion behavior)
    document.querySelectorAll('.saint-card.expanded').forEach(otherCard => {
      const otherId = otherCard.id.replace('saint-card-', '');
      document.getElementById(`saint-body-${otherId}`).style.maxHeight = '0px';
      otherCard.classList.remove('expanded');
    });

    card.classList.add('expanded');
    body.style.maxHeight = body.scrollHeight + 'px';
    
    // Readjust scroll height dynamically to prevent clipping issues
    setTimeout(() => {
      if (card.classList.contains('expanded')) {
        body.style.maxHeight = 'none';
      }
    }, 250);
  }
};

// Saint Management Actions
function openAddSaintModal() {
  document.getElementById('saintModalTitle').innerText = '성도 추가';
  document.getElementById('saintIdInput').value = '';
  document.getElementById('saintName').value = '';
  document.getElementById('saintRelation').value = '';
  openModal('saintModal');
}

window.openEditSaintModal = function(saintId) {
  const saint = state.saints.find(s => s.id === saintId);
  if (!saint) return;

  document.getElementById('saintModalTitle').innerText = '성도 수정';
  document.getElementById('saintIdInput').value = saint.id;
  document.getElementById('saintName').value = saint.name;
  document.getElementById('saintRelation').value = saint.relation || '';
  
  openModal('saintModal');
};

function handleSaveSaint() {
  const id = document.getElementById('saintIdInput').value;
  const name = document.getElementById('saintName').value.trim();
  const relation = document.getElementById('saintRelation').value.trim();

  if (!name) {
    showToast('이름을 입력해 주세요.');
    return;
  }

  if (id) {
    // Edit
    const index = state.saints.findIndex(s => s.id === id);
    if (index !== -1) {
      state.saints[index].name = name;
      state.saints[index].relation = relation;
      showToast(`${name} 성도님의 정보가 수정되었습니다.`);
    }
  } else {
    // Add new
    const newSaint = {
      id: generateId(),
      name: name,
      relation: relation,
      createdAt: new Date().toISOString()
    };
    state.saints.push(newSaint);
    showToast(`${name} 성도님이 등록되었습니다.`);
  }

  saveData();
  closeModal('saintModal');
  renderSaints();
}

window.handleDeleteSaint = function(saintId) {
  const saint = state.saints.find(s => s.id === saintId);
  if (!saint) return;

  const confirmDelete = confirm(`${saint.name} 성도님을 삭제하시겠습니까?\n성도님을 삭제하면 그분과 연관된 모든 기도제목도 함께 삭제됩니다.`);
  if (!confirmDelete) return;

  // Delete prayers first
  state.prayers = state.prayers.filter(p => p.saintId !== saintId);
  // Delete saint
  state.saints = state.saints.filter(s => s.id !== saintId);

  saveData();
  renderAll();
  showToast(`${saint.name} 성도님이 삭제되었습니다.`);
};

// ----------------------------------------------------
// TAB 2: PRAYERS VIEW LOGIC & RENDERING
// ----------------------------------------------------
function renderPrayers() {
  // If no prayers in the system
  if (state.prayers.length === 0) {
    prayersList.innerHTML = `
      <div class="empty-state">
        <div class="empty-icon">
          <svg viewBox="0 0 24 24" width="48" height="48" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">
            <path d="M12 20h9"></path>
            <path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z"></path>
          </svg>
        </div>
        <p>등록된 기도제목이 없습니다.</p>
        <p class="empty-subtext">성도 목록에서 성도를 선택해 기도를 추가해 보세요.</p>
      </div>
    `;
    return;
  }

  // Filter based on Tab Filter & Search query
  let filteredPrayers = state.prayers;

  if (state.prayerFilter !== 'all') {
    filteredPrayers = filteredPrayers.filter(p => p.status === state.prayerFilter);
  }

  if (state.searchQueryPrayer) {
    filteredPrayers = filteredPrayers.filter(p => {
      const saint = state.saints.find(s => s.id === p.saintId);
      const saintName = saint ? saint.name.toLowerCase() : '';
      return p.title.toLowerCase().includes(state.searchQueryPrayer) || 
             (p.content && p.content.toLowerCase().includes(state.searchQueryPrayer)) ||
             saintName.includes(state.searchQueryPrayer);
    });
  }

  if (filteredPrayers.length === 0) {
    prayersList.innerHTML = `
      <div class="empty-state">
        <p>검색 결과가 없습니다.</p>
      </div>
    `;
    return;
  }

  // Sort chronological: Active first, then by creation date descending
  filteredPrayers.sort((a, b) => {
    if (a.status !== b.status) {
      return a.status === 'active' ? -1 : 1;
    }
    return new Date(b.createdAt) - new Date(a.createdAt);
  });

  prayersList.innerHTML = filteredPrayers.map(prayer => {
    const saint = state.saints.find(s => s.id === prayer.saintId);
    const saintName = saint ? saint.name : '알 수 없음';
    const isAnswered = prayer.status === 'answered';
    const checkIcon = `
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">
        <polyline points="20 6 9 17 4 12"></polyline>
      </svg>
    `;

    return `
      <div class="prayer-item-card ${isAnswered ? 'answered' : ''}">
        <div class="prayer-checkbox" onclick="togglePrayerStatus('${prayer.id}', event)">
          ${checkIcon}
        </div>
        <div class="prayer-item-info" onclick="openPrayerDetail('${prayer.id}')">
          <div class="prayer-item-title">${escapeHtml(prayer.title)}</div>
          <div class="prayer-item-meta">
            <span class="prayer-item-tag" style="background-color: var(--accent-light); color: var(--accent-color); font-weight: 700;">${saintName}</span>
            <span>시작: ${formatDate(prayer.createdAt)}</span>
            ${isAnswered ? `<span class="prayer-item-tag">응답완료 (${formatDate(prayer.answeredAt)})</span>` : ''}
          </div>
        </div>
      </div>
    `;
  }).join('');
}

// Toggle Prayer Status (Active <-> Answered)
window.togglePrayerStatus = function(prayerId, event) {
  if (event) event.stopPropagation(); // Prevent opening details modal

  const prayer = state.prayers.find(p => p.id === prayerId);
  if (!prayer) return;

  if (prayer.status === 'active') {
    prayer.status = 'answered';
    prayer.answeredAt = new Date().toISOString();
    showToast('기도가 응답 완료로 표시되었습니다! 🎉');
    
    // Automatically open detail modal to write answer notes
    setTimeout(() => {
      openPrayerDetail(prayerId);
    }, 400);
  } else {
    prayer.status = 'active';
    prayer.answeredAt = null;
    showToast('기도가 진행 중으로 변경되었습니다.');
  }

  saveData();
  renderAll();
};

// Add Prayer Trigger
function openAddPrayerModal() {
  if (state.saints.length === 0) {
    showToast('등록된 성도가 없습니다. 성도 등록을 먼저 해주세요.');
    switchTab('view-saints');
    setTimeout(() => openAddSaintModal(), 150);
    return;
  }

  document.getElementById('prayerModalTitle').innerText = '기도제목 추가';
  document.getElementById('prayerIdInput').value = '';
  document.getElementById('prayerTitle').value = '';
  document.getElementById('prayerContent').value = '';
  
  // Generate select dropdown for selecting Saint since it's global adding
  const container = document.getElementById('prayerSaintNameText');
  
  // Sort saints by name for select
  const sortedSaints = [...state.saints].sort((a, b) => a.name.localeCompare(b.name, 'ko'));
  
  let selectHTML = `<select id="prayerSaintSelect" class="form-input" style="border: 2px solid var(--border-color);">`;
  sortedSaints.forEach(s => {
    selectHTML += `<option value="${s.id}">${s.name} (${s.relation || '성도'})</option>`;
  });
  selectHTML += `</select>`;
  
  container.innerHTML = selectHTML;

  openModal('prayerModal');
}

// Add Prayer specifically from a Saint Card
window.openAddPrayerFromSaint = function(saintId) {
  const saint = state.saints.find(s => s.id === saintId);
  if (!saint) return;

  document.getElementById('prayerModalTitle').innerText = '기도제목 추가';
  document.getElementById('prayerIdInput').value = '';
  document.getElementById('prayerSaintIdInput').value = saintId;
  document.getElementById('prayerTitle').value = '';
  document.getElementById('prayerContent').value = '';
  
  // Show static text for Saint Name
  const container = document.getElementById('prayerSaintNameText');
  container.innerHTML = `<span class="text-bold" style="color: var(--accent-color);">${saint.name} (${saint.relation || '성도'})</span>`;

  openModal('prayerModal');
};

function handleSavePrayer() {
  const id = document.getElementById('prayerIdInput').value;
  const title = document.getElementById('prayerTitle').value.trim();
  const content = document.getElementById('prayerContent').value.trim();
  
  let saintId = '';
  
  // Get saint id depending on add entry point (dropdown select or static tag)
  const selectElement = document.getElementById('prayerSaintSelect');
  if (selectElement) {
    saintId = selectElement.value;
  } else {
    saintId = document.getElementById('prayerSaintIdInput').value;
  }

  if (!title) {
    showToast('기도제목을 입력해 주세요.');
    return;
  }
  if (!saintId) {
    showToast('대상 성도를 선택해 주세요.');
    return;
  }

  if (id) {
    // Edit (Not used in default layout, but supported)
    const index = state.prayers.findIndex(p => p.id === id);
    if (index !== -1) {
      state.prayers[index].title = title;
      state.prayers[index].content = content;
      showToast('기도제목이 수정되었습니다.');
    }
  } else {
    // Add new
    const newPrayer = {
      id: generateId(),
      saintId: saintId,
      title: title,
      content: content,
      status: 'active',
      createdAt: new Date().toISOString(),
      answeredAt: null,
      answerNotes: ''
    };
    state.prayers.push(newPrayer);
    
    const saint = state.saints.find(s => s.id === saintId);
    showToast(`${saint ? saint.name : '성도'}님의 기도제목이 등록되었습니다.`);
  }

  saveData();
  closeModal('prayerModal');
  renderAll();
}

// ----------------------------------------------------
// PRAYER DETAIL & ANSWER NOTES MODAL
// ----------------------------------------------------
let currentDetailPrayerId = '';

window.openPrayerDetail = function(prayerId) {
  const prayer = state.prayers.find(p => p.id === prayerId);
  if (!prayer) return;

  currentDetailPrayerId = prayerId;
  const saint = state.saints.find(s => s.id === prayer.saintId);
  
  document.getElementById('detailSaintName').innerText = saint ? `${saint.name} (${saint.relation || '성도'})` : '알 수 없음';
  document.getElementById('detailTitle').innerText = prayer.title;
  
  const contentContainer = document.getElementById('detailContentContainer');
  if (prayer.content) {
    document.getElementById('detailContent').innerText = prayer.content;
    contentContainer.style.display = 'block';
  } else {
    contentContainer.style.display = 'none';
  }

  document.getElementById('detailStartDate').innerText = formatDate(prayer.createdAt);

  const statusBadge = document.getElementById('detailStatusBadge');
  if (prayer.status === 'answered') {
    statusBadge.className = 'status-badge answered';
    statusBadge.innerText = '응답 완료';
  } else {
    statusBadge.className = 'status-badge active';
    statusBadge.innerText = '기도 중';
  }

  // Answer values
  const answerDateInput = document.getElementById('detailAnswerDate');
  const answerNotesInput = document.getElementById('detailAnswerNotes');
  
  // Fill today's date if answered but no date saved, otherwise load saved date
  if (prayer.status === 'answered') {
    answerDateInput.value = prayer.answeredAt ? prayer.answeredAt.split('T')[0] : new Date().toISOString().split('T')[0];
    answerDateInput.disabled = false;
    answerNotesInput.disabled = false;
  } else {
    answerDateInput.value = '';
    answerDateInput.disabled = true;
    answerNotesInput.disabled = true;
    answerNotesInput.placeholder = '기도를 "응답 완료" 상태로 체크하시면 감사 노트를 기록할 수 있습니다.';
  }
  
  answerNotesInput.value = prayer.answerNotes || '';

  openModal('prayerDetailModal');
};

function handleSaveAnswer() {
  if (!currentDetailPrayerId) return;

  const prayer = state.prayers.find(p => p.id === currentDetailPrayerId);
  if (!prayer) return;

  if (prayer.status === 'answered') {
    const rawDate = document.getElementById('detailAnswerDate').value;
    prayer.answeredAt = rawDate ? new Date(rawDate).toISOString() : new Date().toISOString();
    prayer.answerNotes = document.getElementById('detailAnswerNotes').value.trim();
    showToast('감사 및 응답 일지가 저장되었습니다. 🎉');
  } else {
    // If user edited notes while inactive (usually disabled, but safe fallback)
    prayer.answerNotes = document.getElementById('detailAnswerNotes').value.trim();
    showToast('기도메모가 저장되었습니다.');
  }

  saveData();
  closeModal('prayerDetailModal');
  renderAll();
}

function handleDeletePrayer() {
  if (!currentDetailPrayerId) return;

  const confirmDelete = confirm('이 기도제목을 삭제하시겠습니까?');
  if (!confirmDelete) return;

  state.prayers = state.prayers.filter(p => p.id !== currentDetailPrayerId);
  saveData();
  closeModal('prayerDetailModal');
  renderAll();
  showToast('기도제목이 삭제되었습니다.');
}

// ----------------------------------------------------
// BACKUP & RESTORE LOGIC (JSON IMPORT/EXPORT)
// ----------------------------------------------------
function exportData() {
  if (state.saints.length === 0 && state.prayers.length === 0) {
    showToast('저장된 데이터가 없어 백업할 수 없습니다.');
    return;
  }

  const exportObj = {
    saints: state.saints,
    prayers: state.prayers,
    backupVersion: '1.0.0',
    exportDate: new Date().toISOString()
  };

  const dataStr = 'data:text/json;charset=utf-8,' + encodeURIComponent(JSON.stringify(exportObj, null, 2));
  
  const today = new Date().toISOString().split('T')[0];
  const downloadAnchor = document.createElement('a');
  downloadAnchor.setAttribute('href', dataStr);
  downloadAnchor.setAttribute('download', `부곡서부교회_기도수첩_백업_${today}.json`);
  
  document.body.appendChild(downloadAnchor);
  downloadAnchor.click();
  downloadAnchor.remove();
  
  showToast('백업 파일이 저장되었습니다.');
}

function importData(e) {
  const file = e.target.files[0];
  if (!file) return;

  const reader = new FileReader();
  reader.onload = function(event) {
    try {
      const importedData = JSON.parse(event.target.result);
      
      // Validation check
      if (!importedData.saints || !Array.isArray(importedData.saints) || 
          !importedData.prayers || !Array.isArray(importedData.prayers)) {
        showToast('유효하지 않은 백업 파일 형식입니다.');
        return;
      }

      const confirmImport = confirm(
        `가져오기를 진행하시겠습니까?\n\n[백업 정보]\n성도 수: ${importedData.saints.length}명\n기도제목 수: ${importedData.prayers.length}개\n\n주의: 기존에 기기에 저장된 모든 데이터가 삭제되고 백업 파일 내용으로 대체됩니다.`
      );

      if (!confirmImport) return;

      state.saints = importedData.saints;
      state.prayers = importedData.prayers;

      saveData();
      renderAll();
      showToast('백업 데이터 복구가 완료되었습니다!');
      
      // Switch to saints tab to see results
      switchTab('view-saints');
    } catch (err) {
      console.error(err);
      showToast('파일 분석 중 오류가 발생했습니다.');
    }
  };
  reader.readAsText(file);
  
  // Clear input value to allow uploading the same file again
  importFileInput.value = '';
}

// ----------------------------------------------------
// CALENDAR VIEW RENDERING & FILTER LOGIC
// ----------------------------------------------------
function renderCalendar() {
  const year = state.calendarDate.getFullYear();
  const month = state.calendarDate.getMonth(); // 0-indexed

  // Update title: e.g. "2026년 5월"
  calendarMonthTitle.innerText = `${year}년 ${month + 1}월`;

  // First day of month and total days
  const firstDayIndex = new Date(year, month, 1).getDay();
  const totalDays = new Date(year, month + 1, 0).getDate();

  calendarDaysGrid.innerHTML = '';

  // Append empty slots for calendar offsets
  for (let i = 0; i < firstDayIndex; i++) {
    const emptyCell = document.createElement('div');
    emptyCell.className = 'day-cell empty';
    calendarDaysGrid.appendChild(emptyCell);
  }

  // Today details for comparison
  const today = new Date();
  const todayY = today.getFullYear();
  const todayM = today.getMonth();
  const todayD = today.getDate();

  // Selected date details
  const selY = state.selectedDate.getFullYear();
  const selM = state.selectedDate.getMonth();
  const selD = state.selectedDate.getDate();

  // Create day cells
  for (let day = 1; day <= totalDays; day++) {
    const dayCell = document.createElement('div');
    dayCell.className = 'day-cell';
    
    // Day of the week calculation to color Saturdays / Sundays
    const dayOfWeek = new Date(year, month, day).getDay();
    if (dayOfWeek === 0) dayCell.classList.add('sunday');
    if (dayOfWeek === 6) dayCell.classList.add('saturday');

    // Today highlight
    if (year === todayY && month === todayM && day === todayD) {
      dayCell.classList.add('today');
    }

    // Selected day highlight
    if (year === selY && month === selM && day === selD) {
      dayCell.classList.add('selected');
    }

    // Number text
    const numSpan = document.createElement('span');
    numSpan.className = 'day-cell-num';
    numSpan.innerText = day;
    dayCell.appendChild(numSpan);

    // Event dots checking (compare dates as YYYY-MM-DD)
    const cellDateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
    
    const hasActiveStarted = state.prayers.some(p => p.createdAt && p.createdAt.split('T')[0] === cellDateStr);
    const hasAnswered = state.prayers.some(p => p.answeredAt && p.answeredAt.split('T')[0] === cellDateStr);

    if (hasActiveStarted || hasAnswered) {
      const dotsRow = document.createElement('div');
      dotsRow.className = 'dots-row';

      if (hasActiveStarted) {
        const activeDot = document.createElement('span');
        activeDot.className = 'dot active-dot';
        dotsRow.appendChild(activeDot);
      }

      if (hasAnswered) {
        const answeredDot = document.createElement('span');
        answeredDot.className = 'dot answered-dot';
        dotsRow.appendChild(answeredDot);
      }

      dayCell.appendChild(dotsRow);
    }

    // Click handler for day cell
    dayCell.addEventListener('click', () => {
      selectCalendarDate(new Date(year, month, day));
    });

    calendarDaysGrid.appendChild(dayCell);
  }
}

function selectCalendarDate(date) {
  state.selectedDate = date;
  
  // Re-render calendar grid to update selection state class
  renderCalendar();
  renderCalendarPrayers();
}

function renderCalendarPrayers() {
  const selY = state.selectedDate.getFullYear();
  const selM = state.selectedDate.getMonth();
  const selD = state.selectedDate.getDate();
  const selDateStr = `${selY}-${String(selM + 1).padStart(2, '0')}-${String(selD).padStart(2, '0')}`;

  // Update list title
  selectedDateTitle.innerText = `선택한 날짜의 기도 (${selY}.${String(selM + 1).padStart(2, '0')}.${String(selD).padStart(2, '0')})`;

  // Filter prayers either created or answered on the selected day
  const filteredPrayers = state.prayers.filter(p => {
    const isCreatedOnDay = p.createdAt && p.createdAt.split('T')[0] === selDateStr;
    const isAnsweredOnDay = p.answeredAt && p.answeredAt.split('T')[0] === selDateStr;
    return isCreatedOnDay || isAnsweredOnDay;
  });

  selectedDateCount.innerText = `${filteredPrayers.length}개`;

  if (filteredPrayers.length === 0) {
    calendarPrayersList.innerHTML = `
      <div class="empty-state">
        <p>선택한 날짜에 등록되거나 응답된 기도가 없습니다.</p>
        <p class="empty-subtext">달력의 다른 날짜를 터치해 보세요.</p>
      </div>
    `;
    return;
  }

  // Render the prayer items list (same UI as tab 2)
  calendarPrayersList.innerHTML = filteredPrayers.map(prayer => {
    const saint = state.saints.find(s => s.id === prayer.saintId);
    const saintName = saint ? saint.name : '알 수 없음';
    const isAnswered = prayer.status === 'answered';
    const checkIcon = `
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">
        <polyline points="20 6 9 17 4 12"></polyline>
      </svg>
    `;

    const isCreatedOnDay = prayer.createdAt && prayer.createdAt.split('T')[0] === selDateStr;
    const isAnsweredOnDay = prayer.answeredAt && prayer.answeredAt.split('T')[0] === selDateStr;
    
    let activityTag = '';
    if (isCreatedOnDay && isAnsweredOnDay) {
      activityTag = `<span class="prayer-item-tag" style="background-color: var(--accent-light); color: var(--accent-color); font-weight: 700; margin-left: 6px;">시작 & 응답</span>`;
    } else if (isCreatedOnDay) {
      activityTag = `<span class="prayer-item-tag" style="background-color: var(--accent-light); color: var(--accent-color); font-weight: 700; margin-left: 6px;">기도 시작</span>`;
    } else if (isAnsweredOnDay) {
      activityTag = `<span class="prayer-item-tag" style="background-color: var(--success-light); color: var(--success-color); font-weight: 700; margin-left: 6px;">응답 완료</span>`;
    }

    return `
      <div class="prayer-item-card ${isAnswered ? 'answered' : ''}">
        <div class="prayer-checkbox" onclick="togglePrayerStatus('${prayer.id}', event); setTimeout(() => renderCalendarPrayers(), 100);">
          ${checkIcon}
        </div>
        <div class="prayer-item-info" onclick="openPrayerDetail('${prayer.id}')">
          <div class="prayer-item-title">
            ${escapeHtml(prayer.title)}
            ${activityTag}
          </div>
          <div class="prayer-item-meta">
            <span class="prayer-item-tag" style="background-color: var(--border-color); color: var(--text-primary); font-weight: 700;">${saintName}</span>
            <span>시작: ${formatDate(prayer.createdAt)}</span>
            ${isAnswered ? `<span class="prayer-item-tag">응답완료 (${formatDate(prayer.answeredAt)})</span>` : ''}
          </div>
        </div>
      </div>
    `;
  }).join('');
}

// ----------------------------------------------------
// UTILITY FUNCTIONS
// ----------------------------------------------------
function generateId() {
  return Math.random().toString(36).substring(2, 11) + Date.now().toString(36);
}

function formatDate(dateString) {
  if (!dateString) return '-';
  const date = new Date(dateString);
  if (isNaN(date)) return '-';
  
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}.${m}.${d}`;
}

function escapeHtml(str) {
  if (!str) return '';
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

// Register Service Worker for PWA (Offline Support)
if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('./sw.js')
      .then(reg => console.log('Service Worker registered successfully', reg))
      .catch(err => console.error('Service Worker registration failed:', err));
  });
}

