import React, { useEffect, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  Eye,
  EyeOff,
  Pin,
  Plus,
  RotateCcw,
  SlidersHorizontal,
  Trash2,
  X,
} from 'lucide-react';
import { Language } from '../types';
import { formatDigits } from '../data/adhkar';
import {
  CustomSectionListItem,
  DEFAULT_SECTION_LIST_PREF,
  SECTION_LIST_PREF_EVENT,
  SectionListPreference,
  loadSectionListPref,
  saveSectionListPref,
} from '../utils/sectionListPrefs';

export interface ManageableListItem {
  id: string;
  label: string;
}

interface SectionListManagerProps {
  scopeKey: string;
  language: Language;
  title: Record<Language, string>;
  items: ManageableListItem[];
  onPrefChange?: (pref: SectionListPreference) => void;
  allowAddCustom?: boolean;
  canManageVisibility?: boolean;
}

export const SectionListManager: React.FC<SectionListManagerProps> = ({
  scopeKey,
  language,
  title,
  items,
  onPrefChange,
  allowAddCustom = true,
  canManageVisibility = false,
}) => {
  const [open, setOpen] = useState(false);
  const [pref, setPref] = useState<SectionListPreference>(() => loadSectionListPref(scopeKey));
  const [newTitle, setNewTitle] = useState('');
  const [newSubtitle, setNewSubtitle] = useState('');
  const [newBody, setNewBody] = useState('');

  useEffect(() => {
    const sync = () => {
      const loaded = loadSectionListPref(scopeKey);
      setPref(loaded);
      onPrefChange?.(loaded);
    };
    sync();
    window.addEventListener(SECTION_LIST_PREF_EVENT, sync);
    return () => window.removeEventListener(SECTION_LIST_PREF_EVENT, sync);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [scopeKey]);

  const updatePref = (next: SectionListPreference) => {
    setPref(next);
    saveSectionListPref(scopeKey, next);
    onPrefChange?.(next);
  };

  const orderedIds = (() => {
    const existingIds = items.map((i) => i.id);
    const saved = pref.orderIds.filter((id) => existingIds.includes(id));
    const missing = existingIds.filter((id) => !saved.includes(id));
    return [...saved, ...missing];
  })();

  const itemMap = new Map(items.map((i) => [i.id, i]));

  const toggleHide = (id: string) => {
    const hidden = pref.hiddenIds.includes(id)
      ? pref.hiddenIds.filter((x) => x !== id)
      : [...pref.hiddenIds, id];
    updatePref({ ...pref, hiddenIds: hidden });
  };

  const togglePin = (id: string) => {
    const pinned = pref.pinnedIds.includes(id)
      ? pref.pinnedIds.filter((x) => x !== id)
      : [...pref.pinnedIds, id];
    updatePref({ ...pref, pinnedIds: pinned });
  };

  const moveItem = (id: string, delta: -1 | 1) => {
    const list = [...orderedIds];
    const idx = list.indexOf(id);
    const target = idx + delta;
    if (idx < 0 || target < 0 || target >= list.length) return;
    [list[idx], list[target]] = [list[target], list[idx]];
    updatePref({ ...pref, orderIds: list });
  };

  const addCustom = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanTitle = newTitle.trim();
    const cleanBody = newBody.trim();
    if (!cleanTitle || !cleanBody) return;
    const entry: CustomSectionListItem = {
      id: `custom-${scopeKey}-${Date.now()}`,
      title: cleanTitle,
      subtitle: newSubtitle.trim() || undefined,
      body: cleanBody,
      createdAt: Date.now(),
    };
    updatePref({ ...pref, customItems: [entry, ...pref.customItems] });
    setNewTitle('');
    setNewSubtitle('');
    setNewBody('');
  };

  const removeCustom = (id: string) => {
    updatePref({
      ...pref,
      customItems: pref.customItems.filter((c) => c.id !== id),
    });
  };

  const hiddenCount = pref.hiddenIds.filter((id) => itemMap.has(id)).length;
  const pinnedCount = pref.pinnedIds.filter((id) => itemMap.has(id)).length;

  return (
    <div className="space-y-2">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          className="min-h-[38px] px-3.5 py-1.5 rounded-xl text-xs font-bold flex items-center gap-2 transition-all active:scale-95 cursor-pointer"
          style={{
            backgroundColor: open ? 'var(--accent-primary)' : 'var(--bg-surface-alt)',
            color: open ? 'var(--accent-contrast)' : 'var(--text-primary)',
            border: `1.5px solid ${open ? 'var(--accent-primary)' : 'var(--border-subtle)'}`,
          }}
        >
          <SlidersHorizontal className="w-3.5 h-3.5" />
          <span>
            {language === 'ar'
              ? `التحكم في قائمة ${title.ar}`
              : language === 'fr'
                ? `Gérer la liste (${title.fr})`
                : `Customize ${title.en}`}
          </span>
          {(hiddenCount > 0 || pinnedCount > 0 || pref.customItems.length > 0) && (
            <span
              className="px-1.5 py-0.5 rounded-md text-[10px] font-extrabold tabular-nums"
              style={{
                backgroundColor: open ? 'rgba(255,255,255,0.22)' : 'var(--accent-soft)',
                color: open ? '#fff' : 'var(--accent-primary)',
              }}
            >
              {formatDigits(items.length - hiddenCount)}/{formatDigits(items.length)}
              {pref.customItems.length > 0 ? ` +${formatDigits(pref.customItems.length)}` : ''}
            </span>
          )}
        </button>

        {open && (
          <button
            type="button"
            onClick={() => updatePref(DEFAULT_SECTION_LIST_PREF)}
            className="min-h-[34px] px-3 py-1 rounded-xl text-[11px] font-bold flex items-center gap-1.5 cursor-pointer"
            style={{
              backgroundColor: 'var(--bg-surface)',
              color: 'var(--accent-gold)',
              border: '1px solid var(--accent-gold)',
            }}
          >
            <RotateCcw className="w-3 h-3" />
            <span>{language === 'ar' ? 'إعادة ضبط القائمة' : language === 'fr' ? 'Réinitialiser' : 'Reset List'}</span>
          </button>
        )}
      </div>

      {open && (
        <div
          className="rounded-2xl p-3.5 sm:p-4 space-y-3.5"
          style={{
            backgroundColor: 'var(--bg-surface)',
            border: '1.5px solid var(--accent-primary)',
            boxShadow: 'var(--shadow-card)',
          }}
        >
          <div className="flex items-center justify-between gap-2 pb-2" style={{ borderBottom: '1px solid var(--border-subtle)' }}>
            <div>
              <h4 className="text-xs sm:text-sm font-extrabold" style={{ color: 'var(--text-primary)' }}>
                {language === 'ar'
                  ? canManageVisibility
                    ? `إدارة وإخفاء وترتيب: ${title.ar}`
                    : `ترتيب وتثبيت عناصر: ${title.ar}`
                  : canManageVisibility
                    ? `Manage, hide & reorder ${title[language]}`
                    : `Reorder & pin items for ${title[language]}`}
              </h4>
              <p className="text-[11px]" style={{ color: 'var(--text-muted)' }}>
                {language === 'ar'
                  ? canManageVisibility
                    ? 'أخفِ ما لا تحتاجه، ثبّت المفضلات للأعلى، أو أعد ترتيب القائمة وأضف عناصر جديدة.'
                    : 'يمكنك تقديم وتأخير العناصر وتثبيت المفضلات للأعلى، بينما الإخفاء والحذف من صلاحية المطور والمشرف العام.'
                  : canManageVisibility
                    ? 'Hide items, pin favorites to the top, reorder elements, or add your own custom entries.'
                    : 'Reorder items and pin favorites to the top (deleting or hiding built-in items is restricted to admin).'}
              </p>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="w-8 h-8 rounded-lg flex items-center justify-center shrink-0 cursor-pointer"
              style={{ backgroundColor: 'var(--bg-surface-alt)', color: 'var(--text-primary)' }}
              aria-label="Close manager"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 max-h-64 overflow-y-auto pr-0.5">
            {orderedIds.map((id, idx) => {
              const item = itemMap.get(id);
              if (!item) return null;
              const isHidden = pref.hiddenIds.includes(id);
              const isPinned = pref.pinnedIds.includes(id);
              return (
                <div
                  key={id}
                  className="rounded-xl px-2.5 py-2 flex items-center justify-between gap-2 text-xs"
                  style={{
                    backgroundColor: isHidden ? 'var(--bg-surface-alt)' : 'var(--accent-soft)',
                    opacity: isHidden ? 0.65 : 1,
                    border: `1px solid ${isPinned ? 'var(--accent-gold)' : 'var(--border-subtle)'}`,
                  }}
                >
                  <span className="truncate font-bold flex-1" style={{ color: 'var(--text-primary)' }}>
                    {item.label}
                  </span>

                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      type="button"
                      onClick={() => moveItem(id, -1)}
                      disabled={idx === 0}
                      title={language === 'ar' ? 'تقديم للأعلى' : 'Move Up'}
                      className="w-7 h-7 rounded-lg flex items-center justify-center disabled:opacity-30 cursor-pointer"
                      style={{ backgroundColor: 'var(--bg-surface)', color: 'var(--text-secondary)' }}
                    >
                      <ArrowUp className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => moveItem(id, 1)}
                      disabled={idx === orderedIds.length - 1}
                      title={language === 'ar' ? 'تأخير للأسفل' : 'Move Down'}
                      className="w-7 h-7 rounded-lg flex items-center justify-center disabled:opacity-30 cursor-pointer"
                      style={{ backgroundColor: 'var(--bg-surface)', color: 'var(--text-secondary)' }}
                    >
                      <ArrowDown className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => togglePin(id)}
                      title={language === 'ar' ? 'تثبيت في الأعلى' : 'Pin'}
                      className="w-7 h-7 rounded-lg flex items-center justify-center cursor-pointer"
                      style={{
                        backgroundColor: isPinned ? 'var(--accent-gold)' : 'var(--bg-surface)',
                        color: isPinned ? '#fff' : 'var(--text-secondary)',
                      }}
                    >
                      <Pin className="w-3.5 h-3.5" />
                    </button>
                    {canManageVisibility && (
                      <button
                        type="button"
                        onClick={() => toggleHide(id)}
                        title={isHidden ? (language === 'ar' ? 'إظهار' : 'Show') : (language === 'ar' ? 'إخفاء' : 'Hide')}
                        className="w-7 h-7 rounded-lg flex items-center justify-center cursor-pointer"
                        style={{
                          backgroundColor: isHidden ? '#ef4444' : 'var(--accent-primary)',
                          color: '#fff',
                        }}
                      >
                        {isHidden ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>

          {allowAddCustom && (
            <form
              onSubmit={addCustom}
              className="pt-3 space-y-2"
              style={{ borderTop: '1px solid var(--border-subtle)' }}
            >
              <div className="text-xs font-extrabold flex items-center gap-1.5" style={{ color: 'var(--accent-primary)' }}>
                <Plus className="w-3.5 h-3.5" />
                <span>{language === 'ar' ? 'إضافة عنصر / فائدة مخصصة لهذه القائمة' : 'Add Custom Item to This List'}</span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                <input
                  type="text"
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  placeholder={language === 'ar' ? 'عنوان العنصر أو الذكر...' : 'Item title...'}
                  className="min-h-[38px] px-3 rounded-xl text-xs outline-none"
                  style={{
                    backgroundColor: 'var(--bg-surface-alt)',
                    color: 'var(--text-primary)',
                    border: '1px solid var(--border-subtle)',
                  }}
                />
                <input
                  type="text"
                  value={newSubtitle}
                  onChange={(e) => setNewSubtitle(e.target.value)}
                  placeholder={language === 'ar' ? 'المرجع أو التصنيف (اختياري)...' : 'Reference (optional)...'}
                  className="min-h-[38px] px-3 rounded-xl text-xs outline-none"
                  style={{
                    backgroundColor: 'var(--bg-surface-alt)',
                    color: 'var(--text-primary)',
                    border: '1px solid var(--border-subtle)',
                  }}
                />
              </div>
              <div className="flex flex-col sm:flex-row gap-2">
                <input
                  type="text"
                  value={newBody}
                  onChange={(e) => setNewBody(e.target.value)}
                  placeholder={language === 'ar' ? 'المحتوى أو الشرح أو التطبيق العملي...' : 'Content or practical notes...'}
                  className="flex-1 min-h-[38px] px-3 rounded-xl text-xs outline-none"
                  style={{
                    backgroundColor: 'var(--bg-surface-alt)',
                    color: 'var(--text-primary)',
                    border: '1px solid var(--border-subtle)',
                  }}
                />
                <button
                  type="submit"
                  className="min-h-[38px] px-4 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 shrink-0 cursor-pointer"
                  style={{
                    backgroundColor: 'var(--accent-primary)',
                    color: 'var(--accent-contrast)',
                  }}
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>{language === 'ar' ? 'إضافة للقائمة' : 'Add'}</span>
                </button>
              </div>

              {pref.customItems.length > 0 && (
                <div className="space-y-1.5 pt-1">
                  {pref.customItems.map((c) => (
                    <div
                      key={c.id}
                      className="rounded-xl px-3 py-2 flex items-center justify-between gap-2 text-xs"
                      style={{
                        backgroundColor: 'var(--gold-soft)',
                        border: '1px solid var(--accent-gold)',
                      }}
                    >
                      <div className="min-w-0">
                        <div className="font-bold truncate" style={{ color: 'var(--text-primary)' }}>
                          {c.title}
                          {c.subtitle ? ` · ${c.subtitle}` : ''}
                        </div>
                        <div className="text-[11px] truncate" style={{ color: 'var(--text-secondary)' }}>
                          {c.body}
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => removeCustom(c.id)}
                        className="w-7 h-7 rounded-lg flex items-center justify-center text-rose-600 hover:bg-rose-500/10 shrink-0 cursor-pointer"
                        aria-label="Delete custom item"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </form>
          )}
        </div>
      )}
    </div>
  );
};
