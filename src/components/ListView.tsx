import React from 'react';
import { 
  CheckCircle2, 
  Circle, 
  Calendar, 
  Clock, 
  Edit3, 
  Trash2, 
  CheckSquare,
  Plus
} from 'lucide-react';
import { PlanTask, TaskStatus, Priority } from '../types';

interface ListViewProps {
  tasks: PlanTask[];
  onUpdateTaskStatus: (taskId: string, newStatus: TaskStatus) => void;
  onEditTask: (task: PlanTask) => void;
  onDeleteTask: (taskId: string) => void;
  onQuickAddTask: () => void;
}

export const ListView: React.FC<ListViewProps> = ({
  tasks,
  onUpdateTaskStatus,
  onEditTask,
  onDeleteTask,
  onQuickAddTask,
}) => {
  const getPriorityClass = (priority: Priority) => {
    switch (priority) {
      case 'urgent': return 'bg-rose-50 text-rose-700 border-rose-200';
      case 'high': return 'bg-amber-50 text-amber-700 border-amber-200';
      case 'medium': return 'bg-blue-50 text-blue-700 border-blue-200';
      case 'low': return 'bg-slate-100 text-slate-600 border-slate-200';
    }
  };

  const getStatusBadge = (status: TaskStatus) => {
    switch (status) {
      case 'done': return { label: 'Done', color: 'bg-emerald-50 text-emerald-700 border-emerald-200' };
      case 'in_progress': return { label: 'In Progress', color: 'bg-amber-50 text-amber-700 border-amber-200' };
      case 'review': return { label: 'In Review', color: 'bg-indigo-50 text-indigo-700 border-indigo-200' };
      case 'todo': return { label: 'To Do', color: 'bg-blue-50 text-blue-700 border-blue-200' };
      case 'backlog': return { label: 'Backlog', color: 'bg-slate-100 text-slate-600 border-slate-200' };
    }
  };

  return (
    <div id="list-view-container" className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-xs">
      <div className="p-4 border-b border-slate-200 flex items-center justify-between">
        <h3 className="text-sm font-bold text-slate-900">
          Task Master Register ({tasks.length} items)
        </h3>
        <button
          onClick={onQuickAddTask}
          className="inline-flex items-center gap-1.5 bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold px-3 py-1.5 rounded-lg transition-colors shadow-2xs"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>Add Row</span>
        </button>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left text-xs">
          <thead className="bg-slate-50 text-slate-500 font-semibold border-b border-slate-200">
            <tr>
              <th className="py-3 px-4 w-10">Done</th>
              <th className="py-3 px-4 min-w-[200px]">Task Title</th>
              <th className="py-3 px-3">Status</th>
              <th className="py-3 px-3">Priority</th>
              <th className="py-3 px-3">Category</th>
              <th className="py-3 px-3">Due Date</th>
              <th className="py-3 px-3">Effort</th>
              <th className="py-3 px-3">Assignee</th>
              <th className="py-3 px-4 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {tasks.map((task) => {
              const isDone = task.status === 'done';
              const completedSubtasks = task.subtasks.filter((s) => s.completed).length;
              const totalSubtasks = task.subtasks.length;
              const statusInfo = getStatusBadge(task.status);

              return (
                <tr 
                  key={task.id} 
                  id={`list-row-${task.id}`}
                  className="hover:bg-slate-50/80 transition-colors group cursor-pointer"
                  onClick={() => onEditTask(task)}
                >
                  {/* Done toggle button */}
                  <td className="py-3 px-4" onClick={(e) => e.stopPropagation()}>
                    <button
                      onClick={() => onUpdateTaskStatus(task.id, isDone ? 'todo' : 'done')}
                      className="text-slate-400 hover:text-blue-600 transition-colors"
                      title={isDone ? 'Mark as incomplete' : 'Mark as completed'}
                    >
                      {isDone ? (
                        <CheckCircle2 className="w-4 h-4 text-emerald-600 fill-emerald-50" />
                      ) : (
                        <Circle className="w-4 h-4" />
                      )}
                    </button>
                  </td>

                  {/* Title & Subtask Indicator */}
                  <td className="py-3 px-4">
                    <div className="font-semibold text-slate-900 group-hover:text-blue-600 transition-colors">
                      <span className={isDone ? 'line-through text-slate-400' : ''}>
                        {task.title}
                      </span>
                    </div>
                    {totalSubtasks > 0 && (
                      <div className="flex items-center gap-1 text-[10px] text-slate-400 mt-0.5">
                        <CheckSquare className="w-3 h-3" />
                        <span>{completedSubtasks}/{totalSubtasks} checklist</span>
                      </div>
                    )}
                  </td>

                  {/* Status Dropdown */}
                  <td className="py-3 px-3" onClick={(e) => e.stopPropagation()}>
                    <select
                      value={task.status}
                      onChange={(e) => onUpdateTaskStatus(task.id, e.target.value as TaskStatus)}
                      className={`text-[11px] font-semibold px-2 py-1 rounded-md border ${statusInfo.color} focus:outline-none focus:ring-1 focus:ring-blue-500 cursor-pointer`}
                    >
                      <option value="backlog">Backlog</option>
                      <option value="todo">To Do</option>
                      <option value="in_progress">In Progress</option>
                      <option value="review">In Review</option>
                      <option value="done">Completed</option>
                    </select>
                  </td>

                  {/* Priority */}
                  <td className="py-3 px-3">
                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded border uppercase tracking-wider ${getPriorityClass(task.priority)}`}>
                      {task.priority}
                    </span>
                  </td>

                  {/* Category */}
                  <td className="py-3 px-3">
                    <span className="text-[11px] font-medium text-slate-600 bg-slate-100 px-2 py-0.5 rounded">
                      {task.category}
                    </span>
                  </td>

                  {/* Due Date */}
                  <td className="py-3 px-3 text-slate-600 text-[11px]">
                    <div className="flex items-center gap-1 font-medium">
                      <Calendar className="w-3 h-3 text-slate-400" />
                      <span>{task.dueDate}</span>
                    </div>
                  </td>

                  {/* Effort hours */}
                  <td className="py-3 px-3 text-slate-600 text-[11px]">
                    <div className="flex items-center gap-1 font-medium">
                      <Clock className="w-3 h-3 text-slate-400" />
                      <span>{task.completedHours}/{task.estimatedHours}h</span>
                    </div>
                  </td>

                  {/* Assignee */}
                  <td className="py-3 px-3">
                    <div className="flex items-center gap-1.5">
                      <div className={`w-5 h-5 rounded-full ${task.assignee.avatarColor} text-white flex items-center justify-center text-[9px] font-bold`}>
                        {task.assignee.name.split(' ').map(n => n[0]).join('').slice(0, 2)}
                      </div>
                      <span className="text-[11px] text-slate-700 font-medium hidden sm:inline truncate max-w-[90px]">
                        {task.assignee.name}
                      </span>
                    </div>
                  </td>

                  {/* Actions */}
                  <td className="py-3 px-4 text-right" onClick={(e) => e.stopPropagation()}>
                    <div className="flex items-center justify-end gap-1">
                      <button
                        onClick={() => onEditTask(task)}
                        className="p-1.5 text-slate-400 hover:text-blue-600 hover:bg-slate-100 rounded-md transition-colors"
                        title="Edit Task"
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => onDeleteTask(task.id)}
                        className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-slate-100 rounded-md transition-colors"
                        title="Delete Task"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}

            {tasks.length === 0 && (
              <tr>
                <td colSpan={9} className="py-8 text-center text-slate-400">
                  No tasks found matching current filters.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};
