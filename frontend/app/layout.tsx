import "./globals.css";

export const metadata = {
  title: "Study Buddy - AI Flashcards & Quizzes",
  description: "Upload notes, get AI-generated summaries, flashcards, and quizzes.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="bg-paper min-h-screen">{children}</body>
    </html>
  );
}