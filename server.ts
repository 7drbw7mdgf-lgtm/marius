import express from 'express';
import path from 'path';
import { createServer as createViteServer } from 'vite';
import { GoogleGenAI } from '@google/genai';

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // Wait to initialize GoogleGenAI until first request, to avoid crashing if GEMINI_API_KEY is not immediately present.
  let ai: GoogleGenAI | null = null;
  const getAi = () => {
    if (!ai) {
      if (!process.env.GEMINI_API_KEY) {
        throw new Error('GEMINI_API_KEY is not set');
      }
      ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
    }
    return ai;
  };

  app.post('/api/chat', async (req, res) => {
    try {
      const { input, previousInteractionId } = req.body;
      
      const interactionParams: any = {
        agent: "antigravity-preview-05-2026",
        input,
        environment: "remote",
      };
      
      if (previousInteractionId) {
         interactionParams.previous_interaction_id = previousInteractionId;
      }

      const client = getAi();
      const interaction = await client.interactions.create(interactionParams, { timeout: 300000 });
      
      let outputText = "";
      for (const step of interaction.steps) {
        if (step.type === 'model_output') {
          const textContent = step.content?.find(c => c.type === 'text');
          if (textContent && textContent.text) {
            outputText += textContent.text;
          }
        }
      }

      res.json({ text: outputText, interactionId: interaction.id });
    } catch (e: any) {
      console.error(e);
      res.status(500).json({ error: e.message });
    }
  });

  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on port ${PORT}`);
  });
}

startServer();
