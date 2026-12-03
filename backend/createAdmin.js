const bcrypt = require('bcrypt');
const { pool } = require('./config/db');

async function createAdmin() {
    try {
        const first_name = 'Dominion';
        const last_name = 'Atari';
        const email = 'linusdominion8@gmail.com';
        const password = '1dominon234cana';
        const phone = '09126820100';

        const [existingUser] = await pool.execute(
            'SELECT id FROM users WHERE email = ?',
            [email]
        );

        if (existingUser.length > 0) {
            console.log('An account with this email already exists.');
            return;
        }

        const password_hash = await bcrypt.hash(password, 10);

        await pool.execute(
            `INSERT INTO users
            (first_name, last_name, email, password_hash, phone, role, status)
            VALUES (?, ?, ?, ?, ?, 'admin', 'active')`,
            [first_name, last_name, email, password_hash, phone]
        );

        console.log('Admin account created successfully.');

    } catch (error) {
        console.error('Error creating admin:', error.message);
    } finally {
        await pool.end();
    }
}

createAdmin();