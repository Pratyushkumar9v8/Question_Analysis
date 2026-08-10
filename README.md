# AI Question Analysis Chatbot

A powerful AI-driven platform for analyzing coding, DSA, SQL, and aptitude questions. Upload a screenshot, paste an image from your clipboard, or simply type your question to have Google's Gemini AI solve, verify, and explain it step-by-step.

## 🚀 Features

- **Multi-modal Input**: Drag-and-drop images, paste directly from your clipboard (`Ctrl+V`/`Cmd+V`), or input text prompts directly.
- **Advanced AI Reasoning**: Powered by Google Gemini models for deep reasoning, code extraction, and solution generation.
- **Secure Authentication**: Secure login system via Google Authentication (powered by NextAuth.js).
- **Analysis History**: Automatically saves your past analyses to a PostgreSQL database, so you never lose your work.
- **Beautiful & Responsive UI**: Designed with Tailwind CSS, Lucide Icons, and Next.js App Router for a seamless experience.

## 🛠️ Tech Stack

- **Framework**: [Next.js](https://nextjs.org/) (App Router)
- **Database**: PostgreSQL with [Prisma ORM](https://www.prisma.io/)
- **Authentication**: [NextAuth.js](https://next-auth.js.org/)
- **AI Integration**: Google Generative AI SDK (Gemini)
- **Styling**: Tailwind CSS

## ⚙️ Getting Started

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
Create a `.env` file in the root of the project and populate it with the required API keys and database credentials. You'll need:
- `GEMINI_API_KEY`: Your Google Gemini API Key
- `DATABASE_URL`: Your PostgreSQL connection string
- `AUTH_GOOGLE_ID` / `AUTH_GOOGLE_SECRET`: Your Google OAuth Client credentials
- `AUTH_SECRET`: A secure random string for NextAuth session encryption

*(Example provided in `.env.example` if applicable)*

### 4. Run Database Migrations
Initialize the Prisma database schema:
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

This app is optimized to be deployed on platforms like **Prisma Compute** or **Vercel**. Ensure you add your environment variables to your deployment platform before building.

To deploy on Prisma Compute:
```bash
npx @prisma/cli@latest auth login
npx @prisma/cli@latest app deploy --prod --yes
```

## 📝 License

This project is open-source and free to use.
