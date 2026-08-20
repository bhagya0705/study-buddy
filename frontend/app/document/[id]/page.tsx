"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { getDocument, getCachedDocument, submitReview } from "../../lib/api";
import {
  CardContainer,
  CardBody,
  CardItem,
} from "../../../components/ui/3d-card";

import {
  ArrowLeft,
  FileText,
  Brain,
  MessageSquare,
  ClipboardCheck,
  Sparkles,
  ArrowRight,
} from "lucide-react";

type Flashcard = {
  id: number;
  question: string;
  answer: string;
  times_reviewed: number;
  times_correct: number;
};

type QuizQuestion = {
  id: number;
  question: string;
};

type DocumentDetail = {
  id: number;
  title: string;
  summary: string;
  flashcards: Flashcard[];
  quiz: QuizQuestion[];
};

export default function DocumentPage() {
  const { id } = useParams();

  const [doc, setDoc] = useState<DocumentDetail | null>(() =>
    getCachedDocument(Number(id)),
  );

  const [flipped, setFlipped] = useState<{
    [key: number]: boolean;
  }>({});

  useEffect(() => {
    getDocument(Number(id)).then(setDoc);
  }, [id]);

  async function handleReview(
    cardId: number,
    result: "easy" | "medium" | "hard",
  ) {
    await submitReview(cardId, result);

    alert(`Marked as ${result}. Next review scheduled.`);
  }

  function recallStrength(card: Flashcard) {
    if (card.times_reviewed === 0) return null;

    return Math.round((card.times_correct / card.times_reviewed) * 100);
  }

  function toggleFlip(cardId: number) {
    setFlipped((prev) => ({
      ...prev,
      [cardId]: !prev[cardId],
    }));
  }

  if (!doc) {
    return (
      <main className="min-h-screen flex items-center justify-center">
        <p className="text-ink-muted text-lg">Loading your document...</p>
      </main>
    );
  }

  return (
    <main className="relative min-h-screen overflow-hidden bg-paper">
      {/* Background Glow */}

      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute left-1/2 top-0 h-[550px] w-[750px] -translate-x-1/2 rounded-full bg-rust/5 blur-[120px]" />
      </div>

      <div className="relative z-10 max-w-6xl mx-auto px-8 py-10">
        {/* Back Button */}

        <Link
          href="/"
          className="inline-flex items-center gap-2 text-ink-muted hover:text-rust transition-colors mb-8"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Dashboard
        </Link>

        {/* Hero */}

        <div className="mb-12">
          <p className="uppercase tracking-[0.25em] text-rust text-xs font-semibold mb-3">
            Document
          </p>

          <h1 className="font-heading text-5xl font-bold text-ink mb-4">
            {doc.title}
          </h1>

          <p className="text-lg text-ink-muted max-w-2xl leading-relaxed">
            Your AI-generated study companion. Review summaries, revise with
            flashcards, chat with your notes and test yourself.
          </p>
        </div>

        {/* Stats */}

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
          <div className="rounded-2xl border border-border bg-surface p-6 hover:-translate-y-1 transition-all duration-300">
            <div className="flex items-center gap-3 mb-5">
              <FileText className="w-6 h-6 text-rust" />

              <span className="text-ink-muted">Summary</span>
            </div>

            <p className="text-4xl font-bold text-ink">
              {doc.summary.split(" ").length}
            </p>

            <p className="text-sm text-ink-muted mt-1">Words Generated</p>
          </div>

          <div className="rounded-2xl border border-border bg-surface p-6 hover:-translate-y-1 transition-all duration-300">
            <div className="flex items-center gap-3 mb-5">
              <Brain className="w-6 h-6 text-rust" />

              <span className="text-ink-muted">Flashcards</span>
            </div>

            <p className="text-4xl font-bold text-ink">
              {doc.flashcards.length}
            </p>

            <p className="text-sm text-ink-muted mt-1">Ready to Review</p>
          </div>

          <div className="rounded-2xl border border-border bg-surface p-6 hover:-translate-y-1 transition-all duration-300">
            <div className="flex items-center gap-3 mb-5">
              <ClipboardCheck className="w-6 h-6 text-rust" />

              <span className="text-ink-muted">Quiz</span>
            </div>

            <p className="text-4xl font-bold text-ink">{doc.quiz.length}</p>

            <p className="text-sm text-ink-muted mt-1">Practice Questions</p>
          </div>
        </div>

        {/* Summary */}

        <section className="mb-14">
          <div className="rounded-3xl border border-border bg-surface p-8 shadow-xl">
            <div className="flex items-center gap-3 mb-6">
              <Sparkles className="w-6 h-6 text-rust" />

              <h2 className="font-heading text-2xl font-semibold text-ink">
                AI Summary
              </h2>
            </div>

            <p className="text-ink-muted leading-8 text-[17px]">
              {doc.summary}
            </p>
          </div>
        </section>

        {/* Quick Actions */}

        <section className="mb-16">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h2 className="font-heading text-3xl text-ink font-semibold">
                Study Tools
              </h2>

              <p className="text-ink-muted mt-2">
                Everything you need to master this document.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Review */}

            <Link
              href={`/review/${doc.id}`}
              className="group rounded-3xl border border-border bg-surface p-7 hover:border-rust hover:-translate-y-1 transition-all duration-300 shadow-lg"
            >
              <div className="flex items-center justify-between mb-6">
                <div className="h-14 w-14 rounded-2xl bg-rust/10 flex items-center justify-center">
                  <Brain className="w-7 h-7 text-rust" />
                </div>

                <ArrowRight className="w-5 h-5 text-ink-muted group-hover:text-rust group-hover:translate-x-1 transition-all" />
              </div>

              <h3 className="font-heading text-2xl text-ink font-semibold mb-3">
                Review Cards
              </h3>

              <p className="text-ink-muted leading-7">
                Practice using spaced repetition and strengthen long-term
                memory.
              </p>
            </Link>

            {/* Chat */}

            <Link
              href={`/chat/${doc.id}`}
              className="group rounded-3xl border border-border bg-surface p-7 hover:border-rust hover:-translate-y-1 transition-all duration-300 shadow-lg"
            >
              <div className="flex items-center justify-between mb-6">
                <div className="h-14 w-14 rounded-2xl bg-rust/10 flex items-center justify-center">
                  <MessageSquare className="w-7 h-7 text-rust" />
                </div>

                <ArrowRight className="w-5 h-5 text-ink-muted group-hover:text-rust group-hover:translate-x-1 transition-all" />
              </div>

              <h3 className="font-heading text-2xl text-ink font-semibold mb-3">
                AI Chat
              </h3>

              <p className="text-ink-muted leading-7">
                Ask questions about this document and receive instant AI-powered
                answers.
              </p>
            </Link>

            {/* Quiz */}

            <Link
              href={`/quiz/${doc.id}`}
              className="group rounded-3xl border border-border bg-surface p-7 hover:border-rust hover:-translate-y-1 transition-all duration-300 shadow-lg"
            >
              <div className="flex items-center justify-between mb-6">
                <div className="h-14 w-14 rounded-2xl bg-rust/10 flex items-center justify-center">
                  <ClipboardCheck className="w-7 h-7 text-rust" />
                </div>

                <ArrowRight className="w-5 h-5 text-ink-muted group-hover:text-rust group-hover:translate-x-1 transition-all" />
              </div>

              <h3 className="font-heading text-2xl text-ink font-semibold mb-3">
                Quiz Yourself
              </h3>

              <p className="text-ink-muted leading-7">
                Challenge yourself with AI-generated questions based on your
                notes.
              </p>
            </Link>
          </div>
        </section>

        {/* Flashcards */}

        <section className="mb-16">
          <div className="flex items-center justify-between mb-8">
            <div>
              <h2 className="font-heading text-3xl font-semibold text-ink">
                Flashcards
              </h2>

              <p className="text-ink-muted mt-2">
                Click any card to reveal the answer.
              </p>
            </div>

            <div className="rounded-xl bg-rust/10 px-4 py-2 text-rust font-semibold">
              {doc.flashcards.length} Cards
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-12 items-start">
            {doc.flashcards.map((card) => {
              const strength = recallStrength(card);
              const isFlipped = !!flipped[card.id];

              return (
                <div
                  key={card.id}
                  onClick={() => toggleFlip(card.id)}
                  className="cursor-pointer"
                >
                  <CardContainer className="!py-0" containerClassName="!py-0">
                    <CardBody
                      className="
          relative
          overflow-hidden
          rounded-3xl
          border
          border-border
          bg-surface
          p-8
          shadow-xl
          hover:border-rust
          transition-all
          duration-300
          "
                    >
                      {/* Top */}

                      <div className="flex items-start justify-between mb-6">
                        <div>
                          <p className="text-xs uppercase tracking-[0.25em] text-rust font-semibold">
                            Flashcard
                          </p>

                          <h3 className="font-heading text-2xl text-ink mt-2">
                            Question
                          </h3>
                        </div>

                        <div className="rounded-full bg-rust/10 px-4 py-2 text-rust text-sm font-medium">
                          #{card.id}
                        </div>
                      </div>

                      {/* Question */}

                      <CardItem translateZ="60">
                        <p className="text-lg text-ink font-medium leading-8">
                          {card.question}
                        </p>
                      </CardItem>

                      {/* Hint */}

                      {!isFlipped && (
                        <div className="mt-6 rounded-xl border border-dashed border-border p-4 text-center">
                          <p className="text-sm text-ink-muted">
                            👆 Click anywhere on the card to reveal the answer
                          </p>
                        </div>
                      )}

                      {/* Recall */}

                      <div className="mt-8">
                        <div className="flex justify-between mb-3">
                          <span className="text-sm text-ink-muted">
                            Recall Strength
                          </span>

                          <span className="text-sm font-semibold text-rust">
                            {strength !== null ? `${strength}%` : "New"}
                          </span>
                        </div>

                        <div className="h-3 w-full overflow-hidden rounded-full bg-paper">
                          {strength !== null ? (
                            <div
                              className="
                  h-full
                  rounded-full
                  transition-all
                  duration-700
                  "
                              style={{
                                width: `${strength}%`,
                                background:
                                  strength >= 70
                                    ? "#4B7F52"
                                    : strength >= 40
                                      ? "#C08A2E"
                                      : "#A8471E",
                              }}
                            />
                          ) : (
                            <div className="h-full w-[10%] rounded-full bg-ink-muted/30" />
                          )}
                        </div>
                      </div>

                      {/* Answer */}

                      {isFlipped && (
                        <>
                          <div className="my-8 border-t border-border" />

                          <CardItem translateZ="80">
                            <h4 className="font-heading text-xl text-ink mb-4">
                              Answer
                            </h4>

                            <p className="leading-8 text-ink-muted">
                              {card.answer}
                            </p>
                          </CardItem>

                          <CardItem translateZ="100">
                            <div className="mt-8">
                              <p className="text-sm uppercase tracking-[0.2em] text-rust mb-4">
                                How well did you remember?
                              </p>

                              <div className="flex flex-wrap gap-3">
                                <button
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    handleReview(card.id, "hard");
                                  }}
                                  className="
                      rounded-xl
                      border
                      border-red-500/30
                      px-5
                      py-2.5
                      text-red-400
                      hover:bg-red-500/10
                      transition
                      "
                                >
                                  😵 Hard
                                </button>

                                <button
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    handleReview(card.id, "medium");
                                  }}
                                  className="
                      rounded-xl
                      border
                      border-yellow-500/30
                      px-5
                      py-2.5
                      text-yellow-400
                      hover:bg-yellow-500/10
                      transition
                      "
                                >
                                  🙂 Medium
                                </button>

                                <button
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    handleReview(card.id, "easy");
                                  }}
                                  className="
                      rounded-xl
                      border
                      border-green-500/30
                      px-5
                      py-2.5
                      text-green-400
                      hover:bg-green-500/10
                      transition
                      "
                                >
                                  😎 Easy
                                </button>
                              </div>
                            </div>
                          </CardItem>
                        </>
                      )}
                    </CardBody>
                  </CardContainer>
                </div>
              );
            })}
          </div>
        </section>

        {/* Learning Hub */}

        <section className="mb-20">
          <div className="flex items-center justify-between mb-8">
            <div>
              <h2 className="font-heading text-3xl font-semibold text-ink">
                Continue Learning
              </h2>

              <p className="text-ink-muted mt-2">
                Explore your notes with AI or challenge yourself with a quiz.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {/* AI Chat */}

            <Link
              href={`/chat/${doc.id}`}
              className="
                group
                relative
                overflow-hidden
                rounded-3xl
                border
                border-border
                bg-surface
                p-8
                hover:border-rust
                hover:-translate-y-1
                transition-all
                duration-300
                shadow-xl
              "
            >
              <div className="absolute right-0 top-0 h-40 w-40 rounded-full bg-rust/5 blur-3xl" />

              <div className="relative">
                <div className="mb-6 flex h-16 w-16 items-center justify-center rounded-2xl bg-rust/10">
                  <MessageSquare className="h-8 w-8 text-rust" />
                </div>

                <h3 className="font-heading text-3xl font-semibold text-ink mb-4">
                  AI Chat
                </h3>

                <p className="text-ink-muted leading-7 mb-8">
                  Ask anything about this document. Get contextual answers
                  powered by AI.
                </p>

                <div className="inline-flex items-center gap-2 text-rust font-medium">
                  Open Chat
                  <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                </div>
              </div>
            </Link>

            {/* Quiz */}

            <Link
              href={`/quiz/${doc.id}`}
              className="
                group
                relative
                overflow-hidden
                rounded-3xl
                border
                border-border
                bg-surface
                p-8
                hover:border-rust
                hover:-translate-y-1
                transition-all
                duration-300
                shadow-xl
              "
            >
              <div className="absolute right-0 top-0 h-40 w-40 rounded-full bg-rust/5 blur-3xl" />

              <div className="relative">
                <div className="mb-6 flex h-16 w-16 items-center justify-center rounded-2xl bg-rust/10">
                  <ClipboardCheck className="h-8 w-8 text-rust" />
                </div>

                <h3 className="font-heading text-3xl font-semibold text-ink mb-4">
                  AI Quiz
                </h3>

                <p className="text-ink-muted leading-7 mb-8">
                  Challenge yourself with
                  {` `}
                  <span className="font-semibold text-ink">
                    {doc.quiz.length}
                  </span>
                  {` `}
                  AI-generated questions and track your understanding.
                </p>

                <div className="inline-flex items-center gap-2 text-rust font-medium">
                  Start Quiz
                  <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                </div>
              </div>
            </Link>
          </div>
        </section>

        {/* Footer */}

        <footer className="border-t border-border pt-10 pb-6">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-6">
            <div>
              <p className="font-heading text-2xl text-ink font-semibold">
                Keep Learning 📚
              </p>

              <p className="text-ink-muted mt-2">
                Every review strengthens your long-term memory.
              </p>
            </div>

            <Link
              href="/"
              className="
                inline-flex
                items-center
                gap-2
                rounded-xl
                border
                border-border
                px-5
                py-3
                text-rust
                font-medium
                hover:border-rust
                hover:bg-rust/10
                transition-all
              "
            >
              <ArrowLeft className="h-4 w-4" />
              Back to Dashboard
            </Link>
          </div>
        </footer>
      </div>
    </main>
  );
}

