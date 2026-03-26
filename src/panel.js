import { leads, currentLeadId, setCurrentLeadId, patchLead, STATUSES, STATUS_CLASSES, STATUS_COLORS, STATUS_BG } from './state.js';
import { sbPatch } from './supabase.js';
import { getCityClass, getCityLabel, showToast } from './utils.js';

export function openPanel(id) {
  const l = leads.find(x => x.id === id);
  if (!l) return;
  setCurrentLeadId(id);

  document.getElementById('panel-name').textContent = l.name;
  document.getElementById('panel-city-badge').innerHTML =
    `<span class="city-tag ${getCityClass(l.city)}" style="display:inline-flex;margin-top:5px">${getCityLabel(l.city)}</span>`;
  document.getElementById('panel-phone').textContent = l.phone || '—';
  document.getElementById('panel-email').textContent = l.email || '—';
  document.getElementById('panel-homeowner').innerHTML = l.homeowner === 'oui'
    ? '<span class="homeowner-yes">✓ Yes (Homeowner)</span>'
    : '<span style="color:var(--muted2)">No</span>';
  document.getElementById('panel-timing').textContent = l.timing || '—';
  document.getElementById('panel-notes').value = l.notes || '';
  document.getElementById('panel-campaign').innerHTML = `
    <div>Campaign: <span>${l.campaign || '—'}</span></div>
    <div style="margin-top:6px">Ad Set: <span>${l.adset || '—'}</span></div>
  `;

  const sel = document.getElementById('status-selector');
  sel.innerHTML = STATUSES.map(s => `
    <div class="status-opt ${STATUS_CLASSES[s]} ${l.status === s ? 'selected' : ''}"
         style="background:${STATUS_BG[s]};color:${STATUS_COLORS[s]}"
         data-status="${s}">${s}</div>
  `).join('');

  document.getElementById('panel-overlay').classList.add('open');
}

export function selectStatus(el) {
  document.querySelectorAll('.status-opt').forEach(o => o.classList.remove('selected'));
  el.classList.add('selected');
}

export async function savePanel(refreshCallback) {
  if (!currentLeadId) return;
  const btn = document.getElementById('save-btn');
  btn.textContent = 'Saving…';
  btn.disabled = true;

  const selected = document.querySelector('.status-opt.selected');
  const newStatus = selected ? selected.dataset.status : null;
  const patch = { notes: document.getElementById('panel-notes').value };
  if (newStatus) patch.status = newStatus;

  try {
    await sbPatch('leads', `id=eq.${currentLeadId}`, patch);
    patchLead(currentLeadId, patch);
    document.getElementById('panel-overlay').classList.remove('open');
    if (refreshCallback) refreshCallback();
    showToast('✓ Lead updated successfully');
  } catch (e) {
    showToast('❌ Save failed — check connection');
  } finally {
    btn.textContent = 'Save Changes';
    btn.disabled = false;
  }
}

export function closePanel() {
  document.getElementById('panel-overlay').classList.remove('open');
}
