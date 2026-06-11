const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '../.env') });

async function checkAvailableModels() {
    const apiKey = process.env.GEMINI_API_KEY;
    console.log(`--- Checking available models for key ending in ...${apiKey.substring(apiKey.length-4)} ---`);
    
    // Test both v1 and v1beta
    const versions = ['v1', 'v1beta'];
    
    for (const v of versions) {
        const url = `https://generativelanguage.googleapis.com/${v}/models?key=${apiKey}`;
        try {
            console.log(`Checking ${v}...`);
            const resp = await fetch(url);
            const data = await resp.json();
            
            if (data.models) {
                console.log(`[Success] Found ${data.models.length} models in ${v}:`);
                data.models.forEach(m => console.log(` - ${m.name} (${m.supportedGenerationMethods.join(', ')})`));
            } else {
                console.log(`[Fail] No models found in ${v}:`, data.error?.message || 'Unknown error');
            }
        } catch (err) {
            console.log(`[Error] Failed to fetch ${v}:`, err.message);
        }
    }
}

checkAvailableModels();
