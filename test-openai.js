import OpenAI from "openai";

const openai = new OpenAI({
    apiKey: process.env.OPENAI_API_KEY,
});

async function test() {
    console.log("Testing OpenAI Connection...");

    // Test 1: gpt-5-nano (User Requested)
    try {
        console.log("\n--- Testing gpt-5-nano ---");
        const completion = await openai.chat.completions.create({
            model: "gpt-5-nano",
            messages: [{ role: "user", content: "Hello" }],
        });
        console.log("✅ Success (gpt-5-nano):", completion.choices[0].message.content);
    } catch (e) {
        console.log("❌ gpt-5-nano failed:", e.message);
    }

    // Test 2: gpt-3.5-turbo (Standard Fallback)
    try {
        console.log("\n--- Testing gpt-3.5-turbo ---");
        const completion = await openai.chat.completions.create({
            model: "gpt-3.5-turbo",
            messages: [{ role: "user", content: "Hello" }],
        });
        console.log("✅ Success (gpt-3.5-turbo):", completion.choices[0].message.content);
    } catch (e) {
        console.log("❌ gpt-3.5-turbo failed:", e.message);
    }
}

test();
