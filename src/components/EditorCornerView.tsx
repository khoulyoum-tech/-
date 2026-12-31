import React, { useEffect, useState } from 'react';
import { User } from 'firebase/auth';
import {
  BookOpenText,
  CheckCircle2,
  Eye,
  EyeOff,
  Feather,
  Languages,
  Megaphone,
  Newspaper,
  PenSquare,
  Send,
  Sparkles,
  Trash2,
} from 'lucide-react';
import { Language } from '../types';
import {
  AccessRole,
  EditorialCategory,
  EditorialLanguage,
  EditorialPostRecord,
  createBroadcast,
  createEditorialPost,
  deleteEditorialPost,
  subscribeToEditorialPosts,
  toggleEditorialPostPublish,
} from '../firebase';

interface EditorCornerViewProps {
  language: Language;
  user: User | null;
  accessRole: AccessRole;
  onOpenAuth: () => void;
}

const CATEGORY_LABELS: Record<EditorialCategory, { ar: string; fr: string; en: string }> = {
  article: { ar: 'مقال وتحقيق', fr: 'Article', en: 'Article' },
  poetry: { ar: 'قصيدة وأدب', fr: 'Poésie', en: 'Poetry' },
  translation: { ar: 'ترجمة ومعاجم', fr: 'Traduction', en: 'Translation' },
  series_note: { ar: 'مراجعة تاريخية', fr: 'Série & Histoire', en: 'Historical Note' },
  news_brief: { ar: 'موجز وإعلان', fr: 'Brève', en: 'News Brief' },
};