// "use client";

// import { useEffect, useState } from "react";
// import { useParams } from "next/navigation";
// import { getDocument, submitReview } from "../../lib/api";
// import { CardContainer, CardBody, CardItem } from "../../../components/ui/3d-card";

// type Flashcard = {
//   id: number;
//   question: string;
//   answer: string;
//   times_reviewed: number;
//   times_correct: number;
// };

// type QuizQuestion = {
//   id: number;
//   question: string;
// };

// type DocumentDetail = {
//   id: number;
//   title: string;
//   summary: string;
//   flashcards: Flashcard[];
//   quiz: QuizQuestion[];
// };

// export default function DocumentPage() {
//   const { id } = useParams();
//   const [doc, setDoc] = useState<DocumentDetail | null>(null);
//   const [flipped, setFlipped] = useState<{ [key: number]: boolean }>({});

//   useEffect(() => {
//     getDocument(Number(id)).then(setDoc);
//   }, [id]);

//   async function handleReview(cardId: number, result: "easy" | "medium" | "hard") {
//     await submitReview(cardId, result);
//     alert(`Marked as ${result}. Next review scheduled.`);
//   }

//   function recallStrength(card: Flashcard) {
//     if (card.times_reviewed === 0) return null;
//     return Math.round((card.times_correct / card.times_reviewed) * 100);
//   }

