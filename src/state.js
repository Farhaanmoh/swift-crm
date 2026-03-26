export const STATUSES = ['New Lead', 'VM/Callback', 'Appointment Booked', 'Quote Sent', 'Closed Won', 'Lost'];

export const STATUS_CLASSES = {
  'New Lead': 's-new',
  'VM/Callback': 's-contacted',
  'Appointment Booked': 's-booked',
  'Quote Sent': 's-qualified',
  'Closed Won': 's-closed',
  'Lost': 's-lost'
};

export const STATUS_COLORS = {
  'New Lead': '#5b6af9',
  'VM/Callback': '#f59e0b',
  'Appointment Booked': '#10b981',
  'Quote Sent': '#3b82f6',
  'Closed Won': '#8b5cf6',
  'Lost': '#ef4444'
};

export const STATUS_BG = {
  'New Lead': '#eef0ff',
  'VM/Callback': '#fffbeb',
  'Appointment Booked': '#ecfdf5',
  'Quote Sent': '#eff6ff',
  'Closed Won': '#f5f3ff',
  'Lost': '#fef2f2'
};

export let leads = [];
export let currentLeadId = null;

export function setLeads(arr) { leads = arr; }
export function setCurrentLeadId(id) { currentLeadId = id; }
export function patchLead(id, patch) {
  const idx = leads.findIndex(l => l.id === id);
  if (idx > -1) leads[idx] = { ...leads[idx], ...patch };
}
