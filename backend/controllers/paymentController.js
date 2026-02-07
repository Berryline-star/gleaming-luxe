const Payment = require('../models/Payment');
const Booking = require('../models/Booking');
const mpesaService = require('../utils/mpesaService');

exports.initiatePayment = async (req, res) => {
    try {
        const { bookingId, phoneNumber } = req.body;

        const booking = await Booking.findByPk(bookingId);
        
        if (!booking) {
            return res.status(404).json({
                success: false,
                message: 'Booking not found'
            });
        }

        if (booking.paymentStatus === 'paid') {
            return res.status(400).json({
                success: false,
                message: 'Booking already paid'
            });
        }

        const stkResult = await mpesaService.initiateSTKPush(
            phoneNumber || booking.phone,
            booking.amount,
            booking.referenceNumber,
            `Payment for ${booking.service}`
        );

        if (!stkResult.success) {
            return res.status(400).json({
                success: false,
                message: 'Failed to initiate payment',
                error: stkResult.error
            });
        }

        const payment = await Payment.create({
            bookingId: booking.id,
            phoneNumber: phoneNumber || booking.phone,
            amount: booking.amount,
            checkoutRequestId: stkResult.checkoutRequestId,
            merchantRequestId: stkResult.merchantRequestId,
            status: 'processing'
        });

        await booking.update({ paymentStatus: 'pending' });

        res.json({
            success: true,
            message: 'Payment initiated. Check your phone for M-Pesa prompt.',
            payment: {
                id: payment.id,
                checkoutRequestId: payment.checkoutRequestId,
                amount: payment.amount,
                phoneNumber: payment.phoneNumber
            },
            customerMessage: stkResult.customerMessage
        });

    } catch (error) {
        console.error('Initiate payment error:', error);
        res.status(500).json({
            success: false,
            message: 'Error initiating payment',
            error: error.message
        });
    }
};

exports.mpesaCallback = async (req, res) => {
    try {
        console.log('📥 M-Pesa Callback:', JSON.stringify(req.body, null, 2));

        const { Body } = req.body;
        const stkCallback = Body.stkCallback;

        const checkoutRequestId = stkCallback.CheckoutRequestID;
        const resultCode = stkCallback.ResultCode;
        const resultDesc = stkCallback.ResultDesc;

        const payment = await Payment.findOne({
            where: { checkoutRequestId }
        });

        if (!payment) {
            console.error('❌ Payment not found');
            return res.json({ ResultCode: 0, ResultDesc: 'Success' });
        }

        if (resultCode === 0) {
            const metadata = stkCallback.CallbackMetadata.Item;
            
            const mpesaReceiptNumber = metadata.find(item => item.Name === 'MpesaReceiptNumber')?.Value;
            const transactionDate = metadata.find(item => item.Name === 'TransactionDate')?.Value;

            await payment.update({
                status: 'completed',
                mpesaReceiptNumber,
                transactionDate,
                resultCode: resultCode.toString(),
                resultDesc
            });

            const booking = await Booking.findByPk(payment.bookingId);
            if (booking) {
                await booking.update({
                    paymentStatus: 'paid',
                    status: 'confirmed'
                });
            }

            console.log('✅ Payment successful:', mpesaReceiptNumber);

        } else {
            await payment.update({
                status: 'failed',
                resultCode: resultCode.toString(),
                resultDesc
            });

            console.log('❌ Payment failed:', resultDesc);
        }

        res.json({ ResultCode: 0, ResultDesc: 'Success' });

    } catch (error) {
        console.error('❌ Callback error:', error);
        res.json({ ResultCode: 1, ResultDesc: 'Error' });
    }
};

exports.checkPaymentStatus = async (req, res) => {
    try {
        const { paymentId } = req.params;

        const payment = await Payment.findByPk(paymentId);

        if (!payment) {
            return res.status(404).json({
                success: false,
                message: 'Payment not found'
            });
        }

        res.json({
            success: true,
            payment
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error checking payment status',
            error: error.message
        });
    }
};