exports.showAboutPage = (req, res) => {
    res.render('pages/about', {
        currentUser: req.session.user || null
    });
};