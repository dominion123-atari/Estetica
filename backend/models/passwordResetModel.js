const { pool } = require('../config/db');

// Create or replace an OTP request
async function createResetRequest(userId, tokenHash, expiresAt) {
    const sql = `
        INSERT INTO password_resets
        (user_id, token_hash, expires_at, attempts, verified_at)
        VALUES (?, ?, ?, 0, NULL)
        ON DUPLICATE KEY UPDATE
        token_hash = VALUES(token_hash),
        expires_at = VALUES(expires_at),
        attempts = 0,
        verified_at = NULL,
        created_at = CURRENT_TIMESTAMP
    `;

    const [result] = await pool.execute(sql, [
        userId,
        tokenHash,
        expiresAt
    ]);

    return result;
}

// Find a valid OTP
async function findResetRequest(tokenHash) {
const [rows] = await pool.execute(
`SELECT * FROM password_resets
         WHERE token_hash = ?
         AND expires_at > NOW()
         LIMIT 1`,
[tokenHash]
);

return rows[0] || null;


}

// Find an active OTP request by user ID
async function findActiveResetRequestByUserId(userId) {
const [rows] = await pool.execute(
`SELECT * FROM password_resets
         WHERE user_id = ?
         AND expires_at > NOW()
         LIMIT 1`,
[userId]
);

return rows[0] || null;


}

// Increase failed OTP attempts
async function incrementAttempts(userId) {
const [result] = await pool.execute(
`UPDATE password_resets
         SET attempts = attempts + 1
         WHERE user_id = ?`,
[userId]
);
return result;
}

// Mark OTP as verified
async function markVerified(userId) {
const [result] = await pool.execute(
`UPDATE password_resets
         SET verified_at = NOW()
         WHERE user_id = ?
         AND expires_at > NOW()
         AND verified_at IS NULL`,
[userId]
);
return result;

}

// Find a verified password reset request
async function findVerifiedResetRequest(userId) {
const [rows] = await pool.execute(
`SELECT * FROM password_resets
         WHERE user_id = ?
         AND verified_at IS NOT NULL
         AND expires_at > NOW()
         LIMIT 1`,
[userId]
);

return rows[0] || null;

}

// Delete a reset request
async function deleteResetRequest(userId) {
const [result] = await pool.execute(
'DELETE FROM password_resets WHERE user_id = ?',
[userId]
);

return result;
}

// Remove expired reset requests
async function deleteExpiredRequests() {
const [result] = await pool.execute(
'DELETE FROM password_resets WHERE expires_at <= NOW()'
);


return result;


}

module.exports = {
createResetRequest,
findResetRequest,
findActiveResetRequestByUserId,
incrementAttempts,
markVerified,
findVerifiedResetRequest,
deleteResetRequest,
deleteExpiredRequests
};
