const VIEW_TITLES = {
  dashboard: 'Dashboard',
  leads: 'All Leads',
  pipeline: 'Pipeline',
  appointments: 'Appointments'
};

const VIEW_IDS = ['dashboard', 'leads', 'pipeline', 'appointments'];

export function showView(viewId) {
  VIEW_IDS.forEach(id => {
    const v = document.getElementById('view-' + id);
    if (v) v.classList.add('view-hidden');
    const n = document.getElementById('nav-' + id);
    if (n) n.classList.remove('active');
  });

  const v = document.getElementById('view-' + viewId);
  if (v) v.classList.remove('view-hidden');
  const n = document.getElementById('nav-' + viewId);
  if (n) n.classList.add('active');

  const title = document.getElementById('page-title');
  if (title) title.textContent = VIEW_TITLES[viewId] || viewId;
}

export function getCurrentView() {
  const title = document.getElementById('page-title');
  return title ? title.textContent : '';
}
