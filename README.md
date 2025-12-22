# AI Nutrient Analyzer

**Modern Nutrition Science meets Ancient Ayurvedic Wisdom.**

The AI Nutrient Analyzer is a comprehensive wellness platform designed to provide personalized nutritional insights by combining advanced machine learning predictions with traditional Ayurvedic principles. It helps users understand their unique constitution (Dosha) and provides tailored recommendations for a balanced lifestyle.

---

## 🌟 Key Features

- **AI-Powered Nutrient Analysis**: Deep analysis of your dietary intake using ML models to predict potential deficiencies.
- **Ayurvedic Dosha Assessment**: Interactive quiz to determine your Ayurvedic constitution (Vata, Pitta, or Kapha).
- **Personalized Recommendations**: Integrated suggestions balancing modern RDA requirements with Ayurvedic dietary guidelines.
- **Progress Tracking**: Visual dashboard to monitor your health journey and nutrient balance over time.
- **Secure Authentication**: User management powered by NextAuth.js.

---

## 🚀 Tech Stack

- **Frontend**: [Next.js 14](https://nextjs.org/) (App Router), [Tailwind CSS](https://tailwindcss.com/), [Radix UI](https://www.radix-ui.com/), [Framer Motion](https://www.framer.com/motion/)
- **Backend/API**: Next.js API Routes, [Neon](https://neon.tech/) (Serverless PostgreSQL)
- **Database ORM**: [Drizzle ORM](https://orm.drizzle.team/)
- **Authentication**: [NextAuth.js](https://next-auth.js.org/)
- **Data Visualization**: [Recharts](https://recharts.org/)
- **Services**: Custom Analysis Service integrating ML and Ayurvedic logic.

---

## 🛠️ Getting Started

### Prerequisites

- [Node.js](https://nodejs.org/) (v18 or later)
- [PostgreSQL](https://www.postgresql.org/) database (or a [Neon](https://neon.tech/) account)

### Installation

1. **Clone the repository**:
   ```bash
   git clone https://github.com/your-username/AI-Nutrient-Analyzer.git
   cd AI-Nutrient-Analyzer
   ```

2. **Install dependencies**:
   ```bash
   npm install
   ```

3. **Set up environment variables**:
   Create a `.env` file in the root directory and add the following:
   ```env
   DATABASE_URL=your-postgresql-connection-string
   ML_SERVICE_URL=http://localhost:8000
   NEXTAUTH_SECRET=your-random-secret
   NEXTAUTH_URL=http://localhost:3000
   ```

4. **Initialize the database**:
   ```bash
   npx drizzle-kit push
   ```

5. **Run the development server**:
   ```bash
   npm run dev
   ```
   Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

---

## 📁 Project Structure

- `app/`: Next.js App Router pages and API routes.
- `components/`: Reusable UI components (Shadcn UI based).
- `services/`: Core logic for meal analysis and user management.
- `lib/`: Shared utilities and database configuration.
- `db/`: Schema definitions and migrations.
- `utils/`: Helper functions, including Ayurvedic logic.

---

## 🤝 Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## 📄 License

This project is licensed under the MIT License.
