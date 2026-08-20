import React from 'react';
import { 
  Plus, 
  Clock, 
  Calendar, 
  CheckSquare, 
  ChevronRight, 
  ChevronLeft, 
  Edit3, 
  Trash2
} from 'lucide-react';
import { PlanTask, TaskStatus, Priority } from '../types';

interface KanbanBoardProps {
  tasks: PlanTask[];
  onUpdateTaskStatus: (taskId: string, newStatus: TaskStatus) => void;
  onEditTask: (task: PlanTask) => void;
  onDeleteTask: (taskId: string) => void;
  onToggleSubtask: (taskId: string, subtaskId: string) => void;
  onQuickAddTask: (status: TaskStatus) => void;
}

const COLUMNS: { id: TaskStatus; label: string; dotColor: string; bgBadge: string }[] = [
  { id: 'backlog', label: 'Backlog', dotColor: 'bg-slate-400', bgBadge: 'bg-slate-100 text-slate-700' },
  { id: 'todo', label: 'To Do', dotColor: 'bg-blue-500', bgBadge: 'bg-blue-50 text-blue-700' },
  { id: 'in_progress', label: 'In Progress', dotColor: 'bg-amber-500', bgBadge: 'bg-amber-50 text-amber-700' },
  { id: 'review', label: 'In Review', dotColor: 'bg-indigo-500', bgBadge: 'bg-indigo-50 text-indigo-700' },
  { id: 'done', label: 'Completed', dotColor: 'bg-emerald-500', bgBadge: 'bg-emerald-50 text-emerald-700' },
];

const STAGE_ORDER: TaskStatus[] = ['backlog', 'todo', 'in_progress', 'review', 'done'];

