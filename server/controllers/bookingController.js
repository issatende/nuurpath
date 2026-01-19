const prisma = require('../config/db');
const AppError = require('../utils/AppError');

// @route POST api/bookings
// @desc Create a new package booking
// @access Private (User/Admin)
exports.createBooking = async (req, res, next) => {
    const { packageId, travelDate, passengers, locationFrom, locationTo } = req.body;

    try {
        const travelPackage = await prisma.travelPackage.findUnique({
            where: { id: packageId }
        });
        
        if (!travelPackage) {
            return next(new AppError('Travel package not found', 404));
        }

        // Calculate total price
        const totalPrice = travelPackage.price * passengers;

        const newBooking = await prisma.packageBooking.create({
            data: {
                userId: req.user.id,
                packageId,
                travelDate: new Date(travelDate),
                passengers,
                totalPrice,
                locationFrom: locationFrom || travelPackage.destination, // Fallback if not provided
                locationTo: locationTo || travelPackage.destination,
                status: 'pending',
            },
        });

        res.status(201).json(newBooking);
    } catch (err) {
        console.error(err.message);
        next(new AppError('Server Error creating package booking', 500));
    }
};

// @route GET api/bookings/me
// @desc Get current user's bookings
// @access Private (User)
exports.getMyBookings = async (req, res, next) => {
    try {
        const bookings = await prisma.packageBooking.findMany({
            where: { userId: req.user.id },
            include: { package: { select: { title: true, destination: true, price: true } } },
            orderBy: { createdAt: 'desc' }
        });
        res.json(bookings);
    } catch (err) {
        console.error(err.message);
        next(new AppError('Server Error fetching user bookings', 500));
    }
};

// @route GET api/bookings
// @desc Get all bookings (Admin only)
// @access Private (Admin)
exports.getAllBookings = async (req, res, next) => {
    try {
        const bookings = await prisma.packageBooking.findMany({
            include: {
                user: { select: { name: true, email: true } },
                package: { select: { title: true, destination: true, price: true } }
            },
            orderBy: { createdAt: 'desc' }
        });
        res.json(bookings);
    } catch (err) {
        console.error(err.message);
        next(new AppError('Server Error fetching all bookings', 500));
    }
};

// @route PUT api/bookings/:id/status
// @desc Update booking status (Admin only)
// @access Private (Admin)
exports.updateBookingStatus = async (req, res, next) => {
    const { status } = req.body;

    try {
        const booking = await prisma.packageBooking.update({
            where: { id: req.params.id },
            data: { status }
        });

        res.json(booking);
    } catch (err) {
        console.error(err.message);
        next(new AppError('Server Error updating booking status', 500));
    }
};
