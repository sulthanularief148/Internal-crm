import { GoogleGenAI } from '@google/genai';

const apiKey = process.env.GEMINI_API_KEY;

// Lazy init the SDK
let ai: GoogleGenAI | null = null;

function getAiClient() {
  if (ai) return ai;
  if (apiKey) {
    try {
      ai = new GoogleGenAI({ apiKey });
      return ai;
    } catch (err) {
      console.error('❌ Failed to initialize GoogleGenAI client:', err);
      return null;
    }
  }
  return null;
}

// Fallback rule responses if no API key is set
const ruleBasedReplies = [
  {
    keywords: ['erp', 'fusionerp', 'fusion erp'],
    response: 'FusionERP is our centralized ERP  It starts at $499/mo (₹35,000/mo) and includes modules for Inventory, POS, HRMS, and CRM pipelines.'
  },
  {
    keywords: ['taxi', 'droptaxi', 'drop taxi'],
    response: 'DropTaxi is our fleet dispatch & logistics tracker. It features a React Native driver companion app, dispatcher screens, and automatic fare calculation. It starts at $399/mo (₹28,000/mo).'
  },
  {
    keywords: ['tech', 'stack', 'languages', 'react'],
    response: 'We build platforms using React, Next.js App Router, Node.js, Spring Boot, Python, MySQL, PostgreSQL, Docker, AWS, and Cloudflare VPS environments.'
  },
  {
    keywords: ['price', 'cost', 'budget'],
    response: 'Our licensed products range from $129/mo to $499/mo. For custom development, you can use our budget estimator on the website or fill out our project scope form to request an engineer review call.'
  },
  {
    keywords: ['contact', 'email', 'phone', 'address'],
    response: 'You can ping our engineers directly on WhatsApp (+91 9659051798), call us at +91 8248566678, or fill out the Project Intake form. Our studio is located in Collectorate Colony, Aminjikarai, Chennai, Greater Chennai, Tamil Nadu 600029.'
  }
];

export async function askGemini(promptText: string, history: Array<{ sender: 'ai' | 'user'; text: string }>) {
  const client = getAiClient();
  const lowerPrompt = promptText.toLowerCase();

  // 1. Try Gemini API first if client is ready
  if (client) {
    try {
      const contents = history.map(msg => ({
        role: msg.sender === 'user' ? 'user' : 'model',
        parts: [{ text: msg.text }]
      }));

      // Add user's new message
      contents.push({
        role: 'user',
        parts: [{ text: promptText }]
      });

      const response = await client.models.generateContent({
        model: 'gemini-2.5-flash',
        contents,
        config: {
          systemInstruction: 'You are WebFarm Technology AI advisor. Answer questions about WebFarm products (FusionERP, DropTaxi, AI Widget) and customized software engineering services. Keep answers extremely brief (2-3 sentences), confident, and technical. If the user wants to get a bespoke quote, tell them to log their requirements in the "Start Project" form on the page.'
        }
      });

      const replyText = response.text;
      if (replyText) {
        return replyText.trim();
      }
    } catch (err) {
      console.error('❌ Gemini generation failed, using rule-based fallback:', err);
    }
  }

  // 2. Fallback rule-based answering
  for (const rule of ruleBasedReplies) {
    if (rule.keywords.some(kw => lowerPrompt.includes(kw))) {
      return rule.response;
    }
  }

  // 3. Catch-all fallback reply
  return 'WebFarm FAQ assistant online. I can help answer questions about our SaaS modules (FusionERP, DropTaxi, CRM) or developer stack (Next.js, Node, Spring Boot, MySQL). Please describe your project requirements, or use the "Start Project" intake form below.';
}
