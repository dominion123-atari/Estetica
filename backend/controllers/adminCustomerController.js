const userModel = require('../models/userModel');

async function showCustomers(req, res) {
    try {
        const customers = await userModel.getAllCustomers();

        return res.render('pages/admin/customers', {
            customers,
            currentUser: req.session.user
        });

    } catch (error) {
        console.error('Admin customers error:', error.message);
        return res.status(500).send('Unable to load customers.');
    }
}

async function showCustomerDetails(req, res) {
    try {
        const customerId = Number(req.params.id);

        if (!Number.isInteger(customerId) || customerId < 1) {
            return res.status(400).send('Invalid customer ID.');
        }

        const customer = await userModel.getCustomerById(customerId);

        if (!customer) {
            return res.status(404).send('Customer not found.');
        }

        return res.render('pages/admin/customerDetails', {
            customer,
            currentUser: req.session.user,
            success: req.query.success || null,
            error: req.query.error || null
        });

    } catch (error) {
        console.error('Customer details error:', error.message);
        return res.status(500).send('Unable to load customer details.');
    }
}

async function updateCustomerStatus(req, res) {
    try {
        const customerId = Number(req.params.id);
        const { status } = req.body;

        const allowedStatuses = ['active', 'inactive', 'suspended'];

        if (!Number.isInteger(customerId) || customerId <= 0) {
            return res.status(400).send('Invalid customer ID.');
        }

        if (!allowedStatuses.includes(status)) {
            return res.redirect(`/admin/customers/${customerId}?error=invalid-status`);
        }

        const customer = await userModel.getCustomerById(customerId);

        if (!customer) {
            return res.status(404).send('Customer not found.');
        }

        const updated = await userModel.updateCustomerStatus(customerId, status);

        if (!updated) {
            return res.redirect(`/admin/customers/${customerId}?error=update-failed`);
        }

        return res.redirect(`/admin/customers/${customerId}?success=status-updated`);

    } catch (error) {
        console.error('Customer status update error:', error.message);
        return res.status(500).send('Unable to update customer status.');
    }
}

module.exports = {
    showCustomers,
    showCustomerDetails,
    updateCustomerStatus
};