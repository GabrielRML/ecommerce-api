const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const { Op } = require('sequelize');

function generateToken(params = {}) {
    return jwt.sign(params, process.env.JWT_SECRET, {
        expiresIn: 86400,
    });
}

exports.register = async (req, res, next) => {
    try {
        const { name, email, phone, password } = req.body;

        if (!name || (!email && !phone) || !password) {
            return res.error('Missing required fields', 400);
        }

        if (await User.findOne({ where: { [Op.or]: [{ email }, { phone }] } })) {
            return res.error('User already exists', 400);
        }

        const user = await User.create({ name, email, phone, password });

        user.password = undefined;

        return res.success({
            user,
            token: generateToken({ id: user.id }),
        }, 'Registration successful');
    } catch (err) {
        next(err);
    }
};

exports.login = async (req, res, next) => {
    try {
        const { identifier, password } = req.body;

        if (!identifier || !password) {
            return res.error('Identifier and password are required', 400);
        }

        const user = await User.findOne({
            where: {
                [Op.or]: [
                    { email: identifier },
                    { phone: identifier },
                    { name: identifier }
                ]
            }
        });

        if (!user) {
            return res.error('User not found', 400);
        }

        if (!await bcrypt.compare(password, user.password)) {
            return res.error('Invalid password', 400);
        }

        user.password = undefined;

        return res.success({
            user,
            token: generateToken({ id: user.id }),
        }, 'Login successful');
    } catch (err) {
        next(err);
    }
};
