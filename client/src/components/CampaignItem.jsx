import { CATEGORIES } from '../data/categories';

export default function CampaignItem({ campaign, canEdit, canDelete, onEdit, onDelete, onChat }) {
  const percent = Math.min(100, Math.round((campaign.currentAmount / campaign.goalAmount) * 100));
  const funded = campaign.currentAmount >= campaign.goalAmount;

  return (
    <li className={`card item${campaign.pending ? ' pending' : ''}`}>
      <div className="item-head">
        <span className="tag">{CATEGORIES[campaign.category] || campaign.category}</span>
        {funded && <span className="tag done">Цель достигнута</span>}
        {campaign.pending
          ? <span className="tag sync">Сохранение...</span>
          : <span className="id">№ {campaign.id}</span>}
      </div>
      <h3>{campaign.title}</h3>
      {campaign.description && <p className="desc">{campaign.description}</p>}
      <div className="bar"><div style={{ width: `${percent}%` }} /></div>
      <p className="money">
        <b>{campaign.currentAmount.toLocaleString('ru-RU')}</b> из {campaign.goalAmount.toLocaleString('ru-RU')} BYN
        <span>{percent}%</span>
      </p>
      {(canEdit || canDelete || onChat) && (
        <div className="actions">
          {onChat && !campaign.pending && <button onClick={() => onChat(campaign)}>Обсуждение</button>}
          {canEdit && <button onClick={() => onEdit(campaign)} disabled={campaign.pending}>Изменить</button>}
          {canDelete && (
            <button className="danger" onClick={() => onDelete(campaign.id)} disabled={campaign.pending}>Удалить</button>
          )}
        </div>
      )}
    </li>
  );
}
