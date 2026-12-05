/**
 * Formatting and Utility Helpers
 */

export function formatTimeUntilQuietHours(quietStart = '22:00') {
  const now = new Date();
  const [startHour, startMin] = quietStart.split(':').map(Number);
  const target = new Date(now);
  target.setHours(startHour, startMin, 0, 0);

  if (now > target) {
    return 'Quiet hours active (Shield on)';
  }

  const diffMs = target - now;
  const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
  const diffMinutes = Math.floor((diffMs % (1000 * 60 * 60)) / (1000 * 60));

  return `${diffHours}h ${diffMinutes}m until quiet hours`;
}

export function escapeHtml(unsafe) {
  if (unsafe === undefined || unsafe === null) return '';
  return String(unsafe)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function showToast(message, type = 'info') {
  if (typeof document === 'undefined') return;
  const container = document.getElementById('toast-container');
  if (!container) return;

  const toast = document.createElement('div');
  toast.className = `v2-toast v2-toast-${type} fade-in`;
  toast.innerHTML = `
    <span class="toast-indicator"></span>
    <span class="toast-text">${escapeHtml(message)}</span>
  `;

  container.appendChild(toast);

  setTimeout(() => {
    toast.classList.add('fade-out');
    setTimeout(() => toast.remove(), 250);
  }, 2800);
}
