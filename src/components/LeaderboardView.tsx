import React, { useEffect, useMemo, useState } from 'react';
import { onAuthStateChanged, User } from 'firebase/auth';
import {
  collection,
  doc,
  limit,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
} from 'firebase/firestore';
import {
  Award,
  Check,
  LogIn,
  LogOut,
  Plus,
  RefreshCw,
  Trophy,
} from 'lucide-react';
import {
  OperationType,
  PublicParticipantRecord,
  auth,
  db,
  handleFirestoreError,
  signInWithGoogle,
  signOutFirebase,
  subscribeToPublicParticipants,
  syncPublicParticipantPresence,
} from '../firebase';
import { Language, LeaderboardParticipant } from '../types';
import { TASBEEH_PRESETS, formatDigits } from '../data/adhkar';
import { UI_TEXT } from '../i18n/translations';

interface LeaderboardViewProps {
  language: Language;
  localTasbeehLifetime: number;
  onAddLocalDhikr: (delta: number) => void;
}

// Strict blueprint bounds matching firebase-blueprint.json & firestore.rules
function sanitizeDisplayName(raw: string): string {
  const cleaned = raw.trim().slice(0, 60);
  return cleaned.length >= 2 ? cleaned : 'مسلم ذاكر';
}

function sanitizeCity(raw: string): string {
  const cleaned = raw.trim().slice(0, 50);
  return cleaned.length >= 2 ? cleaned : 'تبسة';
}

function sanitizePhrase(raw: string): string {
  const cleaned = raw.trim().slice(0, 120);
  return cleaned.length >= 1 ? cleaned : TASBEEH_PRESETS[0].text;
}

