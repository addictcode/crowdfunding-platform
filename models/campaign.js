'use strict';
const { Model } = require('sequelize');

module.exports = (sequelize, DataTypes) => {
  class Campaign extends Model {
    static associate(models) {
      Campaign.hasMany(models.Reward, {
        foreignKey: 'campaignId',
        as: 'rewards',
        onDelete: 'CASCADE'
      });
      Campaign.hasMany(models.Pledge, { foreignKey: 'campaignId', as: 'pledges', onDelete: 'CASCADE' });
      Campaign.belongsTo(models.User, { foreignKey: 'ownerId', as: 'owner' });
    }
  }
  Campaign.init({
    title: {
      type: DataTypes.STRING,
      allowNull: false,
      validate: { notEmpty: { msg: 'Поле "title" не может быть пустым' } }
    },
    description: {
      type: DataTypes.TEXT,
      allowNull: false
    },
    category: {
      type: DataTypes.STRING,
      defaultValue: 'other'
    },
    creator: {
      type: DataTypes.STRING,
      defaultValue: 'Аноним'
    },
    goalAmount: {
      type: DataTypes.DECIMAL(12, 2),
      allowNull: false,
      validate: { min: { args: [0.01], msg: 'goalAmount должен быть больше 0' } }
    },
    currentAmount: {
      type: DataTypes.DECIMAL(12, 2),
      defaultValue: 0
    },
    deadline: {
      type: DataTypes.DATEONLY,
      allowNull: true
    },
    status: {
      type: DataTypes.STRING,
      defaultValue: 'active',
      validate: { isIn: { args: [['active', 'funded', 'closed']], msg: 'Статус должен быть active, funded или closed' } }
    },
    ownerId: {
      type: DataTypes.INTEGER,
      allowNull: true
    }
  }, {
    sequelize,
    modelName: 'Campaign'
  });
  return Campaign;
};
