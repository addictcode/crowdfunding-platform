const money = (n) => n.toLocaleString('ru-RU');

export default function Stats({ campaigns }) {
  const funded = campaigns.filter((c) => c.currentAmount >= c.goalAmount).length;
  const raised = campaigns.reduce((sum, c) => sum + c.currentAmount, 0);
  const goal = campaigns.reduce((sum, c) => sum + c.goalAmount, 0);

  return (
    <div className="stats">
      <div><b>{campaigns.length}</b><span>проектов</span></div>
      <div><b>{campaigns.length - funded}</b><span>идёт сбор</span></div>
      <div><b>{funded}</b><span>цель достигнута</span></div>
      <div><b>{money(raised)}</b><span>собрано из {money(goal)} BYN</span></div>
    </div>
  );
}
