import './style.css';
import { sbGet, sbPatch } from './supabase.js';
import { leads, setLeads, patchLead } from './state.js';
import { setLoading, setConnected, showToast } from './utils.js';
import { showView, getCurrentView } from './nav.js';
import { openPanel, selectStatus, savePanel, closePanel } from './panel.js';
import { renderDashboard } from './views/dashboard.js';
import { renderTable, renderKanban, switchTableView } from './views/leads.js';
import { renderPipeline } from './views/pipeline.js';
import { renderAppointments } from './views/appointments.js';

// ─── DATA ─────────────────────────────────────────────────────────────────────
async function loadLeads() {
  setLoading(true);
  try {
    const data = await sbGet('leads', 'select=*&order=added_at.desc');
    setLeads(data || []);
    document.getElementById('loading-bar').style.width = '100%';
    setTimeout(() => setLoading(false), 300);
    refreshAll();
    setConnected(true);
    const badge = document.getElementById('nav-leads-count');
    if (badge) badge.textContent = leads.length;
  } catch (e) {
    setLoading(false);
    setConnected(false);
    console.error('Supabase error:', e);
  }
}

function refreshAll() {
  const cur = getCurrentView();
  if (cur === 'Dashboard') renderDashboard();
  if (cur === 'All Leads') { renderTable(); renderKanban('kanban-board'); }
  if (cur === 'Pipeline') renderPipeline();
  if (cur === 'Appointments') renderAppointments();
}

// ─── NAV ──────────────────────────────────────────────────────────────────────
function navigateTo(viewId) {
  showView(viewId);
  if (viewId === 'dashboard') renderDashboard();
  if (viewId === 'leads') { renderTable(); renderKanban('kanban-board'); }
  if (viewId === 'pipeline') renderPipeline();
  if (viewId === 'appointments') renderAppointments();
}

document.getElementById('nav-dashboard').addEventListener('click', () => navigateTo('dashboard'));
document.getElementById('nav-leads').addEventListener('click', () => navigateTo('leads'));
document.getElementById('nav-pipeline').addEventListener('click', () => navigateTo('pipeline'));
document.getElementById('nav-appointments').addEventListener('click', () => navigateTo('appointments'));

document.getElementById('refresh-btn').addEventListener('click', loadLeads);
document.getElementById('view-all-btn').addEventListener('click', () => navigateTo('leads'));

// ─── LEADS VIEW FILTERS ───────────────────────────────────────────────────────
document.getElementById('search-input').addEventListener('input', renderTable);
document.getElementById('filter-city').addEventListener('change', renderTable);
document.getElementById('filter-status').addEventListener('change', renderTable);

document.getElementById('vtab-table').addEventListener('click', function () {
  switchTableView('table', this);
});
document.getElementById('vtab-kanban').addEventListener('click', function () {
  switchTableView('kanban-sub', this);
});

// ─── PIPELINE FILTER ─────────────────────────────────────────────────────────
document.getElementById('pipe-city').addEventListener('change', renderPipeline);

// ─── PANEL ────────────────────────────────────────────────────────────────────
document.getElementById('panel-close-btn').addEventListener('click', closePanel);
document.getElementById('panel-cancel-btn').addEventListener('click', closePanel);
document.getElementById('panel-backdrop').addEventListener('click', closePanel);

document.getElementById('save-btn').addEventListener('click', () => savePanel(refreshAll));

document.getElementById('status-selector').addEventListener('click', function (e) {
  const opt = e.target.closest('.status-opt');
  if (opt) selectStatus(opt);
});

// ─── TABLE / KANBAN ROW CLICKS (event delegation) ─────────────────────────────
document.addEventListener('click', function (e) {
  const row = e.target.closest('tr[data-id]');
  const card = e.target.closest('.kanban-card[data-id]');
  if (row) openPanel(row.dataset.id);
  else if (card) openPanel(card.dataset.id);
});

// ─── DRAG AND DROP ────────────────────────────────────────────────────────────
let draggedId = null;

document.addEventListener('dragstart', function (e) {
  const card = e.target.closest('.kanban-card[data-id]');
  if (!card) return;
  draggedId = card.dataset.id;
  card.classList.add('dragging');
  e.dataTransfer.effectAllowed = 'move';
});

document.addEventListener('dragend', function (e) {
  const card = e.target.closest('.kanban-card[data-id]');
  if (card) card.classList.remove('dragging');
  document.querySelectorAll('.kanban-col.drag-over').forEach(c => c.classList.remove('drag-over'));
});

document.addEventListener('dragover', function (e) {
  const col = e.target.closest('.kanban-col[data-status]');
  if (!col) return;
  e.preventDefault();
  e.dataTransfer.dropEffect = 'move';
  document.querySelectorAll('.kanban-col.drag-over').forEach(c => c.classList.remove('drag-over'));
  col.classList.add('drag-over');
});

document.addEventListener('dragleave', function (e) {
  const col = e.target.closest('.kanban-col[data-status]');
  if (col && !col.contains(e.relatedTarget)) col.classList.remove('drag-over');
});

document.addEventListener('drop', async function (e) {
  const col = e.target.closest('.kanban-col[data-status]');
  if (!col || !draggedId) return;
  e.preventDefault();
  col.classList.remove('drag-over');
  const newStatus = col.dataset.status;
  const lead = leads.find(l => l.id === draggedId);
  if (!lead || lead.status === newStatus) return;
  const id = draggedId;
  draggedId = null;
  try {
    await sbPatch('leads', `id=eq.${id}`, { status: newStatus });
    patchLead(id, { status: newStatus });
    refreshAll();
    showToast('✓ Moved to ' + newStatus);
  } catch (e) {
    showToast('❌ Failed to move lead');
  }
});

// ─── POLLING ─────────────────────────────────────────────────────────────────
setInterval(async () => {
  try {
    const data = await sbGet('leads', 'select=*&order=added_at.desc');
    const newLeads = data || [];
    if (newLeads.length > leads.length) {
      const newest = newLeads[0];
      showToast('🔔 New lead: ' + newest.name + ' (' + (newest.city || '') + ')');
    }
    setLeads(newLeads);
    refreshAll();
    setConnected(true);
    const badge = document.getElementById('nav-leads-count');
    if (badge) badge.textContent = leads.length;
  } catch (e) {
    setConnected(false);
  }
}, 30000);

// ─── INIT ─────────────────────────────────────────────────────────────────────
loadLeads();
