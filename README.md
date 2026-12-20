# Lavender — AI Study Buddy

A lavender-and-cream AI chat application based on the supplied Session 4 starter project.

## Features
- Friendly, patient AI study-buddy system prompt.
- Conversation memory: previous user and assistant turns are loaded from MongoDB and sent with each new message.
- Gemini model selector using Gemini 3.5 Flash-Lite.
- Responsive EJS chat interface with Markdown-rendered AI replies.

## Tech stack
Node.js, Express, EJS, Vercel AI SDK, Google Gemini provider, MongoDB/Mongoose, CSS.

## Environment variables
Create a local `.env` file using `.env.example` as a template:
- `GOOGLE_GENERATIVE_AI_API_KEY` — Google AI Studio API key.
- `MONGO_URI` — MongoDB Atlas connection string.

Never commit `.env` or share its values publicly. `.env.example` contains placeholders only.

## Run locally
1. Install Node.js 20 or later.
2. Run `npm install`.
3. Copy `.env.example` to `.env`.
4. Replace both placeholder values in `.env` with your own credentials.
5. Ensure your MongoDB database user is permitted to connect from your network.
6. Run `npm run dev` or `npm start`.
7. Open http://localhost:3000.

## Deploy to Vercel
Import this repository into Vercel. Add `GOOGLE_GENERATIVE_AI_API_KEY` and `MONGO_URI` in Project Settings → Environment Variables, then deploy. Do not upload your local `.env` file to GitHub.

## Live application
Add your deployed Vercel URL here after deployment.

## Notes
Each turn is stored as a MongoDB document containing a user prompt and AI response. The app reconstructs alternating messages in chronological order for context. This starter implementation shares one chat history across visitors; add user authentication and conversation IDs before using it as a multi-user production service.
