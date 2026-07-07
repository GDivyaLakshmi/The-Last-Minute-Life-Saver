export interface Task {
  id: string;
  user_id: string;
  title: string;
  description: string | null;
  deadline: string; // ISO timestamptz
  priority: number; // 1 to 5
  difficulty: number; // 1.0 to 3.0
  status: 'pending' | 'in_progress' | 'completed' | 'failed';
  snooze_count: number;
  escalation_level: number; // 0 to 3
  urgency_score: number;
  completed_at: string | null;
  created_at: string;
  updated_at: string;
}

export interface MicroStep {
  id: string;
  task_id: string;
  title: string;
  is_completed: boolean;
  order_index: number;
  created_at: string;
  updated_at: string;
}

export interface Database {
  public: {
    Tables: {
      tasks: {
        Row: Task;
        Insert: Omit<Task, 'id' | 'created_at' | 'updated_at' | 'snooze_count' | 'escalation_level' | 'urgency_score'> & Partial<Pick<Task, 'id' | 'created_at' | 'updated_at' | 'snooze_count' | 'escalation_level' | 'urgency_score'>>;
        Update: Partial<Task>;
      };
      micro_steps: {
        Row: MicroStep;
        Insert: Omit<MicroStep, 'id' | 'created_at' | 'updated_at' | 'is_completed'> & Partial<Pick<MicroStep, 'id' | 'created_at' | 'updated_at' | 'is_completed'>>;
        Update: Partial<MicroStep>;
      };
    };
  };
}
