const express = require('express');
const cors = require('cors');
const env = require('./config/env.config');
const userRoutes = require('./routes/user.routes');
const aiRoutes = require('./routes/ai.routes');

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// Request logging
app.use((req, res, next) => {
    console.log(`${new Date().toISOString()} ${req.method} ${req.url}`);
    next();
});

// Routes
app.use('/api', userRoutes);
app.use('/api', aiRoutes);

// Error Handler
app.use((err, req, res, next) => {
    console.error('[Global Error]:', err.stack);
    res.status(500).send({ error: 'Something broke!' });
});

const PORT = env.PORT || 5000;
const server = app.listen(PORT, async () => {
    console.log(`\n🚀 Server running on port ${PORT}`);
    
    // STARTUP DIAGNOSTIC
    const key = env.GEMINI_API_KEY;
    if (key) {
        console.log(`[CONFIG] Gemini API Key is LOADED (Ends in: ...${key.substring(key.length-4)})`);
    } else {
        console.error(`[CONFIG] !!! CRITICAL ERROR: Gemini API Key is MISSING !!!`);
    }

    // DATABASE CONNECTIVITY PING
    try {
        const db = require('./config/db.config');
        const [rows] = await db.execute('SELECT 1');
        console.log('[CONFIG] Database connection SUCCESSFUL');
    } catch (dbErr) {
        console.error('[CONFIG] !!! DATABASE CONNECTION FAILED !!!');
        console.error(`[CONFIG] Error: ${dbErr.message}`);
        console.log('[CONFIG] Check your DB credentials in .env and ensure MySQL is running.');
    }
    console.log('--------------------------------------------------\n');
});

// GLOBAL EXCEPTION HANDLING (Prevents server from crashing on unhandled promise rejections)
process.on('unhandledRejection', (reason, promise) => {
    console.error('[CRITICAL] Unhandled Rejection at:', promise, 'reason:', reason);
});

process.on('uncaughtException', (err) => {
    console.error('[CRITICAL] Uncaught Exception:', err);
    // Note: In production you might want to restart the process here
});
