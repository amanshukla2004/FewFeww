/**
 * FewFeww Dashboard - Calendar View Component
 * 
 * REACT MIGRATION NOTE:
 * Maps to `<CalendarView />` or FullCalendar / React Big Calendar integration.
 */

import { store } from '../store.js';
import { escapeHtml } from '../utils/helpers.js';

export function renderCalendarView(containerEl) {
  const state = store.getState();
  const events = state.calendarEvents;

  // View state from dataset
  const monthOffset = parseInt(containerEl.dataset.monthOffset || '0', 10);
  const selectedDay = parseInt(containerEl.dataset.selectedDay || '23', 10);
  const viewMode = containerEl.dataset.calendarViewMode || 'month'; // 'month' | 'week' | 'day'

  // Dynamic month calculation centered around Nov 2026
  const baseYear = 2026;
  const baseMonthIndex = 10; // November is index 10 (0-indexed)
  const viewDate = new Date(baseYear, baseMonthIndex + monthOffset, 1);
  const monthTitle = viewDate.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
  const yearNum = viewDate.getFullYear();
  const monthNum = viewDate.getMonth() + 1;
  const daysInMonth = new Date(yearNum, monthNum, 0).getDate();
  const firstDayWeekday = new Date(yearNum, monthNum - 1, 1).getDay(); // 0 = Sunday

  // Selected date ISO string
  const selectedDateStr = `${yearNum}-${String(monthNum).padStart(2, '0')}-${String(selectedDay).padStart(2, '0')}`;
  const selectedDayEvents = events.filter(e => e.date === selectedDateStr);

  containerEl.innerHTML = `
    <div class="calendar-header">
      <div class="calendar-nav-group">
        <h2 class="calendar-month-title">${escapeHtml(monthTitle)}</h2>
        <div style="display: flex; gap: 4px;">
          <button class="btn btn-secondary btn-sm" id="cal-prev" title="Previous Month">&lt;</button>
          <button class="btn btn-secondary btn-sm" id="cal-today">Today</button>
          <button class="btn btn-secondary btn-sm" id="cal-next" title="Next Month">&gt;</button>
        </div>
      </div>

      <div style="display: flex; align-items: center; gap: 12px;">
        <div class="calendar-view-toggle">
          <button class="calendar-toggle-btn ${viewMode === 'day' ? 'active' : ''}" data-cal-view="day">Day</button>
          <button class="calendar-toggle-btn ${viewMode === 'week' ? 'active' : ''}" data-cal-view="week">Week</button>
          <button class="calendar-toggle-btn ${viewMode === 'month' ? 'active' : ''}" data-cal-view="month">Month</button>
        </div>

        <button class="btn btn-primary btn-sm" id="cal-add-event-btn">+ Add Event / Reminder</button>
      </div>
    </div>

    ${viewMode === 'month' ? renderMonthViewHtml({
      daysInMonth,
      firstDayWeekday,
      yearNum,
      monthNum,
      monthOffset,
      selectedDay,
      events
    }) : viewMode === 'week' ? renderWeekViewHtml({
      yearNum,
      monthNum,
      selectedDay,
      events
    }) : renderDayViewHtml({
      yearNum,
      monthNum,
      selectedDay,
      events: selectedDayEvents
    })}

    <!-- Selected Day Inspector Drawer -->
    <div class="card" style="margin-top: 20px;">
      <div class="card-header-row">
        <div>
          <div class="card-title">
            <span>📅 Day Agenda: ${new Date(yearNum, monthNum - 1, selectedDay).toLocaleDateString('en-US', { weekday: 'long', month: 'short', day: 'numeric', year: 'numeric' })}</span>
            ${monthOffset === 0 && selectedDay === 23 ? '<span class="badge badge-blue">Today</span>' : ''}
          </div>
          <div class="card-subtitle">${selectedDayEvents.length} scheduled item${selectedDayEvents.length === 1 ? '' : 's'} on this day</div>
        </div>
        <button class="btn btn-primary btn-sm" id="cal-day-add-btn">+ Add for this day</button>
      </div>

      <div style="display: flex; flex-direction: column; gap: 8px;">
        ${selectedDayEvents.length === 0 ? `
          <div style="padding: 16px; color: var(--text-muted); font-size: 13px; text-align: center; background: var(--bg-surface-subtle); border-radius: var(--radius-sm);">
            No scheduled events or reminders on this date. Click "+ Add for this day" to schedule.
          </div>
        ` : selectedDayEvents.map(ev => `
          <div style="display: flex; align-items: center; justify-content: space-between; padding: 10px 14px; background: var(--bg-surface-subtle); border-radius: var(--radius-md); border-left: 3px solid ${ev.type === 'habit' ? 'var(--success)' : ev.type === 'circle' ? '#f97316' : ev.type === 'calendar' ? 'var(--purple)' : 'var(--brand-accent)'};">
            <div style="display: flex; align-items: center; gap: 10px;">
              <span style="font-size: 12px; font-weight: 700; color: var(--text-secondary); min-width: 65px;">${ev.time || 'All day'}</span>
              <span style="font-size: 13.5px; font-weight: 600; color: var(--text-primary);">${escapeHtml(ev.title)}</span>
            </div>
            <span class="badge ${ev.type === 'habit' ? 'badge-green' : ev.type === 'circle' ? 'badge-amber' : ev.type === 'calendar' ? 'badge-purple' : 'badge-blue'}">${escapeHtml(ev.type)}</span>
          </div>
        `).join('')}
      </div>
    </div>

    <!-- Legend bar -->
    <div style="display: flex; align-items: center; gap: 16px; margin-top: 16px; font-size: 12px; color: var(--text-muted); justify-content: flex-end; flex-wrap: wrap;">
      <div style="display: flex; align-items: center; gap: 5px;">
        <span style="width: 8px; height: 8px; border-radius: 50%; background: var(--brand-accent);"></span>
        <span>Reminders & Nudges</span>
      </div>
      <div style="display: flex; align-items: center; gap: 5px;">
        <span style="width: 8px; height: 8px; border-radius: 50%; background: var(--success);"></span>
        <span>Habits</span>
      </div>
      <div style="display: flex; align-items: center; gap: 5px;">
        <span style="width: 8px; height: 8px; border-radius: 50%; background: var(--purple);"></span>
        <span>Calendar Events</span>
      </div>
      <div style="display: flex; align-items: center; gap: 5px;">
        <span style="width: 8px; height: 8px; border-radius: 50%; background: #f97316;"></span>
        <span>Circle Syncs</span>
      </div>
    </div>
  `;

  // Month navigation
  const prevBtn = containerEl.querySelector('#cal-prev');
  const nextBtn = containerEl.querySelector('#cal-next');
  const todayBtn = containerEl.querySelector('#cal-today');

  if (prevBtn) {
    prevBtn.addEventListener('click', () => {
      containerEl.dataset.monthOffset = monthOffset - 1;
      renderCalendarView(containerEl);
    });
  }
  if (nextBtn) {
    nextBtn.addEventListener('click', () => {
      containerEl.dataset.monthOffset = monthOffset + 1;
      renderCalendarView(containerEl);
    });
  }
  if (todayBtn) {
    todayBtn.addEventListener('click', () => {
      containerEl.dataset.monthOffset = 0;
      containerEl.dataset.selectedDay = 23;
      renderCalendarView(containerEl);
    });
  }

  // View mode toggles (Day / Week / Month)
  containerEl.querySelectorAll('[data-cal-view]').forEach(btn => {
    btn.addEventListener('click', () => {
      containerEl.dataset.calendarViewMode = btn.getAttribute('data-cal-view');
      renderCalendarView(containerEl);
    });
  });

  // Day selection clicks
  containerEl.querySelectorAll('.calendar-day-cell').forEach(cell => {
    cell.addEventListener('click', () => {
      const day = parseInt(cell.getAttribute('data-day'), 10);
      containerEl.dataset.selectedDay = day;
      renderCalendarView(containerEl);
    });
  });

  // Add for this day button
  const dayAddBtn = containerEl.querySelector('#cal-day-add-btn');
  if (dayAddBtn) {
    dayAddBtn.addEventListener('click', () => {
      const targetDate = `${monthTitle.split(' ')[0]} ${selectedDay}, ${yearNum}`;
      window.dispatchEvent(new CustomEvent('open-modal', {
        detail: { modalType: 'add-reminder', extra: { date: targetDate } }
      }));
    });
  }

  // Header add event button
  const addEventBtn = containerEl.querySelector('#cal-add-event-btn');
  if (addEventBtn) {
    addEventBtn.addEventListener('click', () => {
      window.dispatchEvent(new CustomEvent('open-modal', { detail: { modalType: 'add-reminder' } }));
    });
  }
}

