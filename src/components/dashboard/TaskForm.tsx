'use client';

import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Calendar, AlertTriangle, ShieldCheck } from 'lucide-react';

interface TaskFormProps {
  onSubmit: (task: {
    title: string;
    description: string;
    priority: number;
    difficulty: number;
    deadline: string;
    status: 'pending';
  }) => void;
  onCancel?: () => void;
}

export default function TaskForm({ onSubmit, onCancel }: TaskFormProps) {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [priority, setPriority] = useState(3); // Default Medium
  const [difficulty, setDifficulty] = useState(1.5); // Default Medium
  const [deadlineDate, setDeadlineDate] = useState('');
  const [deadlineTime, setDeadlineTime] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title || !deadlineDate || !deadlineTime) return;

    const deadlineISO = new Date(`${deadlineDate}T${deadlineTime}`).toISOString();

    onSubmit({
      title,
      description,
      priority,
      difficulty,
      deadline: deadlineISO,
      status: 'pending',
    });

    // Reset Form
    setTitle('');
    setDescription('');
    setPriority(3);
    setDifficulty(1.5);
    setDeadlineDate('');
    setDeadlineTime('');
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6 glass-panel p-8 rounded-2xl border border-border shadow-xl">
      <div className="flex flex-col gap-1">
        <h3 className="text-xl font-bold tracking-tight text-foreground flex items-center gap-2">
          <Calendar className="h-5 w-5 text-primary" />
          Create Commitment
        </h3>
        <p className="text-xs text-muted-foreground">Define your task. Fail to execute, and the system escalates alerts.</p>
      </div>

      <div className="space-y-4">
        {/* Task Title */}
        <div>
          <label className="block text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-1.5">
            Commitment Title
          </label>
          <input
            type="text"
            required
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="w-full rounded-lg border border-border bg-secondary/50 px-4 py-2.5 text-foreground placeholder-zinc-500 focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary text-sm transition-all"
            placeholder="e.g. Finish Hackathon Project Presentation"
          />
        </div>

        {/* Description */}
        <div>
          <label className="block text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-1.5">
            Brief Notes (Optional)
          </label>
          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            rows={2}
            className="w-full rounded-lg border border-border bg-secondary/50 px-4 py-2.5 text-foreground placeholder-zinc-500 focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary text-sm transition-all"
            placeholder="Add context or notes..."
          />
        </div>

        {/* Deadline */}
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-1.5">
              Due Date
            </label>
            <input
              type="date"
              required
              value={deadlineDate}
              onChange={(e) => setDeadlineDate(e.target.value)}
              className="w-full rounded-lg border border-border bg-secondary/50 px-4 py-2.5 text-foreground placeholder-zinc-500 focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary text-sm transition-all"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-1.5">
              Due Time
            </label>
            <input
              type="time"
              required
              value={deadlineTime}
              onChange={(e) => setDeadlineTime(e.target.value)}
              className="w-full rounded-lg border border-border bg-secondary/50 px-4 py-2.5 text-foreground placeholder-zinc-500 focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary text-sm transition-all"
            />
          </div>
        </div>

        {/* Weighting Configs */}
        <div className="grid grid-cols-2 gap-4 pt-2">
          {/* Priority Select */}
          <div>
            <label className="block text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-1.5">
              Priority weight (1-5)
            </label>
            <select
              value={priority}
              onChange={(e) => setPriority(Number(e.target.value))}
              className="w-full rounded-lg border border-border bg-secondary px-3 py-2.5 text-foreground focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary text-sm transition-all"
            >
              <option value="1">1 (Trivial / Sizable buffer)</option>
              <option value="2">2 (Minor import)</option>
              <option value="3">3 (Standard weight)</option>
              <option value="4">4 (High stakes / Essential)</option>
              <option value="5">5 (Critical / Career Impact)</option>
            </select>
          </div>

          {/* Difficulty Select */}
          <div>
            <label className="block text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-1.5">
              Difficulty Multiplier
            </label>
            <select
              value={difficulty}
              onChange={(e) => setDifficulty(Number(e.target.value))}
              className="w-full rounded-lg border border-border bg-secondary px-3 py-2.5 text-foreground focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary text-sm transition-all"
            >
              <option value="1">1.0x (Simple Execution)</option>
              <option value="1.5">1.5x (Requires standard focus)</option>
              <option value="2">2.0x (Hard / Focus-heavy)</option>
              <option value="3">3.0x (Expert / Exhaustive load)</option>
            </select>
          </div>
        </div>
      </div>

      {/* Warning Box */}
      <div className="p-3 bg-accent/5 border border-accent/20 rounded-lg flex gap-3 text-xs text-accent">
        <AlertTriangle className="h-4.5 w-4.5 shrink-0 mt-0.5" />
        <div>
          <span className="font-semibold">Calculated Accountability Multipliers:</span> Snoozing this task increases its urgency score by 15% and speeds up automated email/SMS warning escalations.
        </div>
      </div>

      {/* Submits */}
      <div className="flex justify-end gap-3 pt-2">
        {onCancel && (
          <Button type="button" variant="outline" onClick={onCancel}>
            Cancel
          </Button>
        )}
        <Button type="submit" className="gap-2">
          <ShieldCheck className="h-4 w-4" />
          Lock Commitment
        </Button>
      </div>
    </form>
  );
}
