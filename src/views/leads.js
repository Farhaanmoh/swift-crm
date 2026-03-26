import { leads, STATUS_CLASSES, STATUS_COLORS } from '../state.js';
import { timeAgo, getCityClass, getCityLabel } from '../utils.js';

export function renderTable() {
  const q = (document.getElementById('search-input').value || '').toLowerCase();
  const city = document.getElementById('filter-city').value;
  const status = document.getElementById('filter-status').value;

  const filtered = leads.filter(l => {
    if (city && l.city !== city) return false;
    if (status && l.status !== status) return false;
    if (q && !(
      (l.name || '').toLowerCase().includes(q) ||
      (l.phone || '').includes(q) ||
      (l.email || '').toLowerCase().includes(q)
    )) return false;
    return true;
  });

  const tbody = document.getElementById('leads-tbody');
  if (filtered.length === 0) {
    tbody.innerHTML = `<tr><td colspan="7"><div class="empty-state"><div class="icon">${leads.length === 0 ? '📭' : '🔍'}</div><p>${leads.length === 0 ? 'No leads yet.' : 'No leads match your filters.'}</p></div></td></tr>`;
    return;
  }

  tbody.innerHTML = filtered.map(l => `
    <tr data-id="${l.id}">
      <td>
        <div class="lead-name">${l.name}</div>
        <div class="lead-phone">${l.phone || '—'}</div>
      </td>
      <td><span class="city-tag ${getCityClass(l.city)}">${getCityLabel(l.city)}</span></td>
      <td><span class="status-badge ${STATUS_CLASSES[l.status] || 's-new'}">${l.status}</span></td>
      <td><span class="${l.homeowner === 'oui' ? 'homeowner-yes' : 'homeowner-no'}">${l.homeowner === 'oui' ? '✓ Yes' : 'No'}</span></td>
      <td style="color:var(--muted);font-weight:500">${l.timing || '—'}</td>
      <td style="color:var(--muted);font-size:12px;font-weight:500">${(l.campaign || '').length > 24 ? (l.campaign || '').slice(0, 24) + '…' : (l.campaign || '—')}</td>
      <td class="time-ago">${timeAgo(l.added_at)}</td>
    </tr>
  `).join('');
}

export function renderKanban(boardId) {
  const cityFilter = boardId === 'kanban-main'
    ? (document.getElementById('pipe-city') || {}).value || ''
    : '';
  const filtered = cityFilter ? leads.filter(l => l.city === cityFilter) : leads;
  const board = document.getElementById(boardId);
  if (!board) return;

  const cols = ['New Lead', 'VM/Callback', 'Appointment Booked', 'Quote Sent', 'Closed Won'];
  board.innerHTML = cols.map(s => {
    const colLeads = filtered.filter(l => l.status === s);
    return `
      <div class="kanban-col" data-status="${s}">
        <div class="kanban-col-header">
          <span class="kanban-col-title" style="color:${STATUS_COLORS[s]}">${s}</span>
          <span class="kanban-count">${colLeads.length}</span>
        </div>
        ${colLeads.length === 0
          ? '<div class="kanban-empty">Drop here</div>'
          : ''}
        ${colLeads.map(l => `
          <div class="kanban-card" draggable="true" data-id="${l.id}">
            <div class="kc-name">${l.name}</div>
            <div style="margin-top:5px"><span class="city-tag ${getCityClass(l.city)}" style="font-size:10px">${getCityLabel(l.city)}</span></div>
            <div class="kc-meta">
              <span>${l.homeowner === 'oui' ? '🏠 Owner' : ''}</span>
              <span style="margin-left:auto;color:var(--muted2)">${timeAgo(l.added_at)}</span>
            </div>
          </div>
        `).join('')}
      </div>
    `;
  }).join('');
}

export function switchTableView(v, el) {
  document.querySelectorAll('.view-tab').forEach(t => t.classList.remove('active'));
  el.classList.add('active');
  document.getElementById('table-view').classList.toggle('view-hidden', v !== 'table');
  document.getElementById('kanban-sub-view').classList.toggle('view-hidden', v !== 'kanban-sub');
  if (v === 'kanban-sub') renderKanban('kanban-board');
}
