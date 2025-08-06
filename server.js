const express = require("express");
const cors = require("cors");
const dotenv = require("dotenv");
const OpenAI = require("openai");
const { GoogleGenerativeAI } = require("@google/generative-ai");

dotenv.config();

const app = express();

// Middleware

app.use(cors());
app.use(express.json());

// initial openai

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY
});

// Initialize Gemini client
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });

app.post('/api/chat', async (req, res) => {
  try {
    const { message } = req.body;
    if (!message) {
      return res.status(400).json({ error: "Message is required" });
    }

    // Create prompt similar to OpenAI's chat structure
    const prompt = `You are a helpful and friendly AI Assistant. Provide clear, concise, and accurate responses.\nUser: ${message}`;

    // Generate response using Gemini
    const result = await model.generateContent(prompt);
    const aiResponse = result.response.text();

    res.json({ message: aiResponse });

  } catch (error) {
    console.error("error:", error);
    res.status(500).json({
      error: "An error occurred while processing your request",
      details: error.message,
    });
  }
});

// chat endpoint
// app.post('/api/chat', async (req, res) => {
//   try {
//     const { message } = req.body;
//     if (!message) {
//       return res.status(400).json({ error: "Message is required" })
//     }
//     const completion = await openai.chat.completions.create({
//       model: "gpt-4o-mini",
//       messages: [
//         {
//           role: "system",
//           content: "You are a helpful and friendly AI Assistant Provide clear, concise, and accurate response"
//         },
//         {
//           role: "user",
//           content: message
//         }
//       ],
//       temperature: 0.7,
//       max_tokens: 500,
//     });
//     const aiResponse = completion.choices[0].message.content;
//     res.json({ message: aiResponse });

//   } catch (error) {
//     console.error("error:", error);
//     res.status(500).json({
//       error: 'An error occurred while processing your request',
//       details: error.message
//     });
//   }
// });


// error haandling
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({
    error: "something broke",
    details: err.message
  })
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`server is running on port ${PORT}`);
})
