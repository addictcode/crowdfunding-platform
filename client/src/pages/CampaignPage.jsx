import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router';
import { deleteCampaign, errorMessage, fetchCampaign, fetchCampaignPledges } from '../api';
import { useAuth } from '../context/AuthContext';
import { useChat } from '../hooks/useChat';
import CampaignChat from '../components/CampaignChat';
import Notice from '../components/Notice';
import PledgeForm from '../components/PledgeForm';
import ProgressBar, { daysLeft, money, percentOf } from '../components/ProgressBar';
import { CATEGORIES, STATUSES } from '../data/categories';

export default function CampaignPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user, canManage } = useAuth();
  const [campaign, setCampaign] = useState(null);
  const [backers, setBackers] = useState([]);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [rewardId, setRewardId] = useState(null);
  const chat = useChat(user, campaign ? campaign.id : null);

  const load = useCallback(async () => {
    try {
      const data = await fetchCampaign(id);
      setCampaign(data);
      setError('');
    } catch (err) {
      setError(errorMessage(err));
    }
  }, [id]);

  useEffect(() => {
    load();
  }, [load]);

  const manager = campaign && canManage(campaign);

  useEffect(() => {
    if (!manager) return;
    fetchCampaignPledges(campaign.id).then(setBackers).catch(() => setBackers([]));
  }, [manager, campaign]);

  async function handleDelete() {
    if (!window.confirm('Удалить проект вместе с наградами и поддержками?')) return;
    try {
      await deleteCampaign(campaign.id);
      navigate('/');
    } catch (err) {
      setNotice(errorMessage(err));
    }
  }

  function handleDone(message) {
    setNotice(message);
    load();
  }

  if (error) return <div className="alert error-box"><span>{error}</span><Link to="/">К проектам</Link></div>;
  if (!campaign) return <div className="loading"><div className="spinner" />Загружаем проект...</div>;

  const days = daysLeft(campaign.deadline);

  return (
    <>
      <Notice text={notice} onClose={() => setNotice('')} kind="info" />
      <Link to="/" className="back">← Все проекты</Link>

      <section className="campaign-head">
        <div className="cover big" data-category={campaign.category}>
          <span className="cover-word" aria-hidden="true">{CATEGORIES[campaign.category] || 'Другое'}</span>
        <span className="cover-label">{CATEGORIES[campaign.category] || 'Другое'}</span>
          <span className={`status-chip ${campaign.status}`}>{STATUSES[campaign.status]}</span>
        </div>
        <div className="card summary">
          <h1>{campaign.title}</h1>
          <p className="muted">Автор: {campaign.creator || campaign.owner?.name}</p>
          <ProgressBar current={campaign.currentAmount} goal={campaign.goalAmount} />
          <div className="summary-figures">
            <div><b>{money(campaign.currentAmount)}</b><span>собрано из {money(campaign.goalAmount)}</span></div>
            <div><b>{percentOf(campaign)}%</b><span>цели</span></div>
            <div><b>{campaign.backersCount}</b><span>поддержек</span></div>
            <div><b>{days === null ? '∞' : Math.max(days, 0)}</b><span>дней осталось</span></div>
          </div>
          {manager && (
            <div className="actions">
              <Link to={`/campaigns/${campaign.id}/edit`} className="button">Редактировать</Link>
              <button className="danger" onClick={handleDelete}>Удалить</button>
            </div>
          )}
        </div>
      </section>

      <section className="campaign-body">
        <div className="column">
          <article className="card">
            <h2>О проекте</h2>
            <p className="description">{campaign.description}</p>
          </article>

          <article className="card">
            <h2>Награды</h2>
            {campaign.rewards.length === 0 && <p className="muted">Автор пока не добавил награды.</p>}
            <ul className="rewards">
              {campaign.rewards.map((r) => (
                <li key={r.id} className={`reward${rewardId === r.id ? ' selected' : ''}${r.left === 0 ? ' sold' : ''}`}>
                  <div className="reward-top">
                    <b>{money(r.minAmount)}</b>
                    <span className="muted small">
                      {r.backersCount} выбрали{r.stock ? `, осталось ${r.left} из ${r.stock}` : ''}
                    </span>
                  </div>
                  <h3>{r.title}</h3>
                  {r.description && <p className="muted">{r.description}</p>}
                  {user && r.left !== 0 && campaign.status !== 'closed' && (
                    <button onClick={() => setRewardId(r.id)}>{rewardId === r.id ? 'Выбрано' : 'Выбрать'}</button>
                  )}
                </li>
              ))}
            </ul>
          </article>

          {manager && (
            <article className="card">
              <h2>Спонсоры</h2>
              {backers.length === 0 ? <p className="muted">Поддержек пока нет.</p> : (
                <table className="table">
                  <thead><tr><th>Спонсор</th><th>Награда</th><th>Сумма</th><th>Дата</th></tr></thead>
                  <tbody>
                    {backers.map((p) => (
                      <tr key={p.id}>
                        <td>{p.backer?.name}</td>
                        <td>{p.reward?.title || '—'}</td>
                        <td>{money(p.amount)}</td>
                        <td>{new Date(p.createdAt).toLocaleDateString('ru-RU')}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </article>
          )}
        </div>

        <aside className="column side">
          <PledgeForm campaign={campaign} rewardId={rewardId} onSelectReward={setRewardId} onDone={handleDone} />
          {user ? (
            <CampaignChat campaign={campaign} user={user} chat={chat} inline />
          ) : (
            <div className="card"><h2>Обсуждение</h2><p className="muted">Войдите, чтобы задать вопрос автору.</p></div>
          )}
        </aside>
      </section>
    </>
  );
}
