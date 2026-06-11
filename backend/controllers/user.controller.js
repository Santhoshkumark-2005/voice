const { User } = require('../models/user.model');

exports.checkUser = async (req, res) => {
    try {
        const { name } = req.body;
        if (!name) return res.status(400).json({ error: 'Name is required' });

        console.log(`[Database] Checking if user exists: ${name}`);
        const user = await User.findByName(name);
        
        if (user) {
            console.log(`[Database] User found: ${user.id}`);
            res.json({ exists: true, user });
        } else {
            console.log(`[Database] User not found: ${name}`);
            res.json({ exists: false });
        }
    } catch (error) {
        console.error(`[Database Error] Check user failed for '${req.body.name}':`, error.message);
        if (error.code === 'ECONNREFUSED' || error.code === 'PROTOCOL_CONNECTION_LOST') {
            console.error('[Database Error] MySQL server is not reachable. Check if MySQL is running.');
        }
        res.status(500).json({ 
            error: 'Database connection failed.',
            details: error.code
        });
    }
};

exports.registerUser = async (req, res) => {
    try {
        const { name, phone, email } = req.body;
        
        if (!name || !phone || !email) {
            return res.status(400).json({ error: 'Missing required fields' });
        }
        
        if (phone.length !== 10) {
            return res.status(400).json({ error: 'Phone must be 10 digits' });
        }

        console.log(`[Database] Attempting to register: ${name}`);
        const userId = await User.create({ name, phone, email });
        
        const user = await User.findByName(name);
        
        if (!user) throw new Error('User creation succeeded but verification failed.');

        console.log(`[Database] Registration successful: ${user.id}`);
        res.json({ success: true, user });
    } catch (error) {
        if (error.code === 'ER_DUP_ENTRY') {
            return res.status(400).json({ error: 'This phone or email is already registered.' });
        }
        console.error('[Database Error] Registration failed:', error.message);
        res.status(500).json({ 
            error: 'Registration failed due to a database error.',
            details: error.code
        });
    }
};
