export type TaskStatus = 'backlog' | 'todo' | 'in_progress' | 'review' | 'done';

export type Priority = 'low' | 'medium' | 'high' | 'urgent';

export type Category = 'Engineering' | 'Design' | 'Planning' | 'Marketing' | 'Operations' | 'Research';

export interface Subtask {
  id: string;
  title: string;
  completed: boolean;
}

export interface PlanTask {
  id: string;
  planId: string;
  title: string;
  description: string;
  status: TaskStatus;
  priority: Priority;
  category: Category;
  dueDate: string;
  estimatedHours: number;
  completedHours: number;
  assignee: {
    name: string;
    avatarColor: string;
  };
  subtasks: Subtask[];
  createdAt: string;
}

export interface Plan {
  id: string;
  name: string;
  description: string;
  category: string;
  targetDate: string;
  color: string;
  iconName: string;
}

export type ViewMode = 'board' | 'list' | 'timeline' | 'insights';