//   function toggleFlip(cardId: number) {
//     setFlipped((prev) => ({ ...prev, [cardId]: !prev[cardId] }));
//   }

//   if (!doc) {
//     return <p className="text-center pt-24 text-ink-muted">Loading...</p>;
//   }

//   return (
//     <main className="max-w-2xl mx-auto py-16 px-6">
//       <p className="text-xs tracking-[0.2em] uppercase text-rust font-semibold mb-2">
//         Document
//       </p>
//       <h1 className="font-heading text-3xl font-semibold text-ink mb-8">{doc.title}</h1>

//       <section className="mb-12">
//         <h2 className="font-heading text-lg font-semibold text-ink mb-3 border-b border-border pb-2">
//           Summary
//         </h2>
//         <p className="text-ink leading-relaxed bg-surface border border-border p-5 rounded-sm">
//           {doc.summary}
//         </p>
//       </section>

//       <section className="mb-12">
//         <div className="flex justify-between items-center mb-3 border-b border-border pb-2">
//           <h2 className="font-heading text-lg font-semibold text-ink">
//             Flashcards ({doc.flashcards.length})
//           </h2>
//         </div>

//         <a
//           href={`/review/${doc.id}`}
//           className="inline-block bg-ink text-paper px-5 py-2 rounded-sm text-sm font-medium mb-5 hover:bg-rust transition-colors"
//         >
//           Review Due Cards
//         </a>

