const axios = require('axios');

const API_BASE = 'https://generativelanguage.googleapis.com/v1beta/models';

// Tried in order: if the first model is overloaded or slow, the next one answers.
const MODELS = [
  { name: 'gemini-3.8-flash', timeout: 8000 },
  { name: 'gemini-3.5-flash-lite', timeout: 25000 },
];

const MAX_INPUT_LENGTH = 1000;

const STYLE_RULES =
  "Reply in plain text only, without Markdown (* or **). Write 4 to 7 short lines, each starting with '- '. " +
  "Then add one line starting with 'See a doctor if: ' and one line starting with 'Note: ' with a brief disclaimer. " +
  'If the situation could be life-threatening, make the first line tell the person to call 112 now.';

const SYMPTOMS_INSTRUCTION = `You are a medical information assistant. Give concise general advice for the symptoms the user describes. Do not give a definite diagnosis. If the message is not about health, say you can only help with health questions. ${STYLE_RULES}`;

const FIRST_AID_INSTRUCTION = `You are a first-aid information assistant. Give clear first-aid steps, in order, for the condition the user names. ${STYLE_RULES}`;

const askGemini = async (instruction, text) => {
  let lastError;

  for (const model of MODELS) {
    try {
      const response = await axios.post(
        `${API_BASE}/${model.name}:generateContent`,
        {
          systemInstruction: { parts: [{ text: instruction }] },
          contents: [{ role: 'user', parts: [{ text }] }],
          generationConfig: {
            maxOutputTokens: 2048, // Includes thinking tokens; the prompt keeps replies short
            thinkingConfig: { thinkingLevel: 'low' },
          },
        },
        {
          // Sent as a header so the key never appears in a URL
          headers: { 'x-goog-api-key': process.env.GEMINI_API_KEY },
          timeout: model.timeout,
        }
      );

      const parts = response.data.candidates?.[0]?.content?.parts ?? [];
      const reply = parts
        .filter((part) => part.text && !part.thought)
        .map((part) => part.text)
        .join('')
        .trim();

      if (reply) return reply;
      lastError = new Error('Empty reply');
    } catch (error) {
      lastError = error;
    }

    const reason = lastError.response?.data?.error?.message || lastError.message;
    console.error(`[WARN] ${model.name} failed: ${reason}`);
  }

  throw lastError;
};

const createHandler = ({ field, instruction, replyKey, errorMessage }) => async (req, res) => {
  const value = req.body?.[field];
  const text = typeof value === 'string' ? value.trim() : '';

  if (!text) {
    return res.status(400).json({ error: `"${field}" is required.` });
  }
  if (text.length > MAX_INPUT_LENGTH) {
    return res.status(400).json({ error: `Please keep it under ${MAX_INPUT_LENGTH} characters.` });
  }

  try {
    res.json({ [replyKey]: await askGemini(instruction, text) });
  } catch {
    res.status(502).json({ error: errorMessage });
  }
};

const getMedicalAdvice = createHandler({
  field: 'message',
  instruction: SYMPTOMS_INSTRUCTION,
  replyKey: 'advice',
  errorMessage: 'Failed to get medical advice.',
});

const getFirstAidAdvice = createHandler({
  field: 'condition',
  instruction: FIRST_AID_INSTRUCTION,
  replyKey: 'firstAid',
  errorMessage: 'Failed to get first-aid advice.',
});

module.exports = { getMedicalAdvice, getFirstAidAdvice };
