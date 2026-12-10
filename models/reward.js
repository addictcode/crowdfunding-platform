'use strict';
const { Model } = require('sequelize');

module.exports = (sequelize, DataTypes) => {
  class Reward extends Model {
    static associate(models) {
      Reward.belongsTo(models.Campaign, {
        foreignKey: 'campaignId',
        as: 'campaign'
      });
      Reward.hasMany(models.Pledge, { foreignKey: 'rewardId', as: 'pledges' });
    }
  }
  Reward.init({
    title: {
      type: DataTypes.STRING,
      allowNull: false,
      validate: { notEmpty: { msg: 'Поле "title" не может быть пустым' } }
    },
    description: {
      type: DataTypes.TEXT
    },
    minAmount: {
      type: DataTypes.DECIMAL(12, 2),
      allowNull: false,
      validate: { min: { args: [0.01], msg: 'minAmount должен быть больше 0' } }
    },
    stock: {
      type: DataTypes.INTEGER,
      allowNull: true,
      validate: { min: { args: [1], msg: 'Количество наград должно быть не меньше 1' } }
    },
    campaignId: {
      type: DataTypes.INTEGER,
      allowNull: false
    }
  }, {
    sequelize,
    modelName: 'Reward'
  });
  return Reward;
};