function renderMonthViewHtml({ daysInMonth, firstDayWeekday, yearNum, monthNum, monthOffset, selectedDay, events }) {
  // Generate blank lead-in cells
  const leadingBlanks = Array.from({ length: firstDayWeekday }, (_, i) => `
    <div class="calendar-day-cell other-month" style="background: var(--bg-surface-subtle); opacity: 0.4;"></div>
  `).join('');

  const dayCells = Array.from({ length: daysInMonth }, (_, i) => {
    const dayNum = i + 1;
    const isToday = monthOffset === 0 && dayNum === 23;
    const isSelected = dayNum === selectedDay;
    const dateStr = `${yearNum}-${String(monthNum).padStart(2, '0')}-${String(dayNum).padStart(2, '0')}`;
    const dayEvents = events.filter(e => e.date === dateStr);
    const isRecurringNudge = monthOffset === 0 && dayNum >= 22 && dayNum <= 28;

    return `
      <div class="calendar-day-cell ${isToday ? 'today' : ''}" data-day="${dayNum}" style="${isSelected ? 'outline: 2px solid var(--brand-accent); background: var(--bg-surface-subtle);' : ''}">
        <div class="calendar-day-number" style="${isSelected && !isToday ? 'background: var(--brand-accent); color: #fff;' : ''}">${dayNum}</div>
        
        ${dayEvents.slice(0, 2).map(ev => `
          <div class="calendar-event-chip type-${ev.type}" title="${escapeHtml(ev.title)}">
            <span>${ev.time ? ev.time : ''}</span>
            <b>${escapeHtml(ev.title)}</b>
          </div>
        `).join('')}

        ${isRecurringNudge && !dayEvents.some(e => e.title.includes('DSA')) ? `
          <div class="calendar-event-chip type-reminder" title="Daily DSA & LeetCode">
            <span>8am</span>
            <span>DSA on X 🔁</span>
          </div>
        ` : ''}

        ${dayEvents.length > 2 ? `<div style="font-size: 10px; color: var(--text-muted); font-weight: 600; padding-left: 4px;">+${dayEvents.length - 2} more</div>` : ''}
      </div>
    `;
  }).join('');

  return `
    <div class="calendar-grid-card">
      <div class="calendar-weekdays-header">
        <div class="weekday-header-cell">Sun</div>
        <div class="weekday-header-cell">Mon</div>
        <div class="weekday-header-cell">Tue</div>
        <div class="weekday-header-cell">Wed</div>
        <div class="weekday-header-cell">Thu</div>
        <div class="weekday-header-cell">Fri</div>
        <div class="weekday-header-cell">Sat</div>
      </div>
      <div class="calendar-days-grid">
        ${leadingBlanks}
        ${dayCells}
      </div>
    </div>
  `;
}

