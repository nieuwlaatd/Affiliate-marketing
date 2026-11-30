"use client";

import Link from "next/link";
import { useRef, useState } from "react";
import AsyncLabel from "./AsyncLabel";
import { useDelayedPending } from "@/lib/use-delayed-pending";
import { haptic } from "@/lib/haptics";
import { Icon } from "./Icon";
import { createClient } from "@/lib/supabase/client";
import Wordmark from "./shell/Wordmark";

export default function Footer() {
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<"idle" | "loading" | "success" | "error" | "invalid">("idle");
  // Async-knop: meteen uit, spinner pas na 300ms, dan minstens 500ms (DESIGN.md 8.5).
  const busy = useDelayedPending(status === "loading");
  const [shaking, setShaking] = useState(false);
  const input = useRef<HTMLInputElement>(null);

  async function handleSubscribe(e: React.FormEvent) {
    e.preventDefault();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setStatus("invalid");
      setShaking(true);
      haptic("error");
      input.current?.focus();
      return;
    }
    setStatus("loading");
    try {
      const supabase = createClient();
      const { error } = await supabase.from("email_subscribers").insert({ email });
      if (error) {
        if (error.code === "23505") {
          setStatus("success"); // Already subscribed
        } else {
          setStatus("error");
        }
      } else {
        setStatus("success");
        setEmail("");
      }
    } catch {
      setStatus("error");
    }
  }

  return (
    <footer className="border-t border-[var(--border)] bg-[var(--surface)]">
      <div className="mx-auto max-w-6xl px-4 py-12">
        <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-5">
          {/* Brand */}
          <div>
            <Link href="/" aria-label="BestBikeForMe home" className="inline-flex text-[var(--foreground)]">
              <Wordmark size="lg" />
            </Link>
            <p className="mt-2 text-sm text-[var(--muted)]">
              Independent e-bike comparisons and a Fit Check on specs, payload, battery safety and your state&apos;s rules, so you find the bike that fits you.
            </p>
          </div>

          {/* Tools */}
          <div>
            <h3 className="text-sm font-semibold text-[var(--foreground)]">Tools</h3>
            <nav className="mt-3 flex flex-col gap-2">
              <Link href="/fit-check" className="text-sm text-[var(--muted)] hover:text-[var(--foreground)]">Fit Check</Link>
              <Link href="/bikes" className="text-sm text-[var(--muted)] hover:text-[var(--foreground)]">All E-Bikes</Link>
              <Link href="/compare" className="text-sm text-[var(--muted)] hover:text-[var(--foreground)]">Compare E-Bikes</Link>
              <Link href="/stores" className="text-sm text-[var(--muted)] hover:text-[var(--foreground)]">Find a Dealer</Link>
            </nav>
          </div>

          {/* Blog */}
          <div>
            <h3 className="text-sm font-semibold text-[var(--foreground)]">Learn</h3>
            <nav className="mt-3 flex flex-col gap-2">
              <Link href="/blog" className="text-sm text-[var(--muted)] hover:text-[var(--foreground)]">All Articles</Link>
              <Link href="/blog/how-to-choose-an-electric-bike" className="text-sm text-[var(--muted)] hover:text-[var(--foreground)]">Buyer&apos;s Guide</Link>
              <Link href="/blog/ebike-laws" className="text-sm text-[var(--muted)] hover:text-[var(--foreground)]">E-Bike Classes Explained</Link>
              <Link href="/blog/ebike-battery-range-guide" className="text-sm text-[var(--muted)] hover:text-[var(--foreground)]">Battery &amp; Range Guide</Link>
              <Link href="/blog/ebike-maintenance-tips" className="text-sm text-[var(--muted)] hover:text-[var(--foreground)]">Maintenance Tips</Link>
              <Link href="/how-we-check" className="text-sm text-[var(--muted)] hover:text-[var(--foreground)]">How We Check</Link>
              <Link href="/about" className="text-sm text-[var(--muted)] hover:text-[var(--foreground)]">About Us</Link>
            </nav>
          </div>

          {/* Best E-Bikes */}
          <div>
            <h3 className="text-sm font-semibold text-[var(--foreground)]">Best E-Bikes</h3>
            <nav className="mt-3 flex flex-col gap-2">
              <Link href="/best/commuter-ebikes" className="text-sm text-[var(--muted)] hover:text-[var(--foreground)]">Best Commuter E-Bikes</Link>
              <Link href="/best/ebikes-under-1000" className="text-sm text-[var(--muted)] hover:text-[var(--foreground)]">Best Under $1,000</Link>
              <Link href="/best/ebikes-under-1500" className="text-sm text-[var(--muted)] hover:text-[var(--foreground)]">Best Under $1,500</Link>
              <Link href="/best/folding-ebikes" className="text-sm text-[var(--muted)] hover:text-[var(--foreground)]">Best Folding E-Bikes</Link>
              <Link href="/best/cargo-ebikes" className="text-sm text-[var(--muted)] hover:text-[var(--foreground)]">Best Cargo E-Bikes</Link>
              <Link href="/best/class-3-ebikes" className="text-sm text-[var(--muted)] hover:text-[var(--foreground)]">Best Class 3 E-Bikes</Link>
              <Link href="/best/ebikes-for-seniors" className="text-sm text-[var(--muted)] hover:text-[var(--foreground)]">Best for Seniors</Link>
            </nav>
          </div>

          {/* Newsletter */}
          <div>
            <h3 className="text-sm font-semibold text-[var(--foreground)]">Newsletter</h3>
            <p className="mt-2 text-sm text-[var(--muted)]">
              New checks, rule changes and price drops worth knowing. Unsubscribe anytime.
            </p>
            {status === "success" ? (
              <p role="status" className="mt-3 flex items-start gap-2 text-sm font-semibold text-[var(--foreground)]">
                <Icon name="check" size={18} style={{ color: "var(--highway)" }} />
                You are on the list. Want alerts for one bike? Save it, then turn on price alerts.
              </p>
            ) : (
              <form onSubmit={handleSubscribe} noValidate className="mt-3 flex flex-wrap gap-2 lg:flex-col">
                <label htmlFor="footer-email" className="sr-only">Email address</label>
                <input
                  ref={input}
                  id="footer-email"
                  type="email"
                  autoComplete="email"
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    if (status === "invalid") setStatus("idle");
                  }}
                  onAnimationEnd={() => setShaking(false)}
                  aria-invalid={status === "invalid" || undefined}
                  aria-describedby="footer-email-msg"
                  placeholder="you@email.com"
                  className={`${shaking ? "shake " : ""}min-h-12 w-full min-w-0 flex-[1_1_180px] rounded-[10px] border-2 bg-[var(--background)] px-3 text-base placeholder:text-[var(--muted)] focus:border-[var(--asphalt)] lg:flex-none ${status === "invalid" ? "border-[var(--heads-up)]" : "border-[var(--border)]"}`}
                />
                <button
                  type="submit"
                  disabled={status === "loading"}
                  className="press inline-flex min-h-12 shrink-0 items-center justify-center rounded-full border-2 border-[var(--asphalt)] bg-[var(--card-bg)] px-5 text-sm font-semibold hover:bg-[var(--asphalt)] hover:text-[var(--on-asphalt)] disabled:opacity-50"
                >
                  <AsyncLabel busy={busy} busyText="Signing up...">Sign me up</AsyncLabel>
                </button>
              </form>
            )}
            <p id="footer-email-msg" aria-live="polite" className="mt-2 text-sm font-semibold text-[var(--foreground)]">
              {status === "invalid" && "That email does not look right. Check it, for example name@gmail.com."}
              {status === "error" && "Something went wrong on our side. Try again in a minute."}
            </p>
          </div>
        </div>

        <div className="mt-8 border-t border-[var(--border)] pt-6 text-center text-xs text-[var(--muted)]">
          <p>
            <strong>Affiliate disclosure:</strong> Best Bike For Me is reader-supported. When you buy through links on
            our site, we may earn an affiliate commission at no extra cost to you. This never affects our
            rankings or recommendations. <Link href="/affiliate-disclosure" className="underline hover:text-[var(--foreground)]">Learn more</Link>.
          </p>
          <nav className="mt-3 flex flex-wrap justify-center gap-x-4 gap-y-1">
            <Link href="/about" className="hover:text-[var(--foreground)]">About</Link>
            <Link href="/how-we-check" className="hover:text-[var(--foreground)]">How We Check</Link>
            <Link href="/privacy" className="hover:text-[var(--foreground)]">Privacy Policy</Link>
            <Link href="/terms" className="hover:text-[var(--foreground)]">Terms of Service</Link>
            <Link href="/affiliate-disclosure" className="hover:text-[var(--foreground)]">Affiliate Disclosure</Link>
            <Link href="/disclaimer" className="hover:text-[var(--foreground)]">Disclaimer</Link>
          </nav>
          <p className="mt-3">&copy; {new Date().getFullYear()} Best Bike For Me. All rights reserved.</p>
        </div>
      </div>
    </footer>
  );
}