//         <div className="space-y-6">
//           {doc.flashcards.map((card) => {
//             const strength = recallStrength(card);
//             const isFlipped = !!flipped[card.id];

//             return (
//               <div key={card.id} onClick={() => toggleFlip(card.id)} className="cursor-pointer">
//                 <CardContainer className="!py-0" containerClassName="!py-0">
//                   <CardBody className="!h-auto !w-full bg-surface border border-border p-5 rounded-sm">
//                     <CardItem translateZ="40" className="w-full">
//                       <p className="font-medium text-ink">{card.question}</p>
//                     </CardItem>

//                     <CardItem translateZ="20" className="w-full mt-2">
//                       <div className="h-1 w-full bg-surface-alt rounded-full overflow-hidden">
//                         {strength !== null ? (
//                           <div
//                             className="h-full rounded-full transition-all"
//                             style={{
//                               width: `${strength}%`,
//                               backgroundColor:
//                                 strength >= 70 ? "#4B7F52" : strength >= 40 ? "#C08A2E" : "#A8471E",
//                             }}
//                           />
//                         ) : (
//                           <div className="h-full w-[8%] bg-ink-muted/30 rounded-full" />
//                         )}
//                       </div>
//                     </CardItem>

//                     {isFlipped && (
//                       <>
//                         <CardItem translateZ="60" as="p" className="w-full text-ink-muted mt-3 border-t border-border pt-3">
//                           {card.answer}
//                         </CardItem>
//                         <CardItem translateZ="80" className="flex gap-2 mt-3">
//                           <button
//                             onClick={(e) => {
//                               e.stopPropagation();
//                               handleReview(card.id, "hard");
//                             }}
//                             className="text-sm px-3 py-1 border border-rust/30 text-rust rounded-sm hover:bg-rust/10"
//                           >
//                             Hard
//                           </button>
//                           <button
//                             onClick={(e) => {
//                               e.stopPropagation();
//                               handleReview(card.id, "medium");
//                             }}
//                             className="text-sm px-3 py-1 border border-amber/40 text-amber rounded-sm hover:bg-amber/10"
//                           >
//                             Medium
//                           </button>
//                           <button
//                             onClick={(e) => {
//                               e.stopPropagation();
//                               handleReview(card.id, "easy");
//                             }}
//                             className="text-sm px-3 py-1 border border-sage/40 text-sage rounded-sm hover:bg-sage/10"
//                           >
//                             Easy
//                           </button>
//                         </CardItem>
//                       </>
//                     )}
//                   </CardBody>
//                 </CardContainer>
//               </div>
//             );
//           })}
//         </div>
//       </section>

