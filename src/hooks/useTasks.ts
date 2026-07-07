'use client';

import { useState, useEffect } from 'react';
import { supabase } from '@/lib/supabase';
import { prioritizeTasks } from '@/services/taskPrioritizer';
import { Task } from '@/types/database.types';

export type { Task };

export function useTasks() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Load tasks on mount
  useEffect(() => {
    async function loadTasks() {
      try {
        setLoading(true);
        setError(null);
        
        const { data: { session }, error: sessionError } = await supabase.auth.getSession();
        if (sessionError) throw sessionError;
        
        if (!session) {
          throw new Error('No authenticated session found. Please log in.');
        }

        const { data, error: dbError } = await supabase
          .from('tasks')
          .select('*')
          .order('created_at', { ascending: false });

        if (dbError) throw dbError;
        
        if (data) {
          // Apply priority sorting
          const typedTasks = data as Task[];
          setTasks(prioritizeTasks(typedTasks) as Task[]);
        }
      } catch (err: any) {
        console.error('Failed to load tasks:', err);
        setError(err.message || 'Failed to load tasks from database.');
      } finally {
        setLoading(false);
      }
    }

    loadTasks();
  }, []);

  // Add a task
  const addTask = async (taskData: Omit<Task, 'id' | 'snooze_count' | 'urgency_score' | 'escalation_level' | 'created_at' | 'updated_at' | 'user_id' | 'completed_at'>) => {
    try {
      setError(null);
      const { data: { user }, error: userError } = await supabase.auth.getUser();
      if (userError) throw userError;
      if (!user) throw new Error('No authenticated user found.');

      const { data, error: dbError } = await supabase
        .from('tasks')
        .insert([{ ...taskData, user_id: user.id }])
        .select()
        .single();

      if (dbError) throw dbError;
      if (data) {
        const updated = [data as Task, ...tasks];
        setTasks(prioritizeTasks(updated) as Task[]);
      }
    } catch (err: any) {
      console.error('Supabase insert failed:', err);
      setError(err.message || 'Failed to add task.');
      throw err;
    }
  };

  // Update a task
  const updateTask = async (id: string, updates: Partial<Task>) => {
    try {
      setError(null);
      const { error: dbError } = await supabase
        .from('tasks')
        .update(updates)
        .eq('id', id);

      if (dbError) throw dbError;
      
      const updated = tasks.map(t => (t.id === id ? { ...t, ...updates } : t));
      setTasks(prioritizeTasks(updated) as Task[]);
    } catch (err: any) {
      console.error('Supabase update failed:', err);
      setError(err.message || 'Failed to update task.');
      throw err;
    }
  };

  // Delete a task
  const deleteTask = async (id: string) => {
    try {
      setError(null);
      const { error: dbError } = await supabase
        .from('tasks')
        .delete()
        .eq('id', id);

      if (dbError) throw dbError;
      
      const filtered = tasks.filter(t => t.id !== id);
      setTasks(filtered);
    } catch (err: any) {
      console.error('Supabase delete failed:', err);
      setError(err.message || 'Failed to delete task.');
      throw err;
    }
  };

  // Recalculate priority ranking manually (useful when ticking time remaining)
  const refreshPriorities = () => {
    setTasks(prev => prioritizeTasks(prev) as Task[]);
  };

  return {
    tasks,
    loading,
    error,
    isUsingSupabase: true,
    addTask,
    updateTask,
    deleteTask,
    refreshPriorities,
  };
}

