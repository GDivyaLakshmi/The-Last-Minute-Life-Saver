'use client';

import React, { useState } from 'react';
import { useTasks, Task } from '@/hooks/useTasks';
import TaskList from '@/components/dashboard/TaskList';
import TaskForm from '@/components/dashboard/TaskForm';
import FocusTimer from '@/components/dashboard/FocusTimer';
import { LayoutDashboard, LogOut, CheckCircle2, AlertCircle, Clock, BarChart4, Zap, ShieldAlert } from 'lucide-react';
import Link from 'next/link';
import { calculateUrgencyScore } from '@/services/taskPrioritizer';

export default function DashboardPage() {
  const { tasks, loading, addTask, updateTask, deleteTask } = useTasks();
  const [activeFocusTask, setActiveFocusTask] = useState<Task | null>(null);

  // Compute live dashboard statistics
  const activeTasks = tasks.filter(t => t.status === 'pending' || t.status === 'in_progress');
  const completedTasks = tasks.filter(t => t.status === 'completed');
  const failedTasks = tasks.filter(t => t.status === 'failed');

  const overdueTasksCount = activeTasks.filter(t => {
    return new Date(t.deadline).getTime() < Date.now();
  }).length;

  const handleCreateTask = (taskData: {
    title: string;
    description: string;
    priority: number;
    difficulty: number;
    deadline: string;
    status: 'pending';
  }) => {
    addTask(taskData);
  };

  const handleSnooze = (id: string, currentSnoozes: number) => {
    const task = tasks.find(t => t.id === id);
    if (!task) return;

    const isOverdue = new Date(task.deadline).getTime() < Date.now();
    if (isOverdue || task.snooze_count >= 3) {
      alert("Action blocked: Task is locked");
      return;
    }

    const newSnoozeCount = currentSnoozes + 1;
    const newDeadline = task.deadline;
    const newEscalationLevel = task.escalation_level;

    const updatedTaskForScore = {
      ...task,
      snooze_count: newSnoozeCount,
      deadline: newDeadline,
    };
    const newUrgencyScore = calculateUrgencyScore(updatedTaskForScore, new Date());

    updateTask(id, {
      snooze_count: newSnoozeCount,
      deadline: newDeadline,
      escalation_level: newEscalationLevel,
      urgency_score: newUrgencyScore,
    });
  };

  const handleComplete = (id: string) => {
    updateTask(id, { 
      status: 'completed', 
      completed_at: new Date().toISOString() 
    });
    if (activeFocusTask?.id === id) {
      setActiveFocusTask(null);
    }
  };

  const handleFail = (id: string) => {
    updateTask(id, { 
      status: 'failed', 
      completed_at: new Date().toISOString() 
    });
    if (activeFocusTask?.id === id) {
      setActiveFocusTask(null);
    }
  };

  return (
    <div className="flex min-h-screen bg-background">
      {/* Side Navigation */}
      <aside className="w-64 border-r border-border bg-card flex flex-col justify-between shrink-0 hidden md:flex">
        <div className="p-6">
          <Link href="/" className="flex items-center gap-2 mb-8">
            <span className="p-2 bg-primary rounded-lg text-primary-foreground shadow-lg shadow-primary/20">
              <Zap className="h-5 w-5" />
            </span>
            <span className="font-bold text-lg tracking-tight text-foreground">
              LifeSaver
            </span>
          </Link>
          <nav className="space-y-1.5">
            <Link 
              href="/dashboard" 
              className="flex items-center gap-3 px-3 py-2.5 rounded-lg bg-secondary text-primary font-medium text-sm transition-all"
            >
              <LayoutDashboard className="h-4 w-4" />
              Dashboard
            </Link>
          </nav>
        </div>
        <div className="p-6 border-t border-border">
          <Link 
            href="/"
            className="flex items-center gap-3 px-3 py-2.5 text-sm font-medium text-muted-foreground hover:text-foreground hover:bg-secondary/40 rounded-lg transition-colors w-full"
          >
            <LogOut className="h-4 w-4" />
            Sign Out
          </Link>
        </div>
      </aside>

      {/* Main Panel Content */}
      <main className="flex-1 p-6 md:p-10 overflow-y-auto">
        <header className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-10">
          <div>
            <h1 className="text-3xl font-bold tracking-tight text-foreground flex items-center gap-2">
              Commitment Board
            </h1>
            <p className="text-muted-foreground text-sm mt-1">
              Active planning room. Keep deadlines green or face penalties.
            </p>
          </div>
        </header>

        {/* Dynamic Statistics Bar */}
        <section className="grid grid-cols-1 sm:grid-cols-3 gap-6 mb-10">
          <div className="glass-panel p-6 rounded-xl border border-border flex items-center justify-between">
            <div>
              <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Overdue Alerts</p>
              <h4 className="text-3xl font-bold text-destructive mt-1">{overdueTasksCount}</h4>
            </div>
            <span className="p-3 rounded-lg bg-destructive/10 text-destructive">
              <ShieldAlert className="h-5 w-5" />
            </span>
          </div>
          <div className="glass-panel p-6 rounded-xl border border-border flex items-center justify-between">
            <div>
              <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Focused Queue</p>
              <h4 className="text-3xl font-bold text-accent mt-1">{activeTasks.length}</h4>
            </div>
            <span className="p-3 rounded-lg bg-accent/10 text-accent">
              <Clock className="h-5 w-5" />
            </span>
          </div>
          <div className="glass-panel p-6 rounded-xl border border-border flex items-center justify-between">
            <div>
              <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Accomplished Tasks</p>
              <h4 className="text-3xl font-bold text-emerald-400 mt-1">{completedTasks.length}</h4>
            </div>
            <span className="p-3 rounded-lg bg-emerald-500/10 text-emerald-400">
              <CheckCircle2 className="h-5 w-5" />
            </span>
          </div>
        </section>

        {/* Main Workspace Split layout */}
        {loading ? (
          <div className="flex justify-center items-center py-20">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Task list Column (Takes 2/3 of space on large screens) */}
            <div className="lg:col-span-2 space-y-6">
              <TaskList 
                tasks={tasks}
                onSelectFocus={setActiveFocusTask}
                onComplete={handleComplete}
                onSnooze={handleSnooze}
                onDelete={deleteTask}
              />
            </div>

            {/* Focus / Creation Panel Column (Takes 1/3 of space) */}
            <div className="space-y-6">
              {activeFocusTask ? (
                <div>
                  <h3 className="text-sm font-semibold uppercase tracking-wider text-muted-foreground mb-4">
                    Active Focus Chamber
                  </h3>
                  <FocusTimer 
                    task={activeFocusTask}
                    onComplete={handleComplete}
                    onFail={handleFail}
                    onCancel={() => setActiveFocusTask(null)}
                  />
                </div>
              ) : (
                <div>
                  <h3 className="text-sm font-semibold uppercase tracking-wider text-muted-foreground mb-4">
                    Commitment Scaffolder
                  </h3>
                  <TaskForm onSubmit={handleCreateTask} />
                </div>
              )}
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
