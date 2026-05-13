import React, { useEffect } from 'react'
import { DisciplineScore } from '../components/DisciplineScore'

function formatTimeAgo(timestamp) {
  if (!timestamp) return null;
  const days = Math.floor((new Date() - new Date(timestamp)) / (1000 * 60 * 60 * 24));
  if (days === 0) return 'Today';
  if (days === 1) return 'Yesterday';
  return `${days} days ago`;
}

// Mock API call to update the timestamp
async function updateLastReviewed(studentId) {
  console.log(`Setting lastReviewedAt for student ${studentId} to now.`);
  // In a real implementation this interacts with backend silently
}

export default function StudentDetail({ student = {} }) {
  useEffect(() => {
    if (student.id) {
      updateLastReviewed(student.id);
    }
  }, [student.id]);

  return (
    <div className="max-w-3xl mx-auto p-6 space-y-8 animate-fade-in text-slate-200">
      
      {/* Header section */}
      <div className="flex justify-between items-start">
        <div>
          <h1 className="text-2xl font-bold text-white mb-1">{student.name || 'Student Detail'}</h1>
          <p className="text-xs text-slate-500">
            Last reviewed: {formatTimeAgo(student.lastReviewedAt) || 'Never'}
          </p>
        </div>
        
        {/* Parent Report Button (AI Placeholder) */}
        <div className="flex flex-col items-end gap-2">
          <button 
            id="generate-parent-report" 
            className="px-4 py-2 bg-slate-700 text-sm rounded-lg text-slate-300 hover:bg-slate-600 transition-colors"
          >
            Generate Parent Report
          </button>
          <div id="parent-report-slot" className="w-full text-right"></div>
        </div>
      </div>

      {/* Discipline Score instead of Streak */}
      <div className="bg-slate-800 border border-slate-700 rounded-lg p-6 flex flex-col sm:flex-row items-center gap-6 shadow-sm">
        <div className="text-center sm:text-left border-b sm:border-b-0 sm:border-r border-slate-700 pb-4 sm:pb-0 sm:pr-8">
          <p className="text-xs text-slate-500 uppercase tracking-wider mb-2">Discipline Score</p>
          <DisciplineScore 
            score={student.rollingScore || 0} 
            trend={student.trend7d || 'stable'} 
            size="large" 
          />
        </div>
        
        <div className="flex-1 grid grid-cols-2 gap-4">
          <div>
            <p className="text-xs text-slate-500 mb-1">7-Day Avg</p>
            <p className="text-lg font-medium text-slate-300">{student.avg7d || 0}</p>
          </div>
          <div>
            <p className="text-xs text-slate-500 mb-1">30-Day Avg</p>
            <p className="text-lg font-medium text-slate-300">{student.avg30d || 0}</p>
          </div>
          {student.recoveryDays && student.recoveryDays > 0 ? (
            <div className="col-span-2">
              <span className="inline-block px-2 py-1 bg-indigo-500/10 text-indigo-400 text-xs rounded border border-indigo-500/20">
                {student.recoveryDays} consistent days needed to restore average
              </span>
            </div>
          ) : null}
        </div>
      </div>

      {/* Commitments Over Tasks - Language Update */}
      <div className="space-y-4">
        <h2 className="text-lg font-semibold text-slate-200">Recent Commitments</h2>
        <div className="bg-slate-800 border border-slate-700 rounded-lg divide-y divide-slate-700/50">
          {(student.recentLogs || []).map((log, i) => (
            <div key={i} className="p-4 flex justify-between items-center hover:bg-slate-800/50 transition-colors">
              <div>
                <p className="text-sm font-medium text-slate-300">{log.date}</p>
                <p className="text-xs text-slate-500">
                  {log.commitmentsHonored} of 6 commitments honored
                </p>
              </div>
              <div className="text-right">
                <span className={`px-2 py-1 text-xs rounded font-medium ${
                  log.commitmentsHonored === 6 ? 'bg-green-500/10 text-green-400' : 
                  log.commitmentsHonored >= 4 ? 'bg-amber-500/10 text-amber-400' : 
                  'bg-red-500/10 text-red-400'
                }`}>
                  {log.disciplineScore} Score
                </span>
              </div>
            </div>
          ))}
          {(!student.recentLogs || student.recentLogs.length === 0) && (
            <div className="p-6 text-center text-slate-500 text-sm">
              No recent accountability logs available.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
