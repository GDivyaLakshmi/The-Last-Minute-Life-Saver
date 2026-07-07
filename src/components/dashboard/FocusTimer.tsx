'use client';

import React, { useState, useEffect, useRef } from 'react';
import { Button } from '@/components/ui/button';
import { Play, Pause, Square, AlertCircle, Sparkles, Heart, CheckSquare, Square as CheckboxEmpty, Lightbulb } from 'lucide-react';
import { Task } from '@/hooks/useTasks';
import { supabase } from '@/lib/supabase';
import { MicroStep } from '@/types/database.types';

interface FocusTimerProps {
  task: Task;
  onComplete: (id: string) => void;
  onFail: (id: string) => void;
  onCancel: () => void;
}

export default function FocusTimer({ task, onComplete, onFail, onCancel }: FocusTimerProps) {
  // AI Breakdown states
  const [microSteps, setMicroSteps] = useState<MicroStep[]>([]);
  const baseSeconds = microSteps.length > 0 ? microSteps.length * 15 * 60 : 25 * 60;

  const [timeLeft, setTimeLeft] = useState(baseSeconds);
  const [isActive, setIsActive] = useState(false);
  const [healthPoints, setHealthPoints] = useState(100);
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  // Keep timer duration synchronized with AI micro-steps if not active
  useEffect(() => {
    if (!isActive) {
      setTimeLeft(baseSeconds);
    }
  }, [microSteps, baseSeconds, isActive]);
  const [motivationalNudge, setMotivationalNudge] = useState<string>('');
  const [isGenerating, setIsGenerating] = useState(false);

  // Time remaining calculation for the actual deadline
  const [deadlineHrs, setDeadlineHrs] = useState(0);

  useEffect(() => {
    const calcDeadlineHours = () => {
      const remainingMs = new Date(task.deadline).getTime() - Date.now();
      setDeadlineHrs(Number((remainingMs / (1000 * 60 * 60)).toFixed(2)));
    };
    calcDeadlineHours();
    const interval = setInterval(calcDeadlineHours, 60000);
    return () => clearInterval(interval);
  }, [task.deadline]);

  // Load existing micro steps on mount
  useEffect(() => {
    async function fetchSteps() {
      try {
        const { data: { session }, error: sessionError } = await supabase.auth.getSession();
        if (sessionError) throw sessionError;
        if (!session) throw new Error('No authenticated session found.');

        const { data, error } = await supabase
          .from('micro_steps')
          .select('*')
          .eq('task_id', task.id)
          .order('order_index', { ascending: true });
        
        if (error) throw error;
        if (data) {
          setMicroSteps(data as MicroStep[]);
        }
      } catch (err: any) {
        console.error('Failed to load steps from Supabase:', err);
        alert(`Failed to load steps: ${err.message || 'Supabase unreachable.'}`);
      }
    }
    fetchSteps();
  }, [task.id]);

  // Focus Countdown logic
  useEffect(() => {
    if (isActive && timeLeft > 0) {
      timerRef.current = setTimeout(() => {
        setTimeLeft(prev => prev - 1);
        if (deadlineHrs <= 0) {
          const drainRate = 100 / (baseSeconds * task.difficulty);
          setHealthPoints(prev => Math.max(prev - drainRate, 0));
        }
      }, 1000);
    } else if (timeLeft === 0 && isActive) {
      setIsActive(false);
    }

    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, [isActive, timeLeft, deadlineHrs, baseSeconds, task.difficulty]);

  const toggleTimer = () => {
    setIsActive(!isActive);
  };

  const resetTimer = () => {
    setIsActive(false);
    setTimeLeft(baseSeconds);
  };

  const handleAbandon = () => {
    if (window.confirm('Abandoning focus will lock this task as FAILED and deduct health points. Are you sure?')) {
      setIsActive(false);
      onFail(task.id);
    }
  };

  const handleGenerateAI = async () => {
    setIsGenerating(true);
    try {
      const res = await fetch('/api/tasks/prioritize', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          taskId: task.id,
          title: task.title,
          description: task.description,
        }),
      });
      if (!res.ok) {
        const errData = await res.json();
        throw new Error(errData.message || 'Failed to query priority endpoint.');
      }
      const data = await res.json();
      if (data.success) {
        setMicroSteps(data.micro_steps);
        setMotivationalNudge(data.motivational_nudge);
      }
    } catch (err: any) {
      console.error('Failed to query OpenAI:', err);
      alert(`AI breakdown failed: ${err.message || 'Server error.'}`);
    } finally {
      setIsGenerating(false);
    }
  };

  const toggleStep = async (stepId: string, currentVal: boolean) => {
    const updated = microSteps.map(s => s.id === stepId ? { ...s, is_completed: !currentVal } : s);
    setMicroSteps(updated);

    try {
      const { error } = await supabase
        .from('micro_steps')
        .update({ is_completed: !currentVal })
        .eq('id', stepId);
      
      if (error) throw error;
    } catch (err: any) {
      console.error('Failed to update step state:', err);
      // Revert state
      setMicroSteps(microSteps);
      alert(`Failed to update step state: ${err.message || 'Supabase error.'}`);
    }
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const isOverdue = deadlineHrs <= 0;
  const isCritical = deadlineHrs > 0 && deadlineHrs < 2;

  return (
    <div className={`glass-panel p-6 rounded-2xl border-2 shadow-2xl transition-all duration-500 max-w-lg mx-auto ${
      isOverdue 
        ? 'border-destructive/50 bg-destructive/5' 
        : isCritical 
          ? 'border-accent/50 bg-accent/5' 
          : 'border-primary/20'
    }`}>
      {/* Urgency state headers */}
      <div className="flex justify-between items-center mb-6">
        <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold ${
          isOverdue 
            ? 'bg-destructive/20 text-destructive animate-pulse-slow' 
            : isCritical 
              ? 'bg-accent/20 text-accent animate-pulse-slow' 
              : 'bg-primary/20 text-primary'
        }`}>
          <AlertCircle className="h-3.5 w-3.5" />
          {isOverdue ? 'CRITICAL - PAST DUE' : isCritical ? 'URGENT COUNTDOWN' : 'FOCUS MODE'}
        </span>
        <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
          <Heart className="h-4 w-4 text-destructive fill-destructive" />
          <span>Health: <strong className="text-foreground">{Math.floor(healthPoints)}%</strong></span>
        </div>
      </div>

      {/* Task Details */}
      <div className="text-center mb-6">
        <h2 className="text-xl font-bold tracking-tight text-foreground">{task.title}</h2>
        
        {/* Deadline Clock details */}
        <div className="mt-3 inline-flex items-center gap-2 px-3 py-1 rounded-lg bg-secondary/80 text-xs font-semibold">
          <span>Deadline remaining:</span>
          <span className={isOverdue ? 'text-destructive' : 'text-accent'}>
            {isOverdue ? `${Math.abs(deadlineHrs)}h overdue` : `${deadlineHrs} hours`}
          </span>
        </div>
      </div>

      {/* Timer Circle */}
      <div className="flex justify-center items-center mb-6">
        <div className="w-40 h-40 rounded-full border-4 border-secondary flex flex-col justify-center items-center relative overflow-hidden">
          <div className={`absolute inset-0 opacity-10 bg-gradient-radial ${
            isOverdue ? 'from-destructive' : 'from-primary'
          }`} />
          <span className="text-3xl font-bold font-mono tracking-wider relative z-10">
            {formatTime(timeLeft)}
          </span>
          <span className="text-[10px] text-muted-foreground uppercase tracking-widest mt-0.5 relative z-10">
            {isActive ? 'Active' : 'Paused'}
          </span>
        </div>
      </div>

      {/* AI Coaching & Checklist Panel */}
      <div className="mb-6 border-t border-border pt-4">
        {microSteps.length === 0 ? (
          <Button
            onClick={handleGenerateAI}
            disabled={isGenerating}
            variant="secondary"
            className="w-full text-xs font-semibold py-2 bg-secondary hover:bg-secondary/80 gap-2 border border-border"
          >
            {isGenerating ? (
              <span className="animate-spin rounded-full h-4 w-4 border-b-2 border-primary"></span>
            ) : (
              <Sparkles className="h-4 w-4 text-primary" />
            )}
            {isGenerating ? 'Analyzing Task Stakes...' : 'Deconstruct Task with AI'}
          </Button>
        ) : (
          <div className="space-y-3">
            {motivationalNudge && (
              <div className="p-3 bg-primary/5 border border-primary/20 rounded-lg text-xs italic text-primary flex gap-2">
                <Lightbulb className="h-4.5 w-4.5 shrink-0 text-accent" />
                <span>"{motivationalNudge}"</span>
              </div>
            )}
            
            <div className="space-y-2">
              <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider">AI Execution Steps:</p>
              <div className="space-y-1.5 max-h-40 overflow-y-auto pr-1">
                {microSteps.map(step => (
                  <button
                    key={step.id}
                    onClick={() => toggleStep(step.id, step.is_completed)}
                    className="flex items-start gap-2.5 w-full text-left p-2 rounded hover:bg-secondary/40 transition-colors text-xs border border-transparent hover:border-border"
                  >
                    {step.is_completed ? (
                      <CheckSquare className="h-4.5 w-4.5 text-emerald-500 shrink-0 mt-0.5" />
                    ) : (
                      <CheckboxEmpty className="h-4.5 w-4.5 text-muted-foreground shrink-0 mt-0.5" />
                    )}
                    <span className={step.is_completed ? 'line-through text-muted-foreground' : 'text-foreground font-medium'}>
                      {step.title}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Action buttons */}
      <div className="space-y-3">
        <div className="flex gap-3">
          <Button 
            onClick={toggleTimer} 
            className="flex-1 py-2.5 font-semibold text-sm gap-2"
          >
            {isActive ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
            {isActive ? 'Pause' : 'Focus'}
          </Button>

          <Button 
            variant="outline" 
            onClick={resetTimer}
            disabled={timeLeft === baseSeconds}
          >
            <Square className="h-4 w-4" />
          </Button>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <Button 
            variant="secondary" 
            onClick={handleAbandon}
            className="text-destructive hover:bg-destructive/10 border-destructive/20 text-xs py-2"
          >
            Abandon
          </Button>

          <Button 
            onClick={() => onComplete(task.id)}
            className="bg-emerald-600 hover:bg-emerald-500 text-white gap-2 text-xs py-2"
          >
            <CheckSquare className="h-4 w-4" />
            Done
          </Button>
        </div>

        <button 
          onClick={onCancel}
          className="w-full text-center text-xs text-muted-foreground hover:text-foreground transition-colors pt-2"
        >
          Cancel Focus
        </button>
      </div>
    </div>
  );
}
