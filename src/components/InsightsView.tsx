import React from 'react';
import { 
  CheckCircle2, 
  Clock, 
  AlertCircle, 
  Users, 
  Activity,
  Layers
} from 'lucide-react';
import { Plan, PlanTask } from '../types';

interface InsightsViewProps {
  plan: Plan;
  tasks: PlanTask[];
}

export const InsightsView: React.FC<InsightsViewProps> = ({ tasks }) => {
  const totalTasks = tasks.length;
  const doneTasks = tasks.filter((t) => t.status === 'done');
  const inProgressTasks = tasks.filter((t) => t.status === 'in_progress');
  const reviewTasks = tasks.filter((t) => t.status === 'review');

  const completionRate = totalTasks > 0 ? Math.round((doneTasks.length / totalTasks) * 100) : 0;
  
  const totalEstHours = tasks.reduce((sum, t) => sum + (t.estimatedHours || 0), 0);
  const totalCompletedHours = tasks.reduce((sum, t) => sum + (t.completedHours || 0), 0);
  const hoursBurnRate = totalEstHours > 0 ? Math.round((totalCompletedHours / totalEstHours) * 100) : 0;

  // Category aggregations
  const categoryMap: Record<string, { count: number; hours: number }> = {};
  tasks.forEach((t) => {
    if (!categoryMap[t.category]) {
      categoryMap[t.category] = { count: 0, hours: 0 };
    }
    categoryMap[t.category].count += 1;
    categoryMap[t.category].hours += t.estimatedHours || 0;
  });

  // Assignee workload
  const assigneeMap: Record<string, { name: string; count: number; completedCount: number; color: string }> = {};
  tasks.forEach((t) => {
    const name = t.assignee.name;
    if (!assigneeMap[name]) {
      assigneeMap[name] = { name, count: 0, completedCount: 0, color: t.assignee.avatarColor };
    }
    assigneeMap[name].count += 1;
    if (t.status === 'done') assigneeMap[name].completedCount += 1;
  });

  // Overdue count
  const overdueTasks = tasks.filter((t) => new Date(t.dueDate) < new Date() && t.status !== 'done');

  return (
    <div id="insights-view-container" className="space-y-6">
      
      {/* Top Stat Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        
        <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-xs">
          <div className="flex items-center justify-between text-slate-500 text-xs font-semibold mb-2">
            <span>Milestone Completion</span>
            <CheckCircle2 className="w-4 h-4 text-emerald-600" />
          </div>
          <div className="text-2xl font-bold text-slate-900">{completionRate}%</div>
          <div className="text-xs text-slate-500 mt-1">
            {doneTasks.length} of {totalTasks} deliverables done
          </div>
          <div className="w-full bg-slate-100 rounded-full h-1.5 mt-3 overflow-hidden">
            <div className="bg-emerald-500 h-1.5 rounded-full" style={{ width: `${completionRate}%` }} />
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-xs">
          <div className="flex items-center justify-between text-slate-500 text-xs font-semibold mb-2">
            <span>Workload Velocity</span>
            <Clock className="w-4 h-4 text-blue-600" />
          </div>
          <div className="text-2xl font-bold text-slate-900">{totalCompletedHours} <span className="text-sm font-normal text-slate-400">/ {totalEstHours} hrs</span></div>
          <div className="text-xs text-slate-500 mt-1">
            {hoursBurnRate}% of estimated effort logged
          </div>
          <div className="w-full bg-slate-100 rounded-full h-1.5 mt-3 overflow-hidden">
            <div className="bg-blue-600 h-1.5 rounded-full" style={{ width: `${Math.min(100, hoursBurnRate)}%` }} />
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-xs">
          <div className="flex items-center justify-between text-slate-500 text-xs font-semibold mb-2">
            <span>In-Flight Activity</span>
            <Activity className="w-4 h-4 text-amber-600" />
          </div>
          <div className="text-2xl font-bold text-slate-900">{inProgressTasks.length + reviewTasks.length}</div>
          <div className="text-xs text-slate-500 mt-1">
            {inProgressTasks.length} active, {reviewTasks.length} under review
          </div>
          <div className="flex gap-1 mt-3">
            <div className="bg-amber-400 h-1.5 rounded-full flex-1" />
            <div className="bg-indigo-400 h-1.5 rounded-full flex-1" />
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-xs">
          <div className="flex items-center justify-between text-slate-500 text-xs font-semibold mb-2">
            <span>Overdue Risks</span>
            <AlertCircle className={`w-4 h-4 ${overdueTasks.length > 0 ? 'text-rose-600' : 'text-slate-400'}`} />
          </div>
          <div className="text-2xl font-bold text-slate-900">{overdueTasks.length}</div>
          <div className="text-xs text-slate-500 mt-1">
            {overdueTasks.length > 0 ? 'Urgent attention required' : 'All timelines on schedule'}
          </div>
          <div className="w-full bg-slate-100 rounded-full h-1.5 mt-3 overflow-hidden">
            <div className={`h-1.5 rounded-full ${overdueTasks.length > 0 ? 'bg-rose-500 w-full' : 'bg-emerald-400 w-full'}`} />
          </div>
        </div>

      </div>

      {/* Breakdown Section: Category & Assignee */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* Category Effort Distribution */}
        <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-xs">
          <div className="flex items-center justify-between mb-4 pb-3 border-b border-slate-100">
            <div className="flex items-center gap-2">
              <Layers className="w-4 h-4 text-blue-600" />
              <h3 className="text-sm font-bold text-slate-900">Effort by Functional Area</h3>
            </div>
            <span className="text-xs text-slate-400">{Object.keys(categoryMap).length} categories</span>
          </div>

          <div className="space-y-4">
            {Object.entries(categoryMap).map(([category, data]) => {
              const catPercent = totalEstHours > 0 ? Math.round((data.hours / totalEstHours) * 100) : 0;
              return (
                <div key={category} className="space-y-1">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-slate-800">{category}</span>
                    <span className="text-slate-500 font-medium">{data.hours}h ({catPercent}%)</span>
                  </div>
                  <div className="w-full bg-slate-100 rounded-full h-2 overflow-hidden">
                    <div 
                      className="bg-blue-600 h-2 rounded-full transition-all duration-500" 
                      style={{ width: `${catPercent}%` }} 
                    />
                  </div>
                  <div className="text-[10px] text-slate-400">
                    {data.count} {data.count === 1 ? 'task' : 'tasks'} assigned
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Team Workload & Contribution */}
        <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-xs">
          <div className="flex items-center justify-between mb-4 pb-3 border-b border-slate-100">
            <div className="flex items-center gap-2">
              <Users className="w-4 h-4 text-indigo-600" />
              <h3 className="text-sm font-bold text-slate-900">Team Workload Distribution</h3>
            </div>
            <span className="text-xs text-slate-400">{Object.keys(assigneeMap).length} contributors</span>
          </div>

          <div className="space-y-4">
            {Object.values(assigneeMap).map((assignee) => {
              const userCompletion = assignee.count > 0 ? Math.round((assignee.completedCount / assignee.count) * 100) : 0;
              return (
                <div key={assignee.name} className="flex items-center gap-3 p-2.5 rounded-xl hover:bg-slate-50 transition-colors">
                  <div className={`w-8 h-8 rounded-full ${assignee.color} text-white flex items-center justify-center text-xs font-bold shrink-0`}>
                    {assignee.name.split(' ').map(n => n[0]).join('').slice(0, 2)}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between text-xs mb-1">
                      <span className="font-bold text-slate-900 truncate">{assignee.name}</span>
                      <span className="text-slate-500 font-semibold">{assignee.completedCount}/{assignee.count} completed ({userCompletion}%)</span>
                    </div>
                    <div className="w-full bg-slate-100 rounded-full h-1.5 overflow-hidden">
                      <div 
                        className="bg-indigo-600 h-1.5 rounded-full" 
                        style={{ width: `${userCompletion}%` }} 
                      />
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

      </div>

    </div>
  );
};
