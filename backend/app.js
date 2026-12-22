const express = require('express');
const cors = require('cors');
const session = require('express-session');
const path = require('path');
const cartModel = require('./models/cartModel');

const app = express();
app.set('trust proxy', 1); // Trust first proxy for secure cookies in production

// Load environment variables before configuring the application
if (!process.env.SESSION_SECRET) {
    throw new Error('SESSION_SECRET is missing from .env');
}

// Configure EJS
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Serve static files (CSS, JavaScript, images)
app.use(express.static(path.join(__dirname, 'public')));

app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Session configuration
app.use(session({
    name: 'estetica.sid',
    secret: process.env.SESSION_SECRET,
    resave: false,
    saveUninitialized: false,
    cookie: {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'lax',
        maxAge: 1000 * 60 * 60 * 24
    }
}));

// Make the logged-in user available to EJS templates
app.use(async (req, res, next) => {
    try {
        res.locals.currentPath = req.path;
        res.locals.currentUser = req.session.user || null;
        res.locals.cartCount = 0;

        if (req.session.user && req.session.user.role === 'customer') {
            res.locals.cartCount = await cartModel.getCartCount(
                req.session.user.id
            );
        }

        next();

    } catch (error) {
        console.error('Cart count error:', error.message);
        res.locals.cartCount = 0;
        next();
    }
});

// Homepage
app.get('/', (req, res) => {
    res.render('pages/home');
});


// Health check
app.get('/health', (req, res) => {
    res.json({
        success: true,
        message: 'Estetica is running successfully!'
    });
});

// Import routes
const userRoutes = require('./routes/userRoutes');
const productRoutes = require('./routes/productRoutes');
const categoryRoutes = require('./routes/categoryRoutes');
const productImagesRoutes = require('./routes/productImageRoutes');
const addressRoutes = require('./routes/addressRoutes');
const cartRoutes = require('./routes/cartRoutes');
const orderRoutes = require('./routes/orderRoutes');
const reviewRoutes = require('./routes/reviewRoutes');
const dashboardRoutes = require('./routes/dashboardRoutes');
const authRoutes = require('./routes/authRoutes');
const homeRoutes = require('./routes/homeRoutes');
const productPageRoutes = require('./routes/productPageRoutes');
const cartPageRoutes = require('./routes/cartPageRoutes');
const checkoutPageRoutes = require('./routes/checkoutPageRoutes');
const orderPageRoutes = require('./routes/orderPageRoutes');
const addressPageRoutes = require('./routes/addressPageRoutes');
const dashboardPageRoutes = require('./routes/dashboardPageRoutes');
const adminProductRoutes = require('./routes/adminProductRoutes');
const adminCategoryRoutes = require('./routes/adminCategoryRoutes');
const adminOrderRoutes = require('./routes/adminOrderRoutes');  
const adminCustomerRoutes = require('./routes/adminCustomerRoutes');
const adminReviewRoutes = require('./routes/adminReviewRoutes'); 
const adminReviewPageRoutes = require('./routes/adminReviewPageRoutes')
const categoryPageRoutes = require('./routes/categoryPageRoutes');
const aboutPageRoutes = require('./routes/aboutPageRoutes');
const contactPageRoutes = require('./routes/contactPageRoutes');
const trackOrderRoutes = require('./routes/trackOrderRoutes');
const termsPageRoutes = require('./routes/termsPageRoutes');
const newsletterRoutes = require('./routes/newsletterRoutes');

// Register existing API routes
app.use('/api/users', userRoutes);
app.use('/api/products', productRoutes);
app.use('/api/category', categoryRoutes);
app.use('/api/productImages', productImagesRoutes);
app.use('/api/addresses', addressRoutes);
app.use('/api/carts', cartRoutes);
app.use('/api/orders', orderRoutes);
app.use('/api/reviews', reviewRoutes);
app.use('/api/dashboard', dashboardRoutes);
app.use('/api/admin/reviews', adminReviewRoutes)



// Register browser-facing authentication routes
app.use('/', authRoutes);
app.use('/', homeRoutes);
app.use('/', productPageRoutes);
app.use('/', cartPageRoutes);
app.use('/', checkoutPageRoutes);
app.use('/', orderPageRoutes);
app.use('/', addressPageRoutes);
app.use('/', dashboardPageRoutes);
app.use('/', adminProductRoutes);
app.use('/', adminCategoryRoutes);
app.use('/', adminOrderRoutes);
app.use('/', adminCustomerRoutes);
app.use('/', userRoutes);
app.use('/', adminReviewPageRoutes)
app.use('/', categoryPageRoutes);
app.use('/', aboutPageRoutes);
app.use('/', contactPageRoutes);
app.use('/', trackOrderRoutes);
app.use('/', termsPageRoutes);
app.use('/', newsletterRoutes);

// Export the app
module.exports = app;