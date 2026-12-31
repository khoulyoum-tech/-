export type ManagedSectionId =
  | 'home_tips'
  | 'adhkar'
  | 'duas'
  | 'daily_info'
  | 'literature'
  | 'sports'
  | 'tasbeeh'
  | 'ramadan'
  | 'reminders'
  | 'salary'
  | 'games';

export interface ManagedSectionElement {
  id: string;
  section: ManagedSectionId;
  titleAr: string;
  bodyAr: string;
  tagAr: string;
  source: string;
  hidden?: boolean;
  isOnlineSynced?: boolean;
  isUserAdded?: boolean;
}

export type OnlineLinkCategory =
  | 'religious_series_links'
  | 'documentaries_links'
  | 'podcast_links'
  | 'tv_radio_links'
  | 'books_links'
  | 'news_links';

export interface OnlineContentLink {
  id: string;
  title: string;
  url: string;
  description?: string;
  addedAt: string;
}

export interface SectionContentStore {
  elementsBySection: Record<string, ManagedSectionElement[]>;
  hiddenBuiltinIds: Record<string, string[]>;
  builtinOrderBySection: Record<string, string[]>;
  builtinOverrides: Record<string, { titleAr?: string; bodyAr?: string; tagAr?: string; source?: string }>;
  links?: Partial<Record<OnlineLinkCategory, OnlineContentLink[]>>;
  lastSyncedAt?: string;
}

const STORAGE_KEY = 'maalem_online_content_v1';
export const ONLINE_CONTENT_SYNC_EVENT = 'maalem-online-content-sync';

function emitContentSync(): void {
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new Event(ONLINE_CONTENT_SYNC_EVENT));
  }
}

export function loadOnlineContentStore(): SectionContentStore {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<SectionContentStore>;
      return {
        elementsBySection: parsed.elementsBySection || {},
        hiddenBuiltinIds: parsed.hiddenBuiltinIds || {},
        builtinOrderBySection: parsed.builtinOrderBySection || {},
        builtinOverrides: parsed.builtinOverrides || {},
        links: parsed.links || {},
        lastSyncedAt: parsed.lastSyncedAt,
      };
    }
  } catch {
    // ignore storage parse failure
  }
  return {
    elementsBySection: {},
    hiddenBuiltinIds: {},
    builtinOrderBySection: {},
    builtinOverrides: {},
    links: {},
  };
}

export function saveOnlineContentStore(store: SectionContentStore): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(store));
  } catch {
    // ignore quota errors
  }
  emitContentSync();
}

export async function syncSectionFromInternet(section: ManagedSectionId | 'all'): Promise<{
  addedCount: number;
  syncedAt: string;
  isLive: boolean;
}> {
  const resp = await fetch(`/api/content/sync?section=${encodeURIComponent(section)}`);
  if (!resp.ok) {
    throw new Error('تعذر الاتصال بخادم التحديث');
  }
  const data = (await resp.json()) as {
    section: string;
    isLive: boolean;
    syncedAt: string;
    items: Array<{
      id: string;
      section: string;
      titleAr: string;
      bodyAr: string;
      tagAr: string;
      source: string;
    }>;
  };

  const store = loadOnlineContentStore();
  let addedCount = 0;

  for (const item of data.items || []) {
    const secKey = (item.section || (section === 'all' ? 'daily_info' : section)) as ManagedSectionId;
    const existing = store.elementsBySection[secKey] || [];
    if (!existing.some((e) => e.id === item.id || e.titleAr === item.titleAr)) {
      existing.unshift({
        id: item.id,
        section: secKey,
        titleAr: item.titleAr,
        bodyAr: item.bodyAr,
        tagAr: item.tagAr,
        source: item.source,
        isOnlineSynced: true,
      });
      store.elementsBySection[secKey] = existing.slice(0, 40);
      addedCount += 1;
    }
  }

  store.lastSyncedAt = data.syncedAt || new Date().toISOString();
  saveOnlineContentStore(store);

  return {
    addedCount,
    syncedAt: store.lastSyncedAt,
    isLive: Boolean(data.isLive),
  };
}

export function toggleBuiltinElementHidden(section: string, elementId: string): void {
  const store = loadOnlineContentStore();
  const list = new Set(store.hiddenBuiltinIds[section] || []);
  if (list.has(elementId)) list.delete(elementId);
  else list.add(elementId);
  store.hiddenBuiltinIds[section] = Array.from(list);
  saveOnlineContentStore(store);
}

