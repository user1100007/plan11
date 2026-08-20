import React from 'react';
import { 
  Calendar, 
  Clock, 
  CheckCircle2, 
  AlertTriangle, 
  Flag
} from 'lucide-react';
import { PlanTask, TaskStatus, Priority } from '../types';

interface TimelineViewProps {
  tasks: PlanTask[];
  onEditTask: (task: PlanTask) => void;
  onUpdateTaskStatus: (taskId: string, newStatus: TaskStatus) => void;
}

export const TimelineView: React.FC<TimelineViewProps> = ({
  tasks,
  onEditTask,
  onUpdateTaskStatus,
}) => {
  // Sort tasks by due date ascending
  const sortedTasks = [...tasks].sort((a, b) => new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime());

  const getPriorityStyle = (priority: Priority) => {
    switch (priority) {
      case 'urgent': return 'border-l-4 border-l-rose-500 bg-rose-50/30';
      case 'high': return 'border-l-4 border-l-amber-500 bg-amber-50/30';
      case 'medium': return 'border-l-4 border-l-blue-500 bg-blue-50/30';
      case 'low': return 'border-l-4 border-l-slate-400 bg-slate-50/30';
    }
  };

  return (
    <div id="timeline-view-container" className="bg-white border border-slate-200 rounded-2xl p-6 shadow-xs">
      <div className="flex items-center justify-between mb-6 pb-4 border-b border-slate-200">
        <div>
          <h3 className="text-base font-bold text-slate-900">
            Roadmap & Schedule Timeline
          </h3>
          <p className="text-xs text-slate-500 mt-0.5">
            Chronological milestone sequence ordered by target due dates
          </p>
        </div>
        <div className="flex items-center gap-2 text-xs font-semibold text-slate-600 bg-slate-100 px-3 py-1.5 rounded-lg">
          <Calendar className="w-3.5 h-3.5 text-blue-600" />
          <span>{sortedTasks.length} Milestones</span>
        </div>
      </div>

      <div className="relative pl-6 sm:pl-8 space-y-6 before:absolute before:left-3 sm:before:left-4 before:top-2 before:bottom-2 before:w-0.5 before:bg-slate-200">
        {sortedTasks.map((task) => {
          const isDone = task.status === 'done';
          const isOverdue = new Date(task.dueDate) < new Date() && !isDone;

          return (
            <div 
              key={task.id} 
              id={`timeline-item-${task.id}`}
              className="relative group"
            >
              {/* Timeline marker node */}
              <div 
                className={`absolute -left-6 sm:-left-8 top-3.5 w-6 h-6 rounded-full border-2 bg-white flex items-center justify-center -translate-x-1/2 transition-transform group-hover:scale-110 shadow-xs ${
                  isDone 
                    ? 'border-emerald-500 text-emerald-600' 
                    : isOverdue 
                    ? 'border-rose-500 text-rose-600' 
                    : 'border-blue-500 text-blue-600'
                }`}
              >
                {isDone ? (
                  <CheckCircle2 className="w-3.5 h-3.5" />
                ) : isOverdue ? (
                  <AlertTriangle className="w-3 h-3" />
                ) : (
                  <Flag className="w-3 h-3" />
                )}
              </div>

              {/* Card Body */}
              <div 
                onClick={() => onEditTask(task)}
                className={`bg-white rounded-xl p-4 border border-slate-200 shadow-2xs hover:shadow-sm hover:border-blue-400 transition-all cursor-pointer ${getPriorityStyle(task.priority)}`}
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-2">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded uppercase tracking-wider ${
                      task.priority === 'urgent' ? 'bg-rose-100 text-rose-800' :
                      task.priority === 'high' ? 'bg-amber-100 text-amber-800' :
                      task.priority === 'medium' ? 'bg-blue-100 text-blue-800' :
                      'bg-slate-200 text-slate-800'
                    }`}>
                      {task.priority}
                    </span>
                    <span className="text-[11px] font-semibold text-slate-500 bg-slate-100 px-2 py-0.5 rounded">
                      {task.category}
                    </span>
                    <span className={`text-[11px] font-semibold px-2 py-0.5 rounded-full capitalize ${
                      task.status === 'done' ? 'bg-emerald-50 text-emerald-700' :
                      task.status === 'in_progress' ? 'bg-amber-50 text-amber-700' :
                      'bg-slate-100 text-slate-700'
                    }`}>
                      {task.status.replace('_', ' ')}
                    </span>
                  </div>

                  <div className="flex items-center gap-3 text-xs text-slate-500 shrink-0">
                    <div className={`flex items-center gap-1 font-semibold ${isOverdue ? 'text-rose-600' : 'text-slate-700'}`}>
                      <Calendar className="w-3.5 h-3.5" />
                      <span>{task.dueDate}</span>
                      {isOverdue && <span className="text-[10px] bg-rose-100 text-rose-700 px-1.5 py-0.5 rounded ml-1 font-bold">Overdue</span>}
                    </div>
                  </div>
                </div>

                <h4 className={`text-sm font-bold text-slate-900 mb-1 ${isDone ? 'line-through text-slate-400' : ''}`}>
                  {task.title}
                </h4>

                {task.description && (
                  <p className="text-xs text-slate-600 mb-3 leading-relaxed">
                    {task.description}
                  </p>
                )}

                {/* Progress bar and details */}
                <div className="flex flex-wrap items-center justify-between pt-3 border-t border-slate-100 gap-3 text-xs">
                  <div className="flex items-center gap-3">
                    <div className="flex items-center gap-1.5">
                      <div className={`w-5 h-5 rounded-full ${task.assignee.avatarColor} text-white flex items-center justify-center text-[9px] font-bold`}>
                        {task.assignee.name.split(' ').map(n => n[0]).join('').slice(0, 2)}
                      </div>
                      <span className="text-slate-700 font-medium text-[11px]">
                        {task.assignee.name}
                      </span>
                    </div>

                    {task.estimatedHours > 0 && (
                      <div className="flex items-center gap-1 text-slate-500 text-[11px]">
                        <Clock className="w-3 h-3" />
                        <span>{task.completedHours}/{task.estimatedHours}h logged</span>
                      </div>
                    )}
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        onUpdateTaskStatus(task.id, isDone ? 'todo' : 'done');
                      }}
                      className={`text-xs font-semibold px-2.5 py-1 rounded-lg transition-colors ${
                        isDone
                          ? 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                          : 'bg-emerald-600 text-white hover:bg-emerald-700'
                      }`}
                    >
                      {isDone ? 'Mark Incomplete' : 'Complete Step'}
                    </button>
                  </div>
                </div>

              </div>
            </div>
          );
        })}

        {sortedTasks.length === 0 && (
          <div className="text-center py-10 text-slate-400 text-sm">
            No milestones available. Add tasks to populate the timeline.
          </div>
        )}
      </div>
    </div>
  );
};
