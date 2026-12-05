/**
 * FewFeww v2 Reactive State Store
 */
import { initialV2State } from './utils/seed-data.js';

class V2Store {
  constructor() {
    this.storageKey = 'FEWFEWW_V2_STATE';
    this.subscribers = new Set();
    this.state = this.loadState();
  }

  loadState() {
    if (typeof window !== 'undefined' && window.localStorage) {
      try {
        const saved = window.localStorage.getItem(this.storageKey);
        if (saved) {
          const parsed = JSON.parse(saved);
          return { ...initialV2State, ...parsed };
        }
      } catch (err) {
        console.warn('Could not parse saved v2 state:', err);
      }
    }
    return JSON.parse(JSON.stringify(initialV2State));
  }

  saveState() {
    if (typeof window !== 'undefined' && window.localStorage) {
      try {
        window.localStorage.setItem(this.storageKey, JSON.stringify(this.state));
      } catch (err) {
        console.warn('Could not save v2 state:', err);
      }
    }
    this.notify();
  }

  subscribe(callback) {
    this.subscribers.add(callback);
    return () => this.subscribers.delete(callback);
  }

  notify() {
    this.subscribers.forEach(cb => {
      try { cb(this.state); } catch (e) { console.error('Store subscriber error:', e); }
    });
  }

  getState() {
    return this.state;
  }

  // --- ACTIONS ---

  toggleVitalTask(id) {
    const item = this.state.vitalFocus.find(v => v.id === id);
    if (item) {
      item.completed = !item.completed;
      if (item.completed) {
        this.state.user.momentumScore = Math.min(100, this.state.user.momentumScore + 5);
        this.state.user.karmaScore += 15;
      } else {
        this.state.user.momentumScore = Math.max(0, this.state.user.momentumScore - 5);
      }
      this.saveState();
    }
  }

  addVitalTask(title, category = 'General') {
    if (!title || !title.trim()) return;
    const newTask = {
      id: 'v-' + Date.now(),
      title: title.trim(),
      category,
      dueTime: 'Today',
      completed: false,
      stage: 1
    };
    this.state.vitalFocus.unshift(newTask);
    this.saveState();
  }

  escalateNudge(id) {
    const item = this.state.nudgeLadderItems.find(n => n.id === id);
    if (item && item.currentStage < 5) {
      item.currentStage += 1;
      const stageNames = [
        'Captured',
        'Gentle Whisper (+2h)',
        'Direct Reality Check (Next AM)',
        'Friction Reducer (Micro-Chunker)',
        'Circle Social Ping (Peer Bump)',
        'Guilt-Free Graceful Drop'
      ];
      item.stageName = stageNames[item.currentStage] || 'Escalated';

      if (item.currentStage === 3 && item.frictionSubtasks.length === 0) {
        // Auto-generate 3 frictionless subtasks
        item.frictionSubtasks = [
          'Review heading and opening bullet point (2 min)',
          'Draft single sentence takeaway (2 min)',
          'Commit and mark next step (1 min)'
        ];
      }

      this.saveState();
    }
  }

  completeNudge(id) {
    this.state.nudgeLadderItems = this.state.nudgeLadderItems.filter(n => n.id !== id);
    this.state.user.momentumScore = Math.min(100, this.state.user.momentumScore + 10);
    this.state.user.karmaScore += 25;
    this.saveState();
  }

  snoozeNudge(id) {
    const item = this.state.nudgeLadderItems.find(n => n.id === id);
    if (item) {
      item.dueOriginal = 'Snoozed +1 hour';
      this.saveState();
    }
  }

  dropNudge(id) {
    this.state.nudgeLadderItems = this.state.nudgeLadderItems.filter(n => n.id !== id);
    this.saveState();
  }

  logWeight(val) {
    const num = parseFloat(val);
    if (isNaN(num)) return;
    const habit = this.state.habits.find(h => h.id === 'h-weight');
    if (habit) {
      habit.current = num;
      habit.trend.push(num);
      if (habit.trend.length > 10) habit.trend.shift();
      habit.history.push({
        date: new Date().toISOString().split('T')[0],
        val: num
      });
      this.saveState();
    }
  }

  toggleTheme() {
    const current = document.documentElement.getAttribute('data-theme') || 'dark';
    const next = current === 'dark' ? 'light' : 'dark';
    document.documentElement.setAttribute('data-theme', next);
    if (window.localStorage) {
      window.localStorage.setItem('FEWFEWW_THEME', next);
    }
  }
}

export const store = new V2Store();
