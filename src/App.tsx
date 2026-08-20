import React, { useState, useEffect } from 'react';
import { Plan, PlanTask, Priority, TaskStatus, ViewMode } from './types';
import { INITIAL_PLANS, INITIAL_TASKS } from './data/initialData';
import { Header } from './components/Header';
import { PlanSummaryBanner } from './components/PlanSummaryBanner';
import { KanbanBoard } from './components/KanbanBoard';
import { ListView } from './components/ListView';
import { TimelineView } from './components/TimelineView';
import { InsightsView } from './components/InsightsView';
import { TaskModal } from './components/TaskModal';
import { PlanModal } from './components/PlanModal';
import { CheckCircle2 } from 'lucide-react';

const STORAGE_KEYS = {
  PLANS: 'plan1_stored_plans_v1',
  TASKS: 'plan1_stored_tasks_v1',
  ACTIVE_PLAN: 'plan1_active_plan_id_v1',
};

export const App: React.FC = () => {
  // Plans State
  const [plans, setPlans] = useState<Plan[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.PLANS);
      return saved ? JSON.parse(saved) : INITIAL_PLANS;
    } catch {
      return INITIAL_PLANS;
    }
  });

  const [activePlanId, setActivePlanId] = useState<string>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.ACTIVE_PLAN);
      return saved || INITIAL_PLANS[0].id;
    } catch {
      return INITIAL_PLANS[0].id;
    }
  });

  // Tasks State
  const [tasks, setTasks] = useState<PlanTask[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.TASKS);
      return saved ? JSON.parse(saved) : INITIAL_TASKS;
    } catch {
      return INITIAL_TASKS;
    }
  });

  // UI state
  const [viewMode, setViewMode] = useState<ViewMode>('board');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedPriority, setSelectedPriority] = useState<Priority | 'all'>('all');
  const [selectedCategory, setSelectedCategory] = useState<string | 'all'>('all');

  // Modal States
  const [isTaskModalOpen, setIsTaskModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<PlanTask | null>(null);
  const [defaultTaskStatus, setDefaultTaskStatus] = useState<TaskStatus>('todo');
  const [isPlanModalOpen, setIsPlanModalOpen] = useState(false);

  // Toast notifications
  const [toastMessage, setToastMessage] = useState<{ text: string; type: 'success' | 'info' } | null>(null);

  const showToast = (text: string, type: 'success' | 'info' = 'success') => {
    setToastMessage({ text, type });
    setTimeout(() => {
      setToastMessage(null);
    }, 3000);
  };

  // Sync to LocalStorage
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.PLANS, JSON.stringify(plans));
    } catch (e) {
      console.warn('Failed to save plans to localStorage', e);
    }
  }, [plans]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.TASKS, JSON.stringify(tasks));
    } catch (e) {
      console.warn('Failed to save tasks to localStorage', e);
    }
  }, [tasks]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.ACTIVE_PLAN, activePlanId);
    } catch (e) {
      console.warn('Failed to save active plan to localStorage', e);
    }
  }, [activePlanId]);

  const activePlan = plans.find((p) => p.id === activePlanId) || plans[0] || INITIAL_PLANS[0];

  // Filter tasks for active plan & filters
  const planTasks = tasks.filter((t) => t.planId === activePlan.id);

  const filteredTasks = planTasks.filter((task) => {
    // Search query
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      const matchTitle = task.title.toLowerCase().includes(q);
      const matchDesc = task.description.toLowerCase().includes(q);
      const matchCategory = task.category.toLowerCase().includes(q);
      const matchAssignee = task.assignee.name.toLowerCase().includes(q);
      if (!matchTitle && !matchDesc && !matchCategory && !matchAssignee) return false;
    }

    // Priority filter
    if (selectedPriority !== 'all' && task.priority !== selectedPriority) {
      return false;
    }

    // Category filter
    if (selectedCategory !== 'all' && task.category !== selectedCategory) {
      return false;
    }

    return true;
  });

  // Task Handlers
  const handleSaveTask = (taskToSave: PlanTask) => {
    if (editingTask) {
      setTasks(tasks.map((t) => (t.id === taskToSave.id ? taskToSave : t)));
      showToast(`Updated task "${taskToSave.title}"`);
    } else {
      setTasks([taskToSave, ...tasks]);
      showToast(`Created task "${taskToSave.title}"`);
    }
    setEditingTask(null);
  };

  const handleUpdateTaskStatus = (taskId: string, newStatus: TaskStatus) => {
    setTasks(
      tasks.map((t) => (t.id === taskId ? { ...t, status: newStatus } : t))
    );
    const target = tasks.find((t) => t.id === taskId);
    if (target) {
      showToast(`Moved to ${newStatus.replace('_', ' ')}: "${target.title}"`, 'info');
    }
  };

  const handleDeleteTask = (taskId: string) => {
    const target = tasks.find((t) => t.id === taskId);
    setTasks(tasks.filter((t) => t.id !== taskId));
    if (target) {
      showToast(`Deleted "${target.title}"`, 'info');
    }
  };

  const handleToggleSubtask = (taskId: string, subtaskId: string) => {
    setTasks(
      tasks.map((t) => {
        if (t.id !== taskId) return t;
        const updatedSubtasks = t.subtasks.map((st) =>
          st.id === subtaskId ? { ...st, completed: !st.completed } : st
        );
        return { ...t, subtasks: updatedSubtasks };
      })
    );
  };

  const handleEditTask = (task: PlanTask) => {
    setEditingTask(task);
    setIsTaskModalOpen(true);
  };

  const handleQuickAddTask = (status: TaskStatus = 'todo') => {
    setEditingTask(null);
    setDefaultTaskStatus(status);
    setIsTaskModalOpen(true);
  };

  // Plan Handlers
  const handleSavePlan = (newPlan: Plan) => {
    setPlans([...plans, newPlan]);
    setActivePlanId(newPlan.id);
    showToast(`Created new plan "${newPlan.name}"`);
  };

  // Export / Import / Reset
  const handleExportData = () => {
    const data = {
      version: '1.0',
      exportedAt: new Date().toISOString(),
      plans,
      tasks,
    };
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `plan-1-export-${new Date().toISOString().split('T')[0]}.json`;
    a.click();
    URL.revokeObjectURL(url);
    showToast('Plan workspace exported to JSON');
  };

  const handleImportData = () => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = '.json';
    input.onchange = (e: any) => {
      const file = e.target.files?.[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = (event) => {
        try {
          const parsed = JSON.parse(event.target?.result as string);
          if (Array.isArray(parsed.plans) && Array.isArray(parsed.tasks)) {
            setPlans(parsed.plans);
            setTasks(parsed.tasks);
            if (parsed.plans.length > 0) {
              setActivePlanId(parsed.plans[0].id);
            }
            showToast('Plan workspace imported successfully!');
          } else {
            showToast('Invalid JSON structure', 'info');
          }
        } catch {
          showToast('Failed to parse JSON file', 'info');
        }
      };
      reader.readAsText(file);
    };
    input.click();
  };

  const handleResetSampleData = () => {
    setPlans(INITIAL_PLANS);
    setTasks(INITIAL_TASKS);
    setActivePlanId(INITIAL_PLANS[0].id);
    setSelectedPriority('all');
    setSelectedCategory('all');
    setSearchQuery('');
    showToast('Workspace reset to initial demo roadmap');
  };

  return (
    <div id="plan-1-app" className="min-h-screen bg-slate-50 flex flex-col selection:bg-blue-500 selection:text-white">
      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed bottom-5 right-5 z-50 flex items-center gap-2 px-4 py-2.5 rounded-xl bg-slate-900 text-white text-xs font-semibold shadow-lg border border-slate-700 animate-in fade-in slide-in-from-bottom-2 duration-200">
          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
          <span>{toastMessage.text}</span>
        </div>
      )}

      {/* Top Header */}
      <Header
        plans={plans}
        activePlan={activePlan}
        onSelectPlan={setActivePlanId}
        viewMode={viewMode}
        onChangeViewMode={setViewMode}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        onOpenNewTaskModal={() => handleQuickAddTask('todo')}
        onOpenNewPlanModal={() => setIsPlanModalOpen(true)}
      />

      {/* Main Content Area */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6">
        {/* Active Plan Overview & Quick Filters */}
        <PlanSummaryBanner
          plan={activePlan}
          tasks={filteredTasks}
          selectedPriority={selectedPriority}
          onSelectPriority={setSelectedPriority}
          selectedCategory={selectedCategory}
          onSelectCategory={setSelectedCategory}
          onExportData={handleExportData}
          onImportData={handleImportData}
          onResetSampleData={handleResetSampleData}
        />

        {/* View Layouts */}
        {viewMode === 'board' && (
          <KanbanBoard
            tasks={filteredTasks}
            onUpdateTaskStatus={handleUpdateTaskStatus}
            onEditTask={handleEditTask}
            onDeleteTask={handleDeleteTask}
            onToggleSubtask={handleToggleSubtask}
            onQuickAddTask={(status) => handleQuickAddTask(status)}
          />
        )}

        {viewMode === 'list' && (
          <ListView
            tasks={filteredTasks}
            onUpdateTaskStatus={handleUpdateTaskStatus}
            onEditTask={handleEditTask}
            onDeleteTask={handleDeleteTask}
            onQuickAddTask={() => handleQuickAddTask('todo')}
          />
        )}

        {viewMode === 'timeline' && (
          <TimelineView
            tasks={filteredTasks}
            onEditTask={handleEditTask}
            onUpdateTaskStatus={handleUpdateTaskStatus}
          />
        )}

        {viewMode === 'insights' && (
          <InsightsView
            plan={activePlan}
            tasks={planTasks}
          />
        )}
      </main>

      {/* Modals */}
      <TaskModal
        isOpen={isTaskModalOpen}
        onClose={() => setIsTaskModalOpen(false)}
        onSaveTask={handleSaveTask}
        editingTask={editingTask}
        plans={plans}
        activePlanId={activePlan.id}
        defaultStatus={defaultTaskStatus}
      />

      <PlanModal
        isOpen={isPlanModalOpen}
        onClose={() => setIsPlanModalOpen(false)}
        onSavePlan={handleSavePlan}
      />

      {/* Minimal Footer */}
      <footer className="border-t border-slate-200 bg-white py-4 mt-auto text-center text-xs text-slate-500">
        <div className="max-w-7xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-2">
          <span>Plan-1 Workspace &bull; Strategic Execution & Milestone Tracker</span>
          <span className="text-[11px] text-slate-400">All local changes persisted in real time</span>
        </div>
      </footer>
    </div>
  );
};
export default App;
