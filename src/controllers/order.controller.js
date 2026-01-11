const { Order, OrderItem, Product, Discount, sequelize } = require('../models');
const { Op } = require('sequelize');

exports.create = async (req, res, next) => {
    const t = await sequelize.transaction();
    try {
        const { items } = req.body;
        const userId = req.userId;

        if (!items || items.length === 0) {
            return res.error('No items provided');
        }

        let totalOrderUser = 0;
        const orderItemsData = [];

        for (const item of items) {
            const product = await Product.findByPk(item.productId, {
                include: [{
                    model: Discount,
                    as: 'discounts',
                    required: false,
                    where: {
                        [Op.and]: [
                            { validFrom: { [Op.lte]: new Date() } },
                            { validTo: { [Op.gte]: new Date() } }
                        ]
                    }
                }]
            });

            if (!product) {
                await t.rollback();
                return res.error(`Product with ID ${item.productId} not found`, 404);
            }

            let price = parseFloat(product.price);
            if (product.discounts && product.discounts.length > 0) {
                const discount = product.discounts[0];
                price = price - (price * (discount.percentage / 100));
            }

            totalOrderUser += price * item.quantity;

            orderItemsData.push({
                productId: product.id,
                quantity: item.quantity,
                priceAtPurchase: price.toFixed(2)
            });
        }

        const order = await Order.create({
            userId,
            total: totalOrderUser.toFixed(2),
            status: 'pending'
        }, { transaction: t });

        const itemsToCreate = orderItemsData.map(data => ({
            ...data,
            orderId: order.id
        }));

        await OrderItem.bulkCreate(itemsToCreate, { transaction: t });

        await t.commit();

        const createdOrder = await Order.findByPk(order.id, {
            include: [{ model: OrderItem, as: 'items' }]
        });

        return res.success(createdOrder, 'Order created successfully', 201);

    } catch (err) {
        if (t) await t.rollback();
        next(err);
    }
};

exports.listMyOrders = async (req, res, next) => {
    try {
        const userId = req.userId;
        const orders = await Order.findAll({
            where: { userId },
            include: [{ model: OrderItem, as: 'items' }]
        });
        return res.success(orders, 'Orders retrieved successfully');
    } catch (err) {
        next(err);
    }
};

exports.update = async (req, res, next) => {
    try {
        const { id } = req.params;
        const { status } = req.body;

        const order = await Order.findByPk(id);
        if (!order) return res.error('Order not found', 404);

        if (status) {
            order.status = status;
            await order.save();
        }

        return res.success(order, 'Order updated successfully');
    } catch (err) {
        next(err);
    }
};

exports.delete = async (req, res, next) => {
    const t = await sequelize.transaction();
    try {
        const { id } = req.params;
        const order = await Order.findByPk(id);
        if (!order) {
            await t.rollback();
            return res.error('Order not found', 404);
        }

        await OrderItem.destroy({ where: { orderId: id }, transaction: t });
        await order.destroy({ transaction: t });

        await t.commit();
        return res.success(null, 'Order deleted successfully');
    } catch (err) {
        if (t) await t.rollback();
        next(err);
    }
};
