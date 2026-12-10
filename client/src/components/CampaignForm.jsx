import { useState } from 'react';
import { CATEGORIES } from '../data/categories';

const EMPTY = { title: '', description: '', category: 'tech', goalAmount: '', currentAmount: '' };

export default function CampaignForm({ editing, onSave, onCancel }) {
  const [form, setForm] = useState(() => editing
    ? { ...editing, goalAmount: String(editing.goalAmount), currentAmount: String(editing.currentAmount) }
    : EMPTY);
  const [error, setError] = useState('');

  function handleChange(e) {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  }

  function handleSubmit(e) {
    e.preventDefault();
    const goal = Number(form.goalAmount);
    const current = Number(form.currentAmount || 0);

    if (!form.title.trim()) return setError('Введите название проекта');
    if (!form.description.trim()) return setError('Введите краткое описание');
    if (!goal || goal <= 0) return setError('Цель сбора должна быть больше нуля');
    if (current < 0) return setError('Собранная сумма не может быть отрицательной');

    onSave({
      ...form,
      title: form.title.trim(),
      description: form.description.trim(),
      goalAmount: goal,
      currentAmount: current
    });
    setForm(EMPTY);
    setError('');
  }

  function handleKeyDown(e) {
    if (e.key === 'Escape' && editing) onCancel();
  }

  return (
    <form className="card form" onSubmit={handleSubmit} onKeyDown={handleKeyDown}>
      <h2>{editing ? 'Редактирование проекта' : 'Новый проект'}</h2>

      <label>
        Название
        <input name="title" value={form.title} onChange={handleChange}
               placeholder="Например, комикс о космосе" autoComplete="off" />
      </label>

      <label>
        Описание
        <input name="description" value={form.description} onChange={handleChange}
               placeholder="Коротко о том, на что идёт сбор" autoComplete="off" />
      </label>

      <div className="row">
        <label>
          Категория
          <select name="category" value={form.category} onChange={handleChange}>
            {Object.entries(CATEGORIES).map(([value, label]) => (
              <option key={value} value={value}>{label}</option>
            ))}
          </select>
        </label>
        <label>
          Цель, BYN
          <input name="goalAmount" type="number" min="1" value={form.goalAmount}
                 onChange={handleChange} placeholder="100000" />
        </label>
        <label>
          Собрано, BYN
          <input name="currentAmount" type="number" min="0" value={form.currentAmount}
                 onChange={handleChange} placeholder="0" />
        </label>
      </div>

      {error && <p className="error">{error}</p>}

      <div className="actions">
        <button type="submit" className="primary">{editing ? 'Сохранить' : 'Добавить'}</button>
        {editing && <button type="button" onClick={onCancel}>Отмена</button>}
        <span className="hint">Enter: {editing ? 'сохранить' : 'добавить'}{editing ? ', Esc: отмена' : ''}</span>
      </div>
    </form>
  );
}
