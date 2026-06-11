const { GoogleGenerativeAI } = require('@google/generative-ai');
require('dotenv').config({ path: './backend/.env' });

async function listModels() {
    try {
        const key = process.env.GEMINI_API_KEY;
        console.log('Testing Key:', key ? key.substring(0, 5) + '...' : 'MISSING');
        
        const genAI = new GoogleGenerativeAI(key);
        // We use the older method or try to fetch models
        const model = genAI.getGenerativeModel({ model: "gemini-pro" });
        console.log('Attempting gemini-pro test...');
        const result = await model.generateContent("Hi");
        console.log('Gemini-pro status: SUCCESS');
        console.log('Reply:', result.response.text());
    } catch (err) {
        console.error('DIAGNOSTIC FAILED:', err.message);
        if (err.message.includes('404')) {
           console.log('PRO TIP: The model name might be gemini-pro or gemini-1.0-pro');
        }
    }
}

listModels();
