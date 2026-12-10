require('dotenv').config({ quiet: true });

const mongoose = require('mongoose');
const connectDB = require('./db');
const Campaign = require('./models/Campaign');

const campaigns = [
  {
    title: 'Настольная игра «Эхо Забытых Земель»',
    description: 'Кооперативная настольная игра в жанре фэнтези с миниатюрами.',
    category: 'games',
    creator: { name: 'Иван Петров', city: 'Минск' },
    goalAmount: 500000,
    currentAmount: 128500,
    deadline: new Date('2026-12-01'),
    tags: ['настолки', 'фэнтези'],
    rewards: [
      { title: 'Спасибо', description: 'Имя в титрах игры', minAmount: 300 },
      { title: 'Копия игры', description: 'Одна копия базовой версии', minAmount: 2500 },
      { title: 'Коллекционное издание', description: 'Игра, дополнения и миниатюры', minAmount: 6000 }
    ]
  },
  {
    title: 'Умный увлажнитель воздуха EcoMist',
    description: 'Компактный увлажнитель с датчиком влажности и приложением.',
    category: 'tech',
    creator: { name: 'ООО «ТехноСтарт»', city: 'Гродно' },
    goalAmount: 1000000,
    currentAmount: 954200,
    deadline: new Date('2026-12-15'),
    tags: ['умный дом', 'эко'],
    rewards: [
      { title: 'Ранний доступ', description: 'Скидка 20% на первую партию', minAmount: 3500 },
      { title: 'Стандартный набор', description: 'Увлажнитель и сменный фильтр', minAmount: 5000 }
    ]
  },
  {
    title: 'Документальный фильм «Голоса реки»',
    description: 'Съёмки фильма о жизни прибрежных посёлков.',
    category: 'film',
    creator: { name: 'Студия «Открытый кадр»', city: 'Минск' },
    goalAmount: 300000,
    currentAmount: 45000,
    deadline: new Date('2027-02-28'),
    tags: ['документальное кино', 'эко'],
    rewards: [
      { title: 'Благодарность в титрах', description: 'Имя в финальных титрах', minAmount: 500 },
      { title: 'Цифровая копия', description: 'Доступ к фильму до релиза', minAmount: 1500 }
    ]
  }
];

connectDB(process.env.MONGO_URI)
  .then(async () => {
    await Campaign.deleteMany({});
    const created = await Campaign.insertMany(campaigns);
    console.log(`Добавлено проектов: ${created.length}, наград: ${created.reduce((n, c) => n + c.rewards.length, 0)}`);
  })
  .catch((err) => console.error('Ошибка заполнения:', err.message))
  .finally(() => mongoose.disconnect());
