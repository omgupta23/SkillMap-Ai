const geminiClient = import("@google/genai").then(({ GoogleGenAI }) => {
  if (!process.env.GEMINI_API_KEY) {
    throw new Error("GEMINI_API_KEY is missing");
  }

  return new GoogleGenAI({
    apiKey: process.env.GEMINI_API_KEY,
  });
});

module.exports = geminiClient;
