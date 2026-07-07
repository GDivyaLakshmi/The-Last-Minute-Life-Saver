'use client';

import React from 'react';
import { Button } from '@/components/ui/button';
import { Task } from '@/hooks/useTasks';
import { AlertCircle, Clock, Trash2, CheckCircle2, AlertTriangle, ShieldCheck } from 'lucide-react';

interface TaskListProps {
  tasks: Task[];
  onSelectFocus: (task: Task) => void;
  onComplete: (id: string) => void;
  onSnooze: (id: string, currentSnoozes: number) => void;
  onDelete: (id: string) => void;
}

export default function TaskList({ tasks, onSelectFocus, onComplete, onSnooze, onDelete }: TaskListProps) {
  
  const getPriorityLabel = (priority: number) => {
    switch (priority) {
      case 5: return 'CRITICAL';
      case 4: return 'HIGH';
      case 3: return 'MEDIUM';
      case 2: return 'LOW';
      default: return 'TRIVIAL';
    }
  };

  const getDifficultyLabel = (difficulty: number) => {
    if (difficulty >= 3.0) return 'Expert';
    if (difficulty >= 2.0) return 'Hard';
    if (difficulty >= 1.5) return 'Medium';
    return 'Easy';
  };

  const formatDeadline = (deadlineISO: string) => {
    const date = new Date(deadlineISO);
    return date.toLocaleString([], { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' });
  };

  const activeTasks = tasks.filter(t => t.status === 'pending' || t.status === 'in_progress');
  const completedTasks = tasks.filter(t => t.status === 'completed' || t.status === 'failed');

  return (
    <div className="space-y-8">
      {/* Active Tasks Queue */}
      <div className="space-y-4">
        <h3 className="text-lg font-bold tracking-tight text-foreground flex items-center gap-2">
          <Clock className="h-5 w-5 text-accent" />
          Urgent Action Queue ({activeTasks.length})
        </h3>
        
        {activeTasks.length === 0 ? (
          <div className="glass-panel p-8 text-center rounded-xl border border-dashed border-border text-muted-foreground text-sm">
            No active commitments! Time to lock in a new goal.
          </div>
        ) : (
          <div className="grid gap-4">
            {activeTasks.map((task) => {
              const isOverdue = new Date(task.deadline).getTime() < Date.now();
              const isMaxSnoozed = task.snooze_count >= 3;
              const isSnoozeDisabled = isOverdue || isMaxSnoozed;
              return (
                <div 
                  key={task.id}
                  className={`glass-panel p-5 rounded-xl border transition-all duration-300 flex flex-col md:flex-row md:items-center justify-between gap-4 ${
                    isOverdue 
                      ? 'border-destructive/30 hover:border-destructive/60 bg-destructive/5' 
                      : 'border-border hover:border-primary/30'
                  }`}
                >
                  <div className="space-y-2">
                    <div className="flex flex-wrap items-center gap-2">
                      {isOverdue && (
                        <span className="px-2 py-0.5 text-[10px] font-black bg-destructive/20 text-destructive border border-destructive/30 rounded-full flex items-center gap-1 animate-pulse-slow">
                          <AlertTriangle className="h-3 w-3" />
                          OVERDUE
                        </span>
                      )}
                      <span className={`px-2 py-0.5 text-[10px] font-bold rounded-full ${
                        task.priority === 5 
                          ? 'bg-destructive/10 text-destructive border border-destructive/20' 
                          : task.priority === 4 
                            ? 'bg-accent/10 text-accent border border-accent/20' 
                            : 'bg-primary/10 text-primary border border-primary/20'
                      }`}>
                        {getPriorityLabel(task.priority)}
                      </span>
                      <span className="px-2 py-0.5 text-[10px] font-semibold bg-secondary text-muted-foreground rounded-full">
                        {getDifficultyLabel(task.difficulty)} ({task.difficulty}x)
                      </span>
                      {task.snooze_count > 0 && (
                        <span className="px-2 py-0.5 text-[10px] font-semibold bg-amber-500/10 text-amber-500 border border-amber-500/20 rounded-full">
                          Snoozed {task.snooze_count}x
                        </span>
                      )}
                    </div>

                    <h4 className="font-bold text-base text-foreground tracking-tight">{task.title}</h4>
                    {task.description && (
                      <p className="text-xs text-muted-foreground max-w-xl leading-relaxed">{task.description}</p>
                    )}

                    <div className="flex items-center gap-4 text-xs text-muted-foreground pt-1">
                      <span className="flex items-center gap-1">
                        <Clock className="h-3.5 w-3.5" />
                        Deadline: {formatDeadline(task.deadline)}
                      </span>
                      <span className="font-semibold text-accent">
                        Urgency Score: {task.urgency_score}
                      </span>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 shrink-0 self-end md:self-center">
                    <Button 
                      size="sm" 
                      variant="secondary"
                      disabled={isSnoozeDisabled}
                      onClick={() => onSnooze(task.id, task.snooze_count)}
                      className={`text-xs ${
                        isSnoozeDisabled 
                          ? 'opacity-35 bg-zinc-900 text-zinc-500 border-zinc-800/50 cursor-not-allowed' 
                          : ''
                      }`}
                    >
                      {isSnoozeDisabled ? 'Locked' : 'Snooze'}
                    </Button>
                    <Button 
                      size="sm" 
                      onClick={() => onSelectFocus(task)}
                      className="text-xs font-semibold"
                    >
                      Focus
                    </Button>
                    <Button 
                      size="sm" 
                      variant="outline"
                      onClick={() => onComplete(task.id)}
                      className="border-emerald-500/30 hover:bg-emerald-500/10 hover:text-emerald-400 text-xs"
                    >
                      Done
                    </Button>
                    <Button 
                      size="sm" 
                      variant="outline"
                      onClick={() => onDelete(task.id)}
                      className="border-destructive/20 hover:bg-destructive/10 hover:text-destructive p-2"
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* History Log */}
      {completedTasks.length > 0 && (
        <div className="space-y-4 pt-6 border-t border-border">
          <h3 className="text-sm font-semibold uppercase tracking-wider text-muted-foreground">
            Accountability History Log ({completedTasks.length})
          </h3>
          <div className="grid gap-2">
            {completedTasks.map((task) => (
              <div 
                key={task.id}
                className="glass-panel px-4 py-3 rounded-lg border border-border flex items-center justify-between gap-4 text-xs opacity-65 hover:opacity-100 transition-opacity"
              >
                <div className="flex items-center gap-3">
                  {task.status === 'completed' ? (
                    <CheckCircle2 className="h-4.5 w-4.5 text-emerald-500" />
                  ) : (
                    <AlertCircle className="h-4.5 w-4.5 text-destructive" />
                  )}
                  <div>
                    <span className={`font-semibold ${task.status === 'completed' ? 'text-foreground' : 'text-destructive line-through'}`}>
                      {task.title}
                    </span>
                    <span className="text-muted-foreground block text-[10px]">
                      {task.status === 'completed' ? 'Successfully saved' : 'Deadline failed to secure'}
                    </span>
                  </div>
                </div>
                
                <div className="flex items-center gap-3 shrink-0">
                  <span className="font-semibold text-muted-foreground">Score: {task.urgency_score}</span>
                  <Button 
                    size="sm" 
                    variant="outline" 
                    onClick={() => onDelete(task.id)}
                    className="border-transparent hover:bg-secondary hover:text-destructive p-1.5"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
