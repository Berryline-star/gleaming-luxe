const express = require('express');
const router = express.Router();
const {
    createBooking,
    getAllBookings,
    getBooking,
    updateBooking,
    deleteBooking
} = require('../controllers/bookingController');

router.post('/', createBooking);
router.get('/', getAllBookings);
router.get('/:id', getBooking);
router.patch('/:id', updateBooking);
router.delete('/:id', deleteBooking);

module.exports = router;
