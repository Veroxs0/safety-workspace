/**
 * SafeGuard Manager — app.js
 * Responsibilities: Canvas animation, Modal control, Toast, Theme/Lang persistence.
 * Business logic lives in Java. This file only handles UI interaction.
 */

// ─── Safety Background Canvas ─────────────────────────────────────────────────
(function initCanvas() {
  const canvas = document.getElementById('safety-canvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');

  function resize() {
    canvas.width  = window.innerWidth;
    canvas.height = window.innerHeight;
  }
  resize();
  window.addEventListener('resize', resize);

  const SYMBOLS = ['⚠', '🦺', '🔥', '⛑', '🧯', '☣', '⚡', '🚧', '🛡', '🔒'];
  const isDark  = () => document.documentElement.getAttribute('data-theme') === 'dark';

  const particles = Array.from({ length: 24 }, (_, i) => ({
    x:        Math.random() * window.innerWidth,
    y:        Math.random() * window.innerHeight,
    size:     16 + Math.random() * 20,
    symbol:   SYMBOLS[i % SYMBOLS.length],
    vy:       -0.22 - Math.random() * 0.28,
    vx:       (Math.random() - 0.5) * 0.15,
    opacity:  0.045 + Math.random() * 0.065,
    rotation: Math.random() * Math.PI * 2,
    rotSpeed: (Math.random() - 0.5) * 0.004,
  }));

  function draw() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const dark = isDark();
    particles.forEach(p => {
      ctx.save();
      ctx.globalAlpha = p.opacity;
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rotation);
      ctx.font = `${p.size}px serif`;
      ctx.fillStyle = dark ? '#ffffff' : '#1e293b';
      ctx.fillText(p.symbol, 0, 0);
      ctx.restore();
      p.y += p.vy;
      p.x += p.vx;
      p.rotation += p.rotSpeed;
      if (p.y < -50) {
        p.y = canvas.height + 50;
        p.x = Math.random() * canvas.width;
      }
    });
    requestAnimationFrame(draw);
  }
  draw();
})();

// ─── Toast ────────────────────────────────────────────────────────────────────
function showToast(message) {
  const container = document.getElementById('toast-wrap');
  if (!container) return;
  const el = document.createElement('div');
  el.className = 'toast';
  el.innerHTML = `<span>✓</span> ${message}`;
  container.appendChild(el);
  setTimeout(() => {
    el.style.opacity = '0';
    el.style.transform = 'translateY(8px)';
    el.style.transition = '0.3s ease';
    setTimeout(() => el.remove(), 300);
  }, 3000);
}

// Auto-show toast from server flash attribute
window.addEventListener('DOMContentLoaded', () => {
  const serverToast = document.getElementById('srv-toast');
  if (serverToast && serverToast.dataset.msg) {
    showToast(serverToast.dataset.msg);
  }
});

// ─── Modal System ─────────────────────────────────────────────────────────────
const Modal = {
  open(id) {
    const el = document.getElementById(id);
    if (el) { el.classList.remove('hidden'); document.body.style.overflow = 'hidden'; }
  },
  close(id) {
    const el = document.getElementById(id);
    if (el) { el.classList.add('hidden'); document.body.style.overflow = ''; }
  },
  closeAll() {
    document.querySelectorAll('.modal-backdrop').forEach(m => m.classList.add('hidden'));
    document.body.style.overflow = '';
  }
};

// Close on backdrop click
document.addEventListener('click', e => {
  if (e.target.classList.contains('modal-backdrop')) Modal.closeAll();
});

// Close on Escape
document.addEventListener('keydown', e => {
  if (e.key === 'Escape') Modal.closeAll();
});

// ─── Employee Detail Modal ────────────────────────────────────────────────────
function openDetailModal(employeeId) {
  const params = new URLSearchParams(window.location.search);
  const lang  = params.get('lang')  || 'en';
  const theme = params.get('theme') || 'light';
  const frame = document.getElementById('detail-frame');
  if (frame) {
    frame.src = `/employees/${employeeId}/detail?lang=${lang}&theme=${theme}`;
  }
  Modal.open('detail-modal');
}

// ─── Drop Course Modal ────────────────────────────────────────────────────────
function openDropModal(employeeId, courseId, courseName) {
  document.getElementById('drop-course-name').textContent = courseName;
  document.getElementById('drop-form').action =
    `/employees/${employeeId}/drop-course/${courseId}${buildQueryString()}`;
  Modal.open('drop-modal');
}

// ─── Reset Progress Modal ─────────────────────────────────────────────────────
function openResetModal(employeeId, employeeName) {
  document.getElementById('reset-emp-name').textContent = employeeName;
  document.getElementById('reset-form').action =
    `/employees/${employeeId}/reset-progress${buildQueryString()}`;
  Modal.open('reset-modal');
}

// ─── Update Deadline Modal ────────────────────────────────────────────────────
function openDeadlineModal(employeeId, currentDeadline) {
  const input = document.getElementById('deadline-input');
  if (currentDeadline) input.value = currentDeadline;
  input.min = new Date().toISOString().split('T')[0];
  document.getElementById('deadline-form').action =
    `/employees/${employeeId}/update-deadline${buildQueryString()}`;
  Modal.open('deadline-modal');
}

// ─── Theme Toggle ─────────────────────────────────────────────────────────────
function toggleTheme() {
  const html    = document.documentElement;
  const current = html.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
  html.setAttribute('data-theme', current);
  localStorage.setItem('sg-theme', current);
  updateThemeBtn(current);
  updateUrl('theme', current);
}

function updateThemeBtn(theme) {
  const btn = document.getElementById('theme-btn');
  if (btn) btn.textContent = theme === 'dark' ? '☀ Light' : '🌙 Dark';
}

// ─── Language Toggle ──────────────────────────────────────────────────────────
function toggleLang() {
  const params = new URLSearchParams(window.location.search);
  const current = params.get('lang') || 'en';
  const next = current === 'en' ? 'ar' : 'en';
  updateUrl('lang', next);
  setTimeout(() => window.location.reload(), 50);
}

// ─── URL helpers ──────────────────────────────────────────────────────────────
function updateUrl(key, value) {
  const url = new URL(window.location.href);
  url.searchParams.set(key, value);
  window.history.replaceState({}, '', url.toString());
}

function buildQueryString() {
  const params = new URLSearchParams(window.location.search);
  return `?lang=${params.get('lang') || 'en'}&theme=${params.get('theme') || 'light'}`;
}

// ─── Restore theme on load ────────────────────────────────────────────────────
(function restoreTheme() {
  const saved  = localStorage.getItem('sg-theme');
  const params = new URLSearchParams(window.location.search);
  const theme  = params.get('theme') || saved || 'light';
  document.documentElement.setAttribute('data-theme', theme);
  updateThemeBtn(theme);
})();

// ─── Live search (auto-submit on type) ───────────────────────────────────────
(function initLiveSearch() {
  const searchInput = document.getElementById('search-input');
  const filterForm  = document.getElementById('filter-form');
  if (!searchInput || !filterForm) return;
  let debounceTimer;
  searchInput.addEventListener('input', () => {
    clearTimeout(debounceTimer);
    debounceTimer = setTimeout(() => filterForm.submit(), 350);
  });
})();
