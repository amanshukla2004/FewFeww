import React from 'react';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  Title,
  Tooltip,
  Legend,
  Filler,
} from 'chart.js';
import { Line, Bar } from 'react-chartjs-2';
import { Plus, Flame, Scale, Code } from 'lucide-react';
import { useDashboardStore } from '../../store/useDashboardStore';

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, BarElement, Title, Tooltip, Legend, Filler);

export const HabitsView: React.FC = () => {
  const { habits, theme, openModal } = useDashboardStore();

  const isDark = theme === 'dark';
  const textColor = isDark ? '#94a3b8' : '#475569';
  const gridColor = isDark ? 'rgba(255, 255, 255, 0.08)' : '#e2e8f0';

  const weightHabit = habits.find((h) => h.name.toLowerCase() === 'weight');
  const leetcodeHabit = habits.find((h) => h.name.toLowerCase() === 'leetcode');

  // Weight Line Chart Data
  const weightData = {
    labels: weightHabit ? weightHabit.history.map((p) => p.date || 'Entry') : ['Nov 17', 'Nov 19', 'Nov 21', 'Nov 23'],
    datasets: [
      {
        label: 'Weight (kg)',
        data: weightHabit ? weightHabit.history.map((p) => p.value) : [74.2, 73.8, 73.1, 72.4],
        borderColor: '#3b82f6',
        backgroundColor: 'rgba(59, 130, 246, 0.1)',
        fill: true,
        tension: 0.35,
        pointRadius: 5,
        pointBackgroundColor: '#3b82f6',
      },
    ],
  };

  // LeetCode Bar Chart Data
  const leetcodeData = {
    labels: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
    datasets: [
      {
        label: 'Problems Solved',
        data: leetcodeHabit ? leetcodeHabit.history.map((p) => p.value) : [2, 1, 3, 2, 0, 2, 1],
        backgroundColor: '#10b981',
        borderRadius: 6,
      },
    ],
  };

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { display: false },
    },
    scales: {
      x: {
        grid: { color: gridColor },
        ticks: { color: textColor },
      },
      y: {
        grid: { color: gridColor },
        ticks: { color: textColor },
      },
    },
  };

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px', flexWrap: 'wrap', gap: '12px' }}>
        <div>
          <h2 style={{ fontSize: '20px', fontWeight: 700, color: 'var(--text-primary)' }}>
            Habits & Quantified Streaks
          </h2>
          <p style={{ fontSize: '13px', color: 'var(--text-muted)', marginTop: '2px' }}>
            Time-series habit telemetry, body composition graphs, and LeetCode problem velocity.
          </p>
        </div>

        <button className="btn btn-primary btn-sm" onClick={() => openModal('log-habit')}>
          <Plus size={14} />
          <span>Log Metric</span>
        </button>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(340px, 1fr))', gap: '20px' }}>
        {/* Weight Graph */}
        <div className="card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Scale size={18} color="var(--brand-accent)" />
              <h3 style={{ fontSize: '15px', fontWeight: 700 }}>Weight Tracking Over Time</h3>
            </div>
            <span className="badge badge-stage-1">{weightHabit?.current || '72.4 kg'}</span>
          </div>
          <div style={{ height: '220px', width: '100%' }}>
            <Line data={weightData} options={chartOptions} />
          </div>
        </div>

        {/* LeetCode Activity Graph */}
        <div className="card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Code size={18} color="var(--success)" />
              <h3 style={{ fontSize: '15px', fontWeight: 700 }}>LeetCode Problem Solved Activity</h3>
            </div>
            <span className="badge badge-green">11 solved this week</span>
          </div>
          <div style={{ height: '220px', width: '100%' }}>
            <Bar data={leetcodeData} options={chartOptions} />
          </div>
        </div>
      </div>
    </div>
  );
};
