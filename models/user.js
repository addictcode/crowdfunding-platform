'use strict';
const { Model } = require('sequelize');

module.exports = (sequelize, DataTypes) => {
  class User extends Model {}

  User.init({
    email: {
      type: DataTypes.STRING,
      allowNull: false,
      unique: true,
      validate: { isEmail: { msg: 'Некорректный формат email' } }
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
