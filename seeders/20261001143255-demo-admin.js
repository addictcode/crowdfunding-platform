'use strict';
const bcrypt = require('bcrypt');

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    const now = new Date();
    // Администратор создаётся сидом: через регистрацию роль admin получить нельзя
    const passwordHash = await bcrypt.hash('Admin12345', 10);

    await queryInterface.bulkInsert('Users', [
      {
        email: 'admin@crowdfunding.by',
        passwordHash,
        role: 'admin',
        createdAt: now,
        updatedAt: now
      }
    ]);
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.bulkDelete('Users', { email: 'admin@crowdfunding.by' }, {});
  }
};
