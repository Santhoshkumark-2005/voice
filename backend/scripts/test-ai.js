const { GoogleGenerativeAI } = require('@google/generative-ai');
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '../.env') });

async function deepDiagnostic() {
    console.log('--- Deep AI Diagnostic Start ---');
    const apiKey = process.env.GEMINI_API_KEY;
    
    if (!apiKey) {
        console.error('[Error] GEMINI_API_KEY missing in .env');
        return;
    }

    console.log(`[Info] Using API Key ending in: ...${apiKey.substring(apiKey.length-4)}`);
    
    // We will test both REST and SDK
    const modelNames = [
        "gemini-1.5-flash",
        "gemini-1.5-flash-latest",
        "gemini-1.5-pro",
        "gemini-pro",
        "gemini-1.0-pro"
    ];

    const versions = ['v1beta', 'v1'];
    
    console.log('\n--- Testing via SDK ---');
    const genAI = new GoogleGenerativeAI(apiKey);
    
    for (const name of modelNames) {
        try {
            const model = genAI.getGenerativeModel({ model: name });
            const result = await model.generateContent("Hi");
            const response = await result.response;
            console.log(`[SDK SUCCESS] Model '${name}' works. Response: ${response.text().trim().substring(0, 30)}...`);
            process.exit(0); // If SDK works, we are golden
        } catch (err) {
            console.log(`[SDK FAIL] Model '${name}': ${err.message}`);
        }
    }

    console.log('\n--- Testing via REST (v1beta) ---');
    for (const name of modelNames) {
        const url = `https://generativelanguage.googleapis.com/v1beta/models/${name}:generateContent?key=${apiKey}`;
        try {
            const resp = await fetch(url, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ contents: [{ parts: [{ text: "Hi" }] }] })
            });
            const data = await resp.json();
            if (data.candidates) {
                console.log(`[REST v1beta SUCCESS] Model '${name}' works.`);
                process.exit(0);
            } else {
                console.log(`[REST v1beta FAIL] Model '${name}': ${data.error?.message || 'Unknown error'}`);
            }
        } catch (err) {
            console.log(`[REST v1beta ERROR] Model '${name}': ${err.message}`);
        }
    }

    console.log('\n--- Testing via REST (v1) ---');
    for (const name of modelNames) {
        const url = `https://generativelanguage.googleapis.com/v1/models/${name}:generateContent?key=${apiKey}`;
        try {
            const resp = await fetch(url, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ contents: [{ parts: [{ text: "Hi" }] }] })
            });
            const data = await resp.json();
            if (data.candidates) {
                console.log(`[REST v1 SUCCESS] Model '${name}' works.`);
                process.exit(0);
            } else {
                console.log(`[REST v1 FAIL] Model '${name}': ${data.error?.message || 'Unknown error'}`);
            }
        } catch (err) {
            console.log(`[REST v1 ERROR] Model '${name}': ${err.message}`);
        }
    }

    console.log('\n--- Deep Diagnostic End ---');
}

deepDiagnostic();
