const { Conversation } = require('../models/user.model');
const env = require('../config/env.config');
const { GoogleGenerativeAI } = require('@google/generative-ai');

// Initialize Gemini API
const genAI = new GoogleGenerativeAI(env.GEMINI_API_KEY);

// Cache for the discovered models map: { 'model-id': 'version' }
let modelVersionMap = null;

/**
 * Dynamically discovers all available models and maps them to their working API versions.
 * This ensures we never hit a 404 by calling a model on the wrong version.
 */
async function getModelMap() {
    if (modelVersionMap) return modelVersionMap;

    const map = {};
    const versions = ['v1', 'v1beta'];
    console.log('[AI] Discovering Model-Version Map...');

    for (const v of versions) {
        try {
            const url = `https://generativelanguage.googleapis.com/${v}/models?key=${env.GEMINI_API_KEY}`;
            const resp = await fetch(url);
            if (!resp.ok) continue;

            const data = await resp.json();
            if (!data.models) continue;

            data.models.forEach(m => {
                const id = m.name.split('/').pop();
                // Store the version for this model. v1 is preferred over v1beta if both exist.
                if (!map[id]) map[id] = v;
            });
        } catch (err) {
            console.warn(`[AI Discovery] Version check for ${v} failed:`, err.message);
        }
    }

    modelVersionMap = map;
    console.log('[AI] Discovered Model Map:', JSON.stringify(modelVersionMap, null, 2));
    return modelVersionMap;
}

// Utility for sleep/delay
const delay = ms => new Promise(res => setTimeout(res, ms));

exports.askAI = async (req, res) => {
    try {
        const { message, userId } = req.body;

        if (!message || !userId) {
            return res.status(400).json({ error: 'Message and userId are required' });
        }

        console.log(`[AI] Processing message for user ${userId}...`);

        const modelMap = await getModelMap();
        let aiResponse = null;
        let lastError = null;
        
        // Strategy: Order models by priority and use their specific discovered versions
        const priorityKeys = [
            'gemini-1.5-flash',
            'gemini-2.0-flash',
            'gemini-1.5-pro',
            'gemini-pro',
            'gemini-1.0-pro'
        ];

        // Combine priority keys with any other models found, ensuring no dupes
        const candidateModels = [
            ...priorityKeys.filter(k => modelMap[k]),
            ...Object.keys(modelMap).filter(k => !priorityKeys.includes(k))
        ];

        for (const modelId of candidateModels) {
            const version = modelMap[modelId];
            console.log(`[AI] Attempting ${modelId} via ${version}...`);
            
            // Local SDK instance for this specific model-version pair
            const localGenAI = new GoogleGenerativeAI(env.GEMINI_API_KEY, { apiVersion: version });
            
            // Retry logic (ONLY for 503/Transient. 429 triggers instant fallback)
            for (let attempt = 1; attempt <= 2; attempt++) {
                try {
                    const model = localGenAI.getGenerativeModel({ model: modelId });
                    const prompt = `You are a friendly voice assistant. Respond in the same language as the user's question (e.g., if they ask in Tamil, respond in Tamil). Answer in 2 short sentences max. Question: ${message}`;
                    
                    const result = await model.generateContent(prompt);
                    const response = await result.response;
                    aiResponse = response.text();
                    
                    if (aiResponse) break; 
                } catch (apiError) {
                    lastError = apiError;
                    const errStatus = apiError.message;
                    
                    console.warn(`[AI] ${modelId} error:`, errStatus);

                    // If Quota Exceeded (429), move to NEXT model immediately
                    if (errStatus.includes('429') || errStatus.includes('quota')) {
                        console.error(`[AI] Quota hit for ${modelId}. Switching models...`);
                        attempt = 99; // Break retry loop
                        continue; 
                    }

                    // If Service Unavailable (503), retry once
                    if (errStatus.includes('503') || errStatus.includes('high demand')) {
                        if (attempt < 2) await delay(500 * attempt); 
                    } else {
                        attempt = 99; // Break for other errors
                    }
                }
            }
            
            if (aiResponse) {
                console.log(`[AI] SUCCESS: Responded using ${modelId}`);
                break;
            }
        }

        if (!aiResponse) {
            return res.status(503).json({ 
                error: 'AI service is currently unavailable or quota-limited across all models.',
                details: lastError?.message || 'Check Google AI Studio for quota status.'
            });
        }

        // Background save
        Conversation.save(userId, message, aiResponse).catch(err => {
            console.error('[DB Error] Failed to save conversation:', err.message);
        });

        res.json({ response: aiResponse });

    } catch (error) {
        console.error('[AI System Error]:', error.message);
        res.status(500).json({ error: 'System failure in AI engine.' });
    }
};

exports.getAIStatus = async (req, res) => {
    try {
        const map = await getModelMap();
        res.json({
            status: 'online',
            available_models: Object.keys(map).length,
            model_map: map,
            timestamp: new Date()
        });
    } catch (err) {
        res.status(500).json({ status: 'error', message: err.message });
    }
};

exports.getConversations = async (req, res) => {
    try {
        const { userId } = req.params;
        const history = await Conversation.getByUserId(userId);
        res.json(history);
    } catch (error) {
        console.error('Fetch history error:', error);
        res.status(500).json({ error: 'Server error' });
    }
};

