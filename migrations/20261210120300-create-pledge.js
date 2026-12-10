'use strict';
/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('Pledges', {
      id: { allowNull: false, autoIncrement: true, primaryKey: true, type: Sequelize.INTEGER },
      amount: { allowNull: false, type: Sequelize.DECIMAL(12, 2) },
      comment: { type: Sequelize.STRING(300) },
      userId: {
        allowNull: false,
        type: Sequelize.INTEGER,
        references: { model: 'Users', key: 'id' },
        onUpdate: 'CASCADE',
        onDelete: 'CASCADE'
      },
      campaignId: {
        allowNull: false,
        type: Sequelize.INTEGER,
        references: { model: 'Campaigns', key: 'id' },
        onUpdate: 'CASCADE',
        onDelete: 'CASCADE'
      },
      rewardId: {
        allowNull: true,
        type: Sequelize.INTEGER,
        references: { model: 'Rewards', key: 'id' },
        onUpdate: 'CASCADE',
        onDelete: 'SET NULL'
      },
      createdAt: { allowNull: false, type: Sequelize.DATE },
      updatedAt: { allowNull: false, type: Sequelize.DATE }
    });
    await queryInterface.addIndex('Pledges', ['campaignId']);
    await queryInterface.addIndex('Pledges', ['userId']);
  },
  async down(queryInterface) {
    await queryInterface.dropTable('Pledges');
  }
};
