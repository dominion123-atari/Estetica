const { pool } = require('../config/db');

async function getAddressesByUserId(userId) {
    const [rows] = await pool.execute(
        'SELECT * FROM addresses WHERE user_id = ? ORDER BY is_default DESC',
        [userId]
    );

    return rows;

}

async function createAddress(address) {
    const {
        user_id,
        recipient_name,
        phone,
        address_line1,
        address_line2,
        city,
        state,
        postal_code,
        country,
        is_default
    } = address;

    const connection = await pool.getConnection();

    try {
        await connection.beginTransaction();

        if (is_default) {
            await connection.execute(
                'UPDATE addresses SET is_default = 0 WHERE user_id = ?',
                [user_id]
            );
        }

        const [result] = await connection.execute(
            `INSERT INTO addresses
        (user_id, recipient_name, phone, address_line1,
         address_line2, city, state, postal_code, country, is_default)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
            [
                user_id,
                recipient_name,
                phone,
                address_line1,
                address_line2 || null,
                city,
                state,
                postal_code || null,
                country,
                is_default ? 1 : 0
            ]
        );

        await connection.commit();
        return result.insertId;
    } catch (error) {
        await connection.rollback();
        throw error;
    } finally {
        connection.release();
    }

}

async function updateAddress(id, userId, address) {
    const {
        recipient_name,
        phone,
        address_line1,
        address_line2,
        city,
        state,
        postal_code,
        country
    } = address;

    const [result] = await pool.execute(
        `UPDATE addresses
     SET recipient_name = ?,
         phone = ?,
         address_line1 = ?,
         address_line2 = ?,
         city = ?,
         state = ?,
         postal_code = ?,
         country = ?
     WHERE id = ? AND user_id = ?`,
        [
            recipient_name,
            phone,
            address_line1,
            address_line2 || null,
            city,
            state,
            postal_code || null,
            country,
            id,
            userId
        ]
    );

    return result.affectedRows > 0;
}

//Set Dafult Address
async function setDefaultAddess(id, userId) {
    const connection = await pool.getConnection();

    try {
        await connection.beginTransaction()

        await connection.execute(
            `UPDATE addresses SET is_default = 0 WHERE user_id = ?`,
            [userId]
        );
        const [result] = await connection.execute(
            `UPDATE addresses SET is_default = 1 WHERE id = ? AND user_id = ?`,
            [id, userId]
        );

        if (result.affectedRows === 0) {
            throw new Error('Address not found.');
        }

        await connection.commit();
        return true;

    } catch (error) {
        await connection.rollback();
        throw error;

    } finally {
        connection.release();
    }
}

async function deleteAddress(id, userId) {
    const [result] = await pool.execute(
        'DELETE FROM addresses WHERE id = ? AND user_id = ?',
        [id, userId]
    );

    return result.affectedRows > 0;

}

module.exports = {
    getAddressesByUserId,
    createAddress,
    deleteAddress,
    updateAddress,
    setDefaultAddess
};
