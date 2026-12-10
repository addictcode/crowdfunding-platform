import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router';
import { deletePledge, errorMessage, fetchCampaigns, fetchPledges, updatePledge } from '../api';
import { useAuth } from '../context/AuthContext';
import CampaignCard from '../components/CampaignCard';
import Notice from '../components/Notice';
import { money } from '../components/ProgressBar';

function PledgeRow({ pledge, onChanged, onError, showBacker }) {
  const [editing, setEditing] = useState(false);
  const [amount, setAmount] = useState(String(Number(pledge.amount)));

  async function save() {
    try {
      await updatePledge(pledge.id, { amount: Number(amount), rewardId: pledge.rewardId });
      setEditing(false);
      onChanged('Сумма поддержки изменена');
    } catch (err) {
      onError(errorMessage(err));
    }
  }

  async function cancel() {
    if (!window.confirm('Отменить поддержку? Сумма будет вычтена из сбора.')) return;
    try {
      await deletePledge(pledge.id);
      onChanged('Поддержка отменена');
    } catch (err) {
      onError(errorMessage(err));
    }
  }

  return (
    <tr>
      <td><Link to={`/campaigns/${pledge.campaignId}`}>{pledge.campaign?.title}</Link></td>
      {showBacker && <td>{pledge.backer?.name}</td>}
      <td>{pledge.reward?.title || '—'}</td>
      <td>
        {editing
          ? <input className="inline-input" type="number" min="1" value={amount} onChange={(e) => setAmount(e.target.value)} />
          : money(pledge.amount)}
      </td>
      <td>{new Date(pledge.createdAt).toLocaleDateString('ru-RU')}</td>
      <td className="row-actions">
        {editing ? (
          <>
            <button onClick={save}>Сохранить</button>
            <button onClick={() => setEditing(false)}>Отмена</button>
          </>
        ) : (
          <>
            <button onClick={() => setEditing(true)}>Изменить</button>
            <button className="danger" onClick={cancel}>Отменить</button>
          </>
        )}
      </td>
    </tr>
  );
}

export default function ProfilePage() {
  const { user, isAdmin } = useAuth();
  const [tab, setTab] = useState('pledges');
  const [pledges, setPledges] = useState([]);
  const [campaigns, setCampaigns] = useState([]);
  const [notice, setNotice] = useState('');
  const showAll = isAdmin && tab === 'all';

  const load = useCallback(async () => {
    try {
      const [p, c] = await Promise.all([fetchPledges(showAll), fetchCampaigns({ owner: user.id })]);
      setPledges(p);
      setCampaigns(c);
    } catch (err) {
      setNotice(errorMessage(err));
    }
  }, [showAll, user.id]);

  useEffect(() => {
    load();
  }, [load]);

  const total = pledges.reduce((s, p) => s + Number(p.amount), 0);
  const handleChanged = (message) => {
    setNotice(message);
    load();
  };

  return (
    <>
      <Notice text={notice} onClose={() => setNotice('')} kind="info" />
      <section className="profile-head">
        <div>
          <h1>{user.name}</h1>
          <p className="muted">{user.email} · {isAdmin ? 'администратор' : 'пользователь'}</p>
        </div>
        <div className="stats compact">
          <div><b>{pledges.length}</b><span>{showAll ? 'поддержек всего' : 'моих поддержек'}</span></div>
          <div><b>{money(total)}</b><span>сумма</span></div>
          <div><b>{campaigns.length}</b><span>моих проектов</span></div>
        </div>
      </section>

      <div className="tabs">
        <button className={tab === 'pledges' ? 'active' : ''} onClick={() => setTab('pledges')}>Мои поддержки</button>
        <button className={tab === 'campaigns' ? 'active' : ''} onClick={() => setTab('campaigns')}>Мои проекты</button>
        {isAdmin && <button className={tab === 'all' ? 'active' : ''} onClick={() => setTab('all')}>Все поддержки</button>}
      </div>

      {tab === 'campaigns' ? (
        campaigns.length === 0
          ? <p className="empty">У вас пока нет проектов. <Link to="/campaigns/new">Создать проект</Link></p>
          : <ul className="grid">{campaigns.map((c) => <CampaignCard key={c.id} campaign={c} />)}</ul>
      ) : pledges.length === 0 ? (
        <p className="empty">Поддержек пока нет. <Link to="/">Выбрать проект</Link></p>
      ) : (
        <div className="card">
          <table className="table">
            <thead>
              <tr><th>Проект</th>{showAll && <th>Спонсор</th>}<th>Награда</th><th>Сумма</th><th>Дата</th><th /></tr>
            </thead>
            <tbody>
              {pledges.map((p) => (
                <PledgeRow key={p.id} pledge={p} showBacker={showAll} onChanged={handleChanged} onError={setNotice} />
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}
