const Booking = require('../models/Booking');
const { sendBookingNotification } = require('../utils/emailService');

const SERVICE_PRICES = {
    'deep-cleaning': 800,
    'carpet-vacuum': 600,
    'car-detailing': 2800,
    'mattress-cleaning': 950,
    'sofa-cleaning': 800,
    'other': 1000
};

exports.createBooking = async (req, res) => {
    try {
        const { name, phone, email, service, date, message } = req.body;
        const amount = SERVICE_PRICES[service] || 1000;

        const booking = await Booking.create({
            name,
            phone,
            email,
            service,
            date,
            message,
            amount
        });

        sendBookingNotification(booking).catch(err => {
            console.error('Email notification failed:', err);
        });

        res.status(201).json({
            success: true,
            message: 'Booking created successfully',
            booking: {
                id: booking.id,
                referenceNumber: booking.referenceNumber,
                name: booking.name,
                phone: booking.phone,
                service: booking.service,
                date: booking.date,
                amount: booking.amount,
                status: booking.status
            }
        });
    } catch (error) {
        console.error('Create booking error:', error);
        res.status(500).json({
            success: false,
            message: 'Error creating booking',
            error: error.message
        });
    }
};

exports.getAllBookings = async (req, res) => {
    try {
        const bookings = await Booking.findAll({
            order: [['createdAt', 'DESC']],
            limit: 50
        });

        res.json({
            success: true,
            count: bookings.length,
            bookings
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error fetching bookings',
            error: error.message
        });
    }
};

exports.getBooking = async (req, res) => {
    try {
        const booking = await Booking.findByPk(req.params.id);

        if (!booking) {
            return res.status(404).json({
                success: false,
                message: 'Booking not found'
            });
        }

        res.json({ success: true, booking });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error fetching booking',
            error: error.message
        });
    }
};

exports.updateBooking = async (req, res) => {
    try {
        const { status, paymentStatus } = req.body;
        const booking = await Booking.findByPk(req.params.id);

        if (!booking) {
            return res.status(404).json({
                success: false,
                message: 'Booking not found'
            });
        }

        await booking.update({ status, paymentStatus });

        res.json({
            success: true,
            message: 'Booking updated successfully',
            booking
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error updating booking',
            error: error.message
        });
    }
};

exports.deleteBooking = async (req, res) => {
    try {
        const booking = await Booking.findByPk(req.params.id);

        if (!booking) {
            return res.status(404).json({
                success: false,
                message: 'Booking not found'
            });
        }

        await booking.destroy();

        res.json({
            success: true,
            message: 'Booking deleted successfully'
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error deleting booking',
            error: error.message
        });
    }
};
