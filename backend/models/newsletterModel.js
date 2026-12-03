const { pool } = require('../config/db');

async function subscribe(email) {
    const [result] = await pool.execute(
        `INSERT INTO newsletter_subscribers (email)
         VALUES (?)
         ON DUPLICATE KEY UPDATE
         status = 'subscribed',
         subscribed_at = CURRENT_TIMESTAMP`,
        [email]
    );

    return result;
}

module.exports = {
    subscribe
};