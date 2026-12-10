import { Link } from 'react-router';
import { CATEGORIES, STATUSES } from '../data/categories';
import ProgressBar, { daysLeft, money, percentOf } from './ProgressBar';

export default function CampaignCard({ campaign }) {
  const days = daysLeft(campaign.deadline);
  return (
    <li className="card campaign-card">
      <Link to={`/campaigns/${campaign.id}`} className="cover" data-category={campaign.category}>
        <span className="cover-word" aria-hidden="true">{CATEGORIES[campaign.category] || 'Другое'}</span>
        <span className="cover-label">{CATEGORIES[campaign.category] || 'Другое'}</span>
        {campaign.status !== 'active' && <span className={`status-chip ${campaign.status}`}>{STATUSES[campaign.status]}</span>}
      </Link>
      <div className="card-body">
        <h3><Link to={`/campaigns/${campaign.id}`}>{campaign.title}</Link></h3>
        <p className="muted small">{campaign.creator || campaign.owner?.name}</p>
        <p className="desc">{campaign.description}</p>
        <ProgressBar current={campaign.currentAmount} goal={campaign.goalAmount} />
        <div className="figures">
          <span><b>{money(campaign.currentAmount)}</b> из {money(campaign.goalAmount)}</span>
          <span className="percent">{percentOf(campaign)}%</span>
        </div>
        <div className="meta">
          <span>{campaign.backersCount} спонс.</span>
          <span>{campaign.rewards?.length || 0} наград</span>
          <span>{days === null ? 'без срока' : days > 0 ? `${days} дн.` : 'срок истёк'}</span>
        </div>
      </div>
    </li>
  );
}
