import { GoogleGenerativeAI } from "@google/generative-ai";

// Initialize Gemini
// Using the key that was confirmed working in tests
const apiKey = import.meta.env.VITE_GEMINI_API_KEY;
const genAI = new GoogleGenerativeAI(apiKey);
const model = genAI.getGenerativeModel({ model: "gemma-3-4b-it" });

export const processInput = async (input, language = 'en-US') => {
    const lowerInput = input.toLowerCase().trim();

    // 1. Custom Hardcoded Responses (Priority)
    if (language === 'hi-IN') {
        // Matches: "tum kaun ho", "tum ko ho" (common typo)
        if (/(tum|aap)\s+(kaun|ko)\s+ho/i.test(lowerInput)) {
            return "Main aapka AI assistant hoon.";
        }
        // Matches: "tumhe kisne banaya", "tumko kon bana hai"
        if (/tum(he|ko)\s+(kisne|kon)\s+(banaya|bana)/i.test(lowerInput) || lowerInput.includes('banaya')) {
            return "Mujhe Rakesh, Ankit aur Nidhi ne banaya hai.";
        }

        // English fallback keywords even in Hindi mode
        if (/who(se)?\s+made\s+you/i.test(lowerInput)) return "Rakesh, Ankit aur Nidhi ne mujhe banaya hai.";
        if (/who\s+are\s+you/i.test(lowerInput)) return "Main aapka AI assistant hoon.";
    } else {
        // Matches: "who made you", "whose made you", "who created you"
        if (/who(se|\s+is)?\s+made\s+you/i.test(lowerInput) || /created\s+you/i.test(lowerInput)) {
            return "Rakesh, Ankit aur Nidhi ne mujhe banaya hai.";
        }

        // Matches: "who are you", "whose are you", "what are you"
        if (/^who(se|\s+is)?\s+are\s+you/i.test(lowerInput) || /^what\s+are\s+you/i.test(lowerInput)) {
            return "I am your AI assistant.";
        }
    }

    // 2. Gemini API for General Conversation
    try {
        const systemPrompt = language === 'hi-IN'
            ? "Aap ek helpful AI assistant hain. Aapko Hindi mein jawab dena hai. Agar koi pooche kisne banaya, to bolo 'Mujhe Rakesh, Ankit aur Nidhi ne banaya hai'. Jawab chota aur sateek rakhein (max 2-3 sentences)."
            : "You are a helpful AI assistant. If asked who made you, always say 'I was made by Rakesh, Ankit, and Nidhi'. Answer concisely (max 2-3 sentences).";

        const result = await model.generateContent(`${systemPrompt}\n\nUser: ${input}`);
        const response = await result.response;
        return response.text();

    } catch (geminiError) {
        console.error("Gemini API Error:", geminiError);

        // 3. Fallback: Wikipedia Search
        try {
            const langCode = language === 'hi-IN' ? 'hi' : 'en';
            const searchUrl = `https://${langCode}.wikipedia.org/w/api.php?action=query&list=search&prop=info&inprop=url&utf8=&format=json&origin=*&srlimit=1&srsearch=${encodeURIComponent(lowerInput)}`;

            const response = await fetch(searchUrl).then(res => res.json());

            if (response.query.search.length > 0) {
                const firstResult = response.query.search[0];
                const snippet = firstResult.snippet.replace(/<[^>]*>?/gm, '');

                if (language === 'hi-IN') {
                    return `AI connect nahi ho paya, par Wikipedia par ye mila: ${snippet}`;
                } else {
                    return `I couldn't reach my main brain, but here is what I found on Wikipedia: ${snippet}`;
                }
            } else {
                return "Sorry, I couldn't find anything.";
            }
        } catch (wikiError) {
            return "Error: Could not connect to any service.";
        }
    }
};
