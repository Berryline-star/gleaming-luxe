const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const Booking = sequelize.define('Booking', {
    id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true
    },
    name: {
        type: DataTypes.STRING,
        allowNull: false
    },
    phone: {
        type: DataTypes.STRING,
        allowNull: false
    },
    email: {
        type: DataTypes.STRING,
        allowNull: true
    },
    service: {
        type: DataTypes.STRING,
        allowNull: false
    },
    date: {
        type: DataTypes.DATE,
        allowNull: false
    },
    message: {
        type: DataTypes.TEXT,
        allowNull: true
    },
    status: {
        type: DataTypes.STRING,
        defaultValue: 'pending'
    },
    paymentStatus: {
        type: DataTypes.STRING,
        defaultValue: 'pending'
    },
    amount: {
        type: DataTypes.DECIMAL(10, 2),
        defaultValue: 0
    },
    referenceNumber: {
        type: DataTypes.STRING,
        unique: true
    }
}, {
    timestamps: true,
    hooks: {
        beforeCreate: (booking) => {
            if (!booking.referenceNumber) {
                booking.referenceNumber = 'GL' + Date.now() + Math.floor(Math.random() * 1000);
            }
        }
    }
});

module.exports = Booking;
