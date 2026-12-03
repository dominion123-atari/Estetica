const { pool } = require('../config/db');

async function findUserByEmail(email) {
const [rows] = await pool.execute(
'SELECT * FROM users WHERE email = ? LIMIT 1',
[email]
);

return rows[0] || null;
}

async function findUserById(id) {
const [rows] = await pool.execute(
'SELECT id, first_name, last_name, email, phone, role, status, created_at FROM users WHERE id = ? LIMIT 1',
[id]
);

return rows[0] || null;

}

async function createUser(user) {
const {
first_name,
last_name,
email,
password_hash,
phone
} = user;

const [result] = await pool.execute(
    `INSERT INTO users
    (first_name, last_name, email, password_hash, phone, role)
    VALUES (?, ?, ?, ?, ?, 'customer')`,
    [first_name, last_name, email, password_hash, phone || null]
);

return findUserById(result.insertId);

}

async function updateUserProfile(userId, userData){
    const{
        first_name,
        last_name,
        phone
    } = userData

    const [result] = await pool.execute(
        `UPDATE users 
        SET first_name = ?,
        last_name = ?,
        phone = ?
        WHERE id = ?`,

        [
            first_name,
            last_name,
            phone || null,
            userId
        ]
    );
    return result.affectedRows > 0;
}

// Update user's password
async function changePassword(userId, passwordHash) {
    const [result] = await pool.execute(
        `UPDATE users
         SET password_hash = ?
         WHERE id = ?`,
        [passwordHash, userId]
    );

    return result.affectedRows > 0;
}

async function getUserPasswordHash(userId) {
    const [rows] = await pool.execute(
        'SELECT password_hash FROM users WHERE id = ? LIMIT 1',
        [userId]
    );

    return rows[0] || null;
}

async function getAllCustomers() {
    const [rows] = await pool.execute(
        `SELECT 
            id,
            first_name,
            last_name,
            email,
            phone,
            status,
            created_at
         FROM users
         WHERE role = 'customer'
         ORDER BY created_at DESC`
    );

    return rows;
}

async function getCustomerById(id) {
    const [rows] = await pool.execute(
        `SELECT 
            id,
            first_name,
            last_name,
            email,
            phone,
            role,
            status,
            created_at
         FROM users
         WHERE id = ? AND role = 'customer'
         LIMIT 1`,
        [id]
    );

    return rows[0] || null;
}

async function updateCustomerStatus(id, status) {
    const allowedStatuses = ['active', 'inactive', 'suspended'];

    if (!allowedStatuses.includes(status)) {
        throw new Error('Invalid customer status');
    }

    const [result] = await pool.execute(
        `UPDATE users
         SET status = ?
         WHERE id = ? AND role = 'customer'`,
        [status, id]
    );

    return result.affectedRows > 0;
}

module.exports = {
findUserByEmail,
findUserById,
createUser,
updateUserProfile,
changePassword,
getUserPasswordHash,
getAllCustomers,
getCustomerById,
updateCustomerStatus
}; 
