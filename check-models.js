import { GoogleGenerativeAI } from "@google/generative-ai";

const apiKey = process.env.GEMINI_API_KEY;
const genAI = new GoogleGenerativeAI(apiKey);

async function listModels() {
    try {
        console.log("Fetching available models...");
        const model = genAI.getGenerativeModel({ model: "gemini-pro" });
        // There isn't a direct "list models" in the simple client usage usually, 
        // but we can try to hit the endpoint or just test a known working one.

        // Actually, the SDK has a model manager in some versions, but let's just try to generate content with a few known variants.

        const modelsToTest = ["gemini-1.5-flash", "gemini-pro", "gemini-1.0-pro", "gemini-1.5-pro"];

        for (const modelName of modelsToTest) {
            try {
                console.log(`Testing ${modelName}...`);
                const model = genAI.getGenerativeModel({ model: modelName });
                const result = await model.generateContent("Hi");
                console.log(`✅ ${modelName} IS WORKING!`);
                console.log(result.response.text());
                return; // Found a working one!
            } catch (e) {
                console.log(`❌ ${modelName} failed: ${e.message}`);
            }
        }

        console.log("All models failed.");

    } catch (error) {
        console.error("Error:", error);
    }
}

listModels();
