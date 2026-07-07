export interface TaskToPrioritize {
  id: string;
  title: string;
  deadline: string; // ISO date string
  priority: number; // 1 to 5
  difficulty: number; // 1.0 to 3.0
  snooze_count: number;
}

export interface PrioritizedTask extends TaskToPrioritize {
  urgency_score: number;
}

/**
 * Calculates a deterministic priority/urgency score for a task.
 * 
 * Formula:
 * Urgency Score = (Priority * Difficulty) / max(HoursRemaining, 0.1) + OverduePenalty + SnoozePenalty
 * 
 * Overdue tasks use a denominator bounded at 0.1 and receive a flat overdue penalty boost
 * to make sure they remain at the absolute top of the user's queue.
 * Procrastination risk is modeled using snooze_count, which scales the score upwards.
 */
export function calculateUrgencyScore(task: TaskToPrioritize, now: Date = new Date()): number {
  const deadlineDate = new Date(task.deadline);
  const diffMs = deadlineDate.getTime() - now.getTime();
  const hoursRemaining = diffMs / (1000 * 60 * 60);

  // Clamp the hours remaining to a minimum of 0.1 to prevent division by zero or negative inversions
  const boundedHours = Math.max(hoursRemaining, 0.1);

  // Base formula: (Priority Weight * Difficulty Multiplier) / max(Time Remaining in Hours, 0.1)
  const baseUrgency = (task.priority * task.difficulty) / boundedHours;

  let score = baseUrgency;

  // Add flat overdue penalty if past due (Time Remaining <= 0)
  if (hoursRemaining <= 0) {
    score += 100; // Flat penalty to keep overdue tasks at the top
  }

  // Apply multiplier based on the Procrastination Risk (number of times snoozed)
  // e.g. 15% increase per snooze count
  const procrastinationMultiplier = 1 + task.snooze_count * 0.15;
  score = score * procrastinationMultiplier;

  return Number(score.toFixed(3));
}

/**
 * Ranks a list of tasks deterministically based on their urgency score.
 */
export function prioritizeTasks(tasks: TaskToPrioritize[], now: Date = new Date()): PrioritizedTask[] {
  return tasks
    .map(task => ({
      ...task,
      urgency_score: calculateUrgencyScore(task, now),
    }))
    .sort((a, b) => b.urgency_score - a.urgency_score);
}
