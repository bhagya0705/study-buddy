"use client";

import { useState, FormEvent, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { signup } from "../lib/api";
import { Mail, Lock, Eye, EyeOff, BookOpen, ArrowRight } from "lucide-react";

export default function SignupPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const router = useRouter();

  useEffect(() => {
    const token = localStorage.getItem("token");

    if (token) {
      router.replace("/");
    }
  }, [router]);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();

    setError("");

    if (password.length < 6) {
      setError("Password must be at least 6 characters.");
      return;
    }

    setLoading(true);

    try {
      const data = await signup(email, password);

      localStorage.setItem("token", data.access_token);

      router.push("/");
    } catch (err: any) {
      setError(
        err?.response?.data?.detail || "Signup failed. Please try again.",
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="min-h-screen bg-paper relative overflow-hidden">
      {/* Background Glow */}

      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute left-1/2 top-0 h-[500px] w-[700px] -translate-x-1/2 rounded-full bg-rust/5 blur-[120px]" />
      </div>

      <div className="relative z-10 flex min-h-screen items-center justify-center px-6 py-10">
        <div className="w-full max-w-md">
          {/* Logo */}

          <div className="mb-10 flex justify-center">
            <div className="flex items-center gap-3">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-rust text-paper shadow-lg shadow-rust/20">
                <BookOpen className="h-6 w-6" />
              </div>

              <div>
                <p className="text-xs uppercase tracking-[0.3em] text-rust font-semibold">
                  Study Buddy
                </p>

                <p className="font-heading text-2xl text-ink font-semibold">
                  Create Account
                </p>
              </div>
            </div>
          </div>

          {/* Card */}

          <div className="rounded-3xl border border-border bg-surface/80 backdrop-blur-xl shadow-2xl shadow-black/20 p-8">
            <div className="mb-8 text-center">
              <h1 className="font-heading text-4xl text-ink font-semibold mb-3">
                Join Study Buddy
              </h1>

              <p className="text-ink-muted leading-relaxed">
                Create your free account and start generating summaries,
                flashcards and quizzes in seconds.
              </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-6">
              {/* Email */}

              <div>
                <label className="mb-2 block text-sm font-medium text-ink-muted">
                  Email Address
                </label>

                <div className="relative">
                  <Mail className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-ink-muted" />

                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="Enter your email"
                    className="
                      w-full
                      rounded-xl
                      border
                      border-border
                      bg-paper/70
                      py-3
                      pl-12
                      pr-4
                      text-ink
                      placeholder:text-ink-muted
                      outline-none
                      transition-all
                      duration-300
                      focus:border-rust
                      focus:ring-4
                      focus:ring-rust/10
                    "
                  />
                </div>
              </div>

              {/* Password */}

              <div>
                <label className="mb-2 block text-sm font-medium text-ink-muted">
                  Password
                </label>

                <div className="relative">
                  <Lock className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-ink-muted" />

                  <input
                    type={showPassword ? "text" : "password"}
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Create a password"
                    className="
                      w-full
                      rounded-xl
                      border
                      border-border
                      bg-paper/70
                      py-3
                      pl-12
                      pr-12
                      text-ink
                      placeholder:text-ink-muted
                      outline-none
                      transition-all
                      duration-300
                      focus:border-rust
                      focus:ring-4
                      focus:ring-rust/10
                    "
                  />

                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-ink-muted hover:text-rust transition-colors"
                  >
                    {showPassword ? (
                      <Eye className="h-5 w-5" />
                    ) : (
                      <EyeOff className="h-5 w-5" />
                    )}
                  </button>
                </div>
              </div>

              {/* Error */}

              {error && (
                <div className="rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3">
                  <p className="text-sm text-red-300">{error}</p>
                </div>
              )}

              {/* Create Account Button */}

              <button
                type="submit"
                disabled={loading}
                className="
                  group
                  flex
                  w-full
                  items-center
                  justify-center
                  gap-2
                  rounded-xl
                  bg-rust
                  px-5
                  py-3.5
                  font-medium
                  text-paper
                  transition-all
                  duration-300
                  hover:-translate-y-0.5
                  hover:bg-rust/90
                  hover:shadow-lg
                  hover:shadow-rust/20
                  disabled:cursor-not-allowed
                  disabled:opacity-50
                "
              >
                {loading ? (
                  <>
                    <div className="h-5 w-5 animate-spin rounded-full border-2 border-paper border-t-transparent" />
                    <span>Creating Account...</span>
                  </>
                ) : (
                  <>
                    <span>Create Account</span>
                    <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                  </>
                )}
              </button>
            </form>

            {/* Divider */}

            <div className="my-8 flex items-center gap-4">
              <div className="h-px flex-1 bg-border" />

              <span className="text-xs uppercase tracking-[0.25em] text-ink-muted">
                OR
              </span>

              <div className="h-px flex-1 bg-border" />
            </div>

            {/* Login Link */}

            <div className="text-center">
              <p className="text-sm text-ink-muted">Already have an account?</p>

              <Link
                href="/login"
                className="
                  mt-3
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
                  transition-all
                  duration-300
                  hover:border-rust
                  hover:bg-rust/10
                "
              >
                Sign In
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>

          {/* Footer */}

          <p className="mt-8 text-center text-sm text-ink-muted">
            Your notes. Your AI tutor. Learn smarter every day.
          </p>
        </div>
      </div>
    </main>
  );
}

// "use client";

// import { useState, FormEvent } from "react";
// import { useRouter } from "next/navigation";
// import { signup } from "../lib/api";

// export default function SignupPage() {
//   const [email, setEmail] = useState("");
//   const [password, setPassword] = useState("");
//   const [error, setError] = useState("");
//   const [loading, setLoading] = useState(false);
//   const router = useRouter();

//   async function handleSubmit(e: FormEvent) {
//     e.preventDefault();
//     setError("");
//     if (password.length < 6) {
//       setError("Password must be at least 6 characters.");
//       return;
//     }
//     setLoading(true);
//     try {
//       const data = await signup(email, password);
//       localStorage.setItem("token", data.access_token);
//       router.push("/");
//     } catch (err: any) {
//       setError(err?.response?.data?.detail || "Signup failed. Try again.");
//     } finally {
//       setLoading(false);
//     }
//   }

//   return (
//     <main className="max-w-sm mx-auto pt-24 px-6">
//       <div className="text-center mb-8">
//         <p className="text-xs tracking-[0.2em] uppercase text-rust font-semibold mb-2">
//           Study Buddy
//         </p>
//         <h1 className="font-heading text-3xl font-semibold text-ink">Create your account</h1>
//       </div>

//       <form onSubmit={handleSubmit} className="bg-surface border border-border rounded-sm p-8 space-y-4">
//         <div>
//           <label className="block text-sm text-ink-muted mb-1">Email</label>
//           <input
//             type="email"
//             required
//             value={email}
//             onChange={(e) => setEmail(e.target.value)}
//             className="w-full border border-border rounded-sm px-3 py-2 text-ink bg-paper focus:outline-none focus:border-rust"
//           />
//         </div>
//         <div>
//           <label className="block text-sm text-ink-muted mb-1">Password</label>
//           <input
//             type="password"
//             required
//             value={password}
//             onChange={(e) => setPassword(e.target.value)}
//             className="w-full border border-border rounded-sm px-3 py-2 text-ink bg-paper focus:outline-none focus:border-rust"
//           />
//         </div>

//         {error && <p className="text-rust text-sm">{error}</p>}

//         <button
//           type="submit"
//           disabled={loading}
//           className="w-full bg-ink text-paper py-2.5 rounded-sm font-medium hover:bg-rust transition-colors disabled:opacity-40"
//         >
//           {loading ? "Creating account..." : "Sign Up"}
//         </button>
//       </form>

//       <p className="text-center text-sm text-ink-muted mt-6">
//         Already have an account?{" "}
//         <a href="/login" className="text-rust font-medium">Log in</a>
//       </p>
//     </main>
//   );
// }
