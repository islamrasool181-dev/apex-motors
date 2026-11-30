"use client";

import { useState } from "react";
import { supabase } from "@/lib/supabase";
import { Send, CheckCircle, AlertCircle } from "lucide-react";

export default function GeneralInquiryForm() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    const { err: insertErr } = (await supabase.from("inquiries").insert([
      {
        name,
        email,
        phone,
        message,
        status: "unread",
      },
    ])) as any;

    setLoading(false);

    if (insertErr) {
      setError(insertErr.message || "Failed to submit message. Please try again.");
    } else {
      setSuccess(true);
    }
  };

  if (success) {
    return (
      <div className="mt-8 rounded-2xl border border-emerald-500/20 bg-emerald-500/10 p-8 text-center">
        <CheckCircle className="mx-auto h-12 w-12 text-emerald-400" />
        <h4 className="mt-4 font-display text-lg font-semibold text-white">Message Sent Successfully</h4>
        <p className="mt-2 text-sm text-zinc-400">Thank you for reaching out. A showroom specialist will contact you shortly.</p>
        <button
          onClick={() => {
            setSuccess(false);
            setName("");
            setEmail("");
            setPhone("");
            setMessage("");
          }}
          className="mt-6 rounded-xl bg-white/10 px-6 py-2.5 text-sm font-medium text-white transition hover:bg-white/20"
        >
          Send Another Message
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="mt-6 space-y-5">
      {error && (
        <div className="flex items-center gap-2 rounded-xl bg-red-500/10 p-4 text-sm text-red-400 border border-red-500/20">
          <AlertCircle className="h-5 w-5 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label className="block text-xs font-medium text-zinc-400">Full Name</label>
          <input
            type="text"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Alex Morgan"
            className="mt-1.5 w-full rounded-xl border border-white/10 bg-surface-2 px-4 py-3 text-sm text-white placeholder-zinc-600 focus:border-accent focus:outline-none"
          />
        </div>
        <div>
          <label className="block text-xs font-medium text-zinc-400">Phone Number</label>
          <input
            type="tel"
            required
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="+1 (555) 000-0000"
            className="mt-1.5 w-full rounded-xl border border-white/10 bg-surface-2 px-4 py-3 text-sm text-white placeholder-zinc-600 focus:border-accent focus:outline-none"
          />
        </div>
      </div>

      <div>
        <label className="block text-xs font-medium text-zinc-400">Email Address</label>
        <input
          type="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="alex@example.com"
          className="mt-1.5 w-full rounded-xl border border-white/10 bg-surface-2 px-4 py-3 text-sm text-white placeholder-zinc-600 focus:border-accent focus:outline-none"
        />
      </div>

      <div>
        <label className="block text-xs font-medium text-zinc-400">How can we help you? (Buying, Selling, Viewing)</label>
        <textarea
          rows={4}
          required
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder="I would like to schedule a test drive for..."
          className="mt-1.5 w-full rounded-xl border border-white/10 bg-surface-2 px-4 py-3 text-sm text-white placeholder-zinc-600 focus:border-accent focus:outline-none"
        />
      </div>

      <button
        type="submit"
        disabled={loading}
        className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-accent py-3.5 text-sm font-semibold text-white shadow-[0_0_20px_var(--accent-glow)] transition hover:brightness-110 disabled:opacity-50"
      >
        {loading ? (
          "Sending Message..."
        ) : (
          <>
            <Send className="h-4 w-4" /> Send Message
          </>
        )}
      </button>
    </form>
  );
}
