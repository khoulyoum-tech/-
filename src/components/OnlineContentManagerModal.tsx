import React, { useEffect, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  Check,
  CloudDownload,
  Edit3,
  Eye,
  EyeOff,
  Globe,
  Loader2,
  Plus,
  RotateCcw,
  Trash2,
  X,
} from 'lucide-react';
import { Language } from '../types';
import {
  ManagedSectionElement,
  ManagedSectionId,
  ONLINE_CONTENT_SYNC_EVENT,
  SectionContentStore,
  addCustomElementToSection,
  deleteManagedElement,
  loadOnlineContentStore,
  moveBuiltinElementOrder,
  resetSectionContentControls,
  saveBuiltinOverride,
  syncSectionFromInternet,
  toggleBuiltinElementHidden,
  updateManagedElement,
} from '../utils/onlineContentManager';

export interface ControllableBaseItem {
  id: string;
  titleAr: string;
  subtitleAr?: string;
}

interface OnlineContentManagerModalProps {
  open: boolean;
  onClose: () => void;
  language: Language;
  sectionId: ManagedSectionId;
  sectionLabelAr: string;
  baseItems?: ControllableBaseItem[];
}

export const OnlineContentManagerModal: React.FC<OnlineContentManagerModalProps> = ({
  open,
  onClose,
  language,
  sectionId,
  sectionLabelAr,
  baseItems = [],
}) => {
  const [store, setStore] = useState<SectionContentStore>(loadOnlineContentStore);
  const [syncing, setSyncing] = useState(false);
  const [syncMessage, setSyncMessage] = useState<string | null>(null);
  const [newTitle, setNewTitle] = useState('');
  const [newBody, setNewBody] = useState('');
  const [newTag, setNewTag] = useState('');
  const [newSource, setNewSource] = useState('');
  const [editingBuiltinId, setEditingBuiltinId] = useState<string | null>(null);
  const [editTitle, setEditTitle] = useState('');
  const [editBody, setEditBody] = useState('');

  useEffect(() => {
    const reload = () => setStore(loadOnlineContentStore());
    window.addEventListener(ONLINE_CONTENT_SYNC_EVENT, reload);
    return () => window.removeEventListener(ONLINE_CONTENT_SYNC_EVENT, reload);
  }, []);

  if (!open) return null;

  const sectionCustomItems: ManagedSectionElement[] = store.elementsBySection[sectionId] || [];
  const hiddenSet = new Set(store.hiddenBuiltinIds[sectionId] || []);
  const orderList = store.builtinOrderBySection[sectionId] || [];
  const orderRank = new Map(orderList.map((id, idx) => [id, idx]));

  const sortedBaseItems = baseItems.slice().sort((a, b) => {
    const ra = orderRank.has(a.id) ? (orderRank.get(a.id) as number) : Number.MAX_SAFE_INTEGER;
    const rb = orderRank.has(b.id) ? (orderRank.get(b.id) as number) : Number.MAX_SAFE_INTEGER;
    return ra - rb;
  });
  const allBuiltinIds = sortedBaseItems.map((i) => i.id);

  const handleSyncNow = async (target: ManagedSectionId | 'all') => {
    setSyncing(true);
    setSyncMessage(null);
    try {
      const res = await syncSectionFromInternet(target);
      setStore(loadOnlineContentStore());
      setSyncMessage(
        language === 'ar'
          ? `تم تحديث المحتوى من الإنترنت (${res.addedCount > 0 ? `+${res.addedCount} عناصر جديدة` : 'محدّث بالكامل'})${res.isLive ? ' · اتصال حي' : ''}`
          : `Synced (${res.addedCount} new items)`
      );
    } catch {
      setSyncMessage(language === 'ar' ? 'تعذر جلب تحديثات جديدة حالياً.' : 'Sync failed.');
    } finally {
      setSyncing(false);
    }
  };

  const handleAddElement = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim() || !newBody.trim()) return;
    addCustomElementToSection(sectionId, {
      titleAr: newTitle,
      bodyAr: newBody,
      tagAr: newTag || sectionLabelAr,
      source: newSource || 'محتوى مضاف يدوياً',
    });
    setNewTitle('');
    setNewBody('');
    setNewTag('');
    setNewSource('');
    setStore(loadOnlineContentStore());
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={sectionLabelAr}
      className="fixed inset-0 z-50 overflow-y-auto flex items-start justify-center p-2 pt-4 sm:p-6"
    >
      <div className="fixed inset-0 bg-black/55 backdrop-blur-xs" onClick={onClose} />
      <div
        className="relative z-10 w-full max-w-2xl rounded-3xl p-5 sm:p-6 space-y-5 mb-8"
        style={{
          backgroundColor: 'var(--bg-surface)',
          border: '1.5px solid var(--accent-gold)',
          boxShadow: '0 24px 64px rgba(0,0,0,0.35)',
        }}
      >
        <div className="flex items-start justify-between gap-3">
          <div>
            <div className="flex items-center gap-2 text-xs font-bold" style={{ color: 'var(--accent-primary)' }}>
              <Globe className="w-4 h-4" />
              <span>{language === 'ar' ? 'إدارة وتحديث محتوى القسم عبر الإنترنت' : 'Online Section Sync & Element Control'}</span>
            </div>
            <h3 className="text-lg sm:text-xl font-bold mt-1" style={{ color: 'var(--text-primary)' }}>
              {sectionLabelAr}
            </h3>
            {store.lastSyncedAt && (
              <p className="text-[11px] mt-0.5" style={{ color: 'var(--text-muted)' }}>
                {language === 'ar'
                  ? `آخر تحديث: ${new Date(store.lastSyncedAt).toLocaleString('ar-DZ')}`
                  : `Last sync: ${new Date(store.lastSyncedAt).toLocaleString()}`}
              </p>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="إغلاق"
            className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0"
            style={{ backgroundColor: 'var(--bg-surface-alt)', color: 'var(--text-primary)' }}
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Live Internet Sync Actions */}
        <div
          className="rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
          style={{ backgroundColor: 'var(--bg-surface-alt)', border: '1px solid var(--border-subtle)' }}
        >
          <div className="space-y-0.5">
            <div className="text-sm font-bold" style={{ color: 'var(--text-primary)' }}>
              {language === 'ar' ? 'التحديث المباشر من الإنترنت' : 'Update Content Online'}
            </div>
            <div className="text-xs" style={{ color: 'var(--text-secondary)' }}>
              {language === 'ar'
                ? 'يجلب مواد وإضافات جديدة لهذا القسم أو لجميع الأقسام مع حفظها دون اتصال.'
                : 'Fetch fresh elements for this section or all sections.'}
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              disabled={syncing}
              onClick={() => void handleSyncNow(sectionId)}
              className="min-h-[40px] px-3.5 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 cursor-pointer"
              style={{ backgroundColor: 'var(--accent-primary)', color: 'var(--accent-contrast)' }}
            >
              {syncing ? <Loader2 className="w-4 h-4 animate-spin" /> : <CloudDownload className="w-4 h-4" />}
              <span>{language === 'ar' ? 'تحديث هذا القسم' : 'Sync Section'}</span>
            </button>
            <button
              type="button"
              disabled={syncing}
              onClick={() => void handleSyncNow('all')}
              className="min-h-[40px] px-3 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 cursor-pointer"
              style={{ backgroundColor: 'var(--gold-soft)', color: 'var(--accent-gold)' }}
            >
              <Globe className="w-4 h-4" />
              <span>{language === 'ar' ? 'تحديث الكل' : 'Sync All'}</span>
            </button>
          </div>
        </div>

        {syncMessage && (
          <div
            className="rounded-xl px-4 py-2.5 text-xs font-bold flex items-center gap-2"
            style={{ backgroundColor: 'var(--accent-soft)', color: 'var(--accent-primary)' }}
          >
            <Check className="w-4 h-4 shrink-0" />
            <span>{syncMessage}</span>
          </div>
        )}

        {/* Add Custom Element Form */}
        <form
          onSubmit={handleAddElement}
          className="rounded-2xl p-4 space-y-3"
          style={{ backgroundColor: 'var(--bg-surface-alt)', border: '1px solid var(--border-subtle)' }}
        >
          <div className="text-xs font-bold flex items-center gap-1.5" style={{ color: 'var(--accent-gold)' }}>
            <Plus className="w-4 h-4" />
            <span>{language === 'ar' ? 'إضافة عنصر جديد في هذا القسم' : 'Add New Element to Section'}</span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <input
              type="text"
              value={newTitle}
              onChange={(e) => setNewTitle(e.target.value)}
              placeholder={language === 'ar' ? 'عنوان العنصر أو الفائدة...' : 'Element title...'}
              className="min-h-[40px] px-3 rounded-xl text-xs outline-none"
              style={{ backgroundColor: 'var(--bg-surface)', color: 'var(--text-primary)', border: '1px solid var(--border-subtle)' }}
            />
            <div className="grid grid-cols-2 gap-2">
              <input
                type="text"
                value={newTag}
                onChange={(e) => setNewTag(e.target.value)}
                placeholder={language === 'ar' ? 'التصنيف' : 'Tag'}
                className="min-h-[40px] px-3 rounded-xl text-xs outline-none"
                style={{ backgroundColor: 'var(--bg-surface)', color: 'var(--text-primary)', border: '1px solid var(--border-subtle)' }}
              />
              <input
                type="text"
                value={newSource}
                onChange={(e) => setNewSource(e.target.value)}
                placeholder={language === 'ar' ? 'المصدر' : 'Source'}
                className="min-h-[40px] px-3 rounded-xl text-xs outline-none"
                style={{ backgroundColor: 'var(--bg-surface)', color: 'var(--text-primary)', border: '1px solid var(--border-subtle)' }}
              />
            </div>
          </div>
          <textarea
            rows={2}
            value={newBody}
            onChange={(e) => setNewBody(e.target.value)}
            placeholder={language === 'ar' ? 'النص أو المحتوى الكامل للعنصر...' : 'Full element body...'}
            className="w-full p-3 rounded-xl text-xs outline-none"
            style={{ backgroundColor: 'var(--bg-surface)', color: 'var(--text-primary)', border: '1px solid var(--border-subtle)' }}
          />
          <button
            type="submit"
            className="min-h-[38px] px-4 rounded-xl text-xs font-bold flex items-center gap-1.5 cursor-pointer"
            style={{ backgroundColor: 'var(--accent-primary)', color: 'var(--accent-contrast)' }}
          >
            <Plus className="w-3.5 h-3.5" />
            <span>{language === 'ar' ? 'حفظ وإدراج العنصر' : 'Save Element'}</span>
          </button>
        </form>

        {/* Synced & Custom Elements List */}
        {sectionCustomItems.length > 0 && (
          <div className="space-y-2">
            <div className="text-xs font-bold" style={{ color: 'var(--text-primary)' }}>
              {language === 'ar'
                ? `العناصر المحدّثة والمضافة (${sectionCustomItems.length})`
                : `Synced & Added Elements (${sectionCustomItems.length})`}
            </div>
            <div className="space-y-2 max-h-56 overflow-y-auto pr-1">
              {sectionCustomItems.map((el) => (
                <div
                  key={el.id}
                  className="rounded-xl p-3 flex items-start justify-between gap-2"
                  style={{ backgroundColor: 'var(--bg-surface-alt)', border: '1px solid var(--border-subtle)' }}
                >
                  <div className="min-w-0 flex-1 space-y-0.5">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-xs font-bold" style={{ color: 'var(--text-primary)' }}>
                        {el.titleAr}
                      </span>
                      <span
                        className="text-[10px] font-bold px-2 py-0.5 rounded-md"
                        style={{ backgroundColor: 'var(--gold-soft)', color: 'var(--accent-gold)' }}
                      >
                        {el.tagAr}
                      </span>
                    </div>
                    <p className="text-[11px] leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
                      {el.bodyAr}
                    </p>
                  </div>
                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      type="button"
                      onClick={() => updateManagedElement(sectionId, el.id, { hidden: !el.hidden })}
                      title={el.hidden ? 'إظهار' : 'إخفاء'}
                      className="w-8 h-8 rounded-lg flex items-center justify-center"
                      style={{ backgroundColor: 'var(--bg-surface)', color: el.hidden ? 'var(--text-muted)' : 'var(--accent-primary)' }}
                    >
                      {el.hidden ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                    </button>
                    <button
                      type="button"
                      onClick={() => deleteManagedElement(sectionId, el.id)}
                      title="حذف"
                      className="w-8 h-8 rounded-lg flex items-center justify-center text-rose-500"
                      style={{ backgroundColor: 'var(--bg-surface)' }}
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Per-Element Control on Built-in Section Items */}
        {sortedBaseItems.length > 0 && (
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold" style={{ color: 'var(--text-primary)' }}>
                {language === 'ar'
                  ? `التحكم في عناصر القسم الأساسية (${sortedBaseItems.length})`
                  : `Control Section Elements (${sortedBaseItems.length})`}
              </span>
              <button
                type="button"
                onClick={() => {
                  resetSectionContentControls(sectionId);
                  setStore(loadOnlineContentStore());
                }}
                className="text-[11px] font-bold flex items-center gap-1 px-2.5 py-1 rounded-lg"
                style={{ backgroundColor: 'var(--bg-surface-alt)', color: 'var(--text-secondary)' }}
              >
                <RotateCcw className="w-3 h-3" />
                <span>{language === 'ar' ? 'استعادة الافتراضي' : 'Reset'}</span>
              </button>
            </div>

            <div className="space-y-2 max-h-60 overflow-y-auto pr-1">
              {sortedBaseItems.slice(0, 40).map((item, idx) => {
                const isHidden = hiddenSet.has(item.id);
                const ov = store.builtinOverrides[item.id];
                const isEditing = editingBuiltinId === item.id;
                return (
                  <div
                    key={item.id}
                    className="rounded-xl p-2.5 space-y-2"
                    style={{
                      backgroundColor: 'var(--bg-surface-alt)',
                      border: '1px solid var(--border-subtle)',
                      opacity: isHidden ? 0.55 : 1,
                    }}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="min-w-0 flex-1">
                        <div className="text-xs font-bold truncate" style={{ color: 'var(--text-primary)' }}>
                          {ov?.titleAr || item.titleAr}
                        </div>
                        {item.subtitleAr && (
                          <div className="text-[10px] truncate" style={{ color: 'var(--text-muted)' }}>
                            {item.subtitleAr}
                          </div>
                        )}
                      </div>
                      <div className="flex items-center gap-1 shrink-0">
                        <button
                          type="button"
                          disabled={idx === 0}
                          onClick={() => moveBuiltinElementOrder(sectionId, allBuiltinIds, item.id, -1)}
                          aria-label="لأعلى"
                          className="w-7 h-7 rounded-lg flex items-center justify-center disabled:opacity-30"
                          style={{ backgroundColor: 'var(--bg-surface)', color: 'var(--text-primary)' }}
                        >
                          <ArrowUp className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          disabled={idx === sortedBaseItems.length - 1}
                          onClick={() => moveBuiltinElementOrder(sectionId, allBuiltinIds, item.id, 1)}
                          aria-label="لأسفل"
                          className="w-7 h-7 rounded-lg flex items-center justify-center disabled:opacity-30"
                          style={{ backgroundColor: 'var(--bg-surface)', color: 'var(--text-primary)' }}
                        >
                          <ArrowDown className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            if (isEditing) {
                              setEditingBuiltinId(null);
                            } else {
                              setEditingBuiltinId(item.id);
                              setEditTitle(ov?.titleAr || item.titleAr);
                              setEditBody(ov?.bodyAr || item.subtitleAr || '');
                            }
                          }}
                          aria-label="تعديل"
                          className="w-7 h-7 rounded-lg flex items-center justify-center"
                          style={{ backgroundColor: 'var(--bg-surface)', color: 'var(--accent-gold)' }}
                        >
                          <Edit3 className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => toggleBuiltinElementHidden(sectionId, item.id)}
                          aria-label={isHidden ? 'إظهار' : 'إخفاء'}
                          className="w-7 h-7 rounded-lg flex items-center justify-center"
                          style={{ backgroundColor: 'var(--bg-surface)', color: isHidden ? 'var(--text-muted)' : 'var(--accent-primary)' }}
                        >
                          {isHidden ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                        </button>
                      </div>
                    </div>

                    {isEditing && (
                      <div className="space-y-2 pt-2" style={{ borderTop: '1px solid var(--border-subtle)' }}>
                        <input
                          type="text"
                          value={editTitle}
                          onChange={(e) => setEditTitle(e.target.value)}
                          className="w-full min-h-[36px] px-2.5 rounded-lg text-xs outline-none"
                          style={{ backgroundColor: 'var(--bg-surface)', color: 'var(--text-primary)' }}
                        />
                        <textarea
                          rows={2}
                          value={editBody}
                          onChange={(e) => setEditBody(e.target.value)}
                          placeholder="تعديل النص أو الملاحظة..."
                          className="w-full p-2 rounded-lg text-xs outline-none"
                          style={{ backgroundColor: 'var(--bg-surface)', color: 'var(--text-primary)' }}
                        />
                        <button
                          type="button"
                          onClick={() => {
                            saveBuiltinOverride(item.id, { titleAr: editTitle, bodyAr: editBody || undefined });
                            setEditingBuiltinId(null);
                          }}
                          className="px-3 py-1.5 rounded-lg text-[11px] font-bold"
                          style={{ backgroundColor: 'var(--accent-primary)', color: 'var(--accent-contrast)' }}
                        >
                          حفظ التعديل
                        </button>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