export const KanbanBoard: React.FC<KanbanBoardProps> = ({
  tasks,
  onUpdateTaskStatus,
  onEditTask,
  onDeleteTask,
  onToggleSubtask,
  onQuickAddTask,
}) => {
  const getPriorityBadge = (priority: Priority) => {
    switch (priority) {
      case 'urgent':
        return <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-rose-50 text-rose-700 border border-rose-200 uppercase tracking-wider">Urgent</span>;
      case 'high':
        return <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-amber-50 text-amber-700 border border-amber-200 uppercase tracking-wider">High</span>;
      case 'medium':
        return <span className="text-[10px] font-semibold px-2 py-0.5 rounded bg-blue-50 text-blue-700 border border-blue-200 uppercase tracking-wider">Medium</span>;
      case 'low':
        return <span className="text-[10px] font-semibold px-2 py-0.5 rounded bg-slate-100 text-slate-600 uppercase tracking-wider">Low</span>;
    }
  };

  const handleNextStage = (task: PlanTask, e: React.MouseEvent) => {
    e.stopPropagation();
    const currentIndex = STAGE_ORDER.indexOf(task.status);
    if (currentIndex < STAGE_ORDER.length - 1) {
      onUpdateTaskStatus(task.id, STAGE_ORDER[currentIndex + 1]);
    }
  };

  const handlePrevStage = (task: PlanTask, e: React.MouseEvent) => {
    e.stopPropagation();
    const currentIndex = STAGE_ORDER.indexOf(task.status);
    if (currentIndex > 0) {
      onUpdateTaskStatus(task.id, STAGE_ORDER[currentIndex - 1]);
    }
  };

  return (
    <div id="kanban-board-container" className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-5 gap-4 items-start pb-8">
      {COLUMNS.map((col) => {
        const columnTasks = tasks.filter((t) => t.status === col.id);

        return (
          <div 
            key={col.id}
            id={`column-${col.id}`} 
            className="bg-slate-100/80 rounded-xl p-3 border border-slate-200/80 flex flex-col min-h-[500px]"
          >
            {/* Column Header */}
            <div className="flex items-center justify-between mb-3 pb-2 border-b border-slate-200">
              <div className="flex items-center gap-2">
                <span className={`w-2.5 h-2.5 rounded-full ${col.dotColor}`} />
                <h3 className="text-xs font-bold text-slate-800 uppercase tracking-wider">
                  {col.label}
                </h3>
                <span className={`text-[11px] font-bold px-1.5 py-0.5 rounded-md ${col.bgBadge}`}>
                  {columnTasks.length}
                </span>
              </div>

              <button
                id={`add-task-${col.id}`}
                onClick={() => onQuickAddTask(col.id)}
                title={`Add task to ${col.label}`}
                className="p-1 rounded-md text-slate-500 hover:text-blue-600 hover:bg-white transition-colors"
              >
                <Plus className="w-4 h-4" />
              </button>
            </div>

            {/* Task Cards */}
            <div className="space-y-3 flex-1">
              {columnTasks.map((task) => {
                const completedSubtasks = task.subtasks.filter((s) => s.completed).length;
                const totalSubtasks = task.subtasks.length;
                const isOverdue = new Date(task.dueDate) < new Date() && task.status !== 'done';

                return (
                  <div
                    key={task.id}
                    id={`task-card-${task.id}`}
                    onClick={() => onEditTask(task)}
                    className="bg-white rounded-xl p-3.5 border border-slate-200 shadow-2xs hover:shadow-sm hover:border-blue-400 transition-all cursor-pointer group relative"
                  >
                    {/* Top Row: Category + Priority + Action buttons */}
                    <div className="flex items-center justify-between gap-1.5 mb-2">
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <span className="text-[10px] font-semibold text-slate-500 bg-slate-100 px-2 py-0.5 rounded">
                          {task.category}
                        </span>
                        {getPriorityBadge(task.priority)}
                      </div>

                      <div className="flex items-center opacity-0 group-hover:opacity-100 transition-opacity">
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            onEditTask(task);
                          }}
                          className="p-1 text-slate-400 hover:text-blue-600 rounded"
                          title="Edit Task"
                        >
                          <Edit3 className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            onDeleteTask(task.id);
                          }}
                          className="p-1 text-slate-400 hover:text-rose-600 rounded"
                          title="Delete Task"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>

                    {/* Title */}
                    <h4 className="text-xs font-bold text-slate-900 leading-snug mb-1.5 line-clamp-2">
                      {task.title}
                    </h4>

                    {/* Description snippet */}
                    {task.description && (
                      <p className="text-[11px] text-slate-500 line-clamp-2 mb-3 leading-relaxed">
                        {task.description}
                      </p>
                    )}

                    {/* Subtasks checklist quick toggle */}
                    {totalSubtasks > 0 && (
                      <div className="mb-3 bg-slate-50 border border-slate-100 rounded-lg p-2">
                        <div className="flex items-center justify-between text-[10px] font-semibold text-slate-500 mb-1.5">
                          <span className="flex items-center gap-1">
                            <CheckSquare className="w-3 h-3 text-slate-400" />
                            Checklist
                          </span>
                          <span>{completedSubtasks}/{totalSubtasks}</span>
                        </div>
                        <div className="w-full bg-slate-200 rounded-full h-1 overflow-hidden mb-2">
                          <div 
                            className="bg-blue-600 h-1 rounded-full" 
                            style={{ width: `${(completedSubtasks / totalSubtasks) * 100}%` }}
                          />
                        </div>
                        <div className="space-y-1">
                          {task.subtasks.slice(0, 2).map((st) => (
                            <div
                              key={st.id}
                              onClick={(e) => {
                                e.stopPropagation();
                                onToggleSubtask(task.id, st.id);
                              }}
                              className="flex items-center gap-1.5 text-[11px] text-slate-600 hover:text-slate-900 cursor-pointer"
                            >
                              <input
                                type="checkbox"
                                checked={st.completed}
                                readOnly
                                className="w-3 h-3 rounded text-blue-600 focus:ring-0 cursor-pointer"
                              />
                              <span className={`truncate ${st.completed ? 'line-through text-slate-400' : ''}`}>
                                {st.title}
                              </span>
                            </div>
                          ))}
                          {totalSubtasks > 2 && (
                            <span className="text-[10px] text-slate-400 font-medium pl-4.5 block">
                              +{totalSubtasks - 2} more items
                            </span>
                          )}
                        </div>
                      </div>
                    )}

                    {/* Metadata: Due Date & Assignee & Hours */}
                    <div className="flex items-center justify-between pt-2 border-t border-slate-100 text-[10px] text-slate-500">
                      <div className="flex items-center gap-2">
                        <div className={`flex items-center gap-1 font-medium ${isOverdue ? 'text-rose-600 font-semibold' : ''}`}>
                          <Calendar className="w-3 h-3" />
                          <span>{task.dueDate}</span>
                        </div>
                        {task.estimatedHours > 0 && (
                          <div className="flex items-center gap-1">
                            <Clock className="w-3 h-3 text-slate-400" />
                            <span>{task.completedHours}/{task.estimatedHours}h</span>
                          </div>
                        )}
                      </div>

                      {/* Assignee Avatar */}
                      <div className="flex items-center gap-1">
                        <div 
                          className={`w-5 h-5 rounded-full ${task.assignee.avatarColor} text-white flex items-center justify-center text-[9px] font-bold`}
                          title={task.assignee.name}
                        >
                          {task.assignee.name.split(' ').map(n => n[0]).join('').slice(0, 2)}
                        </div>
                      </div>
                    </div>

                    {/* Stage Transition Quick Arrows */}
                    <div className="mt-2.5 pt-2 border-t border-slate-100 flex items-center justify-between text-[10px]">
                      {STAGE_ORDER.indexOf(task.status) > 0 ? (
                        <button
                          onClick={(e) => handlePrevStage(task, e)}
                          className="flex items-center gap-0.5 text-slate-400 hover:text-slate-700 font-semibold"
                          title="Move to previous stage"
                        >
                          <ChevronLeft className="w-3 h-3" />
                          <span>Back</span>
                        </button>
                      ) : <div />}

                      {STAGE_ORDER.indexOf(task.status) < STAGE_ORDER.length - 1 && (
                        <button
                          onClick={(e) => handleNextStage(task, e)}
                          className="flex items-center gap-0.5 text-blue-600 hover:text-blue-800 font-bold ml-auto"
                          title="Advance to next stage"
                        >
                          <span>Move</span>
                          <ChevronRight className="w-3 h-3" />
                        </button>
                      )}
                    </div>

                  </div>
                );
              })}

              {columnTasks.length === 0 && (
                <div className="border border-dashed border-slate-200 rounded-xl p-4 text-center text-slate-400 text-xs">
                  No tasks in {col.label}
                </div>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
};
