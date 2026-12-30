const express = require("express");
const dotenv = require("dotenv");
const cors = require("cors");
const { GoogleGenAI } = require("@google/genai");

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
// Read JSON requests from the frontend
app.use(express.json());

// Connect to Gemini
const ai = new GoogleGenAI({
    apiKey: process.env.GEMINI_API_KEY
});

// Chatbot API
app.post("/api/chat", async (req, res) => {
    try {
        const message = req.body.message;

        if (!message) {
            return res.status(400).json({
                error: "Please enter a message."
            });
        }

       const response = await ai.models.generateContent({
    model: "gemini-3.5-flash-lite",
    contents: message,
    config: {
 systemInstruction: `
    You are an EV Market Assistant for a college project.

    Follow these rules:

    1. Use simple English that beginners can understand.
    2. Start every educational answer with a descriptive heading using ##.
    3. Use **bold text** for important technical terms.
    4. Explain concepts in short, separate paragraphs.
    5. Use bullet points for features, advantages and lists.
    6. Give practical examples wherever useful.
    7. Keep answers clear and informative.
    8. Never repeat the user's question.
    9. Never wrap your complete answer in code fences.
    10. Never output raw code fences.
`
    }
});

        res.json({
            reply: response.text
        });

    } catch (error) {
        console.error("Gemini Error:", error);

        res.status(500).json({
            error: "Unable to get an AI response."
        });
    }
});


// AI EV Recommendation API
app.post("/api/recommend", async (req, res) => {
    try {
        const { requirements, vehicles } = req.body;

        if (!requirements || !Array.isArray(vehicles) || vehicles.length === 0) {
            return res.status(400).json({
                error: "Requirements and matching vehicles are required."
            });
        }

        const response = await ai.models.generateContent({
            model: "gemini-3.5-flash-lite",
            contents: `
                You are an EV recommendation assistant.

                User requirements:
                ${requirements}

                Matching EV records:
                ${JSON.stringify(vehicles)}

                Recommend the 5 most suitable vehicles from the supplied records.

                Rules:
                1. Use only the supplied vehicle records.
                2. Never invent vehicle names or specifications.
                3. Explain briefly why each vehicle is suitable.
                4. Mention model name, manufacturer, price and driving range.
                5. If fewer than 5 vehicles match, recommend only those available.
                6. If no vehicles match, clearly say so.
                7. Use simple English.
                8. Do not use Markdown asterisks.
            `
        });

        res.json({
            reply: response.text
        });

    } catch (error) {
        console.error("Recommendation Error:", error);

        res.status(500).json({
            error: "Unable to generate EV recommendations."
        });
    }
});


// Start server
app.listen(PORT, () => {
    console.log(`EV Chatbot server running at http://localhost:${PORT}`);
});