const Category = require('../models/Category');

exports.create = async (req, res, next) => {
    try {
        const { name, description } = req.body;
        if (!name) return res.error('Name is required');

        const category = await Category.create({ name, description });
        return res.success(category, 'Category created successfully', 201);
    } catch (err) {
        if (err.name === 'SequelizeUniqueConstraintError') {
            return res.error('Category with this name already exists', 400);
        }
        next(err);
    }
};

exports.list = async (req, res, next) => {
    try {
        const categories = await Category.findAll();
        return res.success(categories, 'Categories retrieved successfully');
    } catch (err) {
        next(err);
    }
};

exports.update = async (req, res, next) => {
    try {
        const { id } = req.params;
        const { name, description } = req.body;

        const category = await Category.findByPk(id);
        if (!category) return res.error('Category not found', 404);

        await category.update({ name, description });
        return res.success(category, 'Category updated successfully');
    } catch (err) {
        next(err);
    }
};

exports.delete = async (req, res, next) => {
    try {
        const { id } = req.params;
        const category = await Category.findByPk(id);
        if (!category) return res.error('Category not found', 404);

        await category.destroy();
        return res.success(null, 'Category deleted successfully');
    } catch (err) {
        next(err);
    }
};
