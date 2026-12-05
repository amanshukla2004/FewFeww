/**
 * FewFeww Central Reactive Store
 * Connected to Fastify Backend (/api/dashboard/*) with Optimistic UI & Resilience Fallbacks
 */

import { INITIAL_STATE } from './utils/mock-data.js';
import { uid, showToast } from './utils/helpers.js';

function mergeDeep(target, source) {
  for (const key of Object.keys(source)) {
    if (source[key] && typeof source[key] === 'object' && !Array.isArray(source[key])) {
      if (!target[key]) Object.assign(target, { [key]: {} });
      mergeDeep(target[key], source[key]);
    } else if (target[key] === undefined) {
      target[key] = structuredClone(source[key]);
    }
  }
  return target;
}

class Store {
  constructor() {
    this.apiBase = typeof window !== 'undefined' ? (window.FEWFEWW_API_BASE || '') : '';
    this.userId = '1';
    this.backendConnected = false;

    if (typeof window !== 'undefined') {
      try {
        const urlParams = new URLSearchParams(window.location.search);
        const queryUser = urlParams.get('userId') || urlParams.get('user_id');
        if (queryUser) {
          this.userId = queryUser;
          window.localStorage.setItem('fewfeww_user_id', queryUser);
        } else {
          this.userId = window.localStorage.getItem('fewfeww_user_id') || '1';
        }
      } catch (e) {
        this.userId = '1';
      }
    }

    // Hydrate from localStorage if available
    let cached = null;
    if (typeof window !== 'undefined' && typeof window.localStorage !== 'undefined') {
      try {
        cached = window.localStorage.getItem('fewfeww_demo_state');
      } catch (e) {
        console.warn('LocalStorage access restricted:', e);
      }
    }

    if (cached) {
      try {
        const parsed = JSON.parse(cached);
        this.state = mergeDeep(parsed, structuredClone(INITIAL_STATE));
      } catch (e) {
        console.warn('Failed to parse cached state, falling back to seed:', e);
        this.state = structuredClone(INITIAL_STATE);
      }
    } else {
      this.state = structuredClone(INITIAL_STATE);
    }

    this.activeView = 'dashboard';
    this.listeners = new Set();
  }

  getState() {
    return this.state;
  }

  getActiveView() {
    return this.activeView;
  }

  getUserId() {
    return this.userId;
  }

  setUserId(id) {
    this.userId = String(id);
    if (typeof window !== 'undefined') {
      try {
        window.localStorage.setItem('fewfeww_user_id', this.userId);
      } catch (e) {}
    }
    this.syncFromBackend();
  }

  subscribe(listener) {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }

  notify(eventKey = 'update') {
    if (typeof window !== 'undefined' && typeof window.localStorage !== 'undefined') {
      try {
        window.localStorage.setItem('fewfeww_demo_state', JSON.stringify(this.state));
      } catch (e) {
        console.warn('Storage quota exceeded:', e);
      }
    }
    this.listeners.forEach(fn => fn(this.state, eventKey));
  }

  // --- BACKEND SYNCHRONIZATION ---

  async syncFromBackend() {
    try {
      const res = await fetch(`${this.apiBase}/api/dashboard/stats?userId=${encodeURIComponent(this.userId)}`);
      if (res.ok) {
        const data = await res.json();
        if (data.user) {
          this.state.user = { ...this.state.user, ...data.user };
        }
        if (Array.isArray(data.reminders) && data.reminders.length > 0) {
          this.state.reminders = data.reminders;
        }
        if (Array.isArray(data.tasks) && data.tasks.length > 0) {
          this.state.tasks = data.tasks;
        }
        if (Array.isArray(data.habits) && data.habits.length > 0) {
          this.state.habits = data.habits;
        }
        if (Array.isArray(data.circles) && data.circles.length > 0) {
          this.state.circles = data.circles;
        }
        if (Array.isArray(data.notes) && data.notes.length > 0) {
          this.state.notes = data.notes;
        }
        if (Array.isArray(data.onboardingChecklist)) {
          this.state.onboardingChecklist = data.onboardingChecklist;
        }
        this.backendConnected = true;
        this.state.backendConnected = true;
        this.notify('sync-complete');
        return true;
      }
    } catch (e) {
      console.warn('[Store] Backend unreachable, operating in local resilience mode:', e);
      this.backendConnected = false;
      this.state.backendConnected = false;
      this.notify('sync-offline');
    }
    return false;
  }

