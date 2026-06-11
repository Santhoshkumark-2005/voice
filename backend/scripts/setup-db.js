const mysql = require('mysql2/promise');
const fs = require('fs');
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '../.env') });

async function setup() {
    console.log('--- Database Setup Start ---');
    
    // Initial connection without database selected
    const connection = await mysql.createConnection({
        host: process.env.DB_HOST || 'localhost',
        user: process.env.DB_USER || 'root',
        password: process.env.DB_PASSWORD || '',
    });

    try {
        console.log(`Checking/Creating database: ${process.env.DB_NAME || 'ai_assistant'}`);
        await connection.query(`CREATE DATABASE IF NOT EXISTS ${process.env.DB_NAME || 'ai_assistant'}`);
        await connection.query(`USE ${process.env.DB_NAME || 'ai_assistant'}`);

        const schemaPath = path.join(__dirname, '../../database/schema.sql');
        console.log(`Reading schema from: ${schemaPath}`);
        const schema = fs.readFileSync(schemaPath, 'utf8');

        // Split schema by semicolon to run each query
        // Note: This is a simple split, might fail on complex triggers/procedures but works for basic CREATE TABLE
        const queries = schema
            .split(';')
            .map(q => q.trim())
            .filter(q => q.length > 0);

        for (const query of queries) {
            console.log(`Executing: ${query.substring(0, 50)}...`);
            await connection.query(query);
        }

        console.log('--- Database Setup Successful ---');
    } catch (error) {
        console.error('--- Database Setup Failed ---');
        console.error(error);
        process.exit(1);
    } finally {
        await connection.end();
    }
}

setup();
