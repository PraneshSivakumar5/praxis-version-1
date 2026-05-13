import React, { useState } from 'react'
import { DisciplineScore } from '../components/DisciplineScore'

function StudentTier({ label, students, defaultExpanded, accentColor }) {
  const [expanded, setExpanded] = useState(defaultExpanded);

  const colors = {
    red: 'border-red-500/30 bg-red-500/5',
    amber: 'border-amber-500/30 bg-amber-500/5',
    green: 'border-green-500/30 bg-green-500/5'
  };

  const textColors = {
    red: 'text-red-400',
    amber: 'text-amber-400',
    green: 'text-green-400'
  };

  if (!students || students.length === 0) return null;

  return (
    <div className={`mb-4 border rounded-lg overflow-hidden ${colors[accentColor] || 'border-slate-700'}`}>
      <button 
        className="w-full px-4 py-3 flex justify-between items-center hover:bg-slate-800/50 transition-colors"
        onClick={() => setExpanded(!expanded)}
      >
        <span className={`font-semibold ${textColors[accentColor] || 'text-slate-300'}`}>
          {label} ({students.length})
        </span>
        <span className="text-slate-500 text-sm">{expanded ? 'Collapse' : 'Expand'}</span>
      </button>

      {expanded && (
        <div className="border-t border-slate-700/50 text-sm">
          {students.map(student => (
            <div 
              key={student.id} 
              className="px-4 py-3 flex justify-between items-center border-b border-slate-800 last:border-0 hover:bg-slate-800/20"
              id="early-warning-badges"
              data-student-id={student.id}
            >
              <div>
                <p className="font-medium text-slate-200">{student.name}</p>
                <div className="flex gap-2 text-xs text-slate-500 mt-1">
                  <span>Last check-in: {student.lastCheckIn || 'Never'}</span>
                  {student.pattern && <span className="text-slate-400">• {student.pattern}</span>}
                </div>
              </div>
              <div className="flex items-center gap-4">
                <DisciplineScore score={student.rollingScore} trend={student.trend7d} size="small" />
                <button className="px-3 py-1 bg-slate-700 hover:bg-slate-600 text-slate-300 rounded text-xs transition-colors">
                  View Profile
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function KPICard({ label, value, trend, accentColor }) {
  const textColors = {
    red: 'text-red-400',
    amber: 'text-amber-400',
    green: 'text-green-400',
    default: 'text-slate-200'
  };
  
  return (
    <div className="bg-slate-800 border border-slate-700 rounded-lg p-4">
      <p className="text-xs text-slate-500 uppercase tracking-wider mb-1">{label}</p>
      <div className="flex items-baseline gap-2">
        <span className={`text-2xl font-bold ${textColors[accentColor] || textColors.default}`}>{value}</span>
        {trend && <span className="text-sm text-slate-500">{trend}</span>}
      </div>
    </div>
  );
}

export default function CommandCenter({ students = [], batchAvg = 0, checkinRate = 0, batchTrend = 'stable' }) {
  // Compute at-risk based on rules
  const needsAttention = students.filter(s => s.trend7d === 'declining' && s.rollingScore < 50);
  const watch = students.filter(s => s.trend7d === 'declining' || s.highVariance);
  const onTrack = students.filter(s => !needsAttention.includes(s) && !watch.includes(s));

  return (
    <div className="max-w-4xl mx-auto p-6 space-y-6 animate-fade-in text-slate-200">
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-2xl font-bold text-white mb-1">Batch Overview</h1>
          <p className="text-slate-400 text-sm">Exception-Only Management View</p>
        </div>
        
        {/* Placeholder slot for Cohort Compare AI feature */}
        <button id="compare-batches" className="px-3 py-1.5 bg-slate-700 text-xs rounded text-slate-400 hover:bg-slate-600 transition-colors">
          Compare Batches
        </button>
        <div id="cohort-compare-slot" className="hidden"></div>
      </div>

      {/* A) Alert Banner */}
      {needsAttention.length > 0 && (
        <div className="bg-red-500/10 border border-red-500/30 rounded-lg p-4 mb-4">
          <p className="text-sm font-semibold text-red-400">
            {needsAttention.length} student{needsAttention.length > 1 ? 's' : ''} showing declining patterns
          </p>
        </div>
      )}

      {/* B) Weekly Brief Card */}
      <div id="weekly-brief-slot" className="bg-slate-800 border border-slate-700 rounded-lg p-4 mb-4 shadow-sm">
        <p className="text-xs text-slate-500 uppercase tracking-wider mb-2">This Week's Intelligence</p>
        <p className="text-sm text-slate-500 italic">AI brief will appear here on Mondays</p>
      </div>

      {/* C) Three-Tier Student List */}
      <div>
        <StudentTier label="Needs Attention" students={needsAttention} defaultExpanded={true} accentColor="red" />
        <StudentTier label="Watch" students={watch} defaultExpanded={true} accentColor="amber" />
        <StudentTier label="On Track" students={onTrack} defaultExpanded={false} accentColor="green" />
      </div>

      {/* D) Batch KPIs */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mt-6">
        <KPICard label="Avg Score" value={batchAvg} trend={batchTrend} />
        <KPICard label="Check-in Rate" value={`${checkinRate}%`} />
        <KPICard label="Needs Attention" value={needsAttention.length} accentColor="red" />
        <KPICard label="Students" value={students.length} />
      </div>

      {/* E) View All Students */}
      <div className="mt-8 text-center border-t border-slate-800 pt-6">
        <button className="text-sm text-slate-400 hover:text-slate-300 underline underline-offset-4 decoration-slate-700 hover:decoration-slate-500 transition-colors">
          View All Students
        </button>
      </div>
    </div>
  );
}
