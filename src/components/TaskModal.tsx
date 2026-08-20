import React, { useState, useEffect } from 'react';
import { 
  X, 
  Plus, 
  Trash2 
} from 'lucide-react';
import { PlanTask, TaskStatus, Priority, Category, Subtask, Plan } from '../types';

interface TaskModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSaveTask: (task: PlanTask) => void;
  editingTask: PlanTask | null;
  plans: Plan[];
  activePlanId: string;
  defaultStatus?: TaskStatus;
}

const CATEGORIES: Category[] = ['Engineering', 'Design', 'Planning', 'Marketing', 'Operations', 'Research'];
const PRIORITIES: Priority[] = ['low', 'medium', 'high', 'urgent'];
const STATUSES: TaskStatus[] = ['backlog', 'todo', 'in_progress', 'review', 'done'];

const ASSIGNEE_PRESETS = [
  { name: 'Alex Chen', color: 'bg-blue-600' },
  { name: 'Sarah Connor', color: 'bg-indigo-600' },
  { name: 'Marcus Vance', color: 'bg-emerald-600' },
  { name: 'Elena Rostova', color: 'bg-amber-600' },
  { name: 'Dr. Kim Sopheak', color: 'bg-teal-600' },
  { name: 'Devin Cole', color: 'bg-rose-600' },
];

