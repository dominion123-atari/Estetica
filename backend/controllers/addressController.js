const addressModel = require('../models/addressModel')

//Get USer address 
async function getAddressesByUserId(req, res) {
    try {
        const userId = Number(req.session.user.id)

        if (!Number.isInteger(userId) || userId < 1) {
            return res.status(400).json({
                success: false,
                message: 'Invalid user Id'
            });
        }


        // Retrieve user addresses            
        const address = await addressModel.getAddressesByUserId(userId);
        return res.status(200).json({
            success: true,
            count: address.length,
            data: address
        });

    } catch (error) {
        console.error('Error fetching user address:', error.message);

        return res.status(500).json({
            success: false,
            message: 'Failed to retrieve user address.'
        });
    }
}


//Create Address
async function createAddress(req, res) {
    try {

        // Get the logged-in user's ID
        const user_id = req.session.user.id;

        const { recipient_name, phone, address_line1, address_line2, city, state, postal_code, country, is_default } = req.body

        if (!recipient_name?.trim() ||
            !phone?.trim() ||
            !address_line1?.trim() ||
            !city?.trim() ||
            !state?.trim() ||
            !country?.trim()) {
            return res.status(400).json({
                success: false,
                message: 'Recipient name, phone, address line 1, city, state, and country are required.'

            });
        }

        // Prepare adresss data
        const addressData = {
            user_id, recipient_name: recipient_name.trim(),
            phone: phone.trim(),
            address_line1: address_line1.trim(),
            address_line2: address_line2?.trim() || null,
            city: city.trim(),
            state: state.trim(),
            postal_code: postal_code?.trim() || null,
            country: country.trim(),
            is_default: is_default === true || is_default === 1 || is_default === '1'
        };

        //Save the address
        const address = await addressModel.createAddress(addressData);

        return res.status(201).json({
            success: true,
            message: 'Address created successfully.',
            data: {
                data: {
                    id: address,
                    ...addressData
                }
            }
        });

    } catch (error) {
        console.error('Error creating address:', error.message);

        return res.status(500).json({
            success: false,
            message: 'Failed to create address.'
        });
    }
}


async function updateAddress(req, res) {
    try {
        // Get address ID and logged-in user's ID 
        const id = Number(req.params.id);
        const userId = req.session.user.id;

        //Validate the address ID
        if (!Number.isInteger(id) || id < 1) {
            return res.status(400).json({
                success: false,
                message: 'Invalid message Id'
            });
        }

        //Extract address field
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

        // Validate required fields 
        if (!recipient_name?.trim() ||
            !phone?.trim() ||
            !address_line1?.trim()
            || !city?.trim() ||
            !state?.trim() ||
            !country?.trim()) {
            return res.status(400).json({
                success: false,
                message: 'Recipient name, phone, address line 1, city, state, and country are required.'
            });
        }
        // Prepare updated address data 
        const addressData = {
            recipient_name: recipient_name.trim(),
            phone: phone.trim(),
            address_line1: address_line1.trim(),
            address_line2: address_line2?.trim() ||
                null, city: city.trim(),
            state: state.trim(),
            postal_code: postal_code?.trim() ||
                null,
            country: country.trim()
        };

        // Update the address 
        const updated = await addressModel.updateAddress(id, userId, addressData);

        // Check whether the address exists 
        if (!updated) {
            return res.status(404).json({
                success: false,
                message: 'Address not found.'
            });
        } return res.status(200).json({
            success: true,
            message: 'Address updated successfully.'
        });
    } catch (error) {
        console.error('Error updating address:', error.message);
        return res.status(500).json({
            success: false,
            message: 'Failed to update address.'
        });
    }
}

// Delete Address
async function deleteAddress(req, res) {
    try {
        const { id } = req.params;
        const userId = req.session.user.id;

        // Validate address ID
        if (!Number.isInteger(Number(id)) || Number(id) < 1) {
            return res.status(400).json({
                success: false,
                message: 'Invalid address ID.'
            });
        }

        // Delete the address belonging to this user
        const deleted = await addressModel.deleteAddress(
            Number(id),
            userId
        );

        if (!deleted) {
            return res.status(404).json({
                success: false,
                message: 'Address not found.'
            });
        }

        return res.status(200).json({
            success: true,
            message: 'Address deleted successfully.'
        });

    } catch (error) {
        console.error('Error deleting address:', error.message);

        return res.status(500).json({
            success: false,
            message: 'Failed to delete address.'
        });
    }
}

//Set default address
async function setDefaultAddress(req, res) {
    try {
        const { id } = req.params;
        const userId = req.session.user.id

        //Valiate the address ID
        if (!Number.isInteger(Number(id)) || Number(id) < 1) {
            return res.status(404).json({
                success: false,
                message: 'Ivalid address Id.'
            })
        }

        const setDefaultAddress = await addressModel.setDefaultAddesss(Number(id), userId)
        if (!setDefaultAddress) {
            return res.status(404).json({
                success: false,
                message: 'Address not set as default address'
            });
        }

        return res.status(200).json({
            success: true,
            message: 'Address set successfully.'
        });
    } catch (error) {
        if (error.message === 'Address not found.') {
            return res.status(404).json({
                success: false,
                message: 'Address not found.'
            });
        } console.error('Error setting default address:', error.message);
        return res.status(500).json({
            success: false,
            message: 'Failed to set default address.'
        });
    }
}

module.exports = {
    getAddressesByUserId,
    createAddress,
    updateAddress,
    deleteAddress,
    setDefaultAddress
}