export function moveBuiltinElementOrder(section: string, allIds: string[], elementId: string, dir: -1 | 1): void {
  const store = loadOnlineContentStore();
  const currentOrder = (store.builtinOrderBySection[section] || []).filter((id) => allIds.includes(id));
  const merged = [...currentOrder, ...allIds.filter((id) => !currentOrder.includes(id))];
  const idx = merged.indexOf(elementId);
  if (idx < 0) return;
  const targetIdx = idx + dir;
  if (targetIdx < 0 || targetIdx >= merged.length) return;
  const copy = [...merged];
  [copy[idx], copy[targetIdx]] = [copy[targetIdx], copy[idx]];
  store.builtinOrderBySection[section] = copy;
  saveOnlineContentStore(store);
}

export function saveBuiltinOverride(
  elementId: string,
  override: { titleAr?: string; bodyAr?: string; tagAr?: string; source?: string }
): void {
  const store = loadOnlineContentStore();
  store.builtinOverrides[elementId] = override;
  saveOnlineContentStore(store);
}

export function addCustomElementToSection(
  section: ManagedSectionId,
  payload: { titleAr: string; bodyAr: string; tagAr: string; source: string }
): void {
  const store = loadOnlineContentStore();
  const list = store.elementsBySection[section] || [];
  list.unshift({
    id: `custom-${section}-${Date.now().toString(36)}`,
    section,
    titleAr: payload.titleAr.trim(),
    bodyAr: payload.bodyAr.trim(),
    tagAr: payload.tagAr.trim() || 'محتوى مخصص',
    source: payload.source.trim() || 'إضافة شخصية',
    isUserAdded: true,
  });
  store.elementsBySection[section] = list;
  saveOnlineContentStore(store);
}

export function updateManagedElement(
  section: ManagedSectionId,
  elementId: string,
  patch: Partial<ManagedSectionElement>
): void {
  const store = loadOnlineContentStore();
  const list = store.elementsBySection[section] || [];
  store.elementsBySection[section] = list.map((el) => (el.id === elementId ? { ...el, ...patch } : el));
  saveOnlineContentStore(store);
}

export function deleteManagedElement(section: ManagedSectionId, elementId: string): void {
  const store = loadOnlineContentStore();
  const list = store.elementsBySection[section] || [];
  store.elementsBySection[section] = list.filter((el) => el.id !== elementId);
  saveOnlineContentStore(store);
}

export function resetSectionContentControls(section: string): void {
  const store = loadOnlineContentStore();
  delete store.hiddenBuiltinIds[section];
  delete store.builtinOrderBySection[section];
  delete store.elementsBySection[section];
  saveOnlineContentStore(store);
}

export function applyElementControls<T extends { id: string }>(
  section: string,
  baseItems: T[]
): Array<T & { override?: { titleAr?: string; bodyAr?: string; tagAr?: string; source?: string } }> {
  const store = loadOnlineContentStore();
  const hidden = new Set(store.hiddenBuiltinIds[section] || []);
  const order = store.builtinOrderBySection[section] || [];
  const orderRank = new Map(order.map((id, i) => [id, i]));

  return baseItems
    .filter((item) => !hidden.has(item.id))
    .slice()
    .sort((a, b) => {
      const ra = orderRank.has(a.id) ? (orderRank.get(a.id) as number) : Number.MAX_SAFE_INTEGER;
      const rb = orderRank.has(b.id) ? (orderRank.get(b.id) as number) : Number.MAX_SAFE_INTEGER;
      return ra - rb;
    })
    .map((item) => ({
      ...item,
      override: store.builtinOverrides[item.id],
    }));
}

export function getOnlineLinksByCategory(category: OnlineLinkCategory): OnlineContentLink[] {
  const store = loadOnlineContentStore();
  return store.links?.[category] || [];
}

export function addOnlineLink(
  category: OnlineLinkCategory,
  payload: { title: string; url: string; description?: string }
): void {
  const store = loadOnlineContentStore();
  const prevLinks = store.links || {};
  const list = prevLinks[category] || [];
  const nextItem: OnlineContentLink = {
    id: `lnk-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`,
    title: payload.title.trim(),
    url: payload.url.trim(),
    description: payload.description?.trim(),
    addedAt: new Date().toISOString(),
  };
  store.links = {
    ...prevLinks,
    [category]: [nextItem, ...list].slice(0, 60),
  };
  saveOnlineContentStore(store);
}

export function deleteOnlineLink(category: OnlineLinkCategory, linkId: string): void {
  const store = loadOnlineContentStore();
  const prevLinks = store.links || {};
  const list = prevLinks[category] || [];
  store.links = {
    ...prevLinks,
    [category]: list.filter((item) => item.id !== linkId),
  };
  saveOnlineContentStore(store);
}
