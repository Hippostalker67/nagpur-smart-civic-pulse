/**
 * Calculates a composite Smart Priority Score (0 - 150)
 * Factors:
 * - AI Severity Score (0 - 100)
 * - Urgency multiplier (CRITICAL: 1.5x, HIGH: 1.25x, MEDIUM: 1.0x, LOW: 0.75x)
 * - Recent duplicate reports bump up priority
 */
export function calculateSmartPriorityScore(
  severityScore: number,
  urgency: string,
  duplicateCount: number = 0
): number {
  let urgencyMultiplier = 1.0;

  switch (urgency.toUpperCase()) {
    case 'CRITICAL':
      urgencyMultiplier = 1.5;
      break;
    case 'HIGH':
      urgencyMultiplier = 1.25;
      break;
    case 'MEDIUM':
      urgencyMultiplier = 1.0;
      break;
    case 'LOW':
      urgencyMultiplier = 0.75;
      break;
  }

  const basePriority = Math.round(severityScore * urgencyMultiplier);
  const duplicateBump = Math.min(25, duplicateCount * 5); // +5 per duplicate up to +25

  return Math.min(150, Math.max(1, basePriority + duplicateBump));
}

/**
 * Returns color classes and labels for Urgency and Priority
 */
export function getUrgencyBadgeConfig(urgency: string) {
  switch (urgency.toUpperCase()) {
    case 'CRITICAL':
      return {
        label: 'CRITICAL',
        badgeClass: 'bg-red-100 text-red-700 border-red-300 dark:bg-red-950/60 dark:text-red-300 dark:border-red-800',
        dotClass: 'bg-red-500 animate-ping',
        solidClass: 'bg-red-600 text-white',
        borderClass: 'border-red-500',
      };
    case 'HIGH':
      return {
        label: 'HIGH',
        badgeClass: 'bg-amber-100 text-amber-800 border-amber-300 dark:bg-amber-950/60 dark:text-amber-300 dark:border-amber-800',
        dotClass: 'bg-amber-500',
        solidClass: 'bg-amber-600 text-white',
        borderClass: 'border-amber-500',
      };
    case 'MEDIUM':
      return {
        label: 'MEDIUM',
        badgeClass: 'bg-blue-100 text-blue-700 border-blue-300 dark:bg-blue-950/60 dark:text-blue-300 dark:border-blue-800',
        dotClass: 'bg-blue-500',
        solidClass: 'bg-blue-600 text-white',
        borderClass: 'border-blue-500',
      };
    case 'LOW':
    default:
      return {
        label: 'LOW',
        badgeClass: 'bg-emerald-100 text-emerald-700 border-emerald-300 dark:bg-emerald-950/60 dark:text-emerald-300 dark:border-emerald-800',
        dotClass: 'bg-emerald-500',
        solidClass: 'bg-emerald-600 text-white',
        borderClass: 'border-emerald-500',
      };
  }
}

export function getStatusBadgeConfig(status: string) {
  switch (status.toUpperCase()) {
    case 'SUBMITTED':
      return {
        label: 'Report Submitted',
        badgeClass: 'bg-slate-100 text-slate-700 border-slate-300 dark:bg-slate-800 dark:text-slate-300',
        color: 'slate',
        stepIndex: 0
      };
    case 'AI_ANALYZED':
      return {
        label: 'AI Analyzed',
        badgeClass: 'bg-cyan-100 text-cyan-800 border-cyan-300 dark:bg-cyan-950/60 dark:text-cyan-300',
        color: 'cyan',
        stepIndex: 1
      };
    case 'ASSIGNED':
      return {
        label: 'Assigned to Dept',
        badgeClass: 'bg-indigo-100 text-indigo-800 border-indigo-300 dark:bg-indigo-950/60 dark:text-indigo-300',
        color: 'indigo',
        stepIndex: 2
      };
    case 'IN_PROGRESS':
      return {
        label: 'Work in Progress',
        badgeClass: 'bg-amber-100 text-amber-800 border-amber-300 dark:bg-amber-950/60 dark:text-amber-300',
        color: 'amber',
        stepIndex: 3
      };
    case 'RESOLVED':
      return {
        label: 'Resolved',
        badgeClass: 'bg-emerald-100 text-emerald-800 border-emerald-300 dark:bg-emerald-950/60 dark:text-emerald-300',
        color: 'emerald',
        stepIndex: 4
      };
    case 'REJECTED':
      return {
        label: 'Closed / Rejected',
        badgeClass: 'bg-rose-100 text-rose-800 border-rose-300 dark:bg-rose-950/60 dark:text-rose-300',
        color: 'rose',
        stepIndex: 4
      };
    default:
      return {
        label: status,
        badgeClass: 'bg-gray-100 text-gray-700 border-gray-300',
        color: 'gray',
        stepIndex: 0
      };
  }
}
