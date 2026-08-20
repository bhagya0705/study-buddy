"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  uploadDocument,
  listDocuments,
  invalidateDocumentsCache,
  isLoggedIn,
  logout,
} from "./lib/api";
import { FileUpload } from "../components/ui/file-upload";

type DocumentSummary = {
  id: number;
  title: string;
  uploaded_at: string;
  flashcard_count: number;
  quiz_count: number;
};

export default function HomePage() {
  const [file, setFile] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [documents, setDocuments] = useState<DocumentSummary[]>([]);
  const [loadingDocs, setLoadingDocs] = useState(true);
  const [checkingAuth, setCheckingAuth] = useState(true);
  const router = useRouter();

  useEffect(() => {
    if (!isLoggedIn()) {
      router.push("/login");
      return;
    }
    setCheckingAuth(false);
    loadDocuments();
  }, []);

  async function loadDocuments() {
    try {
      const docs = await listDocuments();
      setDocuments(docs);
    } catch (err) {
      // Non-fatal
    } finally {
      setLoadingDocs(false);
    }
  }

  function handleFileChange(files: File[]) {
    setFile(files[0] || null);
  }

  async function handleUpload() {
    if (!file) return;
    setLoading(true);
    setError("");
    try {
      const data = await uploadDocument(file);
      invalidateDocumentsCache();
      router.push(`/document/${data.id}`);
    } catch (err: any) {
      setError(err?.response?.data?.detail || "Upload failed. Try again.");
    } finally {
      setLoading(false);
    }
  }

  function formatDate(dateStr: string) {
    const date = new Date(dateStr);
    return date.toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  }

  const totalDocuments = documents.length;
  const totalFlashcards = documents.reduce(
    (sum, d) => sum + (d.flashcard_count || 0),
    0,
  );
  const totalQuizzes = documents.reduce(
    (sum, d) => sum + (d.quiz_count || 0),
    0,
  );

  if (checkingAuth) {
    return (
      <div className="min-h-screen bg-paper flex items-center justify-center">
        <p className="text-ink-muted">Loading...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-paper">
      {/* Sticky navbar */}
      <nav className="sticky top-0 z-50 bg-paper/80 backdrop-blur-md border-b border-border">
        <div className="max-w-6xl mx-auto px-6 py-4 flex justify-between items-center">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-rust flex items-center justify-center">
              <span className="text-paper font-heading font-bold text-sm">
                S
              </span>
            </div>
            <span className="font-heading text-lg font-semibold text-ink">
              Study Buddy
            </span>
          </div>
          <button
            onClick={logout}
            className="text-sm text-ink-muted hover:text-ink border border-border hover:border-rust rounded-lg px-4 py-2 transition-colors"
          >
            Log out
          </button>
        </div>
      </nav>

      <main className="max-w-6xl mx-auto px-6 pb-24">
        {/* Hero */}
        <div className="text-center pt-16 pb-12">
          <p className="text-xs tracking-[0.2em] uppercase text-rust font-semibold mb-3">
            AI-Powered Learning
          </p>
          <h1 className="font-heading text-5xl font-semibold text-ink mb-4">
            Turn your notes into memory
          </h1>
          <p className="text-ink-muted text-lg max-w-xl mx-auto">
            Upload a PDF or text file. Get a summary, flashcards, and a quiz —
            built to help it stick.
          </p>
        </div>

        {/* Stats cards */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-12">
          <div className="bg-surface border border-border rounded-2xl p-6">
            <p className="text-ink-muted text-sm mb-1">Documents</p>
            <p className="font-heading text-3xl font-semibold text-ink">
              {totalDocuments}
            </p>
          </div>
          <div className="bg-surface border border-border rounded-2xl p-6">
            <p className="text-ink-muted text-sm mb-1">Flashcards Generated</p>
            <p className="font-heading text-3xl font-semibold text-ink">
              {totalFlashcards}
            </p>
          </div>
          <div className="bg-surface border border-border rounded-2xl p-6">
            <p className="text-ink-muted text-sm mb-1">Quizzes Generated</p>
            <p className="font-heading text-3xl font-semibold text-ink">
              {totalQuizzes}
            </p>
          </div>
        </div>

        {/* Upload card */}
        <div className="bg-surface border border-border rounded-2xl shadow-xl shadow-black/20 p-8 mb-16">
          <h2 className="font-heading text-xl font-semibold text-ink mb-1">
            Upload a document
          </h2>
          <p className="text-ink-muted text-sm mb-6">
            PDF or plain text, up to a few pages works best.
          </p>

          <div className="min-h-[280px]">
            <FileUpload onChange={handleFileChange} />
          </div>

          <div className="flex items-center justify-between mt-6">
            {error ? <p className="text-rust text-sm">{error}</p> : <span />}
            <button
              onClick={handleUpload}
              disabled={!file || loading}
              className="group inline-flex items-center justify-center gap-2 px-8 py-3 rounded-xl font-semibold text-white disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-300 bg-gradient-to-r from-[#E07A45] to-[#C86432] hover:from-[#EA8754] hover:to-[#D86F3B] shadow-lg shadow-[#C86432]/30 hover:shadow-xl hover:shadow-[#C86432]/40 hover:-translate-y-0.5"
            >
              {loading && (
                <svg
                  className="w-5 h-5 animate-spin"
                  viewBox="0 0 24 24"
                  fill="none"
                >
                  <circle
                    cx="12"
                    cy="12"
                    r="10"
                    stroke="currentColor"
                    strokeOpacity="0.25"
                    strokeWidth="4"
                  />
                  <path
                    d="M22 12a10 10 0 0 1-10 10"
                    stroke="currentColor"
                    strokeWidth="4"
                    strokeLinecap="round"
                  />
                </svg>
              )}

              {loading ? "Reading your notes..." : "Upload & Generate"}
            </button>
          </div>
        </div>

        {/* Document list */}
        <section>
          <div className="flex justify-between items-center mb-6">
            <h2 className="font-heading text-2xl font-semibold text-ink">
              Your Documents
            </h2>
            <span className="text-sm text-ink-muted">
              {totalDocuments} total
            </span>
          </div>

          {loadingDocs && <p className="text-ink-muted text-sm">Loading...</p>}

          {!loadingDocs && documents.length === 0 && (
            <div className="bg-surface border border-dashed border-border rounded-2xl p-12 text-center">
              <p className="text-ink-muted text-sm">
                Nothing here yet — upload your first document above to get
                started.
              </p>
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {documents.map((doc) => (
              <div
                key={doc.id}
                onClick={() => router.push(`/document/${doc.id}`)}
                className="group bg-surface border border-border rounded-2xl p-5 cursor-pointer hover:border-rust hover:-translate-y-0.5 hover:shadow-xl hover:shadow-black/20 transition-all duration-200"
              >
                <div className="flex items-start justify-between">
                  <div className="flex items-start gap-3 min-w-0">
                    <div className="w-10 h-10 shrink-0 rounded-lg bg-surface-alt flex items-center justify-center text-rust font-semibold text-xs">
                      {doc.title.split(".").pop()?.slice(0, 3).toUpperCase() ||
                        "DOC"}
                    </div>
                    <div className="min-w-0">
                      <p className="font-medium text-ink truncate">
                        {doc.title}
                      </p>
                      <p className="text-xs text-ink-muted mt-0.5">
                        {formatDate(doc.uploaded_at)}
                      </p>
                      <div className="flex gap-3 mt-2 text-xs text-ink-muted">
                        <span>{doc.flashcard_count} cards</span>
                        <span>{doc.quiz_count} quiz Qs</span>
                      </div>
                    </div>
                  </div>
                  <span className="text-ink-muted group-hover:text-rust group-hover:translate-x-0.5 transition-all shrink-0">
                    →
                  </span>
                </div>
              </div>
            ))}
          </div>
        </section>
      </main>
    </div>
  );
}

// "use client";

// import { useEffect, useState } from "react";
// import { useRouter } from "next/navigation";
// import { uploadDocument, listDocuments, isLoggedIn, logout } from "./lib/api";
// import { FileUpload } from "../components/ui/file-upload";

// type DocumentSummary = {
//   id: number;
//   title: string;
//   uploaded_at: string;
// };

// export default function HomePage() {
//   const [file, setFile] = useState<File | null>(null);
//   const [loading, setLoading] = useState(false);
//   const [error, setError] = useState("");
//   const [documents, setDocuments] = useState<DocumentSummary[]>([]);
//   const [loadingDocs, setLoadingDocs] = useState(true);
//   const [checkingAuth, setCheckingAuth] = useState(true);
//   const router = useRouter();

//   useEffect(() => {
//     if (!isLoggedIn()) {
//       router.push("/login");
//       return;
//     }
//     setCheckingAuth(false);
//     loadDocuments();
//   }, []);

//   async function loadDocuments() {
//     try {
//       const docs = await listDocuments();
//       setDocuments(docs);
//     } catch (err) {
//       // Non-fatal
//     } finally {
//       setLoadingDocs(false);
//     }
//   }

//   function handleFileChange(files: File[]) {
//     setFile(files[0] || null);
//   }

//   async function handleUpload() {
//     if (!file) return;
//     setLoading(true);
//     setError("");
//     try {
//       const data = await uploadDocument(file);
//       router.push(`/document/${data.id}`);
//     } catch (err: any) {
//       setError(err?.response?.data?.detail || "Upload failed. Try again.");
//     } finally {
//       setLoading(false);
//     }
//   }

//   function formatDate(dateStr: string) {
//     const date = new Date(dateStr);
//     return date.toLocaleDateString("en-IN", {
//       day: "numeric",
//       month: "short",
//       year: "numeric",
//     });
//   }

//   if (checkingAuth) {
//     return <p className="text-center pt-24 text-ink-muted">Loading...</p>;
//   }

//   return (
//     <main className="max-w-xl mx-auto pt-10 px-6 pb-24">
//       <div className="flex justify-end mb-6">
//         <button
//           onClick={logout}
//           className="
//     px-4 py-2
//     rounded-lg
//     border border-white/10
//     bg-white/[0.03]
//     text-stone-300
//     hover:bg-[#C86B3C]/10
//     hover:border-[#C86B3C]/40
//     hover:text-[#C86B3C]
//     transition-all duration-300
//     text-sm
//     font-medium
//   "
//         >
//           Log out
//         </button>
//       </div>

//       <div className="text-center mb-10">
//         <p className="text-xs tracking-[0.2em] uppercase text-rust font-semibold mb-2">
//           Study Buddy
//         </p>
//         <h1 className="font-heading text-4xl font-semibold text-ink mb-2">
//           Turn your notes into memory
//         </h1>
//         <p className="text-ink-muted">
//           Upload a PDF or text file. Get a summary, flashcards, and a quiz — built to help it stick.
//         </p>
//       </div>

//       <FileUpload onChange={handleFileChange} />

//       <div className="text-center mt-4">
//         <button
//           onClick={handleUpload}
//           disabled={!file || loading}
//           className="bg-ink text-paper px-6 py-2.5 rounded-sm font-medium disabled:opacity-30 hover:bg-rust transition-colors"
//         >
//           {loading ? "Reading your notes..." : "Upload & Generate"}
//         </button>
//       </div>

//       {error && <p className="text-rust mt-4 text-center text-sm">{error}</p>}

//       <section className="mt-14">
//         <h2 className="font-heading text-xl font-semibold text-ink mb-4 border-b border-border pb-2">
//           Your Documents
//         </h2>

//         {loadingDocs && <p className="text-ink-muted text-sm">Loading...</p>}

//         {!loadingDocs && documents.length === 0 && (
//           <p className="text-ink-muted text-sm italic">
//             Nothing here yet — upload your first document above.
//           </p>
//         )}

//         <div className="space-y-2">
//           {documents.map((doc) => (
//             <div
//               key={doc.id}
//               onClick={() => router.push(`/document/${doc.id}`)}
//               className="bg-surface border border-border p-4 rounded-sm cursor-pointer hover:border-rust transition-colors flex justify-between items-center"
//             >
//               <div>
//                 <p className="font-medium text-ink">{doc.title}</p>
//                 <p className="text-sm text-ink-muted">{formatDate(doc.uploaded_at)}</p>
//               </div>
//               <span className="text-ink-muted">→</span>
//             </div>
//           ))}
//         </div>
//       </section>
//     </main>
//   );
// }
