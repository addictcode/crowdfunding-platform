import { CATEGORIES } from '../data/categories';

export default function Filters({ filters, onChange }) {
  function update(e) {
    const { name, value } = e.target;
    onChange((prev) => ({ ...prev, [name]: value }));
  }

  return (
    <div className="card filters">
      <input name="search" value={filters.search} onChange={update} placeholder="Поиск по названию" />
      <select name="category" value={filters.category} onChange={update}>
        <option value="all">Все категории</option>
        {Object.entries(CATEGORIES).map(([value, label]) => (
          <option key={value} value={value}>{label}</option>
        ))}
      </select>
      <select name="status" value={filters.status} onChange={update}>
        <option value="all">Любой статус</option>
        <option value="active">Идёт сбор</option>
        <option value="funded">Цель достигнута</option>
      </select>
      <select name="sort" value={filters.sort} onChange={update}>
        <option value="newest">Сначала новые</option>
        <option value="progress">По проценту сбора</option>
        <option value="goal">По сумме цели</option>
        <option value="title">По названию</option>
      </select>
    </div>
  );
}
