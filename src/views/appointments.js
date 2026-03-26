import { leads } from '../state.js';
import { timeAgo, getCityClass, getCityLabel } from '../utils.js';

export function renderAppointments() {
  const booked = leads.filter(l => ['Appointment Booked', 'Qualified', 'Closed Won'].includes(l.status));

  document.getElementById('appt-count').textContent = booked.length;
  document.getElementById('appt-home').textContent = booked.filter(l => l.homeowner === 'oui').length;

  const timings = booked.map(l => l.timing).filter(Boolean);
  const topTiming = timings.length
    ? timings.sort((a, b) => timings.filter(t => t === b).length - timings.filter(t => t === a).length)[0]
    : '—';
  document.getElementById('appt-timing').textContent = topTiming;

  const tbody = document.getElementById('appt-tbody');
  tbody.innerHTML = booked.length === 0
    ? `<tr><td colspan="6"><div class="empty-state"><div class="icon">📅</div><p>No appointments booked yet.</p></div></td></tr>`
    : booked.map(l => `
      <tr data-id="${l.id}">
        <td><div class="lead-name">${l.name}</div><div class="lead-phone">${l.email || ''}</div></td>
        <td><span class="city-tag ${getCityClass(l.city)}">${getCityLabel(l.city)}</span></td>
        <td style="color:var(--text2);font-weight:600">${l.phone || '—'}</td>
        <td style="color:var(--muted);font-size:12px;font-weight:500">${l.campaign || '—'}</td>
        <td style="color:var(--text2);font-size:12px;max-width:180px">${l.notes || '—'}</td>
        <td class="time-ago">${timeAgo(l.added_at)}</td>
      </tr>
    `).join('');
}
