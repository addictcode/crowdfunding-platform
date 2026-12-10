'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    const now = new Date();

    const campaigns = await queryInterface.bulkInsert('Campaigns', [
      {
        title: 'Настольная игра "Эхо Забытых Земель"',
        description: 'Кооперативная настольная игра в жанре фэнтези с миниатюрами.',
        category: 'games',
        creator: 'Иван Петров',
        goalAmount: 500000,
        currentAmount: 128500,
        deadline: '2026-12-01',
        status: 'active',
        createdAt: now,
        updatedAt: now
      },
      {
        title: 'Умный увлажнитель воздуха EcoMist',
        description: 'Компактный увлажнитель с датчиком влажности и приложением.',
        category: 'tech',
        creator: 'ООО "ТехноСтарт"',
        goalAmount: 1000000,
        currentAmount: 954200,
        deadline: '2026-10-15',
        status: 'active',
        createdAt: now,
        updatedAt: now
      },
      {
        title: 'Документальный фильм "Голоса реки"',
        description: 'Съёмки документального фильма о жизни прибрежных посёлков.',
        category: 'film',
        creator: 'Студия "Открытый кадр"',
        goalAmount: 300000,
        currentAmount: 45000,
        deadline: '2027-02-28',
        status: 'active',
        createdAt: now,
        updatedAt: now
      }
    ], { returning: true });

    const [gameId, techId, filmId] = campaigns.map((c) => c.id);

    await queryInterface.bulkInsert('Rewards', [
      { title: 'Спасибо', description: 'Имя в титрах игры', minAmount: 300, campaignId: gameId, createdAt: now, updatedAt: now },
      { title: 'Копия игры', description: 'Одна копия базовой версии игры', minAmount: 2500, campaignId: gameId, createdAt: now, updatedAt: now },
      { title: 'Коллекционное издание', description: 'Игра + все дополнения + эксклюзивные миниатюры', minAmount: 6000, campaignId: gameId, createdAt: now, updatedAt: now },

      { title: 'Ранний доступ', description: 'Скидка 20% на первую партию', minAmount: 3500, campaignId: techId, createdAt: now, updatedAt: now },
      { title: 'Стандартный набор', description: 'Увлажнитель + сменный фильтр', minAmount: 5000, campaignId: techId, createdAt: now, updatedAt: now },

      { title: 'Благодарность в титрах', description: 'Ваше имя в финальных титрах фильма', minAmount: 500, campaignId: filmId, createdAt: now, updatedAt: now },
      { title: 'Цифровая копия', description: 'Доступ к фильму до официального релиза', minAmount: 1500, campaignId: filmId, createdAt: now, updatedAt: now }
    ]);
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.bulkDelete('Rewards', null, {});
    await queryInterface.bulkDelete('Campaigns', null, {});
  }
};
