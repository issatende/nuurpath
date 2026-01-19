const prisma = require('../config/db');
const AppError = require('../utils/AppError');

// @route   POST api/appointments
// @desc    Create a new appointment
// @access  Private
exports.createAppointment = async (req, res, next) => {
    const { serviceType, appointmentDate, notes } = req.body;

    try {
        const appointment = await prisma.appointment.create({
            data: {
                userId: req.user.id,
                serviceType,
                appointmentDate: new Date(appointmentDate),
                notes,
                status: 'pending',
            },
        });

        res.status(201).json(appointment);
    } catch (err) {
        console.error(err.message);
        next(new AppError('Server Error creating appointment', 500));
    }
};

// @route   GET api/appointments/me
// @desc    Get current user's appointments
// @access  Private
exports.getMyAppointments = async (req, res, next) => {
    try {
        const appointments = await prisma.appointment.findMany({
            where: { userId: req.user.id },
            orderBy: { appointmentDate: 'asc' },
        });

        res.json(appointments);
    } catch (err) {
        console.error(err.message);
        next(new AppError('Server Error fetching user appointments', 500));
    }
};

// @route   GET api/appointments
// @desc    Get all appointments (Admin only)
// @access  Private (Admin)
exports.getAllAppointments = async (req, res, next) => {
    try {
        const appointments = await prisma.appointment.findMany({
            include: { user: { select: { name: true, email: true } } },
            orderBy: { appointmentDate: 'asc' },
        });
        res.json(appointments);
    } catch (err) {
        console.error(err.message);
        next(new AppError('Server Error fetching all appointments', 500));
    }
};

// @route   PUT api/appointments/:id/status
// @desc    Update appointment status (Admin only)
// @access  Private (Admin)
exports.updateAppointmentStatus = async (req, res, next) => {
    const { status } = req.body;

    try {
        const appointment = await prisma.appointment.update({
            where: { id: req.params.id },
            data: { status },
        });

        res.json(appointment);
    } catch (err) {
        console.error(err.message);
        next(new AppError('Server Error updating appointment status', 500));
    }
};

// @route   DELETE api/appointments/:id
// @desc    Cancel/Delete an appointment (User must own or Admin)
// @access  Private (User/Admin)
exports.cancelAppointment = async (req, res, next) => {
    try {
        const appointment = await prisma.appointment.findUnique({
            where: { id: req.params.id },
        });

        if (!appointment) {
            return next(new AppError('Appointment not found', 404));
        }

        if (appointment.userId !== req.user.id && req.user.role !== 'admin') {
            return next(new AppError('Not authorized to cancel this appointment', 403));
        }

        await prisma.appointment.delete({
            where: { id: req.params.id },
        });

        res.json({ msg: 'Appointment cancelled successfully' });
    } catch (err) {
        console.error(err.message);
        next(new AppError('Server Error cancelling appointment', 500));
    }
};
