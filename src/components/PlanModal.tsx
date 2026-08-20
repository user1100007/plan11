import React, { useState } from 'react';
import { X, FolderPlus } from 'lucide-react';
import { Plan } from '../types';

interface PlanModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSavePlan: (plan: Plan) => void;
}

export const PlanModal: React.FC<PlanModalProps> = ({
  isOpen,
  onClose,
  onSavePlan,
}) => {
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState('Strategic Execution');
  const [targetDate, setTargetDate] = useState('');

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    const newPlan: Plan = {
      id: `plan-${Date.now()}`,
      name: name.trim(),
      description: description.trim() || 'Custom strategic execution initiative.',
      category: category.trim() || 'General',
      targetDate: targetDate || new Date(Date.now() + 30 * 86400000).toISOString().split('T')[0],
      color: '#3b82f6',
      iconName: 'Compass',
    };

    onSavePlan(newPlan);
    setName('');
    setDescription('');
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-xs">
      <div className="bg-white rounded-2xl max-w-md w-full border border-slate-200 shadow-xl overflow-hidden">
        
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100 bg-slate-50/50">
          <div className="flex items-center gap-2">
            <FolderPlus className="w-5 h-5 text-blue-600" />
            <h2 className="text-base font-bold text-slate-900">Create New Plan</h2>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4 text-xs">
          <div>
            <label className="block font-semibold text-slate-700 mb-1">
              Plan / Initiative Name <span className="text-rose-500">*</span>
            </label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Plan-2: Operations & Quality Sprint"
              className="w-full bg-slate-50 border border-slate-200 rounded-lg py-2 px-3 focus:bg-white focus:ring-1 focus:ring-blue-500 focus:outline-none text-xs text-slate-900"
            />
          </div>

          <div>
            <label className="block font-semibold text-slate-700 mb-1">Functional Focus / Category</label>
            <input
              type="text"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              placeholder="e.g. Strategic Execution, Education, Marketing"
              className="w-full bg-slate-50 border border-slate-200 rounded-lg py-2 px-3 focus:bg-white focus:ring-1 focus:ring-blue-500 focus:outline-none text-xs text-slate-900"
            />
          </div>

          <div>
            <label className="block font-semibold text-slate-700 mb-1">Target Completion Date</label>
            <input
              type="date"
              value={targetDate}
              onChange={(e) => setTargetDate(e.target.value)}
              className="w-full bg-slate-50 border border-slate-200 rounded-lg py-2 px-3 focus:bg-white focus:ring-1 focus:ring-blue-500 focus:outline-none text-xs text-slate-900"
            />
          </div>

          <div>
            <label className="block font-semibold text-slate-700 mb-1">Scope & Mission Description</label>
            <textarea
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Outline the core objective, success criteria, or roadmap vision..."
              className="w-full bg-slate-50 border border-slate-200 rounded-lg py-2 px-3 focus:bg-white focus:ring-1 focus:ring-blue-500 focus:outline-none text-xs text-slate-900 resize-none"
            />
          </div>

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
              Create Plan
            </button>
          </div>
        </form>

      </div>
    </div>
  );
};
