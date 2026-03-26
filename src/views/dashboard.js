import { leads, STATUSES, STATUS_COLORS, STATUS_BG } from '../state.js';
import { timeAgo } from '../utils.js';

export function renderDashboard() {
  document.getElementById('stat-total').textContent = leads.length;
  document.getElementById('stat-new').textContent = leads.filter(l => l.status === 'New Lead').length;
  document.getElementById('stat-booked').textContent = leads.filter(l => l.status === 'Appointment Booked').length;
  document.getElementById('stat-won').textContent = leads.filter(l => l.status === 'Closed Won').length;

  const counts = {};
  STATUSES.forEach(s => counts[s] = 0);
  leads.forEach(l => counts[l.status] = (counts[l.status] || 0) + 1);

  const bar = document.getElementById('pipeline-bar');
  const leg = document.getElementById('pipeline-legend');
  bar.innerHTML = '';
  leg.innerHTML = '';
  if (leads.length > 0) {
    STATUSES.forEach(s => {
      if (counts[s] > 0) {
        const pct = (counts[s] / leads.length * 100).toFixed(1);
        bar.innerHTML += `<div class="pb-seg" style="width:${pct}%;background:${STATUS_COLORS[s]}"></div>`;
        leg.innerHTML += `<div class="legend-item"><div class="legend-dot" style="background:${STATUS_COLORS[s]}"></div><span style="color:var(--muted2)">${s}:</span>&nbsp;<strong style="color:var(--text2)">${counts[s]}</strong></div>`;
      }
    });
  }

  const mtl = leads.filter(l =>
    (l.city || '').toLowerCase().includes('montreal') ||
    (l.city || '').toLowerCase() === 'montréal' ||
    l.city === 'Montreal'
  ).length;
  const ns = leads.filter(l =>
    (l.city || '').toLowerCase().includes('north shore') ||
    (l.city || '').toLowerCase().includes('laval') ||
    (l.city || '').toLowerCase().includes('longueuil')
  ).length;
  const other = Math.max(0, leads.length - mtl - ns);
  const total = leads.length || 1;

  document.getElementById('mtl-count').textContent = mtl;
  document.getElementById('ns-count').textContent = ns;
  document.getElementById('other-count').textContent = other;
  document.getElementById('mtl-bar').style.width = (mtl / total * 100) + '%';
  document.getElementById('ns-bar').style.width = (ns / total * 100) + '%';
  document.getElementById('other-bar').style.width = (other / total * 100) + '%';

  const feed = document.getElementById('activity-feed');
  if (leads.length === 0) {
    feed.innerHTML = '<div class="empty-state"><div class="icon">📭</div><p>No leads yet. They\'ll appear here as Meta Ads come in.</p></div>';
  } else {
    feed.innerHTML = [...leads].slice(0, 8).map(l => `
      <div class="activity-item">
        <div class="activity-icon" style="background:${STATUS_BG[l.status] || '#eef0ff'}">
          <span>${
            l.status === 'Appointment Booked' ? '📅' :
            l.status === 'Closed Won' ? '🏆' :
            l.status === 'Contacted' ? '📞' :
            l.status === 'Qualified' ? '⭐' :
            l.status === 'Lost' ? '❌' : '🆕'
          }</span>
        </div>
        <div class="activity-text">
          <strong>${l.name}</strong>
          <div class="activity-status" style="color:${STATUS_COLORS[l.status] || '#5b6af9'}">${l.status}</div>
          <div class="activity-time">${l.city || '—'} · ${timeAgo(l.added_at)}</div>
        </div>
      </div>
    `).join('');
  }
}
