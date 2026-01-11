const { Product, ProductVariant, Discount, Category, sequelize } = require('../models');
const { Op } = require('sequelize');

exports.create = async (req, res, next) => {
    const t = await sequelize.transaction();
    try {
        const { name, description, price, categoryId, variants, discounts } = req.body;

        if (!name || !price || !categoryId) {
            return res.error('Name, price and categoryId are required');
        }

        const product = await Product.create({
            name, description, price, categoryId
        }, { transaction: t });

        if (variants && variants.length > 0) {
            const variantsData = variants.map(v => ({ ...v, productId: product.id }));
            await ProductVariant.bulkCreate(variantsData, { transaction: t });
        }

        if (discounts && discounts.length > 0) {
            const discountsData = discounts.map(d => ({ ...d, productId: product.id }));
            await Discount.bulkCreate(discountsData, { transaction: t });
        }

        await t.commit();

        const createdProduct = await Product.findByPk(product.id, {
            include: [{ model: ProductVariant, as: 'variants' }, { model: Discount, as: 'discounts' }]
        });

        return res.success(createdProduct, 'Product created successfully', 201);
    } catch (err) {
        await t.rollback();
        next(err);
    }
};

exports.list = async (req, res, next) => {
    try {
        const { page = 1, limit = 10, name, categoryId } = req.query;
        const offset = (page - 1) * limit;

        const where = {};
        if (name) {
            where.name = { [Op.like]: `%${name}%` };
        }
        if (categoryId) {
            where.categoryId = categoryId;
        }

        const { count, rows } = await Product.findAndCountAll({
            where,
            limit: parseInt(limit),
            offset: parseInt(offset),
            include: [
                { model: Category, attributes: ['id', 'name'] },
                { model: ProductVariant, as: 'variants' },
                {
                    model: Discount,
                    as: 'discounts',
                    required: false,
                    where: {
                        [Op.and]: [
                            { validFrom: { [Op.lte]: new Date() } },
                            { validTo: { [Op.gte]: new Date() } }
                        ]
                    }
                }
            ],
            distinct: true
        });

        return res.success({
            products: rows,
            meta: {
                total: count,
                page: parseInt(page),
                limit: parseInt(limit),
                totalPages: Math.ceil(count / limit)
            }
        }, 'Products retrieved successfully');
    } catch (err) {
        next(err);
    }
};

exports.details = async (req, res, next) => {
    try {
        const { id } = req.params;
        const product = await Product.findByPk(id, {
            include: [
                { model: Category },
                { model: ProductVariant, as: 'variants' },
                { model: Discount, as: 'discounts' }
            ]
        });

        if (!product) return res.error('Product not found', 404);

        return res.success(product, 'Product retrieved successfully');
    } catch (err) {
        next(err);
    }
};

exports.update = async (req, res, next) => {
    try {
        const { id } = req.params;
        const product = await Product.findByPk(id);
        if (!product) return res.error('Product not found', 404);

        await product.update(req.body);
        return res.success(product, 'Product updated successfully');
    } catch (err) {
        next(err);
    }
};

exports.delete = async (req, res, next) => {
    try {
        const { id } = req.params;
        const product = await Product.findByPk(id);
        if (!product) return res.error('Product not found', 404);

        await product.destroy();
        return res.success(null, 'Product deleted successfully');
    } catch (err) {
        next(err);
    }
};
