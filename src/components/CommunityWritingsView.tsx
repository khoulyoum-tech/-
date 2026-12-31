import React, { useMemo, useState } from 'react';
import { BookText, Feather, Heart, PenLine, Plus, Send, Trash2 } from 'lucide-react';
import { Language } from '../types';
import { formatDigits } from '../data/adhkar';
import { ImeSafeSearchInput } from './ImeSafeSearchInput';

export type WritingCategory = 'all' | 'khawatir' | 'poetry' | 'novel' | 'story' | 'article';

export interface WritingPost {
  id: string;
  title: string;
  author: string;
  category: Exclude<WritingCategory, 'all'>;
  content: string;
  likes: number;
  createdAt: string;
  isLocalOwner?: boolean;
}

const STORAGE_KEY = 'zad_community_writings_v1';

const CATEGORY_META: { id: WritingCategory; label: string }[] = [
  { id: 'all', label: 'الكل' },
  { id: 'khawatir', label: 'خواطر' },
  { id: 'poetry', label: 'شعر' },
  { id: 'novel', label: 'روايات' },
  { id: 'story', label: 'قصص قصيرة' },
  { id: 'article', label: 'مقالات' },
];

const SEED_WRITINGS: WritingPost[] = [
  {
    id: 'seed-1',
    title: 'سكينة الفجر فوق قمم الأوراس',
    author: 'أمين — قسنطينة',
    category: 'khawatir',
    content:
      'حين ينشق الفجر بهدوء فوق الجبال، تشعر أن الكون كله يسبّح بحمد ربّه. لحظات الصفاء قبل ضجيج اليوم هي الزاد الحقيقي للقلب والروح.',
    likes: 42,
    createdAt: '2026-12-28',
  },
  {
    id: 'seed-2',
    title: 'نور المعرفة',
    author: 'مريم — الجزائر العاصمة',
    category: 'poetry',
    content:
      'اقرأ فإنّ الحرفَ يفتحُ غائباً\nويُضيءُ في عَتَمِ الليالي دربا\nبالعلمِ تسمو أمةٌ نحوَ العُلا\nوتصوغُ من صبرِ الكرامِ القلبَا',
    likes: 67,
    createdAt: '2026-12-29',
  },
  {
    id: 'seed-3',
    title: 'قيمة الوقت في حياة المسلم المعاصر',
    author: 'د. عبد الرحمن — تبسة',
    category: 'article',
    content:
      'إدارة الوقت ليست مجرد جدول مواعيد، بل هي احترام لأمانة العمر. تقسيم اليوم حول الصلوات الخمس يمنح الإيقاع النفسي والعملي توازناً مذهلاً.',
    likes: 35,
    createdAt: '2026-12-30',
  },
];

