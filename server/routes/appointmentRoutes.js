const express = require('express');
const router = express.Router();
const appointmentController = require('../controllers/appointmentController');
const authMiddleware = require('../middleware/authMiddleware');
const adminAuthMiddleware = require('../middleware/adminAuthMiddleware');

// @route   POST api/appointments
router.post('/', authMiddleware, appointmentController.createAppointment);

// @route   GET api/appointments/me
router.get('/me', authMiddleware, appointmentController.getMyAppointments);

// @route   GET api/appointments
router.get('/', authMiddleware, adminAuthMiddleware, appointmentController.getAllAppointments);

// @route   PUT api/appointments/:id/status
router.put('/:id/status', authMiddleware, adminAuthMiddleware, appointmentController.updateAppointmentStatus);

// @route   DELETE api/appointments/:id
router.delete('/:id', authMiddleware, appointmentController.cancelAppointment);

module.exports = router;
