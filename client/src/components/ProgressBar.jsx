export default function ProgressBar({ current, goal }) {
  const percent = goal > 0 ? Math.round((current / goal) * 100) : 0;
  return (
    <div className="progress" role="progressbar" aria-valuenow={percent} aria-valuemin={0} aria-valuemax={100}>
      <div style={{ width: `${Math.min(percent, 100)}%` }} />
    </div>
  );
}

export const percentOf = (c) => (c.goalAmount > 0 ? Math.round((c.currentAmount / c.goalAmount) * 100) : 0);
export const money = (value) => `${Math.round(value).toLocaleString('ru-RU')} BYN`;

export function daysLeft(deadline) {
  if (!deadline) return null;
  const diff = Math.ceil((new Date(`${deadline}T23:59:59`) - new Date()) / 86400000);
  return diff;
}
