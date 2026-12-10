'use strict';
const { Model } = require('sequelize');

module.exports = (sequelize, DataTypes) => {
  class User extends Model {
    static associate(models) {
      User.hasMany(models.Campaign, { foreignKey: 'ownerId', as: 'campaigns' });
      User.hasMany(models.Pledge, { foreignKey: 'userId', as: 'pledges' });
    }
  }

  User.init({
    email: {
      type: DataTypes.STRING,
      allowNull: false,
      unique: true,
      validate: { isEmail: { msg: 'Некорректный формат email' } }
    },
    
    name: {
      type: DataTypes.STRING,
      allowNull: false,
      defaultValue: 'Пользователь',
      validate: { notEmpty: { msg: 'Имя не может быть пустым' } }
    },

    passwordHash: {
      type: DataTypes.STRING,
      allowNull: false
    },
    
    role: {
      type: DataTypes.STRING,
      allowNull: false,
      defaultValue: 'user',
      validate: { isIn: { args: [['user', 'admin']], msg: 'Роль должна быть user или admin' } }
    }
  }, {
    sequelize,
    modelName: 'User'
  });

  return User;
};