//       <section className="mb-12">
//         <h2 className="font-heading text-lg font-semibold text-ink mb-3 border-b border-border pb-2">
//           Chat with this Document
//         </h2>
//         <a
//           href={`/chat/${doc.id}`}
//           className="inline-block bg-ink text-paper px-5 py-2 rounded-sm text-sm font-medium hover:bg-rust transition-colors"
//         >
//           Ask a Question
//         </a>
//       </section>

//       <section>
//         <h2 className="font-heading text-lg font-semibold text-ink mb-3 border-b border-border pb-2">
//           Quiz ({doc.quiz.length} questions)
//         </h2>
//         <a
//           href={`/quiz/${doc.id}`}
//           className="inline-block bg-ink text-paper px-5 py-2 rounded-sm text-sm font-medium hover:bg-rust transition-colors"
//         >
//           Take Quiz
//         </a>
//       </section>
//     </main>
//   );
// }

// "use client";

// import { useEffect, useState } from "react";
// import { useParams } from "next/navigation";
// import { getDocument, submitReview } from "../../lib/api";

// type Flashcard = {
//   id: number;
//   question: string;
//   answer: string;
//   times_reviewed: number;
//   times_correct: number;
// };

// type QuizQuestion = {
//   id: number;
//   question: string;
// };

