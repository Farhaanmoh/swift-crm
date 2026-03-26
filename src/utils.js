export function timeAgo(iso) {
  const s = (Date.now() - new Date(iso).getTime()) / 1000;
  if (s < 60) return 'just now';
  if (s < 3600) return Math.floor(s / 60) + 'm ago';
  if (s < 86400) return Math.floor(s / 3600) + 'h ago';
  return Math.floor(s / 86400) + 'd ago';
}

export function setLoading(on) {
  const bar = document.getElementById('loading-bar');
  if (bar) bar.style.width = on ? '70%' : '0';
}

export function setConnected(ok) {
  const b = document.getElementById('connection-badge');
  if (!b) return;
  b.textContent = ok ? 'Live' : 'Offline';
  b.className = ok ? 'badge-live' : 'badge-offline';
}

export function showToast(msg) {
  const t = document.createElement('div');
  t.style.cssText = `
    position:fixed;bottom:28px;right:28px;
    background:#fff;border:1.5px solid #e8edf5;
    color:#0f172a;padding:13px 20px;
    border-radius:12px;font-size:13px;font-weight:600;
    z-index:9999;box-shadow:0 8px 32px rgba(15,23,42,0.12);
    display:flex;align-items:center;gap:8px;
    animation:toastIn 0.2s cubic-bezier(.25,.46,.45,.94);
    font-family:'Inter',sans-serif;
  `;
  t.textContent = msg;
  document.body.appendChild(t);
  setTimeout(() => {
    t.style.opacity = '0';
    t.style.transform = 'translateY(8px)';
    t.style.transition = 'all 0.2s';
    setTimeout(() => t.remove(), 200);
  }, 3200);
}

export function getCityClass(city) {
  if (!city) return 'city-other';
  const c = city.toLowerCase();
  if (c.includes('montreal') || c === 'montréal') return 'city-mtl';
  if (c.includes('laval') || c.includes('longueuil') || c.includes('north shore') || c.includes('saint') || c.includes('sainte')) return 'city-ns';
  return 'city-other';
}

export function getCityLabel(city) {
  if (!city) return '—';
  const c = city.toLowerCase();
  if (c.includes('montreal') || c === 'montréal') return 'Montréal';
  return city;
}
