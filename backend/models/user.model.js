const db = require('../config/db.config');

const User = {
    findByName: async (name) => {
        const [rows] = await db.execute('SELECT * FROM users WHERE name = ?', [name]);
        return rows[0];
    },
    create: async (userData) => {
        const { name, phone, email } = userData;
        const [result] = await db.execute(
            'INSERT INTO users (name, phone, email) VALUES (?, ?, ?)',
            [name, phone, email]
        );
        return result.insertId;
    }
};

const Conversation = {
    save: async (userId, message, response) => {
        const [result] = await db.execute(
            'INSERT INTO conversations (user_id, message, response) VALUES (?, ?, ?)',
            [userId, message, response]
        );
        return result.insertId;
    },
    getByUserId: async (userId) => {
        const [rows] = await db.execute(
            'SELECT * FROM conversations WHERE user_id = ? ORDER BY created_at ASC',
            [userId]
        );
        return rows;
    }
};

module.exports = { User, Conversation };
