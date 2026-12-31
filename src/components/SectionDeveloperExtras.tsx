import React, { useEffect, useState } from 'react';
import { User } from 'firebase/auth';
import {
  BookOpen,
  Check,
  Copy,
  Download,
  Edit3,
  ExternalLink,
  Eye,
  EyeOff,
  Plus,
  Sparkles,
  Trash2,
  X,
} from 'lucide-react';
import { Language } from '../types';
import {
  APP_SECTIONS_REGISTRY,
  RESOURCE_TYPE_LABELS,
  SectionResourceType,
  getSectionMeta,
} from '../utils/sectionCatalog';
import {
  AccessRole,
  DeveloperPermissions,
  FOUNDER_ALL_PERMS,
  SectionResourceRecord,
  deleteSectionResource,
  hasDeveloperPortalAccess,
  sanitizeDeveloperPermissions,
  sanitizeSafeHttpUrl,
  subscribeToMyDeveloperPermissions,
  subscribeToSectionResources,
  upsertSectionResource,
} from '../firebase';

interface SectionDeveloperExtrasProps {
  sectionId: string;
  language: Language;
  firebaseUser?: User | null;
  accessRole?: AccessRole;
}

export const SectionDeveloperExtras: React.FC<SectionDeveloperExtrasProps> = ({
  sectionId,
  language,
  firebaseUser = null,
  accessRole = 'subscriber',
}) => {
  const isFounder = accessRole === 'developer';
  const hasPortal = hasDeveloperPortalAccess(accessRole);
  const [perms, setPerms] = useState<DeveloperPermissions>(() =>
    isFounder ? { ...FOUNDER_ALL_PERMS } : sanitizeDeveloperPermissions(undefined, accessRole)
  );

  useEffect(() => {
    if (!firebaseUser && !isFounder) {
      setPerms(sanitizeDeveloperPermissions(undefined, accessRole));
      return;
    }
    return subscribeToMyDeveloperPermissions(firebaseUser, accessRole, setPerms);
  }, [accessRole, firebaseUser, isFounder]);

  const canManageSection =
    isFounder ||
    (hasPortal &&
      (perms.canManageContent ||
        (sectionId === 'algeria_education' && perms.canManageEducation) ||
        (['tv_live', 'radio_live', 'religious_series', 'documentaries', 'podcast_studio'].includes(sectionId) &&
          perms.canManageChannels)));

  const [items, setItems] = useState<SectionResourceRecord[]>([]);
  const [showComposer, setShowComposer] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [resType, setResType] = useState<SectionResourceType>('link');
  const [title, setTitle] = useState('');
  const [url, setUrl] = useState('');
  const [tag, setTag] = useState('');
  const [authorOrSource, setAuthorOrSource] = useState('');
  const [description, setDescription] = useState('');
  const [fullContent, setFullContent] = useState('');
  const [isPublished, setIsPublished] = useState(true);
  const [saving, setSaving] = useState(false);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);

  const [readerItem, setReaderItem] = useState<SectionResourceRecord | null>(null);
  const [copiedReader, setCopiedReader] = useState(false);

  useEffect(() => {
    if (!sectionId) return;
    return subscribeToSectionResources(sectionId, canManageSection, setItems);
  }, [sectionId, canManageSection]);

  const sectionMeta = getSectionMeta(sectionId);
  const sectionLabel =
    language === 'ar'
      ? sectionMeta?.labelAr || sectionId
      : language === 'fr'
        ? sectionMeta?.labelFr || sectionId
        : sectionMeta?.labelEn || sectionId;

  const resetForm = () => {
    setEditingId(null);
    setTitle('');
    setUrl('');
    setTag('');
    setAuthorOrSource('');
    setDescription('');
    setFullContent('');
    setIsPublished(true);
    setShowComposer(false);
  };

  const handleSaveInline = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !canManageSection) return;
    setSaving(true);
    try {
      await upsertSectionResource(firebaseUser, {
        id: editingId || undefined,
        section: sectionId,
        resourceType: resType,
        title: title.trim(),
        url: url.trim(),
        tag: tag.trim(),
        authorOrSource: authorOrSource.trim() || 'إدارة المطور المؤسس',
        description: description.trim(),
        fullContent: fullContent.trim(),
        language,
        sortOrder: 10,
        isPublished,
      });
      resetForm();
      setStatusMsg(language === 'ar' ? 'تم الحفظ والنشر في هذا القسم ✓' : 'Saved & published ✓');
      window.setTimeout(() => setStatusMsg(null), 2600);
    } finally {
      setSaving(false);
    }
  };

  const handleStartEdit = (item: SectionResourceRecord) => {
    setEditingId(item.id);
    setResType(item.resourceType);
    setTitle(item.title);
    setUrl(item.url || '');
    setTag(item.tag || '');
    setAuthorOrSource(item.authorOrSource || '');
    setDescription(item.description || '');
    setFullContent(item.fullContent || '');
    setIsPublished(item.isPublished !== false);
    setShowComposer(true);
  };

  const handleDownloadTxt = (item: SectionResourceRecord) => {
    const text = `${item.title}\n${item.authorOrSource || ''}\n\n${item.description || ''}\n\n${item.fullContent || ''}\n${item.url || ''}`;
    const blob = new Blob([text], { type: 'text/plain;charset=utf-8' });
    const blobUrl = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = blobUrl;
    a.download = `${item.id}.txt`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(blobUrl);
  };

  if (items.length === 0 && !canManageSection) {
    return null;
  }

  // Filter out unknown section IDs if user cannot manage
  if (!sectionMeta && items.length === 0 && !APP_SECTIONS_REGISTRY.some((s) => s.id === sectionId)) {
    return null;
  }

  return (
    <section
      className="mt-5 rounded-3xl p-4 sm:p-5 space-y-3.5 w-full min-w-0"
      style={{
        backgroundColor: 'var(--bg-surface)',
        border: '1px solid var(--border-subtle)',
        boxShadow: 'var(--shadow-card)',
      }}
    >
      <div className="flex flex-wrap items-center justify-between gap-2 min-w-0">
        <div className="flex items-center gap-2 min-w-0">
          <span
            className="w-8 h-8 rounded-xl flex items-center justify-center shrink-0"
            style={{ backgroundColor: 'var(--gold-soft)', color: 'var(--accent-gold)' }}
          >
            <Sparkles className="w-4 h-4" />
          </span>
          <div className="min-w-0">
            <h3 className="text-sm font-extrabold break-words" style={{ color: 'var(--text-primary)' }}>
              {language === 'ar'
                ? `إضافات ومصادر المطور — ${sectionLabel}`
                : language === 'fr'
                  ? `Ressources ajoutées — ${sectionLabel}`
                  : `Developer Resources — ${sectionLabel}`}
            </h3>
            <p className="text-[11px]" style={{ color: 'var(--text-muted)' }}>
              {language === 'ar'
                ? 'روابط وكتب ودروس وقصص ومحتوى موثق مضاف مباشرة من ركن المطور'
                : 'Curated links, full books, lessons, and stories added directly for this section'}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {statusMsg && (
            <span className="text-[11px] font-bold text-emerald-600">{statusMsg}</span>
          )}
          {canManageSection && (
            <button
              type="button"
              onClick={() => {
                if (showComposer && editingId) {
                  resetForm();
                } else {
                  setShowComposer((v) => !v);
                }
              }}
              className="min-h-[38px] px-3.5 py-1.5 rounded-xl text-xs font-extrabold inline-flex items-center gap-1.5 cursor-pointer"
              style={{
                backgroundColor: showComposer ? 'var(--bg-surface-alt)' : 'var(--accent-gold)',
                color: showComposer ? 'var(--text-primary)' : '#FFFFFF',
                border: '1px solid var(--border-subtle)',
              }}
            >
              {showComposer ? <X className="w-3.5 h-3.5" /> : <Plus className="w-3.5 h-3.5" />}
              <span>{showComposer ? (language === 'ar' ? 'إغلاق' : 'Close') : (language === 'ar' ? 'إدراج في هذا القسم' : 'Add Item')}</span>
            </button>
          )}
        </div>
      </div>

      {/* Inline Quick-Insert Form for Developer */}
      {canManageSection && showComposer && (
        <form
          onSubmit={handleSaveInline}
          className="rounded-2xl p-3.5 space-y-2.5 border"
          style={{ backgroundColor: 'var(--bg-surface-alt)', borderColor: 'var(--accent-gold)' }}
        >
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
            <select
              value={resType}
              onChange={(e) => setResType(e.target.value as SectionResourceType)}
              className="min-h-[38px] px-3 rounded-xl text-xs font-bold border"
              style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-subtle)', color: 'var(--text-primary)' }}
            >
              {(Object.keys(RESOURCE_TYPE_LABELS) as SectionResourceType[]).map((rt) => (
                <option key={rt} value={rt}>
                  {RESOURCE_TYPE_LABELS[rt].ar}
                </option>
              ))}
            </select>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="عنوان الكتاب / الدرس / القصة / الرابط..."
              className="sm:col-span-2 min-h-[38px] px-3 rounded-xl text-xs font-bold border"
              style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-subtle)', color: 'var(--text-primary)' }}
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
            <input
              type="url"
              dir="ltr"
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              placeholder="https://... (رابط اختياري)"
              className="sm:col-span-2 min-h-[38px] px-3 rounded-xl text-xs border"
              style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-subtle)', color: 'var(--text-primary)' }}
            />
            <input
              type="text"
              value={tag}
              onChange={(e) => setTag(e.target.value)}
              placeholder="وسم / تصنيف (مثال: BEM)"
              className="min-h-[38px] px-3 rounded-xl text-xs border"
              style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-subtle)', color: 'var(--text-primary)' }}
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            <input
              type="text"
              value={authorOrSource}
              onChange={(e) => setAuthorOrSource(e.target.value)}
              placeholder="المصدر أو اسم المؤلف / الأستاذ..."
              className="min-h-[38px] px-3 rounded-xl text-xs border"
              style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-subtle)', color: 'var(--text-primary)' }}
            />
            <input
              type="text"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="وصف مختصر يظهر مع البطاقة..."
              className="min-h-[38px] px-3 rounded-xl text-xs border"
              style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-subtle)', color: 'var(--text-primary)' }}
            />
          </div>

          <textarea
            rows={3}
            value={fullContent}
            onChange={(e) => setFullContent(e.target.value)}
            placeholder="النص الكامل للكتاب أو الدرس أو القصة (اختياري — يُفتح داخل القارئ الكامل بالضغط على اقرأ النص الكامل)..."
            className="w-full p-3 rounded-xl text-xs border"
            style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-subtle)', color: 'var(--text-primary)' }}
          />

          <div className="flex flex-wrap items-center justify-between gap-2">
            <label className="inline-flex items-center gap-1.5 text-xs font-bold cursor-pointer" style={{ color: 'var(--text-primary)' }}>
              <input
                type="checkbox"
                checked={isPublished}
                onChange={(e) => setIsPublished(e.target.checked)}
                className="w-4 h-4 accent-emerald-600"
              />
              <span>منشور للمشتركين والزوار</span>
            </label>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={resetForm}
                className="min-h-[38px] px-3 rounded-xl text-xs font-bold border"
                style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-subtle)', color: 'var(--text-primary)' }}
              >
                إلغاء
              </button>
              <button
                type="submit"
                disabled={saving}
                className="min-h-[38px] px-4 rounded-xl text-xs font-extrabold text-white disabled:opacity-50"
                style={{ backgroundColor: 'var(--accent-primary)' }}
              >
                {saving ? 'جارٍ الحفظ...' : editingId ? 'تحديث العنصر' : 'نشر الآن ✓'}
              </button>
            </div>
          </div>
        </form>
      )}

      {/* Items List */}
      {items.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {items.map((item) => {
            const typeInfo = RESOURCE_TYPE_LABELS[item.resourceType] || RESOURCE_TYPE_LABELS.link;
            const safeHref = sanitizeSafeHttpUrl(item.url || '');
            return (
              <article
                key={item.id}
                className="rounded-2xl p-4 flex flex-col justify-between gap-3 border min-w-0"
                style={{
                  backgroundColor: 'var(--bg-surface-alt)',
                  borderColor: item.isPublished ? 'var(--border-subtle)' : 'rgba(217,119,6,0.45)',
                }}
              >
                <div className="space-y-1.5 min-w-0">
                  <div className="flex flex-wrap items-center justify-between gap-1.5">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span
                        className="px-2 py-0.5 rounded-lg text-[10px] font-black text-white"
                        style={{ backgroundColor: typeInfo.badgeColor }}
                      >
                        {language === 'ar' ? typeInfo.ar : language === 'fr' ? typeInfo.fr : typeInfo.en}
                      </span>
                      {item.tag && (
                        <span
                          className="px-2 py-0.5 rounded-lg text-[10px] font-bold"
                          style={{ backgroundColor: 'var(--gold-soft)', color: 'var(--accent-gold)' }}
                        >
                          {item.tag}
                        </span>
                      )}
                      {!item.isPublished && (
                        <span className="px-2 py-0.5 rounded-lg text-[10px] font-bold bg-amber-500/20 text-amber-700">
                          مسودة (للمطور فقط)
                        </span>
                      )}
                    </div>
                    {canManageSection && (
                      <div className="flex items-center gap-1 shrink-0">
                        <button
                          type="button"
                          onClick={() =>
                            void upsertSectionResource(firebaseUser, {
                              ...item,
                              isPublished: !item.isPublished,
                            })
                          }
                          className="p-1 rounded-lg hover:bg-black/5 text-amber-600"
                          title={item.isPublished ? 'إخفاء' : 'نشر'}
                        >
                          {item.isPublished ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
                        </button>
                        <button
                          type="button"
                          onClick={() => handleStartEdit(item)}
                          className="p-1 rounded-lg hover:bg-black/5 text-emerald-600"
                          title="تعديل"
                        >
                          <Edit3 className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => void deleteSectionResource(item.id)}
                          className="p-1 rounded-lg hover:bg-rose-500/10 text-rose-600"
                          title="حذف"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    )}
                  </div>

                  <h4 className="text-sm font-extrabold leading-relaxed break-words" style={{ color: 'var(--text-primary)' }}>
                    {item.title}
                  </h4>

                  {item.authorOrSource && (
                    <div className="text-[11px] font-semibold" style={{ color: 'var(--accent-primary)' }}>
                      {item.authorOrSource}
                    </div>
                  )}

                  {item.description && (
                    <p className="text-xs leading-relaxed break-words" style={{ color: 'var(--text-secondary)' }}>
                      {item.description}
                    </p>
                  )}
                </div>

                <div className="flex flex-wrap items-center gap-2 pt-1">
                  {item.fullContent && (
                    <button
                      type="button"
                      onClick={() => setReaderItem(item)}
                      className="min-h-[38px] px-3.5 py-1.5 rounded-xl text-xs font-extrabold inline-flex items-center gap-1.5 cursor-pointer"
                      style={{ backgroundColor: 'var(--accent-primary)', color: 'var(--accent-contrast)' }}
                    >
                      <BookOpen className="w-3.5 h-3.5" />
                      <span>
                        {language === 'ar'
                          ? 'قراءة النص الكامل'
                          : language === 'fr'
                            ? 'Lire le texte complet'
                            : 'Read Full Text'}
                      </span>
                    </button>
                  )}
                  {safeHref && (
                    <a
                      href={safeHref}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="min-h-[38px] px-3.5 py-1.5 rounded-xl text-xs font-extrabold inline-flex items-center gap-1.5"
                      style={{
                        backgroundColor: 'var(--bg-surface)',
                        color: 'var(--accent-gold)',
                        border: '1px solid var(--accent-gold)',
                      }}
                    >
                      <ExternalLink className="w-3.5 h-3.5" />
                      <span>
                        {language === 'ar' ? 'فتح الرابط' : language === 'fr' ? 'Ouvrir le lien' : 'Open Link'}
                      </span>
                    </a>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Full-Text Reader Modal for Added Books / Lessons / Stories */}
      {readerItem && (
        <div
          className="fixed inset-0 z-50 overflow-y-auto flex items-start justify-center p-2 pt-4 sm:p-5 sm:pt-8"
          role="dialog"
          aria-modal="true"
          aria-label={readerItem.title}
        >
          <div className="fixed inset-0 bg-black/60 backdrop-blur-xs" onClick={() => setReaderItem(null)} />
          <div
            className="relative z-10 w-full sm:max-w-2xl rounded-3xl p-5 sm:p-7 space-y-4 mb-8"
            style={{
              backgroundColor: 'var(--bg-surface)',
              border: '1.5px solid var(--accent-gold)',
              boxShadow: '0 24px 64px rgba(0,0,0,0.35)',
            }}
          >
            <div className="flex flex-wrap items-start justify-between gap-3 pb-3 border-b" style={{ borderColor: 'var(--border-subtle)' }}>
              <div className="min-w-0 flex-1 space-y-1">
                <div className="text-xs font-bold" style={{ color: 'var(--accent-gold)' }}>
                  {RESOURCE_TYPE_LABELS[readerItem.resourceType]?.ar} · {readerItem.authorOrSource || sectionLabel}
                </div>
                <h3 className="text-lg sm:text-xl font-extrabold leading-relaxed break-words" style={{ color: 'var(--text-primary)' }}>
                  {readerItem.title}
                </h3>
              </div>
              <div className="flex items-center gap-1.5 shrink-0">
                <button
                  type="button"
                  onClick={() => handleDownloadTxt(readerItem)}
                  className="min-h-[38px] px-2.5 rounded-xl text-xs font-bold flex items-center gap-1"
                  style={{ backgroundColor: 'var(--bg-surface-alt)', color: 'var(--text-primary)' }}
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>TXT</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    void navigator.clipboard?.writeText(`${readerItem.title}\n\n${readerItem.fullContent}`);
                    setCopiedReader(true);
                    window.setTimeout(() => setCopiedReader(false), 1600);
                  }}
                  className="min-h-[38px] px-2.5 rounded-xl text-xs font-bold flex items-center gap-1"
                  style={{ backgroundColor: 'var(--bg-surface-alt)', color: 'var(--text-primary)' }}
                >
                  {copiedReader ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{copiedReader ? 'تم النسخ' : 'نسخ'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => setReaderItem(null)}
                  aria-label="Close"
                  className="min-h-[38px] min-w-[38px] rounded-xl flex items-center justify-center"
                  style={{ backgroundColor: 'var(--bg-surface-alt)', color: 'var(--text-primary)' }}
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            {readerItem.description && (
              <div className="p-3.5 rounded-2xl text-xs sm:text-sm font-medium" style={{ backgroundColor: 'var(--gold-soft)', color: 'var(--text-primary)' }}>
                {readerItem.description}
              </div>
            )}

            <div className="font-arabic-serif text-sm sm:text-base leading-loose whitespace-pre-line break-words max-h-[60vh] overflow-y-auto pe-1" style={{ color: 'var(--text-primary)' }}>
              {readerItem.fullContent}
            </div>

            {sanitizeSafeHttpUrl(readerItem.url || '') && (
              <div className="pt-2 border-t flex justify-end" style={{ borderColor: 'var(--border-subtle)' }}>
                <a
                  href={sanitizeSafeHttpUrl(readerItem.url || '')}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="min-h-[42px] px-4 rounded-xl text-xs sm:text-sm font-extrabold inline-flex items-center gap-2 text-white"
                  style={{ backgroundColor: 'var(--accent-gold)' }}
                >
                  <ExternalLink className="w-4 h-4" />
                  <span>فتح المصدر الخارجي</span>
                </a>
              </div>
            )}
          </div>
        </div>
      )}
    </section>
  );
};