function renderWeekViewHtml({ yearNum, monthNum, selectedDay, events }) {
  // Show 7 days around the selected day
  const weekStartDay = Math.max(1, selectedDay - 3);
  const weekDays = Array.from({ length: 7 }, (_, i) => Math.min(30, weekStartDay + i));

  return `
    <div class="calendar-grid-card">
      <div style="display: grid; grid-template-columns: repeat(7, 1fr); background: var(--bg-surface-subtle); border-bottom: 1px solid var(--border-subtle);">
        ${weekDays.map(d => {
          const date = new Date(yearNum, monthNum - 1, d);
          return `
            <div style="padding: 12px; text-align: center; border-right: 1px solid var(--border-subtle);">
              <div style="font-size: 11px; text-transform: uppercase; color: var(--text-muted);">${date.toLocaleDateString('en-US', { weekday: 'short' })}</div>
              <div style="font-size: 18px; font-weight: 700; color: var(--text-primary); margin-top: 2px;">${d}</div>
            </div>
          `;
        }).join('')}
      </div>

      <div style="display: grid; grid-template-columns: repeat(7, 1fr); min-height: 280px;">
        ${weekDays.map(d => {
          const dateStr = `${yearNum}-${String(monthNum).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
          const dayEvents = events.filter(e => e.date === dateStr);
          return `
            <div class="calendar-day-cell" data-day="${d}" style="min-height: 260px; padding: 10px;">
              ${dayEvents.map(ev => `
                <div class="calendar-event-chip type-${ev.type}" style="margin-bottom: 6px; padding: 6px 8px; font-size: 11.5px;">
                  <div><b>${escapeHtml(ev.title)}</b></div>
                  <div style="font-size: 10.5px; opacity: 0.85;">⏰ ${ev.time}</div>
                </div>
              `).join('')}
            </div>
          `;
        }).join('')}
      </div>
    </div>
  `;
}

function renderDayViewHtml({ yearNum, monthNum, selectedDay, events }) {
  const hours = ['08:00 AM', '10:00 AM', '12:00 PM', '02:00 PM', '04:00 PM', '06:00 PM', '08:00 PM'];
  return `
    <div class="calendar-grid-card" style="padding: 20px;">
      <div style="font-size: 16px; font-weight: 700; margin-bottom: 16px; color: var(--text-primary);">
        Hourly Timeline — ${new Date(yearNum, monthNum - 1, selectedDay).toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}
      </div>
      <div style="display: flex; flex-direction: column; gap: 12px;">
        ${hours.map(h => {
          const matching = events.filter(e => e.time && e.time.startsWith(h.slice(0, 2)));
          return `
            <div style="display: flex; gap: 16px; align-items: flex-start; padding-bottom: 12px; border-bottom: 1px solid var(--border-subtle);">
              <span style="font-size: 12px; font-family: var(--font-mono); color: var(--text-muted); min-width: 75px; padding-top: 4px;">${h}</span>
              <div style="flex: 1;">
                ${matching.length > 0 ? matching.map(ev => `
                  <div class="calendar-event-chip type-${ev.type}" style="padding: 8px 12px; font-size: 13px; margin-bottom: 4px;">
                    <b>${escapeHtml(ev.title)}</b> — <span style="font-size: 11px;">${ev.time}</span>
                  </div>
                `).join('') : '<span style="font-size: 12px; color: var(--text-muted); font-style: italic;">No scheduled events</span>'}
              </div>
            </div>
          `;
        }).join('')}
      </div>
    </div>
  `;
}
