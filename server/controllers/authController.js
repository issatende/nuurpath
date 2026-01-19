const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const prisma = require('../config/db');
const AppError = require('../utils/AppError');

// @route   POST api/auth/register
// @desc    Register user
// @access  Public
exports.registerUser = async (req, res, next) => {
    const { name, email, password, role, username } = req.body;

    try {
        let user = await prisma.user.findUnique({ where: { email } });
        if (user) {
            return next(new AppError('User already exists', 400));
        }

        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password, salt);

        user = await prisma.user.create({
            data: {
                name,
                email,
                username,
                password: hashedPassword,
                role: role || 'user',
            },
        });

        const payload = {
            user: {
                id: user.id,
                role: user.role,
            },
        };

        jwt.sign(
            payload,
            process.env.JWT_SECRET,
            { expiresIn: '24h' },
            (err, token) => {
                if (err) return next(new AppError('Token generation failed', 500));
                res.json({ token });
            }
        );
    } catch (err) {
        console.error(err.message);
        next(new AppError('Server Error during registration', 500));
    }
};

// @route   POST api/auth/login
// @desc    Authenticate user & get token
// @access  Public
exports.loginUser = async (req, res, next) => {
    const { email, password, username } = req.body;

    try {
        // Special check for admin credentials from .env
        const adminUser = process.env.ADMIN_USERNAME || 'nuurpathadmin';
        const adminPass = process.env.ADMIN_PASSWORD || 'Admin@123';

        if ((username === adminUser || email === adminUser) && password === adminPass) {
            // Check if this admin user exists in DB, if not create or just use a dummy id if we don't want to persist
            // For consistency, let's see if they exist or create them
            let user = await prisma.user.findFirst({
                where: {
                    OR: [
                        { email: adminUser },
                        { username: adminUser }
                    ]
                }
            });

            if (!user) {
                const salt = await bcrypt.genSalt(10);
                const hashedPassword = await bcrypt.hash(adminPass, salt);
                user = await prisma.user.create({
                    data: {
                        name: 'Nuurpath Admin',
                        email: adminUser.includes('@') ? adminUser : 'admin@nuurpath.com',
                        username: adminUser,
                        password: hashedPassword,
                        role: 'admin'
                    }
                });
            }

            const payload = {
                user: {
                    id: user.id,
                    role: user.role,
                },
            };

            return jwt.sign(
                payload,
                process.env.JWT_SECRET,
                { expiresIn: '24h' },
                (err, token) => {
                    if (err) return next(new AppError('Token generation failed', 500));
                    res.json({ token });
                }
            );
        }

        // Regular login
        let user = await prisma.user.findFirst({
            where: {
                OR: [
                    { email: email || '' },
                    { username: username || email || '' }
                ]
            }
        });

        if (!user) {
            return next(new AppError('Invalid Credentials', 400));
        }

        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) {
            return next(new AppError('Invalid Credentials', 400));
        }

        const payload = {
            user: {
                id: user.id,
                role: user.role,
            },
        };

        jwt.sign(
            payload,
            process.env.JWT_SECRET,
            { expiresIn: '24h' },
            (err, token) => {
                if (err) return next(new AppError('Token generation failed', 500));
                res.json({ token });
            }
        );
    } catch (err) {
        console.error(err.message);
        next(new AppError('Server Error during login', 500));
    }
};

// @route   GET api/auth/me
// @desc    Get current user (for profile)
// @access  Private
exports.getMe = async (req, res, next) => {
    try {
        const user = await prisma.user.findUnique({
            where: { id: req.user.id },
            select: {
                id: true,
                name: true,
                email: true,
                username: true,
                role: true,
                createdAt: true
            }
        });
        res.json(user);
    } catch (err) {
        console.error(err.message);
        next(new AppError('Server Error fetching user profile', 500));
    }
};
