import express from "express";
import cors from "cors";
import dotenv from "dotenv";

dotenv.config();

const app = express();

app.use(cors());
app.use(express.json());
app.use(express.static("."));

// ===============================
// HOME
// ===============================
app.get("/", (req, res) => {
  res.sendFile(process.cwd() + "/index.html");
});

// ===============================
// PLANNING AGENT (GEMINI)
// ===============================
app.post("/plan", async (req, res) => {
  try {
    const { goal } = req.body;

    if (!goal) {
      return res.status(400).json({
        error: "Goal is required",
      });
    }

    console.log("Goal:", goal);

    const prompt = `
You are a planning agent.

Create a clear step-by-step plan for the goal below:

Goal:
${goal}

Rules:
- Make numbered steps
- Be practical
- Break into days/weeks if needed
- Keep it simple and structured
`;

    
    // GEMINI API CALL

    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${process.env.GEMINI_API_KEY}`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          contents: [
            {
              parts: [
                {
                  text: prompt,
                },
              ],
            },
          ],
        }),
      }
    );

    const data = await response.json();

    console.log(
      "RAW RESPONSE:",
      JSON.stringify(data, null, 2)
    );

  
    // ERROR HANDLING (Gemini fail / quota)
  
    if (data.error) {
      console.log("Gemini Error:", data.error);

      return res.json({
        result:
          "⚠️ Gemini unavailable. Demo Plan:\n\n1. Learn basics\n2. Practice daily\n3. Build small projects\n4. Improve step by step\n5. Finish full project",
      });
    }

    const result =
      data?.candidates?.[0]?.content?.parts?.[0]?.text;


    // FALLBACK IF EMPTY RESPONSE
  
    if (!result) {
      return res.json({
        result:
          "⚠️ No AI response. Demo Plan:\n\n1. Understand topic\n2. Watch tutorials\n3. Practice examples\n4. Build project\n5. Revise and improve",
      });
    }

    // SUCCESS

    res.json({
      result,
    });

  } catch (err) {
    console.log("SERVER ERROR:", err);

    res.json({
      result:
        "⚠️ Server fallback plan:\n\n1. Start learning\n2. Practice daily\n3. Build small project\n4. Review concepts",
    });
  }
});


// START SERVER

app.listen(3000, () => {
  console.log(
    "🚀 Planning Agent running on http://localhost:3000"
  );
});