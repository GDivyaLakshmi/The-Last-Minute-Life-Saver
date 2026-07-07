import { supabaseServer } from '@/lib/supabaseServer';

export interface EscalationResult {
  taskId: string;
  title: string;
  previousLevel: number;
  newLevel: number;
  notifiedVia: 'none' | 'email_warning' | 'sms_annoyance' | 'ui_blocker_lock';
}

/**
 * Evaluates a single task's remaining time and assigns its escalation level.
 * 
 * Escalation Rules:
 * - Time Remaining > 12h: Level 0 (None)
 * - Time Remaining <= 12h: Level 1 (Warning - Soft Email)
 * - Time Remaining <= 3h: Level 2 (Annoying - Urgent SMS)
 * - Time Remaining <= 0: Level 3 (Critical - Screen Lock / Active Penalties)
 */
export function determineEscalationLevel(deadlineISO: string, now: Date = new Date()): number {
  const deadlineDate = new Date(deadlineISO);
  const diffMs = deadlineDate.getTime() - now.getTime();
  const hoursRemaining = diffMs / (1000 * 60 * 60);

  if (hoursRemaining <= 0) {
    return 3; // Overdue - Lock Screen
  }
  if (hoursRemaining <= 3) {
    return 2; // Annoying alert stage
  }
  if (hoursRemaining <= 12) {
    return 1; // Mild email reminder warning stage
  }
  return 0; // Safe
}

/**
 * Triggers mock system communication dispatches based on the escalation tier.
 */
export function dispatchNotification(title: string, level: number): EscalationResult['notifiedVia'] {
  switch (level) {
    case 1:
      console.log(`[DISPATCH WARNING EMAIL] "Soft warning: '${title}' has under 12 hours left before failure!"`);
      return 'email_warning';
    case 2:
      console.log(`[DISPATCH SMS ALERT] "URGENT WARNING: '${title}' has under 3 hours left! Take action now!"`);
      return 'sms_annoyance';
    case 3:
      console.log(`[LOCK OUT ALARM ACTIVE] "CRITICAL OVERDUE LOCK: '${title}' deadline has passed! Lock screen interface activated."`);
      return 'ui_blocker_lock';
    default:
      return 'none';
  }
}

/**
 * Queries active database tasks, recalculates escalation metrics, updates status rows in Supabase,
 * and executes dispatch triggers.
 */
export async function runEscalationSequence(): Promise<EscalationResult[]> {
  const results: EscalationResult[] = [];
  const now = new Date();

  try {
    // Fetch pending and in_progress tasks
    const { data: tasks, error } = await supabaseServer
      .from('tasks')
      .select('id, title, deadline, escalation_level, status')
      .in('status', ['pending', 'in_progress']);

    if (error) {
      throw error;
    }

    if (!tasks || tasks.length === 0) {
      return [];
    }

    for (const task of tasks) {
      const currentLevel = task.escalation_level;
      const targetLevel = determineEscalationLevel(task.deadline, now);

      // If escalation level has upgraded, update database and fire dispatch events
      if (targetLevel > currentLevel) {
        const { error: updateError } = await supabaseServer
          .from('tasks')
          .update({ escalation_level: targetLevel })
          .eq('id', task.id);

        if (updateError) {
          console.error(`Failed to update escalation level for task ${task.id}:`, updateError);
          continue;
        }

        const notifiedMethod = dispatchNotification(task.title, targetLevel);

        results.push({
          taskId: task.id,
          title: task.title,
          previousLevel: currentLevel,
          newLevel: targetLevel,
          notifiedVia: notifiedMethod,
        });
      }
    }
  } catch (err) {
    console.error('Escalation runner encountered an error:', err);
  }

  return results;
}
