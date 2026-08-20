"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { getDocument } from "../../lib/api";

type QuizQ = {
  id: number;
  question: string;
  options: string[];
  correct_answer: string;
};

export default function QuizPage() {
  const { id } = useParams();
  const router = useRouter();

  const [docTitle, setDocTitle] = useState("");
  const [questions, setQuestions] = useState<QuizQ[]>([]);
  const [current, setCurrent] = useState(0);
  const [selected, setSelected] = useState<string | null>(null);
  const [answered, setAnswered] = useState(false);
  const [score, setScore] = useState(0);
  const [finished, setFinished] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getDocument(Number(id)).then((doc) => {
      setDocTitle(doc.title);
      setQuestions(doc.quiz);
      setLoading(false);
    });
  }, [id]);

  function handleSelect(option: string) {
    if (answered) return;

    setSelected(option);
    setAnswered(true);

    if (option === questions[current].correct_answer) {
      setScore((s) => s + 1);
    }
  }

  function handleNext() {
    if (current + 1 < questions.length) {
      setCurrent((c) => c + 1);
      setSelected(null);
      setAnswered(false);
    } else {
      setFinished(true);
    }
  }

  if (loading) {
    return (
      <main className="min-h-screen bg-paper flex items-center justify-center">
        <div className="text-center">
          <div className="w-10 h-10 border-4 border-rust/30 border-t-rust rounded-full animate-spin mx-auto mb-4" />
          <p className="text-ink-muted">Preparing your quiz...</p>
        </div>
      </main>
    );
  }

  if (questions.length === 0) {
    return (
      <main className="min-h-screen bg-paper flex items-center justify-center px-6">
        <div className="bg-surface border border-border rounded-3xl p-10 text-center max-w-md">
          <div className="w-16 h-16 rounded-2xl bg-rust/10 flex items-center justify-center mx-auto mb-5">
            <span className="text-3xl">📝</span>
          </div>

          <h2 className="font-heading text-2xl text-ink mb-2">No Quiz Found</h2>

          <p className="text-ink-muted mb-6">
            This document doesn't contain generated quiz questions yet.
          </p>

          <button
            onClick={() => router.push(`/document/${id}`)}
            className="px-6 py-3 rounded-xl bg-rust text-white font-medium hover:brightness-110 transition"
          >
            Back to Document
          </button>
        </div>
      </main>
    );
  }

  if (finished) {
    const percent = Math.round((score / questions.length) * 100);

    return (
      <main className="min-h-screen bg-paper flex items-center justify-center px-6">
        <div className="bg-surface border border-border rounded-3xl p-10 max-w-lg w-full shadow-2xl text-center">
          <div className="w-20 h-20 rounded-full bg-rust/10 flex items-center justify-center mx-auto mb-6">
            <span className="text-4xl">🏆</span>
          </div>

          <p className="text-xs uppercase tracking-[0.25em] text-rust font-semibold mb-2">
            Quiz Complete
          </p>

          <h1 className="font-heading text-5xl text-ink mb-3">{percent}%</h1>

          <p className="text-ink-muted mb-6">
            You answered{" "}
            <span className="text-ink font-semibold">
              {score} / {questions.length}
            </span>{" "}
            correctly.
          </p>

          <div className="w-full h-3 rounded-full bg-black/20 mb-8 overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-[#E07A45] to-[#C86432]"
              style={{ width: `${percent}%` }}
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <button
              onClick={() => {
                setCurrent(0);
                setSelected(null);
                setAnswered(false);
                setScore(0);
                setFinished(false);
              }}
              className="py-3 rounded-xl bg-rust text-white font-medium hover:brightness-110 transition"
            >
              🔁 Retake
            </button>

            <button
              onClick={() => router.push(`/document/${id}`)}
              className="py-3 rounded-xl border border-border text-ink hover:border-rust hover:text-rust transition"
            >
              Back
            </button>
          </div>
        </div>
      </main>
    );
  }

  const q = questions[current];
  const progress = ((current + 1) / questions.length) * 100;

  return (
    <main className="min-h-screen bg-paper">
      <div className="max-w-3xl mx-auto px-6 py-10">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <button
            onClick={() => router.push(`/document/${id}`)}
            className="text-sm text-ink-muted hover:text-rust transition flex items-center gap-2"
          >
            ← Back
          </button>

          <div className="bg-rust/10 border border-rust/20 px-4 py-2 rounded-xl text-rust font-semibold">
            {score} pts
          </div>
        </div>

        <div className="mb-8">
          <p className="text-xs uppercase tracking-[0.25em] text-rust font-semibold mb-2">
            AI Generated Quiz
          </p>

          <h1 className="font-heading text-3xl text-ink mb-2">{docTitle}</h1>

          <div className="flex justify-between text-sm text-ink-muted mb-3">
            <span>
              Question {current + 1} of {questions.length}
            </span>
            <span>{Math.round(progress)}%</span>
          </div>

          <div className="w-full h-2 rounded-full bg-black/20 overflow-hidden">
            <div
              className="h-full rounded-full bg-gradient-to-r from-[#E07A45] to-[#C86432] transition-all duration-500"
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>

        {/* Question Card */}
        <div className="bg-surface border border-border rounded-3xl p-8 shadow-xl">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-12 h-12 rounded-xl bg-rust/10 flex items-center justify-center">
              <span className="text-xl">❓</span>
            </div>

            <div>
              <p className="text-xs uppercase tracking-[0.2em] text-rust font-semibold">
                Current Question
              </p>
              <p className="text-sm text-ink-muted">Choose the best answer</p>
            </div>
          </div>

          <h2 className="font-heading text-2xl text-ink leading-relaxed mb-8">
            {q.question}
          </h2>

          <div className="space-y-4">
            {q.options.map((option, index) => {
              const isCorrect = option === q.correct_answer;
              const isSelected = option === selected;

              let classes =
                "border-border hover:border-rust/40 hover:bg-rust/5";

              if (answered && isCorrect) {
                classes = "border-green-500 bg-green-500/10 text-green-300";
              } else if (answered && isSelected && !isCorrect) {
                classes = "border-rust bg-rust/10 text-rust";
              }

              return (
                <button
                  key={option}
                  disabled={answered}
                  onClick={() => handleSelect(option)}
                  className={`w-full text-left rounded-2xl border p-5 transition-all duration-200 ${classes}`}
                >
                  <div className="flex items-center gap-4">
                    <div
                      className={`w-9 h-9 rounded-full flex items-center justify-center font-semibold ${
                        answered && isCorrect
                          ? "bg-green-500 text-white"
                          : answered && isSelected && !isCorrect
                            ? "bg-rust text-white"
                            : "bg-black/20 text-ink-muted"
                      }`}
                    >
                      {String.fromCharCode(65 + index)}
                    </div>

                    <span className="text-ink text-base">{option}</span>
                  </div>
                </button>
              );
            })}
          </div>

          {answered && (
            <div className="mt-8 flex items-center justify-between">
              <div>
                {selected === q.correct_answer ? (
                  <p className="text-green-400 font-medium">✓ Correct answer</p>
                ) : (
                  <p className="text-rust font-medium">✗ Incorrect answer</p>
                )}
              </div>

              <button
                onClick={handleNext}
                className="px-6 py-3 rounded-xl bg-gradient-to-r from-[#E07A45] to-[#C86432] text-white font-semibold hover:brightness-110 transition shadow-lg"
              >
                {current + 1 === questions.length
                  ? "See Results →"
                  : "Next Question →"}
              </button>
            </div>
          )}
        </div>
      </div>
    </main>
  );
}
