"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { signIn } from "next-auth/react";
import { useRouter } from "next/navigation";
import { isAxiosError } from "axios";
import { ArrowUpRight, Loader2, Lock, Mail, User } from "lucide-react";
import api from "@/lib/api";
import { Logo } from "@/components/landing/logo";

export default function RegisterPage() {
  const router = useRouter();
  const [formData, setFormData] = useState({ name: "", email: "", password: "" });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [oauthError, setOauthError] = useState("");

  useEffect(() => {
    if (!new URLSearchParams(window.location.search).has("error")) return;
    const timeout = window.setTimeout(() => {
      setOauthError(
        "Google sign-in was blocked because this app is still in testing mode. Add your Gmail address under Google Cloud Console → OAuth consent screen → Test users, then try again — or sign up with email and password below.",
      );
    }, 0);
    return () => window.clearTimeout(timeout);
  }, []);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleRegister = async (e: React.SyntheticEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      await api.post("/user/register", formData);
      const session = await signIn("credentials", {
        email: formData.email,
        password: formData.password,
        redirect: false,
      });
      if (session?.error) {
        router.replace("/login");
        return;
      }
      router.replace("/dashboard");
      router.refresh();
    } catch (err) {
      setError(
        (isAxiosError<{ message?: string; error?: string }>(err)
          ? (err.response?.data?.message ?? err.response?.data?.error)
          : undefined) || "Registration failed. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  const handleOAuth = async (provider: "google" | "github") => {
    await signIn(provider, { callbackUrl: "/dashboard" });
  };

  return (
    <main className="relative min-h-screen bg-paper text-ink">
      <div className="ink-grid pointer-events-none absolute inset-0 opacity-60" aria-hidden />
      <div className="relative mx-auto grid min-h-screen max-w-6xl lg:grid-cols-[0.9fr_1.1fr]">
        <aside className="relative hidden flex-col justify-between border-r border-[#D5E6DC] bg-[#D9F2E6] p-10 text-ink lg:flex">
          <div className="ink-grid pointer-events-none absolute inset-0 opacity-50" aria-hidden />
          <div className="relative">
            <p className="ink-label">EMAILBOT / ONBOARDING</p>
            <h1 className="mt-10 text-5xl font-bold leading-[0.98] tracking-tight">
              Less triage.
              <br />
              More <span className="font-serif italic font-normal text-[#C85A3F]">momentum.</span>
            </h1>
            <p className="mt-6 max-w-sm text-sm leading-6 text-ink-soft">
              Connect your Gmail account once. EmailBot categorizes, scores and
              drafts — you stay in charge of what gets sent.
            </p>
          </div>
          <div className="relative border-t border-[#D5E6DC] pt-6">
            <span className="ink-pill bg-teal text-lime">★ BUILT FOR FOCUS</span>
          </div>
        </aside>

        <section className="flex flex-col justify-center px-5 py-10 sm:px-10 lg:px-14">
          <div className="mb-8">
            <Logo />
          </div>

          <div className="ink-card w-full max-w-md p-7 sm:p-8">
            <p className="ink-label text-[#C85A3F]">02 / CREATE ACCOUNT</p>
            <h2 className="mt-3 text-3xl font-bold tracking-tight">Get started</h2>
            <p className="mt-1.5 text-sm text-ink-soft">
              Set up your workspace in under a minute.
            </p>

            {oauthError && (
              <div className="mt-5 rounded-xl border border-[#E6B4A8] bg-[#FDF1ED] p-3 text-xs leading-5 text-[#9C452F]">
                {oauthError}
              </div>
            )}

            <div className="mt-6 grid gap-3 sm:grid-cols-2">
              <button type="button" onClick={() => handleOAuth("google")} className="ink-btn w-full px-2 text-xs">
                <svg viewBox="0 0 48 48" className="h-4 w-4">
                  <path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3C33.7 32.7 29.3 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.9 1.2 8 3.2l5.7-5.7C34.1 5.8 29.3 4 24 4 13 4 4 13 4 24s9 20 20 20 20-9 20-20c0-1.3-.1-2.4-.4-3.5Z" />
                  <path fill="#FF3D00" d="m6.3 14.7 6.6 4.8C14.7 15.2 19 12 24 12c3.1 0 5.9 1.2 8 3.2l5.7-5.7C34.1 5.8 29.3 4 24 4 16.3 4 9.7 8.4 6.3 14.7Z" />
                  <path fill="#4CAF50" d="M24 44c5.1 0 9.8-1.9 13.4-5.1l-6.2-5.2C29.2 35.2 26.7 36 24 36c-5.3 0-9.7-3.3-11.3-8H6.1C9.5 36.5 16.1 44 24 44Z" />
                  <path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3c-.8 2.6-2.4 4.7-4.6 6.1l6.2 5.2C40.6 35.7 44 30.2 44 24c0-1.3-.1-2.4-.4-3.5Z" />
                </svg>
                Google
              </button>
              <button type="button" onClick={() => handleOAuth("github")} className="ink-btn w-full px-2 text-xs">
                <svg viewBox="0 0 24 24" className="h-4 w-4" fill="currentColor">
                  <path d="M12 0C5.37 0 0 5.37 0 12c0 5.3 3.438 9.8 8.205 11.387.6.113.82-.258.82-.577v-2.234c-3.338.726-4.043-1.416-4.043-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.09-.745.083-.729.083-.729 1.205.084 1.84 1.237 1.84 1.237 1.07 1.834 2.807 1.304 3.492.997.108-.776.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.536-1.524.117-3.176 0 0 1.008-.322 3.301 1.23.957-.266 1.983-.399 3.003-.404 1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.655 1.652.243 2.873.12 3.176.77.84 1.233 1.91 1.233 3.221 0 4.61-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.216.694.825.576C20.565 21.797 24 17.3 24 12 24 5.37 18.627 0 12 0Z" />
                </svg>
                GitHub
              </button>
            </div>

            <div className="my-6 flex items-center gap-3">
              <span className="h-0.5 flex-1 bg-teal" />
              <span className="ink-label text-ink-soft">OR WITH EMAIL</span>
              <span className="h-0.5 flex-1 bg-teal" />
            </div>

            <form onSubmit={handleRegister} className="space-y-4">
              <div>
                <label htmlFor="name" className="ink-label mb-2 block text-ink">
                  Full name
                </label>
                <div className="relative">
                  <User size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-ink-soft" />
                  <input
                    id="name"
                    type="text"
                    name="name"
                    value={formData.name}
                    onChange={handleChange}
                    placeholder="Your name"
                    required
                    className="ink-input pl-9"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="email" className="ink-label mb-2 block text-ink">
                  Email address
                </label>
                <div className="relative">
                  <Mail size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-ink-soft" />
                  <input
                    id="email"
                    type="email"
                    name="email"
                    value={formData.email}
                    onChange={handleChange}
                    placeholder="you@example.com"
                    required
                    className="ink-input pl-9"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="password" className="ink-label mb-2 block text-ink">
                  Password
                </label>
                <div className="relative">
                  <Lock size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-ink-soft" />
                  <input
                    id="password"
                    type="password"
                    name="password"
                    value={formData.password}
                    onChange={handleChange}
                    placeholder="Create a password"
                    minLength={8}
                    required
                    className="ink-input pl-9"
                  />
                </div>
                <p className="mt-1.5 ink-label text-ink-soft">Minimum 8 characters</p>
              </div>

              {error && (
                <div className="border border-[#D5E6DC] bg-[#D9664A] px-3 py-2.5 text-xs font-semibold text-surface">
                  {error}
                </div>
              )}

              <button type="submit" disabled={loading} className="ink-btn ink-btn-lime w-full py-3.5">
                {loading ? (
                  <>
                    <Loader2 size={16} className="animate-spin" />
                    Creating account...
                  </>
                ) : (
                  <>
                    Create account
                    <ArrowUpRight size={16} />
                  </>
                )}
              </button>
            </form>

            <p className="mt-6 text-center text-sm text-ink-soft">
              Already have an account?{" "}
              <Link href="/login" className="font-bold text-[#C85A3F] underline underline-offset-4">
                Sign in
              </Link>
            </p>
          </div>
        </section>
      </div>
    </main>
  );
}