// type DocumentDetail = {
//   id: number;
//   title: string;
//   summary: string;
//   flashcards: Flashcard[];
//   quiz: QuizQuestion[];
// };

// export default function DocumentPage() {
//   const { id } = useParams();
//   const [doc, setDoc] = useState<DocumentDetail | null>(null);
//   const [flipped, setFlipped] = useState<{ [key: number]: boolean }>({});

//   useEffect(() => {
//     getDocument(Number(id)).then(setDoc);
//   }, [id]);

//   async function handleReview(cardId: number, result: "easy" | "medium" | "hard") {
//     await submitReview(cardId, result);
//     alert(`Marked as ${result}. Next review scheduled.`);
//   }

//   function recallStrength(card: Flashcard) {
//     if (card.times_reviewed === 0) return null;
//     return Math.round((card.times_correct / card.times_reviewed) * 100);
//   }

//   function toggleFlip(cardId: number) {
//     setFlipped((prev) => ({ ...prev, [cardId]: !prev[cardId] }));
//   }

//   if (!doc) {
//     return <p className="text-center pt-24 text-ink-muted">Loading...</p>;
//   }

//   return (
//     <main className="max-w-2xl mx-auto py-16 px-6">
//       <p className="text-xs tracking-[0.2em] uppercase text-rust font-semibold mb-2">
//         Document
//       </p>
//       <h1 className="font-heading text-3xl font-semibold text-ink mb-8">{doc.title}</h1>

