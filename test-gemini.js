import { GoogleGenerativeAI } from "@google/generative-ai";

const apiKey = process.env.GEMINI_API_KEY;
const genAI = new GoogleGenerativeAI(apiKey);

async function test() {
    console.log("Starting Gemini Model Connection Test (Standard SDK)...");

    // Test 1: Gemini 1.5 Flash
    try {
        console.log("\n--- Testing gemini-1.5-flash ---");
        const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });
        const result = await model.generateContent("Hello, are you there?");
        const response = await result.response;
        console.log("✅ Success (gemini-1.5-flash):", response.text());
    } catch (e) {
        console.error("❌ gemini-1.5-flash failed:", e.message);
    }

    // Test 2: Gemini Pro
    try {
        console.log("\n--- Testing gemini-pro ---");
        const model = genAI.getGenerativeModel({ model: "gemini-pro" });
        const result = await model.generateContent("Hello, are you there?");
        const response = await result.response;
        console.log("✅ Success (gemini-pro):", response.text());
    } catch (e) {
        console.error("❌ gemini-pro failed:", e.message);
    }
}

test();
