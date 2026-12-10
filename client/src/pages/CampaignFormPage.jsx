import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router';
import { deleteReward, errorMessage, fetchCampaign, saveCampaign, saveReward } from '../api';
import { useAuth } from '../context/AuthContext';
import { CATEGORIES, STATUSES } from '../data/categories';

const EMPTY = { title: '', description: '', category: 'games', creator: '', goalAmount: '', deadline: '', status: 'active' };
const EMPTY_REWARD = { title: '', description: '', minAmount: '', stock: '' };

const rewardPayload = (r) => ({
  ...(r.id ? { id: r.id } : {}),
  title: r.title,
  description: r.description || null,
  minAmount: Number(r.minAmount),
  stock: r.stock === '' || r.stock === null ? null : Number(r.stock)
});

function RewardRow({ reward, onChange, onSave, onRemove, saved }) {
  const set = (field) => (e) => onChange({ ...reward, [field]: e.target.value });
  return (
    <div className="reward-row">
      <input placeholder="Название награды" value={reward.title} onChange={set('title')} />
      <input type="number" min="1" placeholder="От, BYN" value={reward.minAmount} onChange={set('minAmount')} />
      <input type="number" min="1" placeholder="Кол-во" value={reward.stock ?? ''} onChange={set('stock')} />
      <input className="wide" placeholder="Что получит спонсор" value={reward.description ?? ''} onChange={set('description')} />
      <div className="row-actions">
        {onSave && <button type="button" onClick={onSave}>{saved ? 'Сохранить' : 'Добавить'}</button>}
        <button type="button" className="danger" onClick={onRemove}>Удалить</button>
      </div>
    </div>
  );
}

export default function CampaignFormPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { canManage } = useAuth();
  const isEdit = Boolean(id);
  const [form, setForm] = useState(EMPTY);
  const [rewards, setRewards] = useState([]);
  const [errors, setErrors] = useState([]);
  const [info, setInfo] = useState('');
  const [isSaving, setIsSaving] = useState(false);
  const [forbidden, setForbidden] = useState(false);

  useEffect(() => {
    if (!isEdit) return;
    fetchCampaign(id).then((c) => {
      if (!canManage(c)) setForbidden(true);
      setForm({ ...EMPTY, ...c, creator: c.creator || '', deadline: c.deadline || '', goalAmount: String(c.goalAmount) });
      setRewards(c.rewards.map((r) => ({ ...r, minAmount: String(Number(r.minAmount)), stock: r.stock ?? '' })));
    }).catch((err) => setErrors([errorMessage(err)]));
  }, [id, isEdit, canManage]);

  const set = (field) => (e) => setForm({ ...form, [field]: e.target.value });

  function validate() {
    const list = [];
    if (!form.title.trim()) list.push('Укажите название проекта');
    if (!form.description.trim()) list.push('Добавьте описание');
    if (!(Number(form.goalAmount) > 0)) list.push('Цель сбора должна быть больше нуля');
    rewards.forEach((r, i) => {
      if (!r.title.trim() || !(Number(r.minAmount) > 0)) list.push(`Награда ${i + 1}: нужны название и сумма`);
    });
    return list;
  }

  async function handleSubmit(e) {
    e.preventDefault();
    const list = validate();
    setErrors(list);
    if (list.length) return;
    setIsSaving(true);
    try {
      const payload = {
        title: form.title.trim(),
        description: form.description.trim(),
        category: form.category,
        creator: form.creator.trim() || undefined,
        goalAmount: Number(form.goalAmount),
        deadline: form.deadline || null,
        ...(isEdit ? { status: form.status } : { rewards: rewards.map(rewardPayload) })
      };
      const saved = await saveCampaign(id, payload);
      navigate(`/campaigns/${saved.id}`);
    } catch (err) {
      setErrors([errorMessage(err)]);
    }
    setIsSaving(false);
  }

  async function persistReward(index) {
    try {
      const saved = await saveReward(id, rewardPayload(rewards[index]));
      setRewards(rewards.map((r, i) => (i === index ? { ...saved, minAmount: String(Number(saved.minAmount)), stock: saved.stock ?? '' } : r)));
      setInfo(`Награда «${saved.title}» сохранена`);
      setErrors([]);
    } catch (err) {
      setErrors([errorMessage(err)]);
    }
  }

  async function removeReward(index) {
    const reward = rewards[index];
    if (reward.id) {
      try {
        await deleteReward(reward.id);
      } catch (err) {
        setErrors([errorMessage(err)]);
        return;
      }
    }
    setRewards(rewards.filter((_, i) => i !== index));
  }

  if (forbidden) return <div className="alert error-box">Редактировать проект может только его автор или администратор.</div>;

  return (
    <form className="form-page" onSubmit={handleSubmit}>
      <Link to={isEdit ? `/campaigns/${id}` : '/'} className="back">← Назад</Link>
      <h1>{isEdit ? 'Редактирование проекта' : 'Новый проект'}</h1>

      <section className="card form-grid">
        <label className="span2">Название<input value={form.title} onChange={set('title')} maxLength={150} /></label>
        <label className="span2">Описание<textarea rows={5} value={form.description} onChange={set('description')} /></label>
        <label>Категория
          <select value={form.category} onChange={set('category')}>
            {Object.entries(CATEGORIES).map(([key, label]) => <option key={key} value={key}>{label}</option>)}
          </select>
        </label>
        <label>Автор или команда<input value={form.creator} onChange={set('creator')} placeholder="По умолчанию ваше имя" /></label>
        <label>Цель сбора, BYN<input type="number" min="1" value={form.goalAmount} onChange={set('goalAmount')} /></label>
        <label>Окончание сбора<input type="date" value={form.deadline} onChange={set('deadline')} /></label>
        {isEdit && (
          <label>Статус
            <select value={form.status} onChange={set('status')}>
              {Object.entries(STATUSES).map(([key, label]) => <option key={key} value={key}>{label}</option>)}
            </select>
          </label>
        )}
      </section>

      <section className="card">
        <div className="section-head">
          <h2>Награды для спонсоров</h2>
          <button type="button" onClick={() => setRewards([...rewards, { ...EMPTY_REWARD }])}>+ Добавить награду</button>
        </div>
        {rewards.length === 0 && <p className="muted">Добавьте хотя бы одну награду, чтобы мотивировать спонсоров.</p>}
        {rewards.map((r, i) => (
          <RewardRow
            key={r.id ?? `new-${i}`}
            reward={r}
            saved={Boolean(r.id)}
            onChange={(next) => setRewards(rewards.map((x, j) => (j === i ? next : x)))}
            onSave={isEdit ? () => persistReward(i) : null}
            onRemove={() => removeReward(i)}
          />
        ))}
        {info && <p className="ok">{info}</p>}
      </section>

      {errors.length > 0 && <ul className="error-list">{errors.map((e) => <li key={e}>{e}</li>)}</ul>}
      <div className="actions">
        <button className="primary large" disabled={isSaving}>{isSaving ? 'Сохраняем...' : isEdit ? 'Сохранить проект' : 'Опубликовать проект'}</button>
      </div>
    </form>
  );
}