//       <section className="mb-12">
//         <h2 className="font-heading text-lg font-semibold text-ink mb-3 border-b border-border pb-2">
//           Summary
//         </h2>
//         <p className="text-ink leading-relaxed bg-surface border border-border p-5 rounded-sm">
//           {doc.summary}
//         </p>
//       </section>

//       <section className="mb-12">
//         <div className="flex justify-between items-center mb-3 border-b border-border pb-2">
//           <h2 className="font-heading text-lg font-semibold text-ink">
//             Flashcards ({doc.flashcards.length})
//           </h2>
//         </div>

//         <a
//           href={`/review/${doc.id}`}
//           className="inline-block bg-ink text-paper px-5 py-2 rounded-sm text-sm font-medium mb-5 hover:bg-rust transition-colors"
//         >
//           Review Due Cards
//         </a>

//         <div className="space-y-3">
//           {doc.flashcards.map((card) => {
//             const strength = recallStrength(card);
//             const isFlipped = !!flipped[card.id];

//             return (
//               <div
//                 key={card.id}
//                 onClick={() => toggleFlip(card.id)}
//                 className="bg-surface border border-border p-4 rounded-sm cursor-pointer hover:border-rust/50 transition-colors"
//               >
//                 <p className="font-medium text-ink">{card.question}</p>

//                 <div className="mt-2 h-1 w-full bg-surface-alt rounded-full overflow-hidden">
//                   {strength !== null ? (
//                     <div
//                       className="h-full rounded-full transition-all"
//                       style={{
//                         width: `${strength}%`,
//                         backgroundColor:
//                           strength >= 70 ? "#4B7F52" : strength >= 40 ? "#C08A2E" : "#A8471E",
//                       }}
//                     />
//                   ) : (
//                     <div className="h-full w-[8%] bg-ink-muted/30 rounded-full" />
//                   )}
//                 </div>

//                 {isFlipped && (
//                   <div>
//                     <p className="text-ink-muted mt-3 border-t border-border pt-3">
//                       {card.answer}
//                     </p>
//                     <div className="flex gap-2 mt-3">
//                       <button
//                         onClick={(e) => {
//                           e.stopPropagation();
//                           handleReview(card.id, "hard");
//                         }}
//                         className="text-sm px-3 py-1 border border-rust/30 text-rust rounded-sm hover:bg-rust/10"
//                       >
//                         Hard
//                       </button>
//                       <button
//                         onClick={(e) => {
//                           e.stopPropagation();
//                           handleReview(card.id, "medium");
//                         }}
//                         className="text-sm px-3 py-1 border border-amber/40 text-amber rounded-sm hover:bg-amber/10"
//                       >
//                         Medium
//                       </button>
//                       <button
//                         onClick={(e) => {
//                           e.stopPropagation();
//                           handleReview(card.id, "easy");
//                         }}
//                         className="text-sm px-3 py-1 border border-sage/40 text-sage rounded-sm hover:bg-sage/10"
//                       >
//                         Easy
//                       </button>
//                     </div>
//                   </div>
//                 )}
//               </div>
//             );
//           })}
//         </div>
//       </section>

//       <section className="mb-12">
//         <h2 className="font-heading text-lg font-semibold text-ink mb-3 border-b border-border pb-2">
//           Chat with this Document
//         </h2>
//           <a
//           href={`/chat/${doc.id}`}
//           className="inline-block bg-ink text-paper px-5 py-2 rounded-sm text-sm font-medium hover:bg-rust transition-colors"
//         >
//           Ask a Question
//         </a>
//       </section>

//       <section>
//         <h2 className="font-heading text-lg font-semibold text-ink mb-3 border-b border-border pb-2">
//           Quiz ({doc.quiz.length} questions)
//         </h2>
//         <a
//           href={`/quiz/${doc.id}`}
//           className="inline-block bg-ink text-paper px-5 py-2 rounded-sm text-sm font-medium hover:bg-rust transition-colors"
//         >
//           Take Quiz
//         </a>
//       </section>
//     </main>
//   );
// }
