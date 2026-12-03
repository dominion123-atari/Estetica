exports.showTermsPage = (req, res) => {
    return res.render('pages/terms-and-conditions', {
        currentUser: req.session.user || null
    });
};