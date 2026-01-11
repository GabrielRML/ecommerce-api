const express = require('express');
const app = express();
const responseMiddleware = require('./middlewares/response.middleware');
const errorMiddleware = require('./middlewares/error.middleware');
const authRoutes = require('./routes/auth.routes');
const categoryRoutes = require('./routes/category.routes');
const productRoutes = require('./routes/product.routes');
const orderRoutes = require('./routes/order.routes');

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use(responseMiddleware);

app.use('/auth', authRoutes);
app.use('/categories', categoryRoutes);
app.use('/products', productRoutes);
app.use('/orders', orderRoutes);

app.get('/', (req, res) => {
    res.success(null, 'Welcome to the E-commerce API');
});

app.use(errorMiddleware);

module.exports = app;
