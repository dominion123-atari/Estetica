const addressModel = require('../models/addressModel');

async function showAddressPage(req, res) {
    try {
        const userId = req.session.user.id;

        const addresses = await addressModel.getAddressesByUserId(userId);

        return res.render('pages/addresses', {
            addresses,
            success: req.query.success || null,
            error: req.query.error || null
        });

    } catch (error) {
        console.error('Error loading addresses:', error);

        return res.redirect('/customer/dashboard');
    }
}

async function showAddAddressPage(req, res) {
    return res.render('pages/addAddress', {
        error: req.query.error || null,
        formData: {}
    });
}


async function createAddressPage(req, res) {
    try {
        const userId = req.session.user.id;

        const {
            recipient_name,
            phone,
            address_line1,
            address_line2,
            city,
            state,
            postal_code,
            country
        } = req.body;

        if (
            !recipient_name?.trim() ||
            !phone?.trim() ||
            !address_line1?.trim() ||
            !city?.trim() ||
            !state?.trim() ||
            !country?.trim()
        ) {
            return res.status(400).render('pages/addAddress', {
                error: 'Please fill in all required fields.',
                formData: req.body
            });
        }

        const existingAddresses =
            await addressModel.getAddressesByUserId(userId);

        const isDefault =
            req.body.is_default === '1' || existingAddresses.length === 0;

        await addressModel.createAddress({
            user_id: userId,
            recipient_name: recipient_name.trim(),
            phone: phone.trim(),
            address_line1: address_line1.trim(),
            address_line2: address_line2?.trim() || null,
            city: city.trim(),
            state: state.trim(),
            postal_code: postal_code?.trim() || null,
            country: country.trim(),
            is_default: isDefault ? 1 : 0
        });

        return res.redirect('/addresses?success=Address added successfully');

    } catch (error) {
        console.error('Error creating address:', error);

        return res.status(500).render('pages/addAddress', {
            error: 'Unable to save your address. Please try again.',
            formData: req.body
        });
    }
}

async function showEditAddressPage(req, res) {
    try {
        const userId = req.session.user.id;
        const id = Number(req.params.id);

        const addresses = await addressModel.getAddressesByUserId(userId);
        const address = addresses.find(item => item.id === id);

        if (!address) {
            return res.redirect('/addresses?error=Address not found');
        }

        return res.render('pages/updateAddress', {
            address,
            error: req.query.error || null
        });

    } catch (error) {
        console.error('Error loading address:', error);
        return res.redirect('/addresses');
    }
}

async function updateAddress(req, res) {
    try {
        const userId = req.session.user.id;
        const id = Number(req.params.id);

        const {
            recipient_name,
            phone,
            address_line1,
            address_line2,
            city,
            state,
            postal_code,
            country
        } = req.body;

        const addressData = {
            recipient_name: recipient_name.trim(),
            phone: phone.trim(),
            address_line1: address_line1.trim(),
            address_line2: address_line2?.trim() || null,
            city: city.trim(),
            state: state.trim(),
            postal_code: postal_code?.trim() || null,
            country: country.trim()
        };

        const updated = await addressModel.updateAddress(
            id,
            userId,
            addressData
        );

        if (updated.affectedRows === 0) {
            return res.redirect('/addresses?error=Address not found');
        }

        return res.redirect('/addresses?success=Address updated successfully');

    } catch (error) {
        console.error('Error updating address:', error);
        return res.redirect(`/addresses/${req.params.id}/edit?error=Update failed`);
    }
}

async function setDefaultAddress(req, res) {
    try{
        const userId = req.session.user.id;
        const id = Number(req.params.id);

        const updated = await addressModel.setDefaultAddess(id, userId);

        if(updated.affectedRows === 0){
            return res.redirect('/addresses?error=Address not found')
        }

         return res.redirect('/addresses?success=Default address updated successfully');
    }catch (error){
        console.error('Error setting default address:', error);
        return res.redirect('/addresses?error=Set default address failed');
    }
}

async function deleteAddress(req, res) {
    try {
        const userId = req.session.user.id;
        const id = Number(req.params.id);

        const deleted = await addressModel.deleteAddress(id, userId);

        if (deleted.affectedRows === 0) {
            return res.redirect('/addresses?error=Address not found');
        }

        return res.redirect('/addresses?success=Address deleted successfully');

    } catch (error) {
        console.error('Error deleting address:', error);
        return res.redirect('/addresses?error=Delete failed');
    }
}

module.exports = {
    showAddressPage,
    showAddAddressPage,
    createAddressPage,
    updateAddress,
    showEditAddressPage,
    deleteAddress,
    setDefaultAddress
};