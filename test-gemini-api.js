// Test Gemini API with actual available models
const GEMINI_API_KEY = process.env.GEMINI_API_KEY;

const models = [
    'gemini-2.0-flash',
    'gemma-3-4b-it',
    'gemini-flash-latest'
];

async function testGeminiAPI() {
    console.log('Testing Gemini API with available models...\n');

    for (const model of models) {
        const GEMINI_API_URL = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`;

        console.log(`\n🔍 Testing model: ${model}`);

        try {
            const response = await fetch(`${GEMINI_API_URL}?key=${GEMINI_API_KEY}`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    contents: [{
                        parts: [{
                            text: 'Hello! Please respond with a simple greeting.'
                        }]
                    }]
                })
            });

            console.log(`Status: ${response.status} ${response.statusText}`);

            if (response.ok) {
                const data = await response.json();
                console.log('✅ SUCCESS!');

                if (data.candidates && data.candidates[0] && data.candidates[0].content) {
                    const text = data.candidates[0].content.parts[0].text;
                    console.log(`\n📝 AI Response: ${text}\n`);
                }

                console.log(`\n✅ WORKING MODEL: ${model}`);
                console.log('Use this model in your chatbot configuration!\n');
                return; // Exit on first success
            } else {
                const errorText = await response.text();
                console.log('❌ FAILED');
                console.log('Error:', errorText.substring(0, 200));
            }
        } catch (error) {
            console.log('❌ ERROR');
            console.error('Error details:', error.message);
        }
    }

    console.log('\n❌ All models failed!');
}

testGeminiAPI();
