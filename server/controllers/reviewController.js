const prisma = require('../config/db');
const AppError = require('../utils/AppError');

// @route   POST api/reviews
// @desc    Create a new review for a package
// @access  Private (User only)
exports.createReview = async (req, res, next) => {
    const { packageId, rating, comment } = req.body;

    try {
        // Check if the package exists
        const travelPackage = await prisma.travelPackage.findUnique({
            where: { id: packageId }
        });
        if (!travelPackage) {
            return next(new AppError('Travel package not found', 404));
        }

        // Check if user has already reviewed this package
        const existingReview = await prisma.review.findFirst({
            where: { userId: req.user.id, packageId: packageId }
        });
        if (existingReview) {
            return next(new AppError('You have already reviewed this package', 400));
        }

        const review = await prisma.review.create({
            data: {
                userId: req.user.id,
                packageId,
                rating: parseInt(rating),
                comment,
            },
        });

        res.status(201).json(review);
    } catch (err) {
        console.error(err.message);
        next(new AppError('Server Error creating review', 500));
    }
};

// @route   GET api/reviews/:packageId
// @desc    Get all reviews for a specific travel package
// @access  Public
exports.getReviewsByPackageId = async (req, res, next) => {
    try {
        const reviews = await prisma.review.findMany({
            where: { packageId: req.params.packageId },
            include: { user: { select: { name: true } } },
            orderBy: { createdAt: 'desc' },
        });
        res.json(reviews);
    } catch (err) {
        console.error(err.message);
        next(new AppError('Server Error fetching reviews', 500));
    }
};

// @route   GET api/reviews/user/:userId
// @desc    Get all reviews written by a specific user
// @access  Public
exports.getReviewsByUserId = async (req, res, next) => {
    try {
        const reviews = await prisma.review.findMany({
            where: { userId: req.params.userId },
            include: { package: { select: { title: true, destination: true } } },
            orderBy: { createdAt: 'desc' },
        });
        res.json(reviews);
    } catch (err) {
        console.error(err.message);
        next(new AppError('Server Error fetching user reviews', 500));
    }
};

// @route   DELETE api/reviews/:id
// @desc    Delete a review (only by owner or admin)
// @access  Private (User or Admin)
exports.deleteReview = async (req, res, next) => {
    try {
        const review = await prisma.review.findUnique({
            where: { id: req.params.id }
        });

        if (!review) {
            return next(new AppError('Review not found', 404));
        }

        // Check if user is the owner of the review or an admin
        if (review.userId !== req.user.id && req.user.role !== 'admin') {
            return next(new AppError('User not authorized', 401));
        }

        await prisma.review.delete({
            where: { id: req.params.id }
        });

        res.json({ msg: 'Review removed' });
    } catch (err) {
        console.error(err.message);
        next(new AppError('Server Error deleting review', 500));
    }
};

// @route   PUT api/reviews/:id
// @desc    Update a review (only by owner)
// @access  Private (User only)
exports.updateReview = async (req, res, next) => {
    const { rating, comment } = req.body;

    try {
        const review = await prisma.review.findUnique({
            where: { id: req.params.id }
        });

        if (!review) {
            return next(new AppError('Review not found', 404));
        }

        // Check if user is the owner of the review
        if (review.userId !== req.user.id) {
            return next(new AppError('User not authorized', 401));
        }

        const updatedReview = await prisma.review.update({
            where: { id: req.params.id },
            data: {
                rating: rating ? parseInt(rating) : review.rating,
                comment: comment || review.comment,
            },
        });

        res.json(updatedReview);
    } catch (err) {
        console.error(err.message);
        next(new AppError('Server Error updating review', 500));
    }
};
