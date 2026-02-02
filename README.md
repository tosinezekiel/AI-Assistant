# AI Chat App

A modern, AI-integrated web application built with Next.js, React, TypeScript, and Tailwind CSS.  powered by OpenAI.

## Tech Stack

- **Framework**: Next.js 16
- **UI Library**: React 19
- **Styling**: Tailwind CSS
- **Language**: TypeScript
- **API Integration**:OpenAI

## Getting Started

### Prerequisites

- Node.js 18+ installed
- npm or yarn package manager

### Installation

1. Install dependencies:
```bash
npm install
```

2. Supply OpenAI key
```bash
# cp .env.example .env
OPENAI_API_KEY=your_api_key_here
```

3. Set up the database:
```bash
npx prisma migrate deploy
npx prisma generate
```


4. Run the development server:
```bash
npm run dev
```

5. Open [http://localhost:3000](http://localhost:3000) in your browser

