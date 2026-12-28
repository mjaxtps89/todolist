import { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  ChevronLeft,
  ChevronRight,
  Layers,
  Pencil,
  Play,
  Plus,
  RotateCcw,
  Search,
  Shuffle,
  Trash2,
} from 'lucide-react';

export type DifficultyRating = 'easy' | 'medium' | 'hard';

export interface SimpleCard {
  id: string;
  front: string;
  back: string;
  rating?: DifficultyRating;
  reviewed: boolean;
}

export interface SimpleDeck {
  id: string;
  title: string;
  category: string;
  cards: SimpleCard[];
  createdAt: string;
}

const uid = () => Math.random().toString(36).slice(2, 10);

function getStorageKey(userId = 'local'): string {
  return `studyOS:${userId}:flashcards`;
}

function loadDecks(userId = 'local'): SimpleDeck[] {
  try {
    const raw = localStorage.getItem(getStorageKey(userId));
    return raw ? (JSON.parse(raw) as SimpleDeck[]) : [];
  } catch {
    return [];
  }
}

export function FlashcardsView({ userId = 'local' }: { userId?: string }) {
  const [decks, setDecks] = useState<SimpleDeck[]>(() => loadDecks(userId));
  const [search, setSearch] = useState('');
  const [newDeckTitle, setNewDeckTitle] = useState('');
  const [newDeckCategory, setNewDeckCategory] = useState('General');

  const [selectedDeckId, setSelectedDeckId] = useState<string | null>(null);
  const [studyMode, setStudyMode] = useState(false);

  // Card editor state
  const [front, setFront] = useState('');
  const [back, setBack] = useState('');
  const [editingCardId, setEditingCardId] = useState<string | null>(null);

  // Study mode state
  const [orderIds, setOrderIds] = useState<string[]>([]);
  const [cardIndex, setCardIndex] = useState(0);
  const [flipped, setFlipped] = useState(false);

  // Reload if userId changes
  useEffect(() => {
    setDecks(loadDecks(userId));
    setSelectedDeckId(null);
    setStudyMode(false);
  }, [userId]);

  // Persist to namespaced localStorage
  useEffect(() => {
    try {
      localStorage.setItem(getStorageKey(userId), JSON.stringify(decks));
    } catch {
      // ignore storage quota errors
    }
  }, [decks, userId]);

  const selectedDeck = useMemo(
    () => decks.find((d) => d.id === selectedDeckId) ?? null,
    [decks, selectedDeckId],
  );

  const filteredDecks = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return decks;
    return decks.filter(
      (d) =>
        d.title.toLowerCase().includes(q) || d.category.toLowerCase().includes(q),
    );
  }, [decks, search]);

  const createDeck = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newDeckTitle.trim()) return;
    const deck: SimpleDeck = {
      id: `deck-${uid()}`,
      title: newDeckTitle.trim(),
      category: newDeckCategory.trim() || 'General',
      cards: [],
      createdAt: new Date().toISOString(),
    };
    setDecks((prev) => [deck, ...prev]);
    setNewDeckTitle('');
  };

  const deleteDeck = (id: string) => {
    setDecks((prev) => prev.filter((d) => d.id !== id));
    if (selectedDeckId === id) {
      setSelectedDeckId(null);
      setStudyMode(false);
    }
  };

  const saveCard = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedDeck || !front.trim() || !back.trim()) return;
    setDecks((prev) =>
      prev.map((d) => {
        if (d.id !== selectedDeck.id) return d;
        if (editingCardId) {
          return {
            ...d,
            cards: d.cards.map((c) =>
              c.id === editingCardId
                ? { ...c, front: front.trim(), back: back.trim() }
                : c,
            ),
          };
        }
        return {
          ...d,
          cards: [
            ...d.cards,
            { id: `card-${uid()}`, front: front.trim(), back: back.trim(), reviewed: false },
          ],
        };
      }),
    );
    setFront('');
    setBack('');
    setEditingCardId(null);
  };

  const deleteCard = (cardId: string) => {
    if (!selectedDeck) return;
    setDecks((prev) =>
      prev.map((d) =>
        d.id === selectedDeck.id
          ? { ...d, cards: d.cards.filter((c) => c.id !== cardId) }
          : d,
      ),
    );
  };

  const startStudy = (deck: SimpleDeck) => {
    if (deck.cards.length === 0) return;
    setSelectedDeckId(deck.id);
    setOrderIds(deck.cards.map((c) => c.id));
    setCardIndex(0);
    setFlipped(false);
    setStudyMode(true);
  };

  const shuffleOrder = () => {
    setOrderIds((prev) => {
      const next = [...prev];
      for (let i = next.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        const tmp = next[i]!;
        next[i] = next[j]!;
        next[j] = tmp;
      }
      return next;
    });
    setCardIndex(0);
    setFlipped(false);
  };

  const rateCard = (cardId: string, rating: DifficultyRating) => {
    if (!selectedDeck) return;
    setDecks((prev) =>
      prev.map((d) =>
        d.id === selectedDeck.id
          ? {
              ...d,
              cards: d.cards.map((c) =>
                c.id === cardId ? { ...c, rating, reviewed: true } : c,
              ),
            }
          : d,
      ),
    );
    setFlipped(false);
    if (cardIndex < orderIds.length - 1) {
      setCardIndex((i) => i + 1);
    }
  };

  const resetProgress = (deckId: string) => {
    setDecks((prev) =>
      prev.map((d) =>
        d.id === deckId
          ? {
              ...d,
              cards: d.cards.map((c) => ({ ...c, reviewed: false, rating: undefined })),
            }
          : d,
      ),
    );
    setCardIndex(0);
    setFlipped(false);
  };

  // STUDY MODE VIEW
  if (selectedDeck && studyMode) {
    const orderedCards = orderIds
      .map((id) => selectedDeck.cards.find((c) => c.id === id))
      .filter((c): c is SimpleCard => Boolean(c));
    const current = orderedCards[cardIndex];
    const reviewedCount = selectedDeck.cards.filter((c) => c.reviewed).length;
    const progressPct =
      selectedDeck.cards.length > 0
        ? Math.round((reviewedCount / selectedDeck.cards.length) * 100)
        : 0;

    return (
      <div className="mx-auto max-w-2xl space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <button
            onClick={() => setStudyMode(false)}
            className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-500 hover:text-slate-900 dark:hover:text-white"
          >
            <ArrowLeft className="h-4 w-4" /> Back to {selectedDeck.title}
          </button>
          <div className="flex items-center gap-2">
            <button
              onClick={shuffleOrder}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium hover:bg-slate-50 dark:border-slate-700 dark:hover:bg-slate-800"
            >
              <Shuffle className="h-3.5 w-3.5" /> Shuffle
            </button>
            <button
              onClick={() => resetProgress(selectedDeck.id)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium hover:bg-slate-50 dark:border-slate-700 dark:hover:bg-slate-800"
            >
              <RotateCcw className="h-3.5 w-3.5" /> Reset
            </button>
          </div>
        </div>

        {/* Progress Bar */}
        <div className="space-y-1.5">
          <div className="flex items-center justify-between text-xs text-slate-500">
            <span className="tabular-nums">
              Card {cardIndex + 1} / {orderedCards.length}
            </span>
            <span className="tabular-nums">
              Reviewed: {reviewedCount} / {selectedDeck.cards.length} ({progressPct}%)
            </span>
          </div>
          <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
            <div
              className="h-full rounded-full bg-blue-500 transition-all"
              style={{ width: `${progressPct}%` }}
            />
          </div>
        </div>

        {/* Flip Card */}
        {current && (
          <button
            onClick={() => setFlipped((f) => !f)}
            className="flex min-h-[260px] w-full flex-col items-center justify-center rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-sm transition hover:border-blue-400 dark:border-slate-800 dark:bg-slate-900"
          >
            <span className="mb-3 text-[11px] font-semibold uppercase tracking-wider text-blue-500">
              {flipped ? 'Answer' : 'Question'}
            </span>
            <p className="whitespace-pre-line text-lg font-medium text-slate-900 dark:text-white">
              {flipped ? current.back : current.front}
            </p>
            <span className="mt-6 text-xs text-slate-400">Click card to flip</span>
          </button>
        )}

        {/* Difficulty Rating */}
        {current && flipped && (
          <div className="grid grid-cols-3 gap-3">
            <button
              onClick={() => rateCard(current.id, 'hard')}
              className="rounded-xl border border-red-200 bg-red-50 py-2.5 text-sm font-medium text-red-700 hover:bg-red-100 dark:border-red-500/30 dark:bg-red-500/10 dark:text-red-400"
            >
              Hard
            </button>
            <button
              onClick={() => rateCard(current.id, 'medium')}
              className="rounded-xl border border-amber-200 bg-amber-50 py-2.5 text-sm font-medium text-amber-700 hover:bg-amber-100 dark:border-amber-500/30 dark:bg-amber-500/10 dark:text-amber-400"
            >
              Medium
            </button>
            <button
              onClick={() => rateCard(current.id, 'easy')}
              className="rounded-xl border border-emerald-200 bg-emerald-50 py-2.5 text-sm font-medium text-emerald-700 hover:bg-emerald-100 dark:border-emerald-500/30 dark:bg-emerald-500/10 dark:text-emerald-400"
            >
              Easy
            </button>
          </div>
        )}

        {/* Prev / Next */}
        <div className="flex items-center justify-between pt-2">
          <button
            onClick={() => {
              setFlipped(false);
              setCardIndex((i) => Math.max(0, i - 1));
            }}
            disabled={cardIndex === 0}
            className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-4 py-2 text-sm font-medium hover:bg-slate-50 disabled:opacity-40 dark:border-slate-700 dark:hover:bg-slate-800"
          >
            <ChevronLeft className="h-4 w-4" /> Previous
          </button>
          <button
            onClick={() => {
              setFlipped(false);
              setCardIndex((i) => Math.min(orderedCards.length - 1, i + 1));
            }}
            disabled={cardIndex >= orderedCards.length - 1}
            className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-4 py-2 text-sm font-medium hover:bg-slate-50 disabled:opacity-40 dark:border-slate-700 dark:hover:bg-slate-800"
          >
            Next <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      </div>
    );
  }

  // DECK DETAIL VIEW
  if (selectedDeck) {
    const reviewedCount = selectedDeck.cards.filter((c) => c.reviewed).length;
    return (
      <div className="space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <button
            onClick={() => {
              setSelectedDeckId(null);
              setEditingCardId(null);
              setFront('');
              setBack('');
            }}
            className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-500 hover:text-slate-900 dark:hover:text-white"
          >
            <ArrowLeft className="h-4 w-4" /> All Decks
          </button>
          <div className="flex items-center gap-2">
            <button
              onClick={() => resetProgress(selectedDeck.id)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium hover:bg-slate-50 dark:border-slate-700 dark:hover:bg-slate-800"
            >
              <RotateCcw className="h-3.5 w-3.5" /> Reset Progress
            </button>
            <button
              onClick={() => startStudy(selectedDeck)}
              disabled={selectedDeck.cards.length === 0}
              className="inline-flex items-center gap-1.5 rounded-lg bg-blue-500 px-4 py-1.5 text-sm font-medium text-white hover:bg-blue-600 disabled:opacity-40"
            >
              <Play className="h-4 w-4" /> Study Now
            </button>
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
          <p className="text-xs font-medium text-blue-500">{selectedDeck.category}</p>
          <h2 className="text-lg font-semibold">{selectedDeck.title}</h2>
          <p className="mt-1 text-xs text-slate-500 tabular-nums">
            {selectedDeck.cards.length} cards · {reviewedCount} reviewed
          </p>
        </div>

        {/* Add / Edit Card Form */}
        <form
          onSubmit={saveCard}
          className="space-y-3 rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900"
        >
          <p className="text-xs font-semibold text-slate-600 dark:text-slate-300">
            {editingCardId ? 'Edit Flashcard' : 'Add Flashcard'}
          </p>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <textarea
              value={front}
              onChange={(e) => setFront(e.target.value)}
              placeholder="Question (front)..."
              rows={2}
              className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm outline-none focus:border-blue-500 focus:bg-white dark:border-slate-700 dark:bg-slate-950"
            />
            <textarea
              value={back}
              onChange={(e) => setBack(e.target.value)}
              placeholder="Answer (back)..."
              rows={2}
              className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm outline-none focus:border-blue-500 focus:bg-white dark:border-slate-700 dark:bg-slate-950"
            />
          </div>
          <div className="flex items-center gap-2">
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 rounded-lg bg-blue-500 px-4 py-2 text-xs font-medium text-white hover:bg-blue-600"
            >
              <Plus className="h-3.5 w-3.5" /> {editingCardId ? 'Save Changes' : 'Add Card'}
            </button>
            {editingCardId && (
              <button
                type="button"
                onClick={() => {
                  setEditingCardId(null);
                  setFront('');
                  setBack('');
                }}
                className="rounded-lg border border-slate-200 px-3 py-2 text-xs font-medium dark:border-slate-700"
              >
                Cancel
              </button>
            )}
          </div>
        </form>

        {/* Cards List */}
        {selectedDeck.cards.length === 0 ? (
          <div className="rounded-xl border border-dashed border-slate-200 bg-white p-10 text-center text-sm text-slate-400 dark:border-slate-800 dark:bg-slate-900">
            No flashcards in this deck yet. Add your first card above.
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {selectedDeck.cards.map((c) => (
              <div
                key={c.id}
                className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900"
              >
                <div className="space-y-2">
                  <p className="text-sm font-medium text-slate-900 dark:text-white">{c.front}</p>
                  <p className="border-t border-slate-100 pt-2 text-xs text-slate-500 dark:border-slate-800 dark:text-slate-400">
                    {c.back}
                  </p>
                </div>
                <div className="mt-3 flex items-center justify-between text-[11px]">
                  <span
                    className={`rounded-full px-2 py-0.5 font-medium capitalize ${
                      c.rating === 'easy'
                        ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-400'
                        : c.rating === 'medium'
                          ? 'bg-amber-50 text-amber-700 dark:bg-amber-500/15 dark:text-amber-400'
                          : c.rating === 'hard'
                            ? 'bg-red-50 text-red-700 dark:bg-red-500/15 dark:text-red-400'
                            : 'bg-slate-100 text-slate-500 dark:bg-slate-800 dark:text-slate-400'
                    }`}
                  >
                    {c.rating ?? 'Not reviewed'}
                  </span>
                  <div className="flex items-center gap-1">
                    <button
                      onClick={() => {
                        setEditingCardId(c.id);
                        setFront(c.front);
                        setBack(c.back);
                      }}
                      aria-label="Edit card"
                      className="rounded p-1 text-slate-400 hover:bg-slate-100 hover:text-blue-500 dark:hover:bg-slate-800"
                    >
                      <Pencil className="h-3.5 w-3.5" />
                    </button>
                    <button
                      onClick={() => deleteCard(c.id)}
                      aria-label="Delete card"
                      className="rounded p-1 text-slate-400 hover:bg-red-50 hover:text-red-500 dark:hover:bg-red-500/10"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    );
  }

  // DECKS DASHBOARD
  return (
    <div className="space-y-5">
      {/* Create Deck Form */}
      <form
        onSubmit={createDeck}
        className="flex flex-wrap items-center gap-2 rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900"
      >
        <input
          value={newDeckTitle}
          onChange={(e) => setNewDeckTitle(e.target.value)}
          placeholder="New deck title (e.g. Biology Chapter 5)..."
          className="min-w-[200px] flex-1 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm outline-none focus:border-blue-500 focus:bg-white dark:border-slate-700 dark:bg-slate-950"
        />
        <input
          value={newDeckCategory}
          onChange={(e) => setNewDeckCategory(e.target.value)}
          placeholder="Category"
          className="w-36 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm outline-none focus:border-blue-500 focus:bg-white dark:border-slate-700 dark:bg-slate-950"
        />
        <button
          type="submit"
          className="inline-flex items-center gap-1.5 rounded-lg bg-blue-500 px-4 py-2 text-sm font-medium text-white hover:bg-blue-600"
        >
          <Plus className="h-4 w-4" /> Create Deck
        </button>
      </form>

      {/* Search */}
      <div className="relative">
        <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search decks by title or category..."
          className="w-full rounded-lg border border-slate-200 bg-white py-2 pl-9 pr-3 text-sm outline-none focus:border-blue-500 dark:border-slate-700 dark:bg-slate-900"
        />
      </div>

      {/* Decks Grid */}
      {filteredDecks.length === 0 ? (
        <div className="rounded-xl border border-dashed border-slate-200 bg-white p-12 text-center dark:border-slate-800 dark:bg-slate-900">
          <Layers className="mx-auto mb-2 h-8 w-8 text-slate-300 dark:text-slate-600" />
          <p className="text-sm font-medium text-slate-600 dark:text-slate-300">No flashcard decks yet</p>
          <p className="mt-1 text-xs text-slate-400">Create your first deck above to start studying.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filteredDecks.map((deck) => {
            const reviewed = deck.cards.filter((c) => c.reviewed).length;
            const pct = deck.cards.length > 0 ? Math.round((reviewed / deck.cards.length) * 100) : 0;
            return (
              <div
                key={deck.id}
                className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-5 transition hover:border-blue-300 dark:border-slate-800 dark:bg-slate-900 dark:hover:border-blue-500/40"
              >
                <div>
                  <div className="mb-2 flex items-start justify-between gap-2">
                    <span className="rounded-full bg-blue-50 px-2 py-0.5 text-[11px] font-medium text-blue-600 dark:bg-blue-500/10 dark:text-blue-400">
                      {deck.category}
                    </span>
                    <button
                      onClick={() => deleteDeck(deck.id)}
                      aria-label="Delete deck"
                      className="text-slate-400 hover:text-red-500"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                  <h3 className="text-sm font-semibold">{deck.title}</h3>
                  <p className="mt-1 text-xs text-slate-400 tabular-nums">
                    {deck.cards.length} cards · {reviewed} reviewed ({pct}%)
                  </p>
                  <div className="mt-2.5 h-1.5 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                    <div className="h-full rounded-full bg-blue-500 transition-all" style={{ width: `${pct}%` }} />
                  </div>
                </div>

                <div className="mt-4 flex items-center gap-2">
                  <button
                    onClick={() => setSelectedDeckId(deck.id)}
                    className="flex-1 rounded-lg border border-slate-200 py-1.5 text-xs font-medium hover:bg-slate-50 dark:border-slate-700 dark:hover:bg-slate-800"
                  >
                    Manage
                  </button>
                  <button
                    onClick={() => startStudy(deck)}
                    disabled={deck.cards.length === 0}
                    className="flex-1 rounded-lg bg-blue-500 py-1.5 text-xs font-medium text-white hover:bg-blue-600 disabled:opacity-40"
                  >
                    Study
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
