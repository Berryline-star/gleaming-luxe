const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const Payment = sequelize.define('Payment', {
    id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true
    },
    bookingId: {
        type: DataTypes.INTEGER,
        allowNull: false
    },
    phoneNumber: {
        type: DataTypes.STRING,
        allowNull: false
    },
    amount: {
        type: DataTypes.DECIMAL(10, 2),
        allowNull: false
    },
    checkoutRequestId: {
        type: DataTypes.STRING,
        unique: true
    },
    merchantRequestId: {
        type: DataTypes.STRING
    },
    mpesaReceiptNumber: {
        type: DataTypes.STRING,
        unique: true,
        allowNull: true
    },
    transactionDate: {
        type: DataTypes.DATE,
        allowNull: true
    },
    status: {
        type: DataTypes.STRING,
        defaultValue: 'pending'
    },
    resultCode: {
        type: DataTypes.STRING,
        allowNull: true
    },
    resultDesc: {
        type: DataTypes.TEXT,
        allowNull: true
    }
}, {
    timestamps: true
});

module.exports = Payment;