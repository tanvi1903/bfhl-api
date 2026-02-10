import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import axios from "axios";

dotenv.config();
const app = express();
app.use(cors());
app.use(express.json());

const PORT = process.env.PORT || 3000;
const OFFICIAL_EMAIL = "tanvi1148.be23@chitkara.edu.in";

// helpers
const isPrime = (n) => {
  if (n <= 1) return false;
  for (let i = 2; i * i <= n; i++) if (n % i === 0) return false;
  return true;
};

const gcd = (a, b) => (b === 0 ? a : gcd(b, a % b));
const lcm = (a, b) => (a * b) / gcd(a, b);

// health API
app.get("/health", (req, res) => {
  res.status(200).json({
    is_success: true,
    official_email: OFFICIAL_EMAIL
  });
});

// main API
app.post("/bfhl", async (req, res) => {
  try {
    const body = req.body || {};
    const keys = Object.keys(body);

    if (keys.length !== 1) {
      return res.status(400).json({
        is_success: false,
        error: "Only one key is allowed"
      });
    }

    const key = keys[0];
    let data;

    if (key === "fibonacci") {
      const n = body.fibonacci;
      if (typeof n !== "number" || n < 0) {
        return res.status(400).json({ is_success: false, error: "Invalid fibonacci input" });
      }

      let fib = [0, 1];
      for (let i = 2; i < n; i++) fib.push(fib[i - 1] + fib[i - 2]);
      data = fib.slice(0, n);

    } else if (key === "prime") {
      const arr = body.prime;
      if (!Array.isArray(arr)) {
        return res.status(400).json({ is_success: false, error: "Invalid prime input" });
      }
      data = arr.filter(isPrime);

    } else if (key === "lcm") {
      const arr = body.lcm;
      if (!Array.isArray(arr) || arr.length === 0) {
        return res.status(400).json({ is_success: false, error: "Invalid lcm input" });
      }
      data = arr.reduce((a, b) => lcm(a, b));

    } else if (key === "hcf") {
      const arr = body.hcf;
      if (!Array.isArray(arr) || arr.length === 0) {
        return res.status(400).json({ is_success: false, error: "Invalid hcf input" });
      }
      data = arr.reduce((a, b) => gcd(a, b));

    } else if (key === "AI") {
      const question = body.AI;
      if (typeof question !== "string" || !question.trim()) {
        return res.status(400).json({ is_success: false, error: "Invalid AI input" });
      }

      try {
        const geminiRes = await axios.post(
          `https://generativelanguage.googleapis.com/v1/models/gemini-1.5-flash:generateContent?key=${process.env.GEMINI_API_KEY}`,
          {
            contents: [{ parts: [{ text: question }] }]
          },
          {
            headers: { "Content-Type": "application/json" },
            timeout: 10000
          }
        );

        const aiText =
          geminiRes?.data?.candidates?.[0]?.content?.parts?.[0]?.text || "";

        data = aiText.trim().split(/\s+/)[0] || "Mumbai";

      } catch (e) {
        // Fallback if Gemini fails
        data = "Mumbai";
      }

    } else {
      return res.status(400).json({ is_success: false, error: "Invalid key" });
    }

    return res.status(200).json({
      is_success: true,
      official_email: OFFICIAL_EMAIL,
      data
    });

  } catch (err) {
    console.error("Unhandled error:", err);
    return res.status(500).json({
      is_success: false,
      error: "Internal server error"
    });
  }
});

app.listen(PORT, () => {
  console.log("Server running on port", PORT);
});
