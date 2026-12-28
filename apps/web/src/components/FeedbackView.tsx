import React, { useState } from 'react';
import { MessageSquarePlus, Send, Star, CheckCircle2, ExternalLink, Mail } from 'lucide-react';

const TELEGRAM_USERNAME = 'jetjetofficial2';
const VIBER_NUMBER = '+959673636576';
const CONTACT_EMAIL = 'zmyujatawng@gmail.com';

type FeedbackCategory = 'feature' | 'review' | 'bug' | 'contact';

const CATEGORIES: Array<{ id: FeedbackCategory; label: string }> = [
  { id: 'feature', label: 'Feature Request' },
  { id: 'review', label: 'App Review' },
  { id: 'bug', label: 'Bug Report' },
  { id: 'contact', label: 'General Contact' },
];

export function FeedbackView() {
  const [category, setCategory] = useState<FeedbackCategory>('feature');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [rating, setRating] = useState(5);
  const [message, setMessage] = useState('');
  const [status, setStatus] = useState<'idle' | 'sending' | 'sent' | 'error'>('idle');
  const [errorMsg, setErrorMsg] = useState('');

  const mailtoSubject = encodeURIComponent(
    `[To Do Lists] ${CATEGORIES.find((c) => c.id === category)?.label ?? 'Feedback'}`,
  );
  const mailtoBody = encodeURIComponent(
    [
      category === 'review' ? `Rating: ${rating}/5` : '',
      name.trim() ? `Name: ${name.trim()}` : '',
      email.trim() ? `Email: ${email.trim()}` : '',
      '',
      message.trim(),
    ]
      .filter((line, i, arr) => line !== '' || (i > 0 && arr[i - 1] !== ''))
      .join('\n'),
  );
  const mailtoHref = `mailto:${CONTACT_EMAIL}?subject=${mailtoSubject}&body=${mailtoBody}`;

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!message.trim()) return;

    setStatus('sending');
    setErrorMsg('');

    try {
      const res = await fetch('/api/feedback', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          category,
          name: name.trim() || undefined,
          email: email.trim() || undefined,
          rating: category === 'review' ? rating : undefined,
          message: message.trim(),
        }),
      });

      if (!res.ok) {
        const data = await res.json().catch(() => null);
        throw new Error(data?.error?.message || 'Failed to send feedback');
      }

      setStatus('sent');
      setMessage('');
      setName('');
      setEmail('');
    } catch (err) {
      setStatus('error');
      setErrorMsg(
        err instanceof Error
          ? err.message
          : 'Could not send right now. Please reach out via Telegram or Viber below.',
      );
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex items-start gap-3">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600 dark:bg-indigo-500/10 dark:text-indigo-400">
          <MessageSquarePlus className="h-5 w-5" />
        </div>
        <div>
          <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-100">
            Feedback &amp; Contact
          </h2>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Have a feature idea, review, or question? Send a message or contact me directly on
            Telegram or Viber.
          </p>
        </div>
      </div>

      {/* Direct Contact Cards */}
      <div className="grid gap-3 sm:grid-cols-3">
        <a
          href={`https://t.me/${TELEGRAM_USERNAME}`}
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center justify-between rounded-xl border border-slate-200 bg-white p-4 transition hover:border-sky-300 hover:bg-sky-50/40 dark:border-slate-800 dark:bg-slate-900 dark:hover:border-sky-500/40 dark:hover:bg-sky-500/5"
        >
          <div className="flex min-w-0 items-center gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-sky-100 text-sky-600 dark:bg-sky-500/15 dark:text-sky-400">
              <Send className="h-5 w-5" />
            </div>
            <div className="min-w-0">
              <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">Telegram</p>
              <p className="truncate text-xs text-slate-500 dark:text-slate-400">
                @{TELEGRAM_USERNAME}
              </p>
            </div>
          </div>
          <ExternalLink className="h-4 w-4 shrink-0 text-slate-400" />
        </a>

        <a
          href={`viber://chat?number=${encodeURIComponent(VIBER_NUMBER)}`}
          className="flex items-center justify-between rounded-xl border border-slate-200 bg-white p-4 transition hover:border-purple-300 hover:bg-purple-50/40 dark:border-slate-800 dark:bg-slate-900 dark:hover:border-purple-500/40 dark:hover:bg-purple-500/5"
        >
          <div className="flex min-w-0 items-center gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-purple-100 text-purple-600 dark:bg-purple-500/15 dark:text-purple-400">
              <svg
                viewBox="0 0 24 24"
                fill="currentColor"
                className="h-5 w-5"
                aria-hidden="true"
              >
                <path d="M11.4 0C9.473.028 5.333.344 3.02 2.467 1.294 4.177.696 6.684.633 9.79c-.06 3.107-.147 8.932 5.47 10.509h.005l-.005 2.41s-.038.977.61 1.177c.78.242 1.238-.502 1.984-1.307.41-.443.975-1.09 1.402-1.585 3.864.324 6.835-.418 7.17-.527.78-.252 5.197-.817 5.915-6.674.744-6.046-.362-9.865-2.345-11.58-.005-.005-.005-.005-.01-.01C20.233 1.716 17.813.063 12.193.005c0 0-.354-.022-.793-.005zm.074 1.682c.365-.002.663.014.663.014 4.865.05 7.213 1.466 7.72 1.923 1.662 1.418 2.52 4.832 1.894 9.93-.605 4.948-4.212 5.263-4.882 5.477-.28.09-2.893.74-6.178.523 0 0-2.448 2.95-3.213 3.718-.122.122-.262.17-.356.146-.132-.034-.168-.193-.166-.426l.02-3.013c-4.737-1.312-4.46-6.247-4.41-8.843.052-2.596.544-4.716 2-6.158C6.647 2.083 10.225 1.71 11.474 1.682zm.302 2.478c-.282 0-.51.227-.51.51 0 .28.228.508.51.508 2.755.02 4.977 2.275 4.96 5.03 0 .282.227.51.508.51.282 0 .51-.228.51-.51.022-3.317-2.66-6.026-5.978-6.048zm-3.268 1.46c-.34 0-.695.125-.99.383-.35.308-1.08.99-1.08 2.01 0 1.24.756 2.845 2.075 4.623 1.32 1.78 2.897 3.175 4.597 4.027 1.213.608 2.094.682 2.664.487.46-.157 1.073-.735 1.322-1.264.175-.372.104-.803-.183-1.064l-1.925-1.747c-.32-.29-.813-.265-1.102.056l-.482.536c-.185.206-.49.254-.73.112-.77-.454-1.588-1.158-2.297-1.99-.708-.83-1.275-1.744-1.6-2.57-.096-.244-.01-.522.203-.672l.582-.41c.348-.245.437-.722.2-1.074l-1.39-2.06c-.205-.302-.538-.355-.76-.355zm3.475.158c-.28 0-.508.227-.508.508 0 .282.227.51.508.51 1.74.01 3.144 1.433 3.133 3.174 0 .28.227.508.51.508.28 0 .508-.227.508-.508.015-2.303-1.842-4.177-4.143-4.192zm.183 1.635c-.282 0-.51.228-.51.51 0 .28.228.508.51.508.732.005 1.323.603 1.318 1.335 0 .28.227.508.508.508.282 0 .51-.227.51-.508.008-1.294-1.042-2.345-2.336-2.353z" />
              </svg>
            </div>
            <div className="min-w-0">
              <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">Viber</p>
              <p className="truncate text-xs text-slate-500 dark:text-slate-400">{VIBER_NUMBER}</p>
            </div>
          </div>
          <ExternalLink className="h-4 w-4 shrink-0 text-slate-400" />
        </a>

        <a
          href={`mailto:${CONTACT_EMAIL}`}
          className="flex items-center justify-between rounded-xl border border-slate-200 bg-white p-4 transition hover:border-emerald-300 hover:bg-emerald-50/40 dark:border-slate-800 dark:bg-slate-900 dark:hover:border-emerald-500/40 dark:hover:bg-emerald-500/5"
        >
          <div className="flex min-w-0 items-center gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-emerald-100 text-emerald-600 dark:bg-emerald-500/15 dark:text-emerald-400">
              <Mail className="h-5 w-5" />
            </div>
            <div className="min-w-0">
              <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">Email</p>
              <p className="truncate text-xs text-slate-500 dark:text-slate-400">{CONTACT_EMAIL}</p>
            </div>
          </div>
          <ExternalLink className="h-4 w-4 shrink-0 text-slate-400" />
        </a>
      </div>

      {/* Feedback Form */}
      <form
        onSubmit={handleSubmit}
        className="space-y-4 rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900"
      >
        <div>
          <label className="mb-2 block text-xs font-medium text-slate-600 dark:text-slate-400">
            Category
          </label>
          <div className="flex flex-wrap gap-2">
            {CATEGORIES.map((c) => (
              <button
                key={c.id}
                type="button"
                onClick={() => setCategory(c.id)}
                className={`rounded-full border px-3 py-1.5 text-xs font-medium transition ${
                  category === c.id
                    ? 'border-indigo-500 bg-indigo-50 text-indigo-700 dark:border-indigo-400 dark:bg-indigo-500/15 dark:text-indigo-300'
                    : 'border-slate-200 text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800'
                }`}
              >
                {c.label}
              </button>
            ))}
          </div>
        </div>

        {category === 'review' && (
          <div>
            <label className="mb-1.5 block text-xs font-medium text-slate-600 dark:text-slate-400">
              Rating
            </label>
            <div className="flex items-center gap-1">
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  key={star}
                  type="button"
                  onClick={() => setRating(star)}
                  aria-label={`Rate ${star} stars`}
                  className="p-0.5 transition hover:scale-110"
                >
                  <Star
                    className={`h-6 w-6 ${
                      star <= rating
                        ? 'fill-amber-400 text-amber-400'
                        : 'text-slate-300 dark:text-slate-600'
                    }`}
                  />
                </button>
              ))}
            </div>
          </div>
        )}

        <div className="grid gap-3 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-400">
              Name (optional)
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Your name"
              className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 outline-none focus:border-indigo-500 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-400">
              Email (optional)
            </label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 outline-none focus:border-indigo-500 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
            />
          </div>
        </div>

        <div>
          <label className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-400">
            Message
          </label>
          <textarea
            required
            rows={4}
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder="Tell me what feature you'd like, share a review, or describe an issue..."
            className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 outline-none focus:border-indigo-500 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
          />
        </div>

        {status === 'sent' && (
          <div className="flex items-center gap-2 rounded-lg bg-emerald-50 px-3 py-2 text-sm text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-400">
            <CheckCircle2 className="h-4 w-4 shrink-0" />
            <span>Thank you! Your feedback has been sent.</span>
          </div>
        )}

        {status === 'error' && (
          <div className="space-y-2 rounded-lg bg-rose-50 px-3 py-2.5 text-sm text-rose-700 dark:bg-rose-500/10 dark:text-rose-400">
            <p>{errorMsg}</p>
            <p className="text-xs text-rose-600/90 dark:text-rose-300/90">
              On localhost, make sure the API server is running on port 3000 (`npm run dev:api`)
              with `MONGODB_URI` set, or send your message directly:
            </p>
            <a
              href={mailtoHref}
              className="inline-flex items-center gap-1.5 rounded-md bg-rose-600 px-3 py-1.5 text-xs font-medium text-white transition hover:bg-rose-700"
            >
              <Mail className="h-3.5 w-3.5" />
              Send via Email ({CONTACT_EMAIL})
            </a>
          </div>
        )}

        <button
          type="submit"
          disabled={status === 'sending' || !message.trim()}
          className="inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-indigo-700 disabled:opacity-50"
        >
          <Send className="h-4 w-4" />
          {status === 'sending' ? 'Sending...' : 'Send Feedback'}
        </button>
      </form>
    </div>
  );
}
