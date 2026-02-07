const express = require('express');
const router = express.Router();
const {
    initiatePayment,
    mpesaCallback,
    checkPaymentStatus
} = require('../controllers/paymentController');

router.post('/initiate', initiatePayment);
router.post('/callback', mpesaCallback);
router.get('/:paymentId', checkPaymentStatus);

module.exports = router;