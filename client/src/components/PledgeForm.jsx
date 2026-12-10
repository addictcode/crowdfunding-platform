import { useState } from 'react';
import { Link } from 'react-router';
import { createPledge, errorMessage } from '../api';
import { useAuth } from '../context/AuthContext';
import { money } from './ProgressBar';

export default function PledgeForm({ campaign, rewardId, onSelectReward, onDone }) {
  const { user } = useAuth();
  const reward = campaign.rewards.find((r) => r.id === rewardId) || null;
  const [amount, setAmount] = useState('');
  const [comment, setComment] = useState('');
  const [error, setError] = useState('');
  const [isSending, setIsSending] = useState(false);

  if (!user) {
    return (
      <div className="card pledge-box">
        <h2>Поддержать проект</h2>
        <p className="muted">Чтобы поддержать проект и получить награду, войдите в аккаунт.</p>
        <Link to="/login" state={{ from: `/campaigns/${campaign.id}` }} className="button primary">Войти</Link>
      </div>
    );
  }
  if (campaign.status === 'closed') {
    return <div className="card pledge-box"><h2>Сбор закрыт</h2><p className="muted">Автор завершил сбор средств.</p></div>;
  }

  const minimum = reward ? Number(reward.minAmount) : 1;
  const value = amount === '' ? minimum : Number(amount);

  async function handleSubmit(e) {
    e.preventDefault();
    if (!(value >= minimum)) {
      setError(`Минимальная сумма ${money(minimum)}`);
      return;
    }
    setIsSending(true);
    setError('');
    try {
      await createPledge(campaign.id, { amount: value, rewardId: reward?.id ?? null, comment: comment.trim() || null });
      setAmount('');
      setComment('');
      onDone(`Спасибо! Вы поддержали проект на ${money(value)}`);
    } catch (err) {
      setError(errorMessage(err));
    }
    setIsSending(false);
  }

  return (
    <form className="card pledge-box" onSubmit={handleSubmit}>
      <h2>Поддержать проект</h2>
      <label>
        Награда
        <select value={reward?.id ?? ''} onChange={(e) => onSelectReward(e.target.value ? Number(e.target.value) : null)}>
          <option value="">Без награды, просто поддержать</option>
          {campaign.rewards.map((r) => (
            <option key={r.id} value={r.id} disabled={r.left === 0}>
              {r.title}, от {money(r.minAmount)}{r.left === 0 ? ' (закончилась)' : ''}
            </option>
          ))}
        </select>
      </label>
      <label>
        Сумма, BYN
        <input type="number" step="1" placeholder={String(minimum)} value={amount} onChange={(e) => setAmount(e.target.value)} />
      </label>
      <label>
        Комментарий автору
        <input maxLength={300} placeholder="Необязательно" value={comment} onChange={(e) => setComment(e.target.value)} />
      </label>
      {error && <p className="error">{error}</p>}
      <button className="primary" disabled={isSending}>{isSending ? 'Отправляем...' : `Поддержать на ${money(value || 0)}`}</button>
    </form>
  );
}
