export interface CustomSectionListItem {
  id: string;
  title: string;
  subtitle?: string;
  body: string;
  createdAt: number;
}

export interface SectionListPreference {
  hiddenIds: string[];
  pinnedIds: string[];
  orderIds: string[];
  customItems: CustomSectionListItem[];
}

const STORAGE_PREFIX = 'maalem_section_list_pref_v1_';
export const SECTION_LIST_PREF_EVENT = 'maalem-section-list-pref-sync';

export const DEFAULT_SECTION_LIST_PREF: SectionListPreference = {
  hiddenIds: [],
  pinnedIds: [],
  orderIds: [],
  customItems: [],
};

export function loadSectionListPref(scopeKey: string): SectionListPreference {
  try {
    const raw = localStorage.getItem(`${STORAGE_PREFIX}${scopeKey}`);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<SectionListPreference>;
      return {
        hiddenIds: Array.isArray(parsed.hiddenIds) ? parsed.hiddenIds : [],
        pinnedIds: Array.isArray(parsed.pinnedIds) ? parsed.pinnedIds : [],
        orderIds: Array.isArray(parsed.orderIds) ? parsed.orderIds : [],
        customItems: Array.isArray(parsed.customItems) ? parsed.customItems : [],
      };
    }
  } catch {
    // ignore storage errors
  }
  return DEFAULT_SECTION_LIST_PREF;
}

export function saveSectionListPref(scopeKey: string, pref: SectionListPreference): void {
  try {
    localStorage.setItem(`${STORAGE_PREFIX}${scopeKey}`, JSON.stringify(pref));
  } catch {
    // ignore storage errors
  }
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent(SECTION_LIST_PREF_EVENT, { detail: { scopeKey } }));
  }
}

export function applySectionListPref<T extends { id: string }>(
  items: T[],
  pref: SectionListPreference
): T[] {
  const hiddenSet = new Set(pref.hiddenIds);
  const pinnedSet = new Set(pref.pinnedIds);
  const orderMap = new Map(pref.orderIds.map((id, i) => [id, i]));

  return items
    .filter((item) => !hiddenSet.has(item.id))
    .slice()
    .sort((a, b) => {
      const pa = pinnedSet.has(a.id) ? 0 : 1;
      const pb = pinnedSet.has(b.id) ? 0 : 1;
      if (pa !== pb) return pa - pb;
      const oa = orderMap.get(a.id);
      const ob = orderMap.get(b.id);
      if (oa !== undefined && ob !== undefined) return oa - ob;
      if (oa !== undefined) return -1;
      if (ob !== undefined) return 1;
      return 0;
    });
}
