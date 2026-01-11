const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Discount = sequelize.define('Discount', {
    id: {
        type: DataTypes.INTEGER,
        autoIncrement: true,
        primaryKey: true,
    },
    productId: {
        type: DataTypes.INTEGER,
        allowNull: false,
    },
    percentage: {
        type: DataTypes.FLOAT,
        allowNull: false,
    },
    validFrom: {
        type: DataTypes.DATE,
        allowNull: false,
    },
    validTo: {
        type: DataTypes.DATE,
        allowNull: false,
    }
}, {
    timestamps: true,
});

module.exports = Discount;
