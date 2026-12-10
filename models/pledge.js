'use strict';
const { Model } = require('sequelize');

module.exports = (sequelize, DataTypes) => {
  class Pledge extends Model {
    static associate(models) {
      Pledge.belongsTo(models.User, { foreignKey: 'userId', as: 'backer' });
      Pledge.belongsTo(models.Campaign, { foreignKey: 'campaignId', as: 'campaign' });
      Pledge.belongsTo(models.Reward, { foreignKey: 'rewardId', as: 'reward' });
    }
  }
  Pledge.init({
    amount: {
      type: DataTypes.DECIMAL(12, 2),
      allowNull: false,
      validate: { min: { args: [1], msg: 'Сумма поддержки должна быть не меньше 1 BYN' } }
    },
    comment: { type: DataTypes.STRING(300) },
    userId: { type: DataTypes.INTEGER, allowNull: false },
    campaignId: { type: DataTypes.INTEGER, allowNull: false },
    rewardId: { type: DataTypes.INTEGER, allowNull: true }
  }, {
    sequelize,
    modelName: 'Pledge'
  });
  return Pledge;
};
