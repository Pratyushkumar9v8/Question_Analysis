<div align="center">
  <h1>🤖 AI Question Analysis Chatbot</h1>
  <p>
    <strong>A powerful, AI-driven platform for analyzing and solving coding, DSA, SQL, and aptitude questions using Google's Gemini AI.</strong>
  </p>
  <br />
</div>

## ✨ Overview

The AI Question Analysis Chatbot is designed to help students, developers, and learners quickly break down and solve complex problems. Simply give the AI your question, and it will analyze, solve, verify, and explain it step-by-step.

Whether you have a screenshot of a tricky LeetCode problem, or you just want to type out an aptitude question, this tool handles it effortlessly!

## 🚀 Key Features

*   📸 **Multi-Modal Image Input**: 
    *   **Drag and Drop**: Simply drag an image file of your question directly into the app.
    *   **Copy & Paste**: Took a quick screenshot? Just press `Ctrl+V` (or `Cmd+V` on Mac) to paste the image directly from your clipboard!
*   ⌨️ **Text Input Support**: Don't have an image? You can simply type or paste text-only questions directly into the input box.
*   🧠 **Advanced AI Reasoning**: Powered by Google's state-of-the-art **Gemini AI** to extract code, reason through problems, and generate highly accurate solutions.
*   🔒 **Secure Authentication**: Safe, quick, and easy login via Google Authentication using NextAuth.js.
*   💾 **Persistent History**: Your past analyses are automatically saved to a PostgreSQL database, so you can revisit your tricky problems anytime.
*   🎨 **Beautiful & Responsive UI**: Clean, intuitive design built with Tailwind CSS and Lucide Icons, ensuring a great experience on both desktop and mobile.

## 🛠️ Tech Stack

*   **Frontend**: [Next.js](https://nextjs.org/) (App Router), Tailwind CSS, Lucide React
*   **Backend**: Next.js Server Actions & API Routes
*   **Database**: PostgreSQL with [Prisma ORM](https://www.prisma.io/)
*   **Authentication**: [NextAuth.js v5](https://authjs.dev/) (Auth.js)
*   **AI Integration**: Google Generative AI SDK (Gemini)

## 📖 Usage Guide

1.  **Sign In**: Click the "Sign in with Google" button to access the dashboard.
2.  **Submit a Question**:
    *   **Image**: Click the upload box to select an image, drag an image into the box, or simply **paste an image from your clipboard**.
    *   **Text**: Click the "Text Input" toggle to type your question directly.
3.  **Analyze**: Click "Analyze" and watch as the AI breaks down the problem, extracts the text/code, and provides a verified step-by-step solution.
4.  **Review History**: Visit the History tab to see all your past analyzed questions.

## ⚙️ Getting Started (Local Development)

### 1. Clone the repository
```bash
git clone <repository-url>
cd chatbot
```

### 2. Install dependencies
```bash
npm install
```

### 3. Setup Environment Variables
Create a `.env` file in the root of the project and populate it with the required API keys and database credentials. You will need:
```env
# AI
GEMINI_API_KEY="Your Google Gemini API Key"

# Database (PostgreSQL)
DATABASE_URL="Your PostgreSQL connection string"

# Authentication (NextAuth / Auth.js)
AUTH_SECRET="A secure random string (generate using 'npx auth secret')"
AUTH_GOOGLE_ID="Your Google OAuth Client ID"
AUTH_GOOGLE_SECRET="Your Google OAuth Client Secret"
```

### 4. Run Database Migrations
Initialize the Prisma database schema and push it to your database:
```bash
npx prisma generate
npx prisma db push
```

### 5. Start the Development Server
```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

## 🌐 Deployment

This app is optimized to be deployed on platforms like **Vercel** or **Prisma Compute**. 
Ensure you add your environment variables to your deployment platform before building.

To deploy on **Vercel**:
```bash
npm i -g vercel
vercel
vercel --prod
```

## 📝 License

This project is open-source and free to use.
