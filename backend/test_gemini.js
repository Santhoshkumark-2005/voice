const { GoogleGenerativeAI } = require('@google/generative-ai');
require('dotenv').config({ path: './backend/.env' });

async function testGemini() {
    try {
        const key = process.env.GEMINI_API_KEY;
        console.log('Using Key:', key ? key.substring(0, 5) + '...' : 'MISSING');
        
        const genAI = new GoogleGenerativeAI(key);
        const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });
        
        const result = await model.generateContent("Hello, are you working?");
        console.log('Full Response:', JSON.stringify(result, null, 2));
        console.log('AI Text:', result.response.text());
        console.log('SUCCESS');
    } catch (err) {
        console.error('GEMINI ERROR:', err.message);
        if (err.stack) console.error(err.stack);
    }
}

testGemini();