  // --- ACTIONS ---

  setView(viewName) {
    this.activeView = viewName;
    this.notify('view-change');
  }

  toggleTheme() {
    this.state.settings.theme = this.state.settings.theme === 'dark' ? 'light' : 'dark';
    document.documentElement.setAttribute('data-theme', this.state.settings.theme);
    this.notify('theme-change');
    showToast(`Switched to ${this.state.settings.theme} mode`, 'info');
  }

  // Tasks actions
  toggleTask(taskId) {
    const task = this.state.tasks.find(t => t.id === taskId);
    if (task) {
      task.completed = !task.completed;
      if (task.completed) {
        this.state.user.karmaPoints += 5;
        showToast(`Task completed! +5 Karma (Total: ${this.state.user.karmaPoints})`, 'success');
      }
      this.notify('task-update');

      // Async backend sync
      fetch(`${this.apiBase}/api/dashboard/tasks/${encodeURIComponent(taskId)}/toggle?userId=${encodeURIComponent(this.userId)}`, {
        method: 'POST'
      }).catch(err => console.warn('Background sync failed:', err));
    }
  }

  addTask(title, category = 'General') {
    if (!title || !title.trim()) return;
    const newTask = {
      id: uid('t'),
      title: title.trim(),
      category: category.trim() || 'General',
      completed: false
    };
    this.state.tasks.unshift(newTask);
    this.notify('task-add');
    showToast(`Task added to "${newTask.category}"`, 'success');

    // Async backend sync
    fetch(`${this.apiBase}/api/dashboard/tasks`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ userId: this.userId, title: newTask.title, category: newTask.category })
    }).catch(err => console.warn('Background sync failed:', err));
  }

  // Reminders & 5-Stage Nudge Ladder Actions
  completeReminder(reminderId) {
    const rem = this.state.reminders.find(r => r.id === reminderId);
    if (rem) {
      rem.status = 'COMPLETED';
      rem.stageLabel = 'Completed';
      this.state.user.karmaPoints += 15;
      showToast(`Reminder marked Done! +15 Karma points`, 'success');
      this.notify('reminder-update');

      fetch(`${this.apiBase}/api/dashboard/reminders/${encodeURIComponent(reminderId)}/complete?userId=${encodeURIComponent(this.userId)}`, {
        method: 'POST'
      }).catch(err => console.warn('Background sync failed:', err));
    }
  }

  snoozeReminder(reminderId, option = '1h') {
    const rem = this.state.reminders.find(r => r.id === reminderId);
    if (rem) {
      rem.snoozeCount = (rem.snoozeCount || 0) + 1;
      let label = '1 hour';
      if (option === 'tonight') label = 'tonight at 8:00 PM';
      else if (option === 'tomorrow') label = 'tomorrow at 9:00 AM';

      rem.dueTime = `Snoozed until ${label}`;
      showToast(`Snoozed "${rem.title.slice(0, 24)}..." for ${label}`, 'info');
      this.notify('reminder-update');

      fetch(`${this.apiBase}/api/dashboard/reminders/${encodeURIComponent(reminderId)}/snooze`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId: this.userId, option })
      }).catch(err => console.warn('Background sync failed:', err));
    }
  }

  escalateNudge(reminderId) {
    const rem = this.state.reminders.find(r => r.id === reminderId);
    if (rem && rem.status === 'PENDING') {
      if (rem.nudgeStage < 5) {
        rem.nudgeStage += 1;
        if (rem.nudgeStage === 2) rem.stageLabel = 'Stage 2: Direct Follow-Up';
        else if (rem.nudgeStage === 3) {
          rem.stageLabel = 'Stage 3: Friction Reducer';
          if (!rem.frictionSteps) {
            rem.frictionSteps = [
              '1. Spend 2 minutes writing the first sentence',
              '2. Assemble any required links or resources',
              '3. Review and ship without overthinking'
            ];
          }
        } else if (rem.nudgeStage === 4) {
          rem.stageLabel = 'Stage 4: Circle Pinged';
          rem.buddyNote = 'Accountability ping dispatched to Family Circle via WhatsApp.';
        } else if (rem.nudgeStage === 5) {
          rem.stageLabel = 'Stage 5: Guilt-Free Drop';
          rem.status = 'DROPPED';
        }
        showToast(`Ladder Escalated to ${rem.stageLabel}`, 'warning');
        this.notify('reminder-update');

        fetch(`${this.apiBase}/api/dashboard/reminders/${encodeURIComponent(reminderId)}/escalate?userId=${encodeURIComponent(this.userId)}`, {
          method: 'POST'
        }).catch(err => console.warn('Background sync failed:', err));
      }
    }
  }

  dropReminder(reminderId) {
    const rem = this.state.reminders.find(r => r.id === reminderId);
    if (rem) {
      rem.status = 'DROPPED';
      rem.stageLabel = 'Stage 5: Guilt-Free Drop';
      showToast(`Item gracefully archived. No guilt, clean slate.`, 'info');
      this.notify('reminder-update');

      fetch(`${this.apiBase}/api/dashboard/reminders/${encodeURIComponent(reminderId)}/drop?userId=${encodeURIComponent(this.userId)}`, {
        method: 'POST'
      }).catch(err => console.warn('Background sync failed:', err));
    }
  }

  addReminder(title, dueTime = 'Today, 5:00 PM', category = 'Personal') {
    if (!title || !title.trim()) return;
    const newRem = {
      id: uid('rem'),
      title: title.trim(),
      category: category || 'Personal',
      recurrence: 'Once',
      dueTime: dueTime || 'Today, 5:00 PM',
      nudgeStage: 1,
      stageLabel: 'Stage 1: Soft Ping',
      status: 'PENDING',
      snoozeCount: 0,
      createdAt: new Date().toISOString()
    };
    this.state.reminders.unshift(newRem);
    showToast(`Reminder created with 5-Stage Nudge Ladder active`, 'success');
    this.notify('reminder-add');

    fetch(`${this.apiBase}/api/dashboard/reminders`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ userId: this.userId, title: newRem.title, dueTime, category })
    }).catch(err => console.warn('Background sync failed:', err));
  }

  // Morning Plan / Focus Top 3
  updateTop3(f1, f2, f3) {
    this.state.user.top3 = [
      { id: 'f1', text: f1 || 'Focus Item 1', completed: false },
      { id: 'f2', text: f2 || 'Focus Item 2', completed: false },
      { id: 'f3', text: f3 || 'Focus Item 3', completed: false }
    ];
    this.state.user.topFocusSet = true;
    showToast('Top 3 Focus for today committed! 🎯', 'success');
    this.notify('top3-update');

    fetch(`${this.apiBase}/api/dashboard/top3`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ userId: this.userId, items: [f1, f2, f3] })
    }).catch(err => console.warn('Background sync failed:', err));
  }

  toggleTop3Item(itemId) {
    const item = this.state.user.top3.find(i => i.id === itemId);
    if (item) {
      item.completed = !item.completed;
      if (item.completed) {
        this.state.user.karmaPoints += 10;
        showToast('Vital Few item conquered! +10 Karma points', 'success');
      }
      this.notify('top3-update');

      fetch(`${this.apiBase}/api/dashboard/top3/toggle`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId: this.userId, itemId })
      }).catch(err => console.warn('Background sync failed:', err));
    }
  }

  // Chat Actions (Connected to Fastify /api/dashboard/chat)
  async sendChatMessage(text) {
    if (!text || !text.trim()) return;
    const clean = text.trim();

    // 1. Optimistic user message
    const userMsg = {
      id: uid('msg'),
      sender: 'User',
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      type: 'text',
      text: clean
    };
    this.state.chatMessages.push(userMsg);
    this.notify('chat-message');

    // 2. Fetch AI response from backend
    try {
      const res = await fetch(`${this.apiBase}/api/dashboard/chat`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId: this.userId, message: clean })
      });
      if (res.ok) {
        const aiMsg = await res.json();
        aiMsg.id = uid('msg');
        this.state.chatMessages.push(aiMsg);
        this.notify('chat-message');
        return;
      }
    } catch (e) {
      console.warn('Chat API error, falling back to local companion logic:', e);
    }

    // 3. Fallback Heuristic response
    setTimeout(() => {
      let aiMsg;
      const lower = clean.toLowerCase();

      if (lower.startsWith('remind me') || lower.includes('remind')) {
        const title = clean.replace(/remind me (to )?/i, '').replace(/at \d+.*$/i, '').trim() || 'New reminder';
        const rem = {
          id: uid('rem'),
          title: title,
          category: 'Personal',
          recurrence: 'Once',
          dueTime: 'Today, 06:00 PM',
          nudgeStage: 1,
          stageLabel: 'Stage 1: Soft Ping',
          status: 'PENDING',
          snoozeCount: 0,
          createdAt: new Date().toISOString()
        };
        this.state.reminders.unshift(rem);
        aiMsg = {
          id: uid('msg'),
          sender: 'FewFeww AI',
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          type: 'nudge_card',
          content: {
            reminderId: rem.id,
            title: rem.title,
            time: rem.dueTime,
            stage: 1,
            stageLabel: rem.stageLabel,
            note: 'Nudge ladder initialized: Stage 1 soft nudge scheduled.'
          }
        };
      } else if (lower.startsWith('add') || lower.includes('todo') || lower.includes('buy')) {
        const cat = lower.includes('buy') ? 'Buy list' : 'General';
        const title = clean.replace(/^add /i, '').replace(/to (my )?(buy list|todos?)/i, '').trim();
        this.addTask(title, cat);
        aiMsg = {
          id: uid('msg'),
          sender: 'FewFeww AI',
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          type: 'text',
          text: `Got it! I added "${title}" to your [${cat}] list.`
        };
      } else if (lower.startsWith('log weight') || lower.includes('kg')) {
        const match = clean.match(/(\d+(\.\d+)?)/);
        const weightVal = match ? parseFloat(match[1]) : 71.0;
        const wHabit = this.state.habits.find(h => h.id === 'h_weight');
        if (wHabit) {
          wHabit.current = `${weightVal} kg`;
          wHabit.history.push({ date: 'Today', value: weightVal });
        }
        aiMsg = {
          id: uid('msg'),
          sender: 'FewFeww AI',
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          type: 'text',
          text: `Logged your weight: ${weightVal} kg. Streak maintained! 🔥`
        };
      } else {
        aiMsg = {
          id: uid('msg'),
          sender: 'FewFeww AI',
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          type: 'text',
          text: `I've noted that! You can type "Remind me...", "Add [item] to buy list", or "Log weight 71kg".`
        };
      }

      this.state.chatMessages.push(aiMsg);
      this.notify('chat-message');
    }, 350);
  }

  // Notes
  addNote(title, content, tags = []) {
    if (!title || !title.trim()) return;
    const newNote = {
      id: uid('note'),
      title: title.trim(),
      content: content ? content.trim() : '',
      tags: tags.length ? tags : ['#quick-note'],
      updatedAt: 'Just now'
    };
    this.state.notes.unshift(newNote);
    showToast(`Note "${newNote.title}" saved`, 'success');
    this.notify('note-add');
  }

  // Circles
  createCircle(name, description, icon = 'general') {
    if (!name || !name.trim()) return;
    const newCircle = {
      id: uid('circ'),
      name: name.trim(),
      channel: 'WhatsApp',
      icon: icon || 'general',
      memberCount: 1,
      inviteCode: `few_${Math.random().toString(36).substr(2, 6)}`,
      description: description ? description.trim() : 'Accountability and shared reminders circle'
    };
    this.state.circles.push(newCircle);
    showToast(`Circle "${newCircle.name}" created!`, 'success');
    this.notify('circle-add');

    fetch(`${this.apiBase}/api/dashboard/circles`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ userId: this.userId, name: newCircle.name })
    }).catch(err => console.warn('Background sync failed:', err));
  }

  // Onboarding Setup Checklist action
  toggleOnboarding(itemId) {
    if (!this.state.onboardingChecklist) return;
    const item = this.state.onboardingChecklist.find(i => i.id === itemId);
    if (item) {
      item.completed = !item.completed;
      if (item.completed) {
        this.state.user.karmaPoints += 10;
        showToast(`Setup step completed! +10 Karma`, 'success');
      }
      this.notify('onboarding-update');
    }
  }

  // Contacts management
  addContact(name, phone, circleId) {
    if (!name || !name.trim()) return;
    if (!this.state.contacts) this.state.contacts = [];
    const targetCircle = this.state.circles.find(c => c.id === circleId);
    const newContact = {
      id: uid('cnt'),
      name: name.trim(),
      phone: phone || '+91 98765 00000',
      circleId: circleId || 'circ_1',
      circleName: targetCircle ? targetCircle.name : 'General Circle',
      channel: targetCircle ? targetCircle.channel : 'WhatsApp',
      status: 'Connected',
      avatar: name.trim().split(' ').map(p => p[0]).join('').slice(0, 2).toUpperCase()
    };
    this.state.contacts.unshift(newContact);
    if (targetCircle) targetCircle.memberCount += 1;
    showToast(`Added ${newContact.name} to ${newContact.circleName}! 👥`, 'success');
    this.notify('contact-add');
  }

  // API Keys (Developer Settings)
  createApiKey(name = 'API Key') {
    if (!this.state.settings.developer.apiKeys) {
      this.state.settings.developer.apiKeys = [];
    }
    const token = `few_live_${Math.random().toString(36).substr(2, 8)}${Math.random().toString(36).substr(2, 4)}`;
    const newKey = {
      id: uid('key'),
      name: name.trim() || 'New Secret Key',
      token,
      createdAt: 'Just now'
    };
    this.state.settings.developer.apiKeys.unshift(newKey);
    showToast(`Created API Key "${newKey.name}"`, 'success');
    this.notify('developer-update');
    return token;
  }

  revokeApiKey(keyId) {
    if (!this.state.settings.developer.apiKeys) return;
    this.state.settings.developer.apiKeys = this.state.settings.developer.apiKeys.filter(k => k.id !== keyId);
    showToast('API key revoked', 'info');
    this.notify('developer-update');
  }

  // Webhooks
  addWebhook(url, events = ['reminder.escalated', 'task.completed']) {
    if (!url || !url.trim()) return;
    if (!this.state.settings.developer.webhooks) {
      this.state.settings.developer.webhooks = [];
    }
    const newWh = {
      id: uid('wh'),
      url: url.trim(),
      events: Array.isArray(events) ? events : [events],
      status: 'Active'
    };
    this.state.settings.developer.webhooks.unshift(newWh);
    showToast(`Webhook endpoint registered!`, 'success');
    this.notify('developer-update');
  }

  deleteWebhook(whId) {
    if (!this.state.settings.developer.webhooks) return;
    this.state.settings.developer.webhooks = this.state.settings.developer.webhooks.filter(w => w.id !== whId);
    showToast('Webhook endpoint removed', 'info');
    this.notify('developer-update');
  }

  markNotificationsRead() {
    if (this.state.notifications) {
      this.state.notifications.forEach(n => { n.unread = false; });
      this.notify('notifications-read');
    }
  }

  // DPDP Compliance Export
  exportAllData() {
    const exportUrl = `${this.apiBase}/api/dashboard/export?userId=${encodeURIComponent(this.userId)}`;
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute('href', exportUrl);
    downloadAnchor.setAttribute('download', `fewfeww-data-export-${new Date().toISOString().slice(0, 10)}.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
    showToast('Your full data archive has been exported (DPDP Act 2023)', 'success');
  }

  // DPDP Compliance Purge
  async purgeAllData() {
    try {
      await fetch(`${this.apiBase}/api/dashboard/deleteme`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId: this.userId })
      });
    } catch (e) {
      console.warn('Purge API request failed, proceeding with local clean slate:', e);
    }
    if (typeof window !== 'undefined' && typeof window.localStorage !== 'undefined') {
      try {
        window.localStorage.removeItem('fewfeww_demo_state');
      } catch (e) {
        console.warn('Storage purge error:', e);
      }
    }
    this.state = structuredClone(INITIAL_STATE);
    showToast('All personal data purged under India DPDP Act 2023. Clean slate initialized.', 'warning');
    this.notify('purge');
  }
}

export const store = new Store();
