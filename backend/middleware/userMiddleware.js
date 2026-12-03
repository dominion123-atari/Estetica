const userModel = require('../models/userModel')
// Check if User is logged in and account is active
async function isAuthenticated(req, res, next) {
    try {
        if (!req.session || !req.session.user) {
            if (req.originalUrl.startsWith('/api/')) {
                return res.status(401).json({
                    success: false,
                    message: 'Authentication required. Please log in.'
                });
            }

            return res.redirect('/login');
        }

        const user = await userModel.findUserById(req.session.user.id);

        if (!user || user.status !== 'active') {

            return req.session.destroy(() => {
                if (req.originalUrl.startsWith('/api/')) {
                    return res.status(403).json({
                        success: false,
                        message: 'Your account is inactive or suspended.'
                    });
                }

                return res.redirect('/login?error=account-inactive');
            });
        }

        next();

    } catch (error) {
        console.error('Authentication middleware error:', error.message);

        return res.status(500).send('Authentication error. Please try again.');
    }
}


//Check if User is an admin
function isAdmin(req, res, next){
if(!req.session.user){
return res.redirect('/login')
}
if(req.session.user.role !== 'admin'){
return res.status(403).send('Access denied. Admin only')
}
next()
}

//check if the user is a customer
function isCustomer(req, res, next){
if(!req.session.user){
return res.redirect('/login')
}

if (req.session.user.role !== 'customer') {
    return res.status(403).send('Access denied. Customer only.');
}

next();

}

// Redirect logged-in users to their dashboards
function redirectIfAuthenticated(req, res, next) {
if (req.session.user) {
if (req.session.user.role === 'admin') {
return res.redirect('/admin/dashboard');
}


    return res.redirect('/customer/dashboard');
}

next();


}

module.exports = {
isAuthenticated,
isAdmin,
isCustomer,
redirectIfAuthenticated
};
