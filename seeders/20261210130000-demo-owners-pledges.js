'use strict';
const bcrypt = require('bcrypt');

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface) {
    const q = (sql, replacements) => queryInterface.sequelize.query(sql, { replacements, type: 'SELECT' });
    const now = new Date();
    const users = [
      { email: 'author@crowdfunding.by', name: 'Иван Петров', password: 'Author12345' },
      { email: 'backer@crowdfunding.by', name: 'Анна Смирнова', password: 'Backer12345' }
    ];
    for (const u of users) {
      await queryInterface.sequelize.query(
        `INSERT INTO "Users" (email, name, "passwordHash", role, "createdAt", "updatedAt")
         VALUES (:email, :name, :hash, 'user', :now, :now) ON CONFLICT (email) DO NOTHING`,
        { replacements: { ...u, hash: await bcrypt.hash(u.password, 10), now } }
      );
    }
    await queryInterface.sequelize.query(`UPDATE "Users" SET name = 'Администратор' WHERE email = 'admin@crowdfunding.by'`);

    const [author] = await q(`SELECT id FROM "Users" WHERE email = 'author@crowdfunding.by'`);
    const [backer] = await q(`SELECT id FROM "Users" WHERE email = 'backer@crowdfunding.by'`);

    await queryInterface.sequelize.query(
      `UPDATE "Campaigns" SET "ownerId" = :id WHERE "ownerId" IS NULL`, { replacements: { id: author.id } }
    );
    await queryInterface.sequelize.query(
      `UPDATE "Campaigns" SET deadline = '2027-03-31' WHERE deadline < CURRENT_DATE`
    );
    await queryInterface.sequelize.query(
      `UPDATE "Rewards" SET stock = 50 WHERE title = 'Коллекционное издание' AND stock IS NULL`
    );

    const created = await queryInterface.bulkInsert('Campaigns', [
      {
        title: 'Графический роман «Минск 2077»',
        description: 'Киберпанк-комикс о будущем Минска: 120 страниц, твёрдый переплёт и авторские иллюстрации.',
        category: 'art', creator: 'Анна Смирнова', goalAmount: 15000, currentAmount: 0,
        deadline: '2027-04-30', status: 'active', ownerId: backer.id, createdAt: now, updatedAt: now
      },
      {
        title: 'Дебютный альбом группы «Ветер»',
        description: 'Запись и сведение десяти песен на студии, выпуск альбома на виниле и в стримингах.',
        category: 'music', creator: 'Группа «Ветер»', goalAmount: 8000, currentAmount: 0,
        deadline: '2027-02-15', status: 'active', ownerId: author.id, createdAt: now, updatedAt: now
      }
    ], { returning: ['id'] });
    const [comicId, albumId] = created.map((c) => c.id);

    await queryInterface.bulkInsert('Rewards', [
      { title: 'Цифровая версия', description: 'PDF-версия комикса до выхода тиража', minAmount: 20, campaignId: comicId, createdAt: now, updatedAt: now },
      { title: 'Печатная книга', description: 'Экземпляр в твёрдом переплёте с автографом', minAmount: 60, stock: 100, campaignId: comicId, createdAt: now, updatedAt: now },
      { title: 'Камео в сюжете', description: 'Ваш портрет станет персонажем одной из глав', minAmount: 400, stock: 5, campaignId: comicId, createdAt: now, updatedAt: now },
      { title: 'Альбом в цифре', description: 'Ссылка на альбом за неделю до релиза', minAmount: 15, campaignId: albumId, createdAt: now, updatedAt: now },
      { title: 'Виниловая пластинка', description: 'Пластинка первого тиража с подписями группы', minAmount: 120, stock: 30, campaignId: albumId, createdAt: now, updatedAt: now }
    ]);

    const rewardId = async (campaignId, title) => (await q(
      `SELECT id FROM "Rewards" WHERE "campaignId" = :campaignId AND title = :title`, { campaignId, title }
    ))[0]?.id ?? null;
    const [game] = await q(`SELECT id FROM "Campaigns" WHERE title LIKE 'Настольная игра%' ORDER BY id LIMIT 1`);

    const pledges = [
      { userId: backer.id, campaignId: albumId, rewardId: await rewardId(albumId, 'Виниловая пластинка'), amount: 150, comment: 'Жду винил!' },
      { userId: author.id, campaignId: comicId, rewardId: await rewardId(comicId, 'Печатная книга'), amount: 60, comment: null }
    ];
    if (game) {
      pledges.push({ userId: backer.id, campaignId: game.id, rewardId: await rewardId(game.id, 'Копия игры'), amount: 2500, comment: 'Удачи с тиражом' });
    }
    await queryInterface.bulkInsert('Pledges', pledges.map((p) => ({ ...p, createdAt: now, updatedAt: now })));
    for (const p of pledges) {
      await queryInterface.sequelize.query(
        `UPDATE "Campaigns" SET "currentAmount" = "currentAmount" + :amount WHERE id = :campaignId`,
        { replacements: p }
      );
    }
  },

  async down(queryInterface) {
    await queryInterface.bulkDelete('Pledges', null, {});
    await queryInterface.bulkDelete('Campaigns', { title: ['Графический роман «Минск 2077»', 'Дебютный альбом группы «Ветер»'] });
    await queryInterface.bulkDelete('Users', { email: ['author@crowdfunding.by', 'backer@crowdfunding.by'] });
  }
};
