const prisma = require('../config/db');
const AppError = require('../utils/AppError');

// @route   GET api/packages
// @desc    Get all travel packages with search and filter capabilities
// @access  Public
exports.getAllPackages = async (req, res, next) => {
    try {
        const { destination, minPrice, maxPrice, type } = req.query;
        const where = {};

        if (destination) {
            where.destination = { contains: destination, mode: 'insensitive' };
        }

        if (minPrice || maxPrice) {
            where.price = {};
            if (minPrice) where.price.gte = parseFloat(minPrice);
            if (maxPrice) where.price.lte = parseFloat(maxPrice);
        }

        if (type) {
            where.type = type;
        }

        const packages = await prisma.travelPackage.findMany({ where });
        res.json(packages);
    } catch (err) {
        console.error(err.message);
        next(new AppError('Server Error while fetching packages', 500));
    }
};

// @route   GET api/packages/:id
// @desc    Get a single travel package by ID
// @access  Public
exports.getPackageById = async (req, res, next) => {
    try {
        const pkg = await prisma.travelPackage.findUnique({
            where: { id: req.params.id }
        });
        if (!pkg) {
            return next(new AppError('Package not found', 404));
        }
        res.json(pkg);
    } catch (err) {
        console.error(err.message);
        next(new AppError('Server Error', 500));
    }
};

// @route   POST api/packages
// @desc    Create a new travel package (Admin only)
// @access  Private/Admin
exports.createPackage = async (req, res, next) => {
    try {
        const pkg = await prisma.travelPackage.create({
            data: req.body
        });
        res.status(201).json(pkg);
    } catch (err) {
        console.error(err.message);
        next(new AppError('Server Error while creating package', 500));
    }
};

// @route   PUT api/packages/:id
// @desc    Update a travel package (Admin only)
// @access  Private/Admin
exports.updatePackage = async (req, res, next) => {
    try {
        const pkg = await prisma.travelPackage.update({
            where: { id: req.params.id },
            data: req.body
        });
        res.json(pkg);
    } catch (err) {
        console.error(err.message);
        next(new AppError('Server Error', 500));
    }
};

// @route   DELETE api/packages/:id
// @desc    Delete a travel package (Admin only)
// @access  Private/Admin
exports.deletePackage = async (req, res, next) => {
    try {
        await prisma.travelPackage.delete({
            where: { id: req.params.id }
        });
        res.json({ msg: 'Package removed' });
    } catch (err) {
        console.error(err.message);
        next(new AppError('Server Error', 500));
    }
};