export const EditorCornerView: React.FC<EditorCornerViewProps> = ({
  language,
  user,
  accessRole,
  onOpenAuth,
}) => {
  const canEdit =
    accessRole === 'editor' ||
    accessRole === 'moderator' ||
    accessRole === 'super_admin' ||
    accessRole === 'developer';

  const [posts, setPosts] = useState<EditorialPostRecord[]>([]);
  const [filterCat, setFilterCat] = useState<'all' | EditorialCategory>('all');
  const [selectedPost, setSelectedPost] = useState<EditorialPostRecord | null>(null);

  // Composer state
  const [category, setCategory] = useState<EditorialCategory>('article');
  const [postLang, setPostLang] = useState<EditorialLanguage>('ar');
  const [title, setTitle] = useState('');
  const [summary, setSummary] = useState('');
  const [body, setBody] = useState('');
  const [isPublished, setIsPublished] = useState(true);
  const [alsoPushTicker, setAlsoPushTicker] = useState(false);
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);

  useEffect(() => {
    const unsub = subscribeToEditorialPosts(setPosts, canEdit);
    return () => unsub();
  }, [canEdit]);

  const notify = (msg: string) => {
    setFeedback(msg);
    window.setTimeout(() => setFeedback(null), 3200);
  };

  const handlePublish = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !canEdit || !title.trim() || !body.trim()) return;
    setSaving(true);
    try {
      await createEditorialPost(user, accessRole, {
        category,
        title,
        summary: summary.trim() || body.trim().slice(0, 140),
        body,
        language: postLang,
        isPublished,
      });
      if (alsoPushTicker && isPublished) {
        await createBroadcast(user, {
          title: `${CATEGORY_LABELS[category].ar}: ${title.slice(0, 48)}`,
          message: summary.trim() || body.trim().slice(0, 180),
          kind: 'announcement',
        });
      }
      setTitle('');
      setSummary('');
      setBody('');
      notify(
        language === 'ar'
          ? 'تم حفظ ونشر المادة التحريرية بنجاح في ركن المحرر ✓'
          : 'Editorial post published ✓'
      );
    } catch {
      notify(
        language === 'ar'
          ? 'تعذر النشر — تأكد من تسجيل الدخول بصلاحية المحرر أو الإدارة.'
          : 'Publish failed. Check editor permission.'
      );
    } finally {
      setSaving(false);
    }
  };

  const visiblePosts = posts.filter((p) => (filterCat === 'all' ? true : p.category === filterCat));

  return (
    <div dir={language === 'ar' ? 'rtl' : 'ltr'} className="w-full max-w-full min-w-0 overflow-x-clip space-y-5 pb-8">
      {/* Header */}
      <section
        className="rounded-3xl border p-5 sm:p-6 space-y-3"
        style={{
          backgroundColor: 'var(--bg-surface)',
          borderColor: 'var(--accent-primary)',
          boxShadow: 'var(--shadow-card)',
        }}
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="space-y-1">
            <div className="inline-flex items-center gap-2 text-xs font-bold text-[var(--accent-primary)]">
              <Feather className="w-4 h-4" />
              <span>
                {language === 'ar'
                  ? 'ركن المحرر ومنصة النشر الثقافي'
                  : 'Editor Corner & Cultural Desk'}
              </span>
            </div>
            <h2 className="text-xl sm:text-2xl font-bold font-arabic-serif text-[var(--text-primary)]">
              {language === 'ar'
                ? 'المقالات، القصائد، الترجمات والموجزات التحريرية'
                : 'Editorial Articles, Poetry & Translations'}
            </h2>
            <p className="text-xs sm:text-sm text-[var(--text-secondary)]">
              {canEdit
                ? language === 'ar'
                  ? 'مرحباً بك في مكتب التحرير: حرّر وانشر مقالاتك وموجزات الشريط الإخباري مباشرة للمشتركين.'
                  : 'Editor studio ready for publishing articles and news briefs.'
                : language === 'ar'
                  ? 'تصفح أحدث الإصدارات والمقالات والقصائد المنشورة من هيئة التحرير.'
                  : 'Browse curated articles, poetry, and editorial notes.'}
            </p>
          </div>
          {!user && (
            <button
              type="button"
              onClick={onOpenAuth}
              className="min-h-[42px] px-4 rounded-2xl bg-[var(--accent-primary)] text-[var(--accent-contrast)] text-xs font-bold shrink-0 cursor-pointer"
            >
              {language === 'ar' ? 'تسجيل دخول المحرر' : 'Editor Sign In'}
            </button>
          )}
        </div>

        {feedback && (
          <div className="rounded-2xl border border-[var(--accent-primary)]/30 bg-[var(--accent-soft)] px-4 py-2.5 text-xs font-bold text-[var(--accent-primary)] flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <span>{feedback}</span>
          </div>
        )}

        {/* Instant Reader Modal-Top View when post clicked */}
        {selectedPost && (
          <article
            className="rounded-2xl border p-4 sm:p-5 space-y-3 animate-page-pop"
            style={{
              backgroundColor: 'var(--bg-surface-alt)',
              borderColor: 'var(--accent-gold)',
            }}
          >
            <div className="flex items-start justify-between gap-2">
              <div className="space-y-1">
                <span className="inline-flex items-center gap-1.5 text-[11px] font-bold text-[var(--accent-gold)]">
                  <BookOpenText className="w-3.5 h-3.5" />
                  <span>{CATEGORY_LABELS[selectedPost.category][language]}</span>
                  <span>·</span>
                  <span>{selectedPost.authorName}</span>
                </span>
                <h3 className="text-lg sm:text-xl font-bold font-arabic-serif text-[var(--text-primary)]">
                  {selectedPost.title}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setSelectedPost(null)}
                className="min-h-[36px] px-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-xs font-bold text-[var(--text-primary)] cursor-pointer shrink-0"
              >
                {language === 'ar' ? 'إغلاق القراءة' : 'Close'}
              </button>
            </div>
            {selectedPost.summary && (
              <p className="text-xs sm:text-sm font-semibold text-[var(--accent-primary)]">
                {selectedPost.summary}
              </p>
            )}
            <div
              dir={selectedPost.language === 'ar' ? 'rtl' : 'ltr'}
              className="text-sm sm:text-base leading-relaxed whitespace-pre-line text-[var(--text-primary)] pt-2 border-t border-[var(--border-subtle)]"
            >
              {selectedPost.body}
            </div>
          </article>
        )}

        {/* Category Filter Tabs */}
        <div className="flex flex-wrap gap-2">
          {(
            [
              { id: 'all', label: language === 'ar' ? 'جميع المنشورات' : 'All' },
              { id: 'article', label: CATEGORY_LABELS.article[language] },
              { id: 'poetry', label: CATEGORY_LABELS.poetry[language] },
              { id: 'translation', label: CATEGORY_LABELS.translation[language] },
              { id: 'series_note', label: CATEGORY_LABELS.series_note[language] },
              { id: 'news_brief', label: CATEGORY_LABELS.news_brief[language] },
            ] as const
          ).map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setFilterCat(item.id)}
              className="min-h-[38px] px-3.5 rounded-xl text-xs font-bold cursor-pointer transition"
              style={{
                backgroundColor:
                  filterCat === item.id ? 'var(--accent-primary)' : 'var(--bg-surface-alt)',
                color:
                  filterCat === item.id ? 'var(--accent-contrast)' : 'var(--text-primary)',
                border: '1px solid var(--border-subtle)',
              }}
            >
              {item.label}
            </button>
          ))}
        </div>
      </section>

      {/* Editor Publishing Studio (Visible to Editor / Moderator / Developer) */}
      {canEdit && (
        <form
          onSubmit={handlePublish}
          className="rounded-3xl border border-[var(--accent-gold)]/45 bg-[var(--bg-surface)] p-5 sm:p-6 shadow-[var(--shadow-card)] space-y-4"
        >
          <div className="flex items-center gap-2 font-bold text-base text-[var(--text-primary)]">
            <PenSquare className="w-5 h-5 text-[var(--accent-gold)]" />
            <span>
              {language === 'ar' ? 'استوديو التحرير والنشر الفوري' : 'Editorial Publishing Studio'}
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-[11px] font-bold text-[var(--text-secondary)] mb-1">
                {language === 'ar' ? 'التصنيف التحريري' : 'Category'}
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as EditorialCategory)}
                className="w-full min-h-[42px] px-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-alt)] text-xs font-semibold text-[var(--text-primary)]"
              >
                {Object.entries(CATEGORY_LABELS).map(([k, labels]) => (
                  <option key={k} value={k}>
                    {labels[language]}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-[11px] font-bold text-[var(--text-secondary)] mb-1">
                <Languages className="w-3.5 h-3.5 inline me-1" />
                {language === 'ar' ? 'لغة المادة' : 'Language'}
              </label>
              <select
                value={postLang}
                onChange={(e) => setPostLang(e.target.value as EditorialLanguage)}
                className="w-full min-h-[42px] px-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-alt)] text-xs font-semibold text-[var(--text-primary)]"
              >
                <option value="ar">العربية (AR)</option>
                <option value="fr">Français (FR)</option>
                <option value="en">English (EN)</option>
              </select>
            </div>

            <div className="flex flex-col justify-end gap-1.5">
              <label className="flex items-center gap-2 text-xs font-semibold cursor-pointer">
                <input
                  type="checkbox"
                  checked={isPublished}
                  onChange={(e) => setIsPublished(e.target.checked)}
                  className="w-4 h-4 accent-[var(--accent-primary)]"
                />
                <span>{language === 'ar' ? 'نشر مباشر للقراء' : 'Publish live'}</span>
              </label>
              <label className="flex items-center gap-2 text-xs font-semibold cursor-pointer">
                <input
                  type="checkbox"
                  checked={alsoPushTicker}
                  onChange={(e) => setAlsoPushTicker(e.target.checked)}
                  className="w-4 h-4 accent-[var(--accent-gold)]"
                />
                <span>
                  <Megaphone className="w-3.5 h-3.5 inline me-1 text-[var(--accent-gold)]" />
                  {language === 'ar' ? 'دفع في الشريط المتحرك' : 'Also push to ticker'}
                </span>
              </label>
            </div>
          </div>

          <input
            type="text"
            required
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder={language === 'ar' ? 'عنوان المقال أو القصيدة أو الموجز...' : 'Title...'}
            className="w-full min-h-[44px] px-3.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-alt)] text-sm text-[var(--text-primary)]"
          />

          <input
            type="text"
            value={summary}
            onChange={(e) => setSummary(e.target.value)}
            placeholder={language === 'ar' ? 'ملخص قصير يظهر في البطاقة (اختياري)...' : 'Short summary...'}
            className="w-full min-h-[40px] px-3.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-alt)] text-xs text-[var(--text-primary)]"
          />

          <textarea
            rows={5}
            required
            value={body}
            onChange={(e) => setBody(e.target.value)}
            placeholder={
              language === 'ar'
                ? 'اكتب النص الكامل هنا للمقال أو القصيدة أو الترجمة...'
                : 'Write full content here...'
            }
            className="w-full p-3.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-alt)] text-sm text-[var(--text-primary)] leading-relaxed"
          />

          <button
            type="submit"
            disabled={saving}
            className="min-h-[44px] px-6 rounded-2xl bg-[var(--accent-primary)] text-[var(--accent-contrast)] text-xs sm:text-sm font-bold inline-flex items-center gap-2 cursor-pointer disabled:opacity-50"
          >
            <Send className="w-4 h-4" />
            <span>
              {saving
                ? '...'
                : isPublished
                  ? language === 'ar'
                    ? 'اعتماد ونشر في ركن المحرر'
                    : 'Publish Now'
                  : language === 'ar'
                    ? 'حفظ كمسودة'
                    : 'Save Draft'}
            </span>
          </button>
        </form>
      )}

      {/* Published Posts Feed */}
      <section className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {visiblePosts.map((post) => (
          <div
            key={post.id}
            className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 shadow-sm flex flex-col justify-between gap-3"
          >
            <div className="space-y-2">
              <div className="flex items-center justify-between gap-2 text-[11px] font-bold">
                <span className="inline-flex items-center gap-1.5 text-[var(--accent-primary)]">
                  <Newspaper className="w-3.5 h-3.5" />
                  <span>{CATEGORY_LABELS[post.category][language]}</span>
                  <span>·</span>
                  <span className="uppercase">{post.language}</span>
                </span>
                <span
                  className={`px-2 py-0.5 rounded-lg ${
                    post.isPublished
                      ? 'bg-emerald-500/15 text-emerald-600'
                      : 'bg-amber-500/15 text-amber-600'
                  }`}
                >
                  {post.isPublished
                    ? language === 'ar'
                      ? 'منشور'
                      : 'Live'
                    : language === 'ar'
                      ? 'مسودة'
                      : 'Draft'}
                </span>
              </div>

              <h3 className="text-base font-bold font-arabic-serif text-[var(--text-primary)] line-clamp-2">
                {post.title}
              </h3>

              <p className="text-xs text-[var(--text-secondary)] leading-relaxed line-clamp-3">
                {post.summary || post.body}
              </p>
            </div>

            <div className="flex items-center justify-between gap-2 pt-2 border-t border-[var(--border-subtle)]">
              <button
                type="button"
                onClick={() => {
                  setSelectedPost(post);
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                className="min-h-[36px] px-3.5 rounded-xl bg-[var(--accent-soft)] text-[var(--accent-primary)] text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span>{language === 'ar' ? 'قراءة فورية' : 'Read Now'}</span>
              </button>

              {canEdit && (
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => void toggleEditorialPostPublish(post)}
                    title={post.isPublished ? 'تحويل لمسودة' : 'نشر'}
                    className="p-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-alt)] text-[var(--text-secondary)] cursor-pointer"
                  >
                    {post.isPublished ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                  </button>
                  <button
                    type="button"
                    onClick={() => void deleteEditorialPost(post.id)}
                    title="حذف"
                    className="p-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-alt)] text-red-600 cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              )}
            </div>
          </div>
        ))}

        {visiblePosts.length === 0 && (
          <div className="md:col-span-2 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-8 text-center text-xs text-[var(--text-muted)]">
            {language === 'ar'
              ? 'لا توجد منشورات في هذا التصنيف حالياً — يمكن للمحرر والمشرف والمطور النشر فورياً من الأعلى.'
              : 'No editorial posts yet in this category.'}
          </div>
        )}
      </section>
    </div>
  );
};
