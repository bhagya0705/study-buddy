"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { getDueCards, submitReview } from "../../lib/api";

type Flashcard = {
  id: number;
  question: string;
  answer: string;
};

export default function ReviewPage() {
  const { id } = useParams();
  const router = useRouter();

  const [cards, setCards] = useState<Flashcard[]>([]);
  const [loading, setLoading] = useState(true);
  const [revealed, setRevealed] = useState(false);
  const [reviewedCount, setReviewedCount] = useState(0);

  useEffect(() => {
    loadDueCards();
  }, [id]);

  async function loadDueCards() {
    const due = await getDueCards(Number(id));
    setCards(due);
    setLoading(false);
  }

  async function handleReview(result: "easy" | "medium" | "hard") {
    const current = cards[0];
    await submitReview(current.id, result);
    setCards(cards.slice(1));
    setRevealed(false);
    setReviewedCount((c) => c + 1);
  }

  if (loading)
    return (
      <p className="text-center pt-24 text-ink-muted">
        Loading today's review...
      </p>
    );

  if (cards.length === 0) {
    return (
      <main className="max-w-xl mx-auto pt-24 px-6 text-center">
        <p className="text-xs tracking-[0.2em] uppercase text-rust font-semibold mb-2">
          Review Session
        </p>
        <h1 className="font-heading text-3xl font-semibold text-ink mb-3">
          All done for today
        </h1>
        <p className="text-ink-muted mb-8">
          {reviewedCount > 0
            ? `You reviewed ${reviewedCount} card${reviewedCount === 1 ? "" : "s"}. Come back tomorrow for more.`
            : "No cards are due right now. Check back later."}
        </p>
        <button
          onClick={() => router.push(`/document/${id}`)}
          className="bg-ink text-paper px-6 py-2 rounded-sm font-medium hover:bg-rust transition-colors"
        >
          Back to Document
        </button>
      </main>
    );
  }

  const current = cards[0];

  return (
    <main className="max-w-xl mx-auto pt-16 px-6">
      <div className="flex justify-between items-center mb-8">
        <p className="text-xs tracking-[0.2em] uppercase text-rust font-semibold">
          {cards.length} card{cards.length === 1 ? "" : "s"} left today
        </p>
        <p className="text-sm text-ink-muted">Reviewed: {reviewedCount}</p>
      </div>

      <div
        onClick={() => setRevealed(!revealed)}
        className="bg-surface border border-border rounded-sm p-10 min-h-[220px] flex items-center justify-center text-center cursor-pointer hover:border-rust/40 transition-colors"
      >
        <p className="font-heading text-xl text-ink">
          {revealed ? current.answer : current.question}
        </p>
      </div>

      {!revealed && (
        <p className="text-center text-ink-muted text-sm mt-3">
          Click the card to reveal the answer
        </p>
      )}

      {revealed && (
        <div className="flex gap-3 justify-center mt-6">
          <button
            onClick={() => handleReview("hard")}
            className="px-6 py-2 border border-rust/40 text-rust rounded-sm font-medium hover:bg-rust/10"
          >
            Hard
          </button>
          <button
            onClick={() => handleReview("medium")}
            className="px-6 py-2 border border-amber/40 text-amber rounded-sm font-medium hover:bg-amber/10"
          >
            Medium
          </button>
          <button
            onClick={() => handleReview("easy")}
            className="px-6 py-2 border border-sage/40 text-sage rounded-sm font-medium hover:bg-sage/10"
          >
            Easy
          </button>
        </div>
      )}
    </main>
  );
}