export const CommunityWritingsView: React.FC<{
  language: Language;
  defaultAuthor?: string;
}> = ({ language, defaultAuthor = 'كاتب زاد المسلم' }) => {
  const [posts, setPosts] = useState<WritingPost[]>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as WritingPost[];
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch {
      // ignore
    }
    return SEED_WRITINGS;
  });

  const [category, setCategory] = useState<WritingCategory>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [composerOpen, setComposerOpen] = useState(false);
  const [likedIds, setLikedIds] = useState<string[]>([]);

  const [draftTitle, setDraftTitle] = useState('');
  const [draftAuthor, setDraftAuthor] = useState(defaultAuthor);
  const [draftCat, setDraftCat] = useState<Exclude<WritingCategory, 'all'>>('khawatir');
  const [draftContent, setDraftContent] = useState('');

  const persist = (next: WritingPost[]) => {
    setPosts(next);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch {
      // ignore
    }
  };

  const handlePublish = (e: React.FormEvent) => {
    e.preventDefault();
    if (!draftTitle.trim() || !draftContent.trim()) return;
    const item: WritingPost = {
      id: `post-${Date.now()}`,
      title: draftTitle.trim(),
      author: draftAuthor.trim() || defaultAuthor,
      category: draftCat,
      content: draftContent.trim(),
      likes: 1,
      createdAt: new Date().toISOString().slice(0, 10),
      isLocalOwner: true,
    };
    persist([item, ...posts]);
    setDraftTitle('');
    setDraftContent('');
    setComposerOpen(false);
  };

  const toggleLike = (id: string) => {
    const already = likedIds.includes(id);
    setLikedIds((prev) => (already ? prev.filter((x) => x !== id) : [...prev, id]));
    persist(
      posts.map((p) =>
        p.id === id ? { ...p, likes: Math.max(0, p.likes + (already ? -1 : 1)) } : p
      )
    );
  };

  const handleDelete = (id: string) => {
    persist(posts.filter((p) => p.id !== id));
  };

  const filtered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return posts.filter((p) => {
      if (category !== 'all' && p.category !== category) return false;
      if (!q) return true;
      return (
        p.title.toLowerCase().includes(q) ||
        p.author.toLowerCase().includes(q) ||
        p.content.toLowerCase().includes(q)
      );
    });
  }, [posts, category, searchQuery]);

  const catLabel = (c: Exclude<WritingCategory, 'all'>) =>
    CATEGORY_META.find((m) => m.id === c)?.label || c;

  return (
    <section dir={language === 'ar' ? 'rtl' : 'ltr'} className="space-y-5">
      {/* Header */}
      <div
        className="rounded-3xl p-5 sm:p-6 text-white flex flex-wrap items-center justify-between gap-3"
        style={{
          background: 'linear-gradient(135deg, #064E3B 0%, #0F766E 56%, #B48332 100%)',
          boxShadow: '0 14px 34px rgba(6, 78, 59, 0.25)',
        }}
      >
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-2xl bg-white/15 flex items-center justify-center">
            <PenLine className="w-6 h-6 text-amber-200" />
          </div>
          <div>
            <h2 className="font-arabic-ornate text-2xl font-bold text-amber-100">
              مشاركة الكتابات والإبداع الأدبي
            </h2>
            <p className="text-xs text-white/85">
              انشر خواطرك، قصائدك، رواياتك، قصصك القصيرة، ومقالاتك مع قرّاء زاد المسلم
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setComposerOpen((v) => !v)}
          className="min-h-[40px] px-4 rounded-xl text-xs font-bold flex items-center gap-1.5 bg-amber-300 text-slate-950 cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>{composerOpen ? 'إغلاق المحرر' : 'انشر كتابتك'}</span>
        </button>
      </div>

      {/* Composer */}
      {composerOpen && (
        <form
          onSubmit={handlePublish}
          className="rounded-3xl p-5 space-y-3"
          style={{
            backgroundColor: 'var(--bg-surface)',
            border: '1.5px solid var(--accent-gold)',
            boxShadow: 'var(--shadow-card)',
          }}
        >
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
            <input
              type="text"
              value={draftTitle}
              onChange={(e) => setDraftTitle(e.target.value)}
              placeholder="عنوان النص..."
              required
              className="min-h-[42px] px-3.5 rounded-xl text-sm font-bold outline-none"
              style={{
                backgroundColor: 'var(--bg-surface-alt)',
                color: 'var(--text-primary)',
                border: '1px solid var(--border-subtle)',
              }}
            />
            <input
              type="text"
              value={draftAuthor}
              onChange={(e) => setDraftAuthor(e.target.value)}
              placeholder="اسم الكاتب أو الولاية..."
              className="min-h-[42px] px-3.5 rounded-xl text-sm outline-none"
              style={{
                backgroundColor: 'var(--bg-surface-alt)',
                color: 'var(--text-primary)',
                border: '1px solid var(--border-subtle)',
              }}
            />
            <select
              value={draftCat}
              onChange={(e) => setDraftCat(e.target.value as Exclude<WritingCategory, 'all'>)}
              className="min-h-[42px] px-3.5 rounded-xl text-sm font-bold outline-none"
              style={{
                backgroundColor: 'var(--bg-surface-alt)',
                color: 'var(--text-primary)',
                border: '1px solid var(--border-subtle)',
              }}
            >
              {CATEGORY_META.filter((m) => m.id !== 'all').map((m) => (
                <option key={m.id} value={m.id}>{m.label}</option>
              ))}
            </select>
          </div>
          <textarea
            rows={5}
            value={draftContent}
            onChange={(e) => setDraftContent(e.target.value)}
            placeholder="اكتب خاطرتك أو قصيدتك أو مقالك أو فصل روايتك هنا..."
            required
            className="w-full p-4 rounded-2xl text-sm leading-relaxed font-arabic-serif outline-none"
            style={{
              backgroundColor: 'var(--bg-surface-alt)',
              color: 'var(--text-primary)',
              border: '1px solid var(--border-subtle)',
            }}
          />
          <button
            type="submit"
            className="min-h-[42px] px-5 rounded-xl text-xs font-bold flex items-center gap-2 cursor-pointer"
            style={{ backgroundColor: 'var(--accent-primary)', color: 'var(--accent-contrast)' }}
          >
            <Send className="w-4 h-4" />
            <span>نشر المشاركة الآن</span>
          </button>
        </form>
      )}

      {/* Filters & Search */}
      <div
        className="rounded-3xl p-4 space-y-3"
        style={{ backgroundColor: 'var(--bg-surface)', border: '1px solid var(--border-subtle)' }}
      >
        <ImeSafeSearchInput
          value={searchQuery}
          onValueChange={setSearchQuery}
          placeholder="ابحث في العناوين أو أسماء الكتّاب أو المحتوى..."
          ariaLabel="بحث في الكتابات"
          isRtl={language === 'ar'}
          style={{
            backgroundColor: 'var(--bg-surface-alt)',
            color: 'var(--text-primary)',
            border: '1px solid var(--border-subtle)',
          }}
        />
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
          {CATEGORY_META.map((m) => (
            <button
              key={m.id}
              type="button"
              onClick={() => setCategory(m.id)}
              className="px-3.5 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap cursor-pointer"
              style={{
                backgroundColor: category === m.id ? 'var(--accent-primary)' : 'var(--bg-surface-alt)',
                color: category === m.id ? 'var(--accent-contrast)' : 'var(--text-secondary)',
              }}
            >
              {m.label}
            </button>
          ))}
        </div>
      </div>

      {/* Posts Feed */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {filtered.map((post) => {
          const liked = likedIds.includes(post.id);
          return (
            <article
              key={post.id}
              className="rounded-3xl p-5 flex flex-col justify-between gap-3"
              style={{
                backgroundColor: 'var(--bg-surface)',
                border: '1px solid var(--border-subtle)',
                boxShadow: 'var(--shadow-card)',
              }}
            >
              <div className="space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <span
                    className="px-2.5 py-1 rounded-lg text-[11px] font-bold flex items-center gap-1"
                    style={{ backgroundColor: 'var(--gold-soft)', color: 'var(--accent-gold)' }}
                  >
                    {post.category === 'poetry' ? (
                      <Feather className="w-3 h-3" />
                    ) : (
                      <BookText className="w-3 h-3" />
                    )}
                    <span>{catLabel(post.category)}</span>
                  </span>
                  <span className="text-[11px]" style={{ color: 'var(--text-muted)' }}>
                    {post.createdAt}
                  </span>
                </div>
                <h3 className="font-arabic-serif text-lg font-bold" style={{ color: 'var(--text-primary)' }}>
                  {post.title}
                </h3>
                <p className="text-sm font-arabic-serif whitespace-pre-line leading-loose" style={{ color: 'var(--text-secondary)' }}>
                  {post.content}
                </p>
              </div>

              <div className="flex items-center justify-between pt-2 border-t" style={{ borderColor: 'var(--border-subtle)' }}>
                <span className="text-xs font-bold" style={{ color: 'var(--text-muted)' }}>
                  بقلم: {post.author}
                </span>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => toggleLike(post.id)}
                    className="min-h-[32px] px-3 rounded-xl text-xs font-bold flex items-center gap-1 cursor-pointer"
                    style={{
                      backgroundColor: liked ? 'rgba(225, 29, 72, 0.14)' : 'var(--bg-surface-alt)',
                      color: liked ? '#E11D48' : 'var(--text-secondary)',
                    }}
                  >
                    <Heart className={`w-3.5 h-3.5 ${liked ? 'fill-current' : ''}`} />
                    <span>{formatDigits(post.likes)}</span>
                  </button>
                  {post.isLocalOwner && (
                    <button
                      type="button"
                      onClick={() => handleDelete(post.id)}
                      aria-label="حذف"
                      className="p-1.5 rounded-xl text-rose-500 cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                </div>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
};
