import React from 'react';
import { 
  Calendar, 
  Clock, 
  Target, 
  Filter, 
  TrendingUp, 
  Download, 
  Upload, 
  RotateCcw 
} from 'lucide-react';
import { Plan, PlanTask, Priority } from '../types';

interface PlanSummaryBannerProps {
  plan: Plan;
  tasks: PlanTask[];
  selectedPriority: Priority | 'all';
  onSelectPriority: (priority: Priority | 'all') => void;
  selectedCategory: string | 'all';
  onSelectCategory: (category: string | 'all') => void;
  onExportData: () => void;
  onImportData: () => void;
  onResetSampleData: () => void;
}

export const PlanSummaryBanner: React.FC<PlanSummaryBannerProps> = ({
  plan,
  tasks,
  selectedPriority,
  onSelectPriority,
  selectedCategory,
  onSelectCategory,
  onExportData,
  onImportData,
  onResetSampleData,
}) => {
  const totalTasks = tasks.length;
  const doneTasks = tasks.filter((t) => t.status === 'done').length;
  const inProgressTasks = tasks.filter((t) => t.status === 'in_progress').length;
  const progressPercent = totalTasks > 0 ? Math.round((doneTasks / totalTasks) * 100) : 0;

  const totalEstHours = tasks.reduce((sum, t) => sum + (t.estimatedHours || 0), 0);
  const totalDoneHours = tasks.reduce((sum, t) => sum + (t.completedHours || 0), 0);

  // Calculate days remaining
  const targetDateObj = new Date(plan.targetDate);
  const today = new Date();
  const diffTime = targetDateObj.getTime() - today.getTime();
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

  // Extract distinct categories
  const categories = Array.from(new Set(tasks.map((t) => t.category)));

  return (
    <div id="plan-summary-banner" className="bg-white border border-slate-200 rounded-2xl p-5 mb-6 shadow-xs">
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
        
        {/* Left: Plan Info */}
        <div className="space-y-2 max-w-2xl">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-bold uppercase tracking-wider px-2.5 py-1 rounded-md bg-blue-50 text-blue-700 border border-blue-200">
              {plan.category}
            </span>
            <div className="flex items-center gap-1.5 text-xs text-slate-500 font-medium">
              <Calendar className="w-3.5 h-3.5" />
              <span>Target: {plan.targetDate}</span>
              <span className={`font-semibold ml-1 px-2 py-0.5 rounded-full text-[11px] ${
                diffDays < 0 
                  ? 'bg-rose-50 text-rose-700 border border-rose-200' 
                  : diffDays <= 7 
                  ? 'bg-amber-50 text-amber-700 border border-amber-200' 
                  : 'bg-emerald-50 text-emerald-700 border border-emerald-200'
              }`}>
                {diffDays < 0 ? `${Math.abs(diffDays)}d overdue` : `${diffDays} days left`}
              </span>
            </div>
          </div>

          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">
            {plan.name}
          </h1>
          
          <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
            {plan.description}
          </p>
        </div>

        {/* Right: Key Progress Metrics */}
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 shrink-0">
          <div className="bg-slate-50 border border-slate-100 rounded-xl p-3">
            <div className="flex items-center justify-between text-slate-500 text-xs font-medium mb-1">
              <span>Overall Progress</span>
              <Target className="w-3.5 h-3.5 text-blue-600" />
            </div>
            <div className="text-xl font-bold text-slate-900">{progressPercent}%</div>
            <div className="w-full bg-slate-200 rounded-full h-1.5 mt-2 overflow-hidden">
              <div 
                className="bg-blue-600 h-1.5 rounded-full transition-all duration-500" 
                style={{ width: `${progressPercent}%` }}
              />
            </div>
            <div className="text-[10px] text-slate-400 mt-1.5 flex justify-between">
              <span>{doneTasks} of {totalTasks} tasks done</span>
            </div>
          </div>

          <div className="bg-slate-50 border border-slate-100 rounded-xl p-3">
            <div className="flex items-center justify-between text-slate-500 text-xs font-medium mb-1">
              <span>Execution Hours</span>
              <Clock className="w-3.5 h-3.5 text-indigo-600" />
            </div>
            <div className="text-xl font-bold text-slate-900">
              {totalDoneHours} <span className="text-xs text-slate-500 font-normal">/ {totalEstHours}h</span>
            </div>
            <div className="w-full bg-slate-200 rounded-full h-1.5 mt-2 overflow-hidden">
              <div 
                className="bg-indigo-600 h-1.5 rounded-full transition-all duration-500" 
                style={{ width: `${totalEstHours > 0 ? Math.min(100, Math.round((totalDoneHours / totalEstHours) * 100)) : 0}%` }}
              />
            </div>
            <div className="text-[10px] text-slate-400 mt-1.5">
              <span>{inProgressTasks} currently in-flight</span>
            </div>
          </div>

          <div className="col-span-2 sm:col-span-1 bg-slate-50 border border-slate-100 rounded-xl p-3 flex flex-col justify-between">
            <div className="flex items-center justify-between text-slate-500 text-xs font-medium">
              <span>Quick Controls</span>
              <TrendingUp className="w-3.5 h-3.5 text-emerald-600" />
            </div>
            <div className="flex items-center gap-1.5 my-1">
              <button
                onClick={onExportData}
                title="Export plan dataset as JSON"
                className="p-1.5 rounded-lg bg-white border border-slate-200 text-slate-600 hover:text-blue-600 hover:border-blue-300 text-xs transition-colors flex items-center justify-center gap-1 font-medium flex-1"
              >
                <Download className="w-3.5 h-3.5" />
                <span className="text-[10px]">Export</span>
              </button>

              <button
                onClick={onImportData}
                title="Import plan dataset from JSON"
                className="p-1.5 rounded-lg bg-white border border-slate-200 text-slate-600 hover:text-indigo-600 hover:border-indigo-300 text-xs transition-colors flex items-center justify-center gap-1 font-medium flex-1"
              >
                <Upload className="w-3.5 h-3.5" />
                <span className="text-[10px]">Import</span>
              </button>

              <button
                onClick={onResetSampleData}
                title="Reset sample workspace data"
                className="p-1.5 rounded-lg bg-white border border-slate-200 text-slate-600 hover:text-amber-600 hover:border-amber-300 text-xs transition-colors flex items-center justify-center"
              >
                <RotateCcw className="w-3.5 h-3.5" />
              </button>
            </div>
            <div className="text-[10px] text-slate-400">
              Auto-saved to local state
            </div>
          </div>
        </div>

      </div>

      {/* Filter Chips row */}
      <div className="mt-5 pt-4 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3 text-xs">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-slate-400 flex items-center gap-1 font-medium text-xs">
            <Filter className="w-3.5 h-3.5" /> Filter by:
          </span>

          {/* Priority filter */}
          <div className="flex items-center bg-slate-100 rounded-lg p-0.5">
            {(['all', 'urgent', 'high', 'medium', 'low'] as const).map((p) => (
              <button
                key={p}
                onClick={() => onSelectPriority(p)}
                className={`px-2.5 py-1 rounded-md text-[11px] font-semibold capitalize transition-all ${
                  selectedPriority === p
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-500 hover:text-slate-800'
                }`}
              >
                {p}
              </button>
            ))}
          </div>

          {/* Category filter */}
          {categories.length > 0 && (
            <div className="flex items-center gap-1 overflow-x-auto max-w-md py-0.5">
              <button
                onClick={() => onSelectCategory('all')}
                className={`px-2.5 py-1 rounded-md text-[11px] font-medium transition-all ${
                  selectedCategory === 'all'
                    ? 'bg-blue-50 text-blue-700 border border-blue-200 font-semibold'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                All Categories
              </button>
              {categories.map((cat) => (
                <button
                  key={cat}
                  onClick={() => onSelectCategory(cat)}
                  className={`px-2.5 py-1 rounded-md text-[11px] font-medium whitespace-nowrap transition-all ${
                    selectedCategory === cat
                      ? 'bg-blue-50 text-blue-700 border border-blue-200 font-semibold'
                      : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="text-[11px] text-slate-400 font-medium">
          Showing {tasks.length} {tasks.length === 1 ? 'task' : 'tasks'}
        </div>
      </div>
    </div>
  );
};