export const LeaderboardView: React.FC<LeaderboardViewProps> = ({
  language,
  localTasbeehLifetime,
  onAddLocalDhikr,
}) => {
  const t = UI_TEXT[language];
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [entries, setEntries] = useState<LeaderboardParticipant[]>([]);
  const [liveParticipants, setLiveParticipants] = useState<PublicParticipantRecord[]>([]);
  const [loadingList, setLoadingList] = useState(false);

  // Editable Profile State
  const [displayName, setDisplayName] = useState('');
  const [city, setCity] = useState('تبسة، الجزائر');
  const [favoritePhrase, setFavoritePhrase] = useState(TASBEEH_PRESETS[0].text);
  const [isPublic, setIsPublic] = useState(true);
  const [saving, setSaving] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [authError, setAuthError] = useState<string | null>(null);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (u) => {
      setUser(u);
      setAuthReady(true);
      if (u && !displayName) {
        setDisplayName(u.displayName || 'مشارك في الخير');
      }
    });
    return () => unsub();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Subscribe to public leaderboard ONLY when authReady && user
  useEffect(() => {
    if (!authReady || !user) {
      setEntries([]);
      return;
    }

    setLoadingList(true);
    const path = 'leaderboard';
    const q = query(
      collection(db, path),
      where('isPublic', '==', true),
      limit(100)
    );

    const unsub = onSnapshot(
      q,
      (snap) => {
        const list: LeaderboardParticipant[] = [];
        snap.forEach((docSnap) => {
          const d = docSnap.data();
          list.push({
            userId: String(d.userId || docSnap.id),
            displayName: String(d.displayName || ''),
            city: String(d.city || ''),
            totalDhikr: Number(d.totalDhikr || 0),
            todayDhikr: Number(d.todayDhikr || 0),
            favoritePhrase: String(d.favoritePhrase || ''),
            isPublic: Boolean(d.isPublic),
          });
        });
        list.sort((a, b) => b.totalDhikr - a.totalDhikr);
        setEntries(list);
        setLoadingList(false);
      },
      (err) => {
        setLoadingList(false);
        handleFirestoreError(err, OperationType.LIST, path);
      }
    );

    const unsubPresence = subscribeToPublicParticipants(
      setLiveParticipants,
      (err) => {
        console.warn('Presence list listener error:', err);
      }
    );

    return () => {
      unsub();
      unsubPresence();
    };
  }, [authReady, user]);

  const onlineParticipantsCount = useMemo(
    () => liveParticipants.filter((p) => p.online).length,
    [liveParticipants]
  );

  const myEntry = useMemo(
    () => (user ? entries.find((e) => e.userId === user.uid) ?? null : null),
    [entries, user]
  );

  // Sync editable form fields once myEntry loads from Firestore
  useEffect(() => {
    if (!myEntry) return;
    setDisplayName(myEntry.displayName);
    setCity(myEntry.city);
    setFavoritePhrase(myEntry.favoritePhrase);
    setIsPublic(myEntry.isPublic);
  }, [myEntry]);

  const myRank = useMemo(() => {
    if (!user || !myEntry) return null;
    const idx = entries.findIndex((e) => e.userId === user.uid);
    return idx >= 0 ? idx + 1 : null;
  }, [entries, user, myEntry]);

  const handleSignIn = async () => {
    setAuthError(null);
    try {
      await signInWithGoogle();
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'Sign-in cancelled');
    }
  };

  const persistParticipantScore = async (
    nextTotalCandidate: number,
    todayDelta: number
  ) => {
    if (!user) return;
    setSaving(true);
    setStatusMessage(null);

    const safeTotal = Math.min(
      100000000,
      Math.max(myEntry?.totalDhikr ?? 0, Math.floor(nextTotalCandidate))
    );
    const safeToday = Math.min(
      1000000,
      Math.max(0, (myEntry?.todayDhikr ?? 0) + Math.floor(todayDelta))
    );

    const docPath = `leaderboard/${user.uid}`;
    const docRef = doc(db, 'leaderboard', user.uid);

    try {
      if (!myEntry) {
        await setDoc(docRef, {
          userId: user.uid,
          displayName: sanitizeDisplayName(displayName || user.displayName || 'مسلم ذاكر'),
          city: sanitizeCity(city),
          totalDhikr: safeTotal,
          todayDhikr: Math.max(safeToday, safeTotal),
          favoritePhrase: sanitizePhrase(favoritePhrase),
          isPublic,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      } else {
        await updateDoc(docRef, {
          displayName: sanitizeDisplayName(displayName),
          city: sanitizeCity(city),
          totalDhikr: safeTotal,
          todayDhikr: safeToday,
          favoritePhrase: sanitizePhrase(favoritePhrase),
          isPublic,
          updatedAt: serverTimestamp(),
        });
      }
      void syncPublicParticipantPresence(user, {
        online: true,
        wilaya: sanitizeCity(city),
        dhikrScore: safeTotal,
      }).catch(() => undefined);
      setStatusMessage(t.race.syncSuccess);
      setTimeout(() => setStatusMessage(null), 2500);
    } catch (err) {
      handleFirestoreError(err, myEntry ? OperationType.UPDATE : OperationType.CREATE, docPath);
    } finally {
      setSaving(false);
    }
  };

  const handleQuickAdd = async (amount: number) => {
    onAddLocalDhikr(amount);
    const baseTotal = Math.max(myEntry?.totalDhikr ?? 0, localTasbeehLifetime);
    await persistParticipantScore(baseTotal + amount, amount);
  };

  const handleSyncFromTasbeeh = async () => {
    const baseTotal = Math.max(myEntry?.totalDhikr ?? 0, localTasbeehLifetime);
    const delta = Math.max(0, localTasbeehLifetime - (myEntry?.totalDhikr ?? 0));
    await persistParticipantScore(baseTotal, delta);
  };

  return (
    <section className="space-y-6">
      {/* Header Banner */}
      <div
        className="rounded-3xl p-6 sm:p-8 flex flex-col lg:flex-row lg:items-center justify-between gap-4"
        style={{
          backgroundColor: 'var(--bg-surface)',
          border: '1px solid var(--border-subtle)',
          boxShadow: 'var(--shadow-card)',
        }}
      >
        <div className="space-y-1.5 max-w-2xl">
          <div className="flex items-center gap-2.5">
            <Trophy className="w-5 h-5" style={{ color: 'var(--accent-gold)' }} />
            <h1 className="text-xl sm:text-2xl font-bold" style={{ color: 'var(--text-primary)' }}>
              {t.race.heading}
            </h1>
          </div>
          <p className="text-xs sm:text-sm" style={{ color: 'var(--text-secondary)' }}>
            {t.race.subheading}
          </p>
          <p className="font-arabic-serif text-base sm:text-lg pt-1" style={{ color: 'var(--accent-gold)' }}>
            {t.race.verseBanner}
          </p>
        </div>

        {user && (
          <button
            type="button"
            onClick={() => void signOutFirebase()}
            className="min-h-[42px] px-4 py-2 rounded-xl text-xs font-semibold flex items-center gap-2 self-start lg:self-center whitespace-nowrap"
            style={{
              backgroundColor: 'var(--bg-surface-alt)',
              color: 'var(--text-secondary)',
              border: '1px solid var(--border-subtle)',
            }}
          >
            <LogOut className="w-4 h-4" />
            <span>{t.race.signOutBtn}</span>
          </button>
        )}
      </div>

      {/* Unauthenticated Gate -> Clean Google Sign-In Card */}
      {authReady && !user && (
        <div
          className="rounded-3xl p-8 text-center max-w-xl mx-auto space-y-4"
          style={{
            backgroundColor: 'var(--bg-surface)',
            border: '1px solid var(--border-subtle)',
            boxShadow: 'var(--shadow-card)',
          }}
        >
          <Award className="w-10 h-10 mx-auto" style={{ color: 'var(--accent-gold)' }} />
          <h2 className="text-lg font-bold" style={{ color: 'var(--text-primary)' }}>
            {t.race.signInPromptTitle}
          </h2>
          <p className="text-xs sm:text-sm leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
            {t.race.signInPromptBody}
          </p>
          {authError && (
            <p className="text-xs" style={{ color: 'var(--accent-gold)' }}>
              {authError}
            </p>
          )}
          <button
            type="button"
            onClick={() => void handleSignIn()}
            className="min-h-[48px] px-6 py-2.5 rounded-2xl text-sm font-semibold inline-flex items-center gap-2.5 transition-transform active:scale-[0.98]"
            style={{
              backgroundColor: 'var(--accent-primary)',
              color: 'var(--accent-contrast)',
            }}
          >
            <LogIn className="w-4 h-4" />
            <span>{t.race.signInGoogleBtn}</span>
          </button>
        </div>
      )}

      {/* Authenticated Race Workspace */}
      {authReady && user && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Participant Profile & Quick Increment Card */}
          <div
            className="lg:col-span-5 rounded-3xl p-6 space-y-5"
            style={{
              backgroundColor: 'var(--bg-surface)',
              border: '1px solid var(--border-subtle)',
              boxShadow: 'var(--shadow-card)',
            }}
          >
            <h2 className="text-base font-bold" style={{ color: 'var(--text-primary)' }}>
              {t.race.yourProfileTitle}
            </h2>

            {/* Stats Row */}
            <div className="grid grid-cols-3 gap-2.5">
              <div className="p-3 rounded-2xl text-center" style={{ backgroundColor: 'var(--bg-surface-alt)' }}>
                <div className="text-[11px]" style={{ color: 'var(--text-muted)' }}>
                  {t.race.yourRankLabel}
                </div>
                <div className="text-xl font-bold tabular-nums mt-0.5" style={{ color: 'var(--accent-gold)' }}>
                  {myRank ? `#${formatDigits(myRank)}` : '—'}
                </div>
              </div>
              <div className="p-3 rounded-2xl text-center" style={{ backgroundColor: 'var(--bg-surface-alt)' }}>
                <div className="text-[11px]" style={{ color: 'var(--text-muted)' }}>
                  {t.race.totalScoreLabel}
                </div>
                <div className="text-xl font-bold tabular-nums mt-0.5" style={{ color: 'var(--text-primary)' }}>
                  {formatDigits(myEntry?.totalDhikr ?? localTasbeehLifetime)}
                </div>
              </div>
              <div className="p-3 rounded-2xl text-center" style={{ backgroundColor: 'var(--bg-surface-alt)' }}>
                <div className="text-[11px]" style={{ color: 'var(--text-muted)' }}>
                  {t.race.todayScoreLabel}
                </div>
                <div className="text-xl font-bold tabular-nums mt-0.5" style={{ color: 'var(--accent-primary)' }}>
                  {formatDigits(myEntry?.todayDhikr ?? 0)}
                </div>
              </div>
            </div>

            {/* Quick +33 / +100 / Sync Local Tasbeeh */}
            <div className="space-y-2">
              <div className="grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  disabled={saving}
                  onClick={() => void handleQuickAdd(33)}
                  className="min-h-[44px] px-3 py-2 rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5"
                  style={{
                    backgroundColor: 'var(--accent-primary)',
                    color: 'var(--accent-contrast)',
                  }}
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>{t.race.quickAdd33}</span>
                </button>
                <button
                  type="button"
                  disabled={saving}
                  onClick={() => void handleQuickAdd(100)}
                  className="min-h-[44px] px-3 py-2 rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5"
                  style={{
                    backgroundColor: 'var(--gold-soft)',
                    color: 'var(--accent-gold)',
                    border: '1px solid var(--accent-gold)',
                  }}
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>{t.race.quickAdd100}</span>
                </button>
              </div>

              <button
                type="button"
                disabled={saving}
                onClick={() => void handleSyncFromTasbeeh()}
                className="w-full min-h-[42px] px-4 py-2 rounded-xl text-xs font-semibold flex items-center justify-center gap-2"
                style={{
                  backgroundColor: 'var(--bg-surface-alt)',
                  color: 'var(--text-primary)',
                  border: '1px solid var(--border-subtle)',
                }}
              >
                <RefreshCw className={`w-3.5 h-3.5 ${saving ? 'animate-spin' : ''}`} />
                <span>
                  {t.race.syncTasbeehBtn.replace('{n}', formatDigits(localTasbeehLifetime))}
                </span>
              </button>
            </div>

            {/* Editable Profile Inputs */}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                const nextTotal = Math.max(myEntry?.totalDhikr ?? 0, localTasbeehLifetime);
                void persistParticipantScore(nextTotal, 0);
              }}
              className="space-y-3 pt-3"
              style={{ borderTop: '1px solid var(--border-subtle)' }}
            >
              <div>
                <label className="block text-xs font-medium mb-1" style={{ color: 'var(--text-muted)' }}>
                  {t.race.displayNameLabel}
                </label>
                <input
                  type="text"
                  minLength={2}
                  maxLength={60}
                  required
                  value={displayName}
                  onChange={(e) => setDisplayName(e.target.value)}
                  className="w-full min-h-[42px] px-3.5 py-2 rounded-xl text-sm outline-none"
                  style={{
                    backgroundColor: 'var(--bg-surface-alt)',
                    color: 'var(--text-primary)',
                    border: '1px solid var(--border-subtle)',
                  }}
                />
              </div>

              <div>
                <label className="block text-xs font-medium mb-1" style={{ color: 'var(--text-muted)' }}>
                  {t.race.cityLabel}
                </label>
                <input
                  type="text"
                  minLength={2}
                  maxLength={50}
                  required
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  className="w-full min-h-[42px] px-3.5 py-2 rounded-xl text-sm outline-none"
                  style={{
                    backgroundColor: 'var(--bg-surface-alt)',
                    color: 'var(--text-primary)',
                    border: '1px solid var(--border-subtle)',
                  }}
                />
              </div>

              <div>
                <label className="block text-xs font-medium mb-1" style={{ color: 'var(--text-muted)' }}>
                  {t.race.phraseLabel}
                </label>
                <select
                  value={favoritePhrase}
                  onChange={(e) => setFavoritePhrase(e.target.value)}
                  className="w-full min-h-[42px] px-3.5 py-2 rounded-xl text-xs sm:text-sm outline-none"
                  style={{
                    backgroundColor: 'var(--bg-surface-alt)',
                    color: 'var(--text-primary)',
                    border: '1px solid var(--border-subtle)',
                  }}
                >
                  {TASBEEH_PRESETS.map((p) => (
                    <option key={p.id} value={p.text}>
                      {p.text}
                    </option>
                  ))}
                </select>
              </div>

              <label className="flex items-center gap-2.5 text-xs cursor-pointer" style={{ color: 'var(--text-secondary)' }}>
                <input
                  type="checkbox"
                  checked={isPublic}
                  onChange={(e) => setIsPublic(e.target.checked)}
                />
                <span>{t.race.publicVisibilityLabel}</span>
              </label>

              {statusMessage && (
                <div className="flex items-center gap-1.5 text-xs font-medium" style={{ color: 'var(--accent-primary)' }}>
                  <Check className="w-3.5 h-3.5" />
                  <span>{statusMessage}</span>
                </div>
              )}

              <button
                type="submit"
                disabled={saving}
                className="w-full min-h-[44px] px-4 py-2 rounded-xl text-sm font-semibold transition-colors"
                style={{
                  backgroundColor: 'var(--accent-primary)',
                  color: 'var(--accent-contrast)',
                }}
              >
                {saving ? t.race.savingBtn : t.race.saveProfileBtn}
              </button>
            </form>
          </div>

          {/* Ranked Participants List */}
          <div
            className="lg:col-span-7 rounded-3xl p-6 space-y-4"
            style={{
              backgroundColor: 'var(--bg-surface)',
              border: '1px solid var(--border-subtle)',
              boxShadow: 'var(--shadow-card)',
            }}
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-base font-bold" style={{ color: 'var(--text-primary)' }}>
                {t.race.participantsTitle}
              </h2>
              <div className="flex items-center gap-2.5">
                <span
                  className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-xl text-[11px] font-bold"
                  style={{
                    backgroundColor: 'var(--accent-soft)',
                    color: 'var(--accent-primary)',
                  }}
                >
                  <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                  <span>المتواجدون الآن: {formatDigits(onlineParticipantsCount)}</span>
                </span>
                <span className="text-xs tabular-nums" style={{ color: 'var(--text-muted)' }}>
                  {t.race.participantsCount.replace('{n}', formatDigits(entries.length))}
                </span>
              </div>
            </div>

            {loadingList ? (
              <div className="py-10 text-center">
                <RefreshCw className="w-6 h-6 mx-auto animate-spin" style={{ color: 'var(--accent-primary)' }} />
              </div>
            ) : entries.length === 0 ? (
              <p className="py-8 text-center text-sm" style={{ color: 'var(--text-muted)' }}>
                {t.race.emptyLeaderboard}
              </p>
            ) : (
              <div className="space-y-2.5">
                {entries.map((entry, idx) => {
                  const rank = idx + 1;
                  const isMe = entry.userId === user.uid;
                  const isTopThree = rank <= 3;

                  return (
                    <div
                      key={entry.userId}
                      className="rounded-2xl p-4 flex items-center justify-between gap-3"
                      style={{
                        backgroundColor: isMe ? 'var(--accent-soft)' : 'var(--bg-surface-alt)',
                        border: `1px solid ${
                          isMe
                            ? 'var(--accent-primary)'
                            : isTopThree
                              ? 'var(--accent-gold)'
                              : 'var(--border-subtle)'
                        }`,
                      }}
                    >
                      <div className="flex items-center gap-3.5 min-w-0">
                        <div
                          className="w-9 h-9 rounded-xl flex items-center justify-center text-sm font-bold tabular-nums shrink-0"
                          style={{
                            backgroundColor: isTopThree ? 'var(--gold-soft)' : 'var(--bg-surface)',
                            color: isTopThree ? 'var(--accent-gold)' : 'var(--text-primary)',
                            border: '1px solid var(--border-subtle)',
                          }}
                        >
                          {formatDigits(rank)}
                        </div>
                        <div className="min-w-0">
                          <div className="text-sm font-bold truncate flex items-center gap-2" style={{ color: 'var(--text-primary)' }}>
                            <span>{entry.displayName}</span>
                            {isMe && (
                              <span className="text-xs font-semibold" style={{ color: 'var(--accent-primary)' }}>
                                ({t.race.youBadge})
                              </span>
                            )}
                          </div>
                          <div className="text-[11px] truncate" style={{ color: 'var(--text-muted)' }}>
                            {entry.city} · {entry.favoritePhrase}
                          </div>
                        </div>
                      </div>

                      <div className="text-end shrink-0">
                        <div className="text-lg font-bold tabular-nums" style={{ color: 'var(--accent-primary)' }}>
                          {formatDigits(entry.totalDhikr)}
                        </div>
                        <div className="text-[11px]" style={{ color: 'var(--text-muted)' }}>
                          {t.race.dhikrUnit}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      )}
    </section>
  );
};