export const TaskModal: React.FC<TaskModalProps> = ({
  isOpen,
  onClose,
  onSaveTask,
  editingTask,
  plans,
  activePlanId,
  defaultStatus = 'todo',
}) => {
  const [planId, setPlanId] = useState(activePlanId);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [status, setStatus] = useState<TaskStatus>(defaultStatus);
  const [priority, setPriority] = useState<Priority>('medium');
  const [category, setCategory] = useState<Category>('Planning');
  const [dueDate, setDueDate] = useState('');
  const [estimatedHours, setEstimatedHours] = useState(4);
  const [completedHours, setCompletedHours] = useState(0);
  const [assigneeName, setAssigneeName] = useState(ASSIGNEE_PRESETS[0].name);
  const [subtasks, setSubtasks] = useState<Subtask[]>([]);
  const [newSubtaskTitle, setNewSubtaskTitle] = useState('');

  useEffect(() => {
    if (editingTask) {
      setPlanId(editingTask.planId);
      setTitle(editingTask.title);
      setDescription(editingTask.description);
      setStatus(editingTask.status);
      setPriority(editingTask.priority);
      setCategory(editingTask.category);
      setDueDate(editingTask.dueDate);
      setEstimatedHours(editingTask.estimatedHours || 0);
      setCompletedHours(editingTask.completedHours || 0);
      setAssigneeName(editingTask.assignee?.name || ASSIGNEE_PRESETS[0].name);
      setSubtasks(editingTask.subtasks || []);
    } else {
      setPlanId(activePlanId);
      setTitle('');
      setDescription('');
      setStatus(defaultStatus);
      setPriority('medium');
      setCategory('Planning');
      
      // Default due date: 7 days from today
      const d = new Date();
      d.setDate(d.getDate() + 7);
      setDueDate(d.toISOString().split('T')[0]);
      
      setEstimatedHours(4);
      setCompletedHours(0);
      setAssigneeName(ASSIGNEE_PRESETS[0].name);
      setSubtasks([]);
    }
  }, [editingTask, activePlanId, defaultStatus, isOpen]);

  if (!isOpen) return null;

  const handleAddSubtask = () => {
    if (!newSubtaskTitle.trim()) return;
    setSubtasks([
      ...subtasks,
      { id: `st-${Date.now()}`, title: newSubtaskTitle.trim(), completed: false },
    ]);
    setNewSubtaskTitle('');
  };

  const handleRemoveSubtask = (id: string) => {
    setSubtasks(subtasks.filter((st) => st.id !== id));
  };

  const handleToggleSubtask = (id: string) => {
    setSubtasks(
      subtasks.map((st) => (st.id === id ? { ...st, completed: !st.completed } : st))
    );
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;

    const matchedAssignee = ASSIGNEE_PRESETS.find((a) => a.name === assigneeName) || {
      name: assigneeName,
      color: 'bg-slate-600',
    };

    const taskToSave: PlanTask = {
      id: editingTask ? editingTask.id : `task-${Date.now()}`,
      planId,
      title: title.trim(),
      description: description.trim(),
      status,
      priority,
      category,
      dueDate: dueDate || new Date().toISOString().split('T')[0],
      estimatedHours: Number(estimatedHours) || 0,
      completedHours: Number(completedHours) || 0,
      assignee: {
        name: matchedAssignee.name,
        avatarColor: matchedAssignee.color,
      },
      subtasks,
      createdAt: editingTask ? editingTask.createdAt : new Date().toISOString().split('T')[0],
    };

    onSaveTask(taskToSave);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-xs overflow-y-auto">
      <div className="bg-white rounded-2xl max-w-xl w-full border border-slate-200 shadow-xl overflow-hidden my-8">
        
        {/* Modal Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100 bg-slate-50/50">
          <h2 className="text-base font-bold text-slate-900">
            {editingTask ? 'Edit Task Deliverable' : 'Create New Task Deliverable'}
          </h2>
          <button
            onClick={onClose}
            className="p-1 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Form */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4 text-xs">
          
          {/* Plan Selector & Category */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Target Plan</label>
              <select
                value={planId}
                onChange={(e) => setPlanId(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 rounded-lg py-2 px-3 focus:bg-white focus:ring-1 focus:ring-blue-500 focus:outline-none"
              >
                {plans.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block font-semibold text-slate-700 mb-1">Functional Category</label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as Category)}
                className="w-full bg-slate-50 border border-slate-200 rounded-lg py-2 px-3 focus:bg-white focus:ring-1 focus:ring-blue-500 focus:outline-none"
              >
                {CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Title */}
          <div>
            <label className="block font-semibold text-slate-700 mb-1">
              Task Title <span className="text-rose-500">*</span>
            </label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Implement user authentication workflow..."
              className="w-full bg-slate-50 border border-slate-200 rounded-lg py-2 px-3 focus:bg-white focus:ring-1 focus:ring-blue-500 focus:outline-none text-xs text-slate-900"
            />
          </div>

          {/* Description */}
          <div>
            <label className="block font-semibold text-slate-700 mb-1">Description & Scope</label>
            <textarea
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Detail key goals, acceptance criteria, or dependencies..."
              className="w-full bg-slate-50 border border-slate-200 rounded-lg py-2 px-3 focus:bg-white focus:ring-1 focus:ring-blue-500 focus:outline-none text-xs text-slate-900 resize-none"
            />
          </div>

          {/* Status & Priority */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Status Stage</label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value as TaskStatus)}
                className="w-full bg-slate-50 border border-slate-200 rounded-lg py-2 px-3 focus:bg-white focus:ring-1 focus:ring-blue-500 focus:outline-none capitalize"
              >
                {STATUSES.map((s) => (
                  <option key={s} value={s}>
                    {s.replace('_', ' ')}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block font-semibold text-slate-700 mb-1">Priority Level</label>
              <select
                value={priority}
                onChange={(e) => setPriority(e.target.value as Priority)}
                className="w-full bg-slate-50 border border-slate-200 rounded-lg py-2 px-3 focus:bg-white focus:ring-1 focus:ring-blue-500 focus:outline-none capitalize"
              >
                {PRIORITIES.map((p) => (
                  <option key={p} value={p}>
                    {p}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Due Date & Hours */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Target Due Date</label>
              <input
                type="date"
                required
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 rounded-lg py-2 px-3 focus:bg-white focus:ring-1 focus:ring-blue-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="block font-semibold text-slate-700 mb-1">Estimated Effort (Hrs)</label>
              <input
                type="number"
                min="0"
                step="0.5"
                value={estimatedHours}
                onChange={(e) => setEstimatedHours(parseFloat(e.target.value) || 0)}
                className="w-full bg-slate-50 border border-slate-200 rounded-lg py-2 px-3 focus:bg-white focus:ring-1 focus:ring-blue-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="block font-semibold text-slate-700 mb-1">Hours Logged</label>
              <input
                type="number"
                min="0"
                step="0.5"
                value={completedHours}
                onChange={(e) => setCompletedHours(parseFloat(e.target.value) || 0)}
                className="w-full bg-slate-50 border border-slate-200 rounded-lg py-2 px-3 focus:bg-white focus:ring-1 focus:ring-blue-500 focus:outline-none"
              />
            </div>
          </div>

          {/* Assignee */}
          <div>
            <label className="block font-semibold text-slate-700 mb-1">Assigned Contributor</label>
            <select
              value={assigneeName}
              onChange={(e) => setAssigneeName(e.target.value)}
              className="w-full bg-slate-50 border border-slate-200 rounded-lg py-2 px-3 focus:bg-white focus:ring-1 focus:ring-blue-500 focus:outline-none"
            >
              {ASSIGNEE_PRESETS.map((a) => (
                <option key={a.name} value={a.name}>
                  {a.name}
                </option>
              ))}
            </select>
          </div>

          {/* Subtasks Checklist Builder */}
          <div className="pt-2 border-t border-slate-100">
            <label className="block font-semibold text-slate-700 mb-1.5 flex items-center justify-between">
              <span>Subtasks & Checklist Items</span>
              <span className="text-slate-400 font-normal">{subtasks.length} items</span>
            </label>

            <div className="space-y-1.5 mb-2 max-h-36 overflow-y-auto">
              {subtasks.map((st) => (
                <div key={st.id} className="flex items-center gap-2 p-1.5 bg-slate-50 rounded-lg border border-slate-100">
                  <input
                    type="checkbox"
                    checked={st.completed}
                    onChange={() => handleToggleSubtask(st.id)}
                    className="w-3.5 h-3.5 rounded text-blue-600 cursor-pointer"
                  />
                  <span className={`flex-1 text-xs ${st.completed ? 'line-through text-slate-400' : 'text-slate-800'}`}>
                    {st.title}
                  </span>
                  <button
                    type="button"
                    onClick={() => handleRemoveSubtask(st.id)}
                    className="text-slate-400 hover:text-rose-600 p-0.5"
                  >
                    <Trash2 className="w-3 h-3" />
                  </button>
                </div>
              ))}
            </div>

            <div className="flex gap-2">
              <input
                type="text"
                value={newSubtaskTitle}
                onChange={(e) => setNewSubtaskTitle(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    handleAddSubtask();
                  }
                }}
                placeholder="Add checklist subtask..."
                className="flex-1 bg-slate-50 border border-slate-200 rounded-lg py-1.5 px-3 focus:bg-white focus:ring-1 focus:ring-blue-500 focus:outline-none text-xs"
              />
              <button
                type="button"
                onClick={handleAddSubtask}
                className="bg-slate-100 hover:bg-slate-200 text-slate-700 px-3 py-1.5 rounded-lg font-semibold flex items-center gap-1"
              >
                <Plus className="w-3.5 h-3.5" /> Add
              </button>
            </div>
          </div>

          {/* Footer Buttons */}
          <div className="flex items-center justify-end gap-2 pt-4 border-t border-slate-100">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-lg text-slate-600 hover:bg-slate-100 font-semibold transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white font-semibold shadow-xs transition-colors"
            >
              {editingTask ? 'Save Changes' : 'Create Task'}
            </button>
          </div>

        </form>

      </div>
    </div>
  );
};
