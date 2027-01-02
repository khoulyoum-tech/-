import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import Hls from 'hls.js';
import {
  Baby,
  Compass,
  ExternalLink,
  Film,
  Flag,
  Globe,
  Maximize2,
  Minimize2,
  Newspaper,
  Pause,
  Play,
  Plus,
  Radio,
  RefreshCw,
  RotateCw,
  Search,
  Trash2,
  Trophy,
  Tv,
  Upload,
  Volume2,
  VolumeX,
  Zap,
} from 'lucide-react';
import { Language } from '../types';
import { formatDigits } from '../data/adhkar';
import {
  AudioVolumeSettings,
  getAudioVolumeSettings,
  getEffectiveVolume,
  subscribeAudioVolume,
  updateAudioVolumeSettings,
} from '../utils/audioVolume';
import { bindLockScreenMediaSession, clearLockScreenMediaSession } from '../utils/mediaSessionAndMixers';
import { ONLINE_CONTENT_SYNC_EVENT, getOnlineLinksByCategory } from '../utils/onlineContentManager';
import { filterCleanHeadlines, isBlockedIsraeliChannel } from '../utils/contentFilters';
import { YouTubeEmbedPlayer } from './YouTubeEmbedPlayer';
import { RadioBrowserLivePanel } from './RadioBrowserLivePanel';

type CountryRegionGroup =
  | 'all'
  | 'algeria'
  | 'saudi'
  | 'egypt'
  | 'maghreb'
  | 'levant'
  | 'gulf'
  | 'world';

const COUNTRY_GROUP_OPTIONS: { id: CountryRegionGroup; label: string }[] = [
  { id: 'all', label: 'كل الدول والقارات' },
  { id: 'algeria', label: 'الجزائر' },
  { id: 'saudi', label: 'السعودية ومكة' },
  { id: 'egypt', label: 'مصر' },
  { id: 'maghreb', label: 'المغرب وتونس وموريتانيا' },
  { id: 'levant', label: 'فلسطين والشام والعراق' },
  { id: 'gulf', label: 'دول الخليج' },
  { id: 'world', label: 'العالم (أوروبا وأمريكا وآسيا)' },
];

function matchCountryGroup(countryOrRegion: string, group: CountryRegionGroup): boolean {
  if (group === 'all') return true;
  const s = countryOrRegion.toLowerCase();
  if (group === 'algeria') return s.includes('الجزائر') || s.includes('ولاية') || s.includes('تبسة');
  if (group === 'saudi') return s.includes('السعودية') || s.includes('مكة') || s.includes('المدينة');
  if (group === 'egypt') return s.includes('مصر') || s.includes('القاهرة');
  if (group === 'maghreb') return s.includes('المغرب') || s.includes('تونس') || s.includes('ليبيا') || s.includes('موريتانيا');
  if (group === 'levant') return s.includes('فلسطين') || s.includes('الأردن') || s.includes('سوريا') || s.includes('لبنان') || s.includes('العراق');
  if (group === 'gulf') return s.includes('الإمارات') || s.includes('قطر') || s.includes('الكويت') || s.includes('عُمان') || s.includes('البحرين') || s.includes('اليمن');
  return (
    s.includes('عالم') ||
    s.includes('فرنسا') ||
    s.includes('ألمانيا') ||
    s.includes('بريطانيا') ||
    s.includes('تركيا') ||
    s.includes('أمريكا') ||
    s.includes('آسيا') ||
    s.includes('الفضاء') ||
    s.includes('أوروبا')
  );
}

export type MediaChannelCategory = 'all' | 'documentary' | 'islamic' | 'algeria' | 'news' | 'sports' | 'kids';

export interface LiveTvChannelLinkDto {
  label: string;
  url: string;
  type: 'hls' | 'embed';
}

export interface LiveTvChannelDto {
  id: string;
  name: string;
  category: Exclude<MediaChannelCategory, 'all'>;
  streamType: 'hls' | 'embed';
  streamUrl: string;
  fallbackUrl?: string;
  backupLinks?: LiveTvChannelLinkDto[];
  officialUrl: string;
  logoUrl?: string;
  country: string;
  isHealthy: boolean;
}

const CLIENT_CATEGORY_MIRROR: Record<Exclude<MediaChannelCategory, 'all'>, string> = {
  islamic: 'https://cdn-globecast.akamaized.net/live/eds/saudi_quran/hls_roku/index.m3u8',
  algeria: 'https://cdn.live.easybroadcast.io/abr_corp/66_al24_u4yga6h/corp/66_al24_u4yga6h_240p/chunks.m3u8',
  documentary: 'https://svs.itworkscdn.net/asharqdocumentarylive/asharqdocumentary.smil/playlist_dvr.m3u8',
  news: 'https://live-news.asharq.com/asharq.m3u8',
  sports: 'https://imn-live.esite-lab.com/hls/iraqia-sports-1.m3u8',
  kids: 'https://5aafcc5de91f1.streamlock.net/atfal1.com/atfal2/playlist.m3u8',
};

function getChannelBackupLinks(ch: LiveTvChannelDto): LiveTvChannelLinkDto[] {
  const seen = new Set<string>();
  const links: LiveTvChannelLinkDto[] = [];
  const push = (label: string, url: string | undefined, type: 'hls' | 'embed') => {
    const clean = url?.trim();
    if (!clean || seen.has(clean)) return;
    seen.add(clean);
    links.push({ label, url: clean, type });
  };

  if (Array.isArray(ch.backupLinks) && ch.backupLinks.length > 0) {
    ch.backupLinks.forEach((b) => push(b.label, b.url, b.type));
  }

  push(
    ch.streamType === 'embed' ? 'بث يوتيوب المباشر ١' : 'رابط البث الأساسي ١',
    ch.streamUrl,
    ch.streamType
  );
  if (ch.streamType === 'hls' && !ch.streamUrl.startsWith('/api/media/hls-proxy')) {
    push(
      'الخادم الوسيط Proxy ٢',
      `/api/media/hls-proxy?url=${encodeURIComponent(ch.streamUrl)}`,
      'hls'
    );
  }
  if (ch.fallbackUrl) {
    const isYt = ch.fallbackUrl.includes('youtube.com/embed') || ch.fallbackUrl.startsWith('yt-resolve://');
    push(
      isYt ? 'بث يوتيوب بديل' : 'رابط بث بديل',
      ch.fallbackUrl,
      isYt ? 'embed' : 'hls'
    );
  }
  push(
    'بث يوتيوب بحث مباشر',
    `yt-resolve://${encodeURIComponent(`${ch.name} بث مباشر`)}`,
    'embed'
  );
  const mirror = CLIENT_CATEGORY_MIRROR[ch.category];
  if (mirror && (ch.category !== 'algeria' || ch.id === 'tv-al24news')) {
    push('خادم الفئة الاحتياطي', mirror, 'hls');
  }
  return links;
}

interface RadioStationDto {
  id: string;
  name: string;
  region: string;
  category: 'quran' | 'national_dz' | 'wilaya_dz' | 'arab_world';
  wilayaCode?: string;
  streamUrl: string;
  fallbackUrl?: string;
  frequency?: string;
}

const DEFAULT_CURATED_CHANNELS: LiveTvChannelDto[] = [
  {
    id: 'tv-makkah-quran',
    name: 'قناة القرآن الكريم — البث المباشر من مكة المكرمة',
    category: 'islamic',
    streamType: 'hls',
    streamUrl: 'https://cdn-globecast.akamaized.net/live/eds/saudi_quran/hls_roku/index.m3u8',
    fallbackUrl: 'https://media2.streambrothers.com:1936/8122/8122/playlist.m3u8',
    officialUrl: 'https://aloula.sa',
    country: 'السعودية',
    isHealthy: true,
  },
  {
    id: 'tv-madinah-sunnah',
    name: 'قناة السنة النبوية — البث المباشر من المدينة المنورة',
    category: 'islamic',
    streamType: 'hls',
    streamUrl: 'https://cdn-globecast.akamaized.net/live/eds/saudi_sunnah/hls_roku/index.m3u8',
    fallbackUrl: 'https://live.kwikmotion.com/sbrksaquranradiolive/srpksaquranradio/playlist.m3u8',
    officialUrl: 'https://aloula.sa',
    country: 'السعودية',
    isHealthy: true,
  },
  {
    id: 'tv-almajd-quran',
    name: 'قناة المجد للقرآن الكريم — بث متواصل 24/7',
    category: 'islamic',
    streamType: 'hls',
    streamUrl: 'https://live.almajdtv.shahat.workers.dev/live/almajd/playlist.m3u8',
    fallbackUrl: 'yt-resolve://%D9%82%D9%86%D8%A7%D8%A9+%D8%A7%D9%84%D9%85%D8%AC%D8%AF+%D9%84%D9%84%D9%82%D8%B1%D8%A2%D9%86+%D8%A7%D9%84%D9%83%D8%B1%D9%8A%D9%85+%D8%A8%D8%AB+%D9%85%D8%A8%D8%A7%D8%B4%D8%B1',
    officialUrl: 'https://almajdtv.com',
    country: 'إسلامية · 24/7',
    isHealthy: true,
  },
  {
    id: 'tv-dz-tv5-coran',
    name: 'قناة القرآن الكريم الجزائرية (TV5 Coran)',
    category: 'islamic',
    streamType: 'hls',
    streamUrl: 'https://webtv.tda.dz/tv5_720p/playlist.m3u8',
    fallbackUrl: 'yt-resolve://%D9%82%D9%86%D8%A7%D8%A9+%D8%A7%D9%84%D9%82%D8%B1%D8%A2%D9%86+%D8%A7%D9%84%D9%83%D8%B1%D9%8A%D9%85+%D8%A7%D9%84%D8%AC%D8%B2%D8%A7%D8%A6%D8%B1%D9%8A%D8%A9+TV5+%D9%85%D8%A8%D8%A7%D8%B4%D8%B1',
    backupLinks: [
      { label: 'بث TDA HD الرسمي', url: 'https://webtv.tda.dz/tv5_720p/playlist.m3u8', type: 'hls' },
      { label: 'خادم وسيط Proxy', url: '/api/media/hls-proxy?url=' + encodeURIComponent('https://webtv.tda.dz/tv5_720p/playlist.m3u8'), type: 'hls' },
      { label: 'إذاعة القرآن الجزائرية 24/7', url: 'https://webradio.tda.dz/Quran_64K.mp3', type: 'hls' },
      { label: 'بث يوتيوب الرسمي', url: 'yt-resolve://%D9%82%D9%86%D8%A7%D8%A9+%D8%A7%D9%84%D9%82%D8%B1%D8%A2%D9%86+%D8%A7%D9%84%D9%83%D8%B1%D9%8A%D9%85+%D8%A7%D9%84%D8%AC%D8%B2%D8%A7%D8%A6%D8%B1%D9%8A%D8%A9+TV5+%D9%85%D8%A8%D8%A7%D8%B4%D8%B1', type: 'embed' },
    ],
    officialUrl: 'https://www.entv.dz',
    country: 'الجزائر · التلفزيون العمومي',
    isHealthy: true,
  },
  {
    id: 'tv-iqraa',
    name: 'قناة اقرأ الفضائية المباشرة',
    category: 'islamic',
    streamType: 'hls',
    streamUrl: 'https://playlist.fasttvcdn.com/pl/dlkqw1ftuvuuzkcb4pxdcg/Iqraafasttv2/playlist.m3u8',
    officialUrl: 'https://iqraa.com',
    country: 'إسلامية عالمية',
    isHealthy: true,
  },
  {
    id: 'tv-qatar-quran',
    name: 'تلفزيون قطر — قناة القرآن الكريم المباشرة',
    category: 'islamic',
    streamType: 'hls',
    streamUrl: 'https://qatartv.akamaized.net/hls/live/20000612/qtvquran/master.m3u8',
    officialUrl: 'https://www.qtv.qa',
    country: 'قطر',
    isHealthy: true,
  },
  {
    id: 'tv-makkah-alt',
    name: 'بث الحرم المكي المباشر HD',
    category: 'islamic',
    streamType: 'hls',
    streamUrl: 'https://media2.streambrothers.com:1936/8122/8122/playlist.m3u8',
    fallbackUrl: 'https://cdn-globecast.akamaized.net/live/eds/saudi_quran/hls_roku/index.m3u8',
    officialUrl: 'https://aloula.sa',
    country: 'السعودية',
    isHealthy: true,
  },
  {
    id: 'tv-sharjah-quran',
    name: 'إذاعة وتلفزيون القرآن الكريم — الشارقة',
    category: 'islamic',
    streamType: 'hls',
    streamUrl: 'https://live.kwikmotion.com/smcquranlive/quranradiolive/playlist.m3u8',
    officialUrl: 'https://sba.net.ae',
    country: 'الإمارات',
    isHealthy: true,
  },
  {
    id: 'tv-saudi-quran-radio-tv',
    name: 'قناة إذاعة القرآن الكريم السعودية',
    category: 'islamic',
    streamType: 'hls',
    streamUrl: 'https://live.kwikmotion.com/sbrksaquranradiolive/srpksaquranradio/playlist.m3u8',
    officialUrl: 'https://aloula.sa',
    country: 'السعودية',
    isHealthy: true,
  },
  {
    id: 'tv-doc-asharq',
    name: 'قناة الشرق الوثائقية (Asharq Documentary)',
    category: 'documentary',
    streamType: 'hls',
    streamUrl: 'https://svs.itworkscdn.net/asharqdocumentarylive/asharqdocumentary.smil/playlist_dvr.m3u8',
    officialUrl: 'https://asharq.com',
    country: 'وثائقية وتاريخ',
    isHealthy: true,
  },
  {
    id: 'tv-doc-saudi-thaqafiya',
    name: 'القناة الثقافية الوثائقية السعودية',
    category: 'documentary',
    streamType: 'hls',
    streamUrl: 'https://shd-gcp-live.edgenextcdn.net/live/bitmovin-thaqafeyyah/28c0d2a20dbf1dc049ce15d3973f494b/index.m3u8',
    officialUrl: 'https://aloula.sa',
    country: 'وثائقية وثقافة',
    isHealthy: true,
  },
  {
    id: 'tv-doc-dw-arabia',
    name: 'DW عربية — الوثائقية والعلوم والبيئة',
    category: 'documentary',
    streamType: 'hls',
    streamUrl: 'https://dwamdstream103.akamaized.net/hls/live/2015526/dwstream103/index.m3u8',
    officialUrl: 'https://www.dw.com/ar',
    country: 'وثائقية عالمية',
    isHealthy: true,
  },
  {
    id: 'tv-doc-nasa',
    name: 'قناة ناسا العلمية والوثائقية للفضاء (NASA TV)',
    category: 'documentary',
    streamType: 'hls',
    streamUrl: 'https://ntv1.akamaized.net/hls/live/2014075/NASA-NTV1-HLS/master.m3u8',
    officialUrl: 'https://plus.nasa.gov',
    country: 'علوم الفضاء',
    isHealthy: true,
  },
  {
    id: 'tv-doc-cgtn',
    name: 'CGTN الوثائقية — عالم الطبيعة والحضارات',
    category: 'documentary',
    streamType: 'hls',
    streamUrl: 'https://news.cgtn.com/resource/live/document/cgtn-doc.m3u8',
    officialUrl: 'https://www.cgtn.com',
    country: 'طبيعة وحضارات',
    isHealthy: true,
  },
  {
    id: 'tv-dz-tv5-coran-dz',
    name: 'قناة القرآن الكريم الجزائرية (TV5 Coran)',
    category: 'algeria',
    streamType: 'hls',
    streamUrl: 'https://webtv.tda.dz/tv5_720p/playlist.m3u8',
    fallbackUrl: 'yt-resolve://%D9%82%D9%86%D8%A7%D8%A9+%D8%A7%D9%84%D9%82%D8%B1%D8%A2%D9%86+%D8%A7%D9%84%D9%83%D8%B1%D9%8A%D9%85+%D8%A7%D9%84%D8%AC%D8%B2%D8%A7%D8%A6%D8%B1%D9%8A%D8%A9+TV5',
    backupLinks: [
      { label: 'سيرفر TDA HD (HTTPS)', url: 'https://webtv.tda.dz/tv5_720p/playlist.m3u8', type: 'hls' },
      { label: 'الخادم الوسيط (بدون CORS)', url: '/api/media/hls-proxy?url=' + encodeURIComponent('https://webtv.tda.dz/tv5_720p/playlist.m3u8'), type: 'hls' },
      { label: 'البث الرسمي عبر يوتيوب', url: 'yt-resolve://%D9%82%D9%86%D8%A7%D8%A9+%D8%A7%D9%84%D9%82%D8%B1%D8%A2%D9%86+%D8%A7%D9%84%D9%83%D8%B1%D9%8A%D9%85+%D8%A7%D9%84%D8%AC%D8%B2%D8%A7%D8%A6%D8%B1%D9%8A%D8%A9+TV5+%D9%85%D8%A8%D8%A7%D8%B4%D8%B1', type: 'embed' },
    ],
    officialUrl: 'https://www.entv.dz',
    country: 'الجزائر · التلفزيون العمومي',
    isHealthy: true,
  },
  {
    id: 'tv-al24news',
    name: 'قناة الجزائر الدولية AL24 News',
    category: 'algeria',
    streamType: 'hls',
    streamUrl: 'https://cdn.live.easybroadcast.io/abr_corp/66_al24_u4yga6h/corp/66_al24_u4yga6h_720p/chunks.m3u8',
    fallbackUrl: 'https://cdn.live.easybroadcast.io/abr_corp/66_al24_u4yga6h/corp/66_al24_u4yga6h_240p/chunks.m3u8',
    backupLinks: [
      { label: 'جودة عالية HD 720p', url: 'https://cdn.live.easybroadcast.io/abr_corp/66_al24_u4yga6h/corp/66_al24_u4yga6h_720p/chunks.m3u8', type: 'hls' },
      { label: 'جودة اقتصادية 240p', url: 'https://cdn.live.easybroadcast.io/abr_corp/66_al24_u4yga6h/corp/66_al24_u4yga6h_240p/chunks.m3u8', type: 'hls' },
      { label: 'الخادم الوسيط Proxy', url: '/api/media/hls-proxy?url=' + encodeURIComponent('https://cdn.live.easybroadcast.io/abr_corp/66_al24_u4yga6h/corp/66_al24_u4yga6h_720p/chunks.m3u8'), type: 'hls' },
      { label: 'يوتيوب مباشر', url: 'yt-resolve://AL24+News+Live+%D8%A8%D8%AB+%D9%85%D8%A8%D8%A7%D8%B4%D8%B1', type: 'embed' },
    ],
    officialUrl: 'https://al24news.com',
    country: 'الجزائر',
    isHealthy: true,
  },
  {
    id: 'tv-dz-echourouk-news',
    name: 'قناة الشروق نيوز الجزائرية (Echorouk News)',
    category: 'algeria',
    streamType: 'embed',
    streamUrl: 'yt-resolve://Echorouk+News+%D8%A7%D9%84%D8%B4%D8%B1%D9%88%D9%82+%D9%86%D9%8A%D9%88%D8%B2+%D8%A8%D8%AB+%D9%85%D8%A8%D8%A7%D8%B4%D8%B1',
    fallbackUrl: 'yt-resolve://EchoroukNewsTV+live',
    backupLinks: [
      { label: 'بث الشروق نيوز المباشر (HTTPS)', url: 'yt-resolve://Echorouk+News+%D8%A7%D9%84%D8%B4%D8%B1%D9%88%D9%82+%D9%86%D9%8A%D9%88%D8%B2+%D8%A8%D8%AB+%D9%85%D8%A8%D8%A7%D8%B4%D8%B1', type: 'embed' },
      { label: 'سيرفر احتياطي (Echorouk Live)', url: 'yt-resolve://EchoroukNewsTV+live', type: 'embed' },
    ],
    officialUrl: 'https://www.echoroukonline.com',
    country: 'الجزائر · بث مباشر مستقر',
    isHealthy: true,
  },
  {
    id: 'tv-dz-echourouk-tv',
    name: 'قناة الشروق العامة الجزائرية (Echorouk TV)',
    category: 'algeria',
    streamType: 'embed',
    streamUrl: 'yt-resolve://Echorouk+TV+%D8%A7%D9%84%D8%B4%D8%B1%D9%88%D9%82+%D8%A7%D9%84%D8%B9%D8%A7%D9%85%D8%A9+%D9%85%D8%A8%D8%A7%D8%B4%D8%B1',
    fallbackUrl: 'yt-resolve://EchoroukTV+official+live',
    backupLinks: [
      { label: 'بث الشروق العامة الرسمي', url: 'yt-resolve://Echorouk+TV+%D8%A7%D9%84%D8%B4%D8%B1%D9%88%D9%82+%D8%A7%D9%84%D8%B9%D8%A7%D9%85%D8%A9+%D9%85%D8%A8%D8%A7%D8%B4%D8%B1', type: 'embed' },
      { label: 'سيرفر احتياطي', url: 'yt-resolve://EchoroukTV+official+live', type: 'embed' },
    ],
    officialUrl: 'https://www.echoroukonline.com',
    country: 'الجزائر · بث مباشر مستقر',
    isHealthy: true,
  },
  {
    id: 'tv-dz-ennahar',
    name: 'قناة النهار الجزائرية الإخبارية (Ennahar TV)',
    category: 'algeria',
    streamType: 'embed',
    streamUrl: 'yt-resolve://Ennahar+TV+%D8%A7%D9%84%D9%86%D9%87%D8%A7%D8%B1+%D8%A8%D8%AB+%D9%85%D8%A8%D8%A7%D8%B4%D8%B1',
    fallbackUrl: 'yt-resolve://EnnaharTvOfficial+live',
    backupLinks: [
      { label: 'بث النهار الإخباري المباشر', url: 'yt-resolve://Ennahar+TV+%D8%A7%D9%84%D9%86%D9%87%D8%A7%D8%B1+%D8%A8%D8%AB+%D9%85%D8%A8%D8%A7%D8%B4%D8%B1', type: 'embed' },
      { label: 'سيرفر احتياطي', url: 'yt-resolve://EnnaharTvOfficial+live', type: 'embed' },
    ],
    officialUrl: 'https://www.ennaharonline.com',
    country: 'الجزائر · بث مباشر مستقر',
    isHealthy: true,
  },
  {
    id: 'tv-dz-elbilad',
    name: 'قناة البلاد الجزائرية (El Bilad TV)',
    category: 'algeria',
    streamType: 'embed',
    streamUrl: 'yt-resolve://El+Bilad+TV+%D8%A7%D9%84%D8%A8%D9%84%D8%A7%D8%AF+%D8%A8%D8%AB+%D9%85%D8%A8%D8%A7%D8%B4%D8%B1',
    fallbackUrl: 'yt-resolve://ElBiladTV+algerie+live',
    backupLinks: [
      { label: 'بث البلاد المباشر', url: 'yt-resolve://El+Bilad+TV+%D8%A7%D9%84%D8%A8%D9%84%D8%A7%D8%AF+%D8%A8%D8%AB+%D9%85%D8%A8%D8%A7%D8%B4%D8%B1', type: 'embed' },
      { label: 'سيرفر احتياطي', url: 'yt-resolve://ElBiladTV+algerie+live', type: 'embed' },
    ],
    officialUrl: 'https://www.elbilad.net',
    country: 'الجزائر · بث مباشر مستقر',
    isHealthy: true,
  },
  {
    id: 'tv-dz-elhayat',
    name: 'قناة الحياة الجزائرية (El Hayat TV)',
    category: 'algeria',
    streamType: 'embed',
    streamUrl: 'yt-resolve://El+Hayat+TV+%D8%A7%D9%84%D8%AD%D9%8A%D8%A7%D8%A9+%D8%A7%D9%84%D8%AC%D8%B2%D8%A7%D8%A6%D8%B1+%D8%A8%D8%AB',
    fallbackUrl: 'yt-resolve://elhayattvdz+live',
    officialUrl: 'https://elhayatonline.com',
    country: 'الجزائر · بث يوتيوب الرسمي',
    isHealthy: true,
  },
  {
    id: 'tv-dz-samira',
    name: 'قناة سميرة تي في الجزائرية للأسرة والطبخ (Samira TV)',
    category: 'algeria',
    streamType: 'embed',
    streamUrl: 'yt-resolve://Samira+TV+%D8%B3%D9%85%D9%8A%D8%B1%D8%A9+%D8%AA%D9%8A+%D9%81%D9%8A+%D9%85%D8%A8%D8%A7%D8%B4%D8%B1',
    fallbackUrl: 'yt-resolve://SamiraTV+recipes+live',
    officialUrl: 'https://samiratv.dz',
    country: 'الجزائر · الأسرة والطبخ',
    isHealthy: true,
  },
  {
    id: 'tv-dz-a3-news',
    name: 'الجزائرية الثالثة الإخبارية (TV3 A3)',
    category: 'algeria',
    streamType: 'hls',
    streamUrl: '/api/media/hls-proxy?url=' + encodeURIComponent('http://185.9.2.18/chid_347/index.m3u8'),
    fallbackUrl: 'yt-resolve://%D8%A7%D9%84%D8%AC%D8%B2%D8%A7%D8%A6%D8%B1%D9%8A%D8%A9+%D8%A7%D9%84%D8%AB%D8%A7%D9%84%D8%AB%D8%A9+A3+EPTV+%D9%85%D8%A8%D8%A7%D8%B4%D8%B1',
    backupLinks: [
      { label: 'سيرفر Proxy (HTTPS)', url: '/api/media/hls-proxy?url=' + encodeURIComponent('http://185.9.2.18/chid_347/index.m3u8'), type: 'hls' },
      { label: 'بث يوتيوب الإخبارية A3', url: 'yt-resolve://%D8%A7%D9%84%D8%AC%D8%B2%D8%A7%D8%A6%D8%B1%D9%8A%D8%A9+%D8%A7%D9%84%D8%AB%D8%A7%D9%84%D8%AB%D8%A9+A3+EPTV+%D9%85%D8%A8%D8%A7%D8%B4%D8%B1', type: 'embed' },
      { label: 'سيرفر AL24 الإخباري البديل', url: 'https://cdn.live.easybroadcast.io/abr_corp/66_al24_u4yga6h/corp/66_al24_u4yga6h_720p/chunks.m3u8', type: 'hls' },
    ],
    officialUrl: 'https://www.entv.dz',
    country: 'الجزائر · التلفزيون العمومي',
    isHealthy: true,
  },
  {
    id: 'tv-dz-canal-algerie',
    name: 'كنال ألجيري الثانية (Canal Algérie A2)',
    category: 'algeria',
    streamType: 'hls',
    streamUrl: 'https://r.eu.cdn-redge.media/livehls/oeu/mt/live/canal_algerie/live.livx/playlist.m3u8',
    fallbackUrl: '/api/media/hls-proxy?url=' + encodeURIComponent('http://185.9.2.18/chid_347/index.m3u8'),
    backupLinks: [
      { label: 'سيرفر Redge HTTPS', url: 'https://r.eu.cdn-redge.media/livehls/oeu/mt/live/canal_algerie/live.livx/playlist.m3u8', type: 'hls' },
      { label: 'الخادم الوسيط Proxy', url: '/api/media/hls-proxy?url=' + encodeURIComponent('http://185.9.2.18/chid_347/index.m3u8'), type: 'hls' },
      { label: 'بث يوتيوب الرسمي', url: 'yt-resolve://Canal+Algerie+EPTV+live', type: 'embed' },
    ],
    officialUrl: 'https://www.entv.dz',
    country: 'الجزائر · التلفزيون العمومي · بث مباشر',
    isHealthy: true,
  },
  {
    id: 'tv-dz-tv1',
    name: 'القناة الوطنية الجزائرية الأولى (TV1)',
    category: 'algeria',
    streamType: 'hls',
    streamUrl: '/api/media/hls-proxy?url=' + encodeURIComponent('http://185.9.2.18/chid_347/index.m3u8'),
    fallbackUrl: 'yt-resolve://EPTV+TV1+Algeria+%D8%A7%D9%84%D8%AC%D8%B2%D8%A7%D8%A6%D8%B1%D9%8A%D8%A9+%D8%A7%D9%84%D8%A3%D9%88%D9%84%D9%89+%D9%85%D8%A8%D8%A7%D8%B4%D8%B1',
    backupLinks: [
      { label: 'الخادم الوسيط (HTTPS)', url: '/api/media/hls-proxy?url=' + encodeURIComponent('http://185.9.2.18/chid_347/index.m3u8'), type: 'hls' },
      { label: 'بث EPTV TV1 الرسمي', url: 'yt-resolve://EPTV+TV1+Algeria+%D8%A7%D9%84%D8%AC%D8%B2%D8%A7%D8%A6%D8%B1%D9%8A%D8%A9+%D8%A7%D9%84%D8%A3%D9%88%D9%84%D9%89+%D9%85%D8%A8%D8%A7%D8%B4%D8%B1', type: 'embed' },
      { label: 'قناة كنال ألجيري البديلة', url: 'https://r.eu.cdn-redge.media/livehls/oeu/mt/live/canal_algerie/live.livx/playlist.m3u8', type: 'hls' },
    ],
    officialUrl: 'https://www.entv.dz',
    country: 'الجزائر · التلفزيون العمومي',
    isHealthy: true,
  },
  {
    id: 'tv-dz-tv6',
    name: 'القناة السادسة الشبابية الجزائرية (TV6)',
    category: 'algeria',
    streamType: 'embed',
    streamUrl: 'yt-resolve://TV6+Jeunesse+Algerie+EPTV',
    fallbackUrl: 'yt-resolve://TV6+EPTV+%D8%A7%D9%84%D9%82%D9%86%D8%A7%D8%A9+%D8%A7%D9%84%D8%B3%D8%A7%D8%AF%D8%B3%D8%A9',
    officialUrl: 'https://www.entv.dz',
    country: 'الجزائر · الشباب والرياضة',
    isHealthy: true,
  },
  // Official Sports Streams (Alkass official YouTube live & beIN highlights/clips)
  {
    id: 'tv-alkass-one',
    name: 'قناة الكأس 1 الرياضية (Alkass One · بث يوتيوب الرسمي)',
    category: 'sports',
    streamType: 'embed',
    streamUrl: 'yt-resolve://Alkass+Sports+1+%D9%82%D9%86%D8%A7%D8%A9+%D8%A7%D9%84%D9%83%D8%A3%D8%B3+%D9%85%D8%A8%D8%A7%D8%B4%D8%B1',
    fallbackUrl: 'yt-resolve://AlkassSports+live',
    officialUrl: 'https://www.alkass.net',
    country: 'قطر · رياضة رسمية',
    isHealthy: true,
  },
  {
    id: 'tv-alkass-two',
    name: 'قناة الكأس 2 الرياضية (Alkass Two · رسمي)',
    category: 'sports',
    streamType: 'embed',
    streamUrl: 'yt-resolve://Alkass+Sports+2+%D9%82%D9%86%D8%A7%D8%A9+%D8%A7%D9%84%D9%83%D8%A3%D8%B3',
    fallbackUrl: 'yt-resolve://AlkassSports+live',
    officialUrl: 'https://www.alkass.net',
    country: 'قطر · رياضة رسمية',
    isHealthy: true,
  },
  {
    id: 'tv-alkass-three',
    name: 'قناة الكأس 3 الرياضية (Alkass Three · رسمي)',
    category: 'sports',
    streamType: 'embed',
    streamUrl: 'yt-resolve://Alkass+Sports+3+%D9%82%D9%86%D8%A7%D8%A9+%D8%A7%D9%84%D9%83%D8%A3%D8%B3',
    fallbackUrl: 'yt-resolve://AlkassSports+programme',
    officialUrl: 'https://www.alkass.net',
    country: 'قطر · رياضة رسمية',
    isHealthy: true,
  },
  {
    id: 'tv-alkass-four',
    name: 'قناة الكأس 4 الرياضية (Alkass Four · رسمي)',
    category: 'sports',
    streamType: 'embed',
    streamUrl: 'yt-resolve://%D8%A8%D8%B1%D9%86%D8%A7%D9%85%D8%AC+%D8%A7%D9%84%D9%85%D8%AC%D9%84%D8%B3+%D9%82%D9%86%D8%A7%D8%A9+%D8%A7%D9%84%D9%83%D8%A3%D8%B3',
    fallbackUrl: 'yt-resolve://AlkassSports+live',
    officialUrl: 'https://www.alkass.net',
    country: 'قطر · رياضة رسمية',
    isHealthy: true,
  },
  {
    id: 'tv-alkass-five',
    name: 'قناة الكأس 5 الرياضية (Alkass Five · رسمي)',
    category: 'sports',
    streamType: 'embed',
    streamUrl: 'yt-resolve://%D9%85%D9%84%D8%AE%D8%B5%D8%A7%D8%AA+%D9%82%D9%86%D9%88%D8%A7%D8%AA+%D8%A7%D9%84%D9%83%D8%A3%D8%B3',
    fallbackUrl: 'yt-resolve://Alkass+Sports+highlights',
    officialUrl: 'https://www.alkass.net',
    country: 'قطر · رياضة رسمية',
    isHealthy: true,
  },
  {
    id: 'tv-bein-sport-1',
    name: 'بي إن سبورت 1 (ملخصات رسمية · مشفرة)',
    category: 'sports',
    streamType: 'embed',
    streamUrl: 'yt-resolve://beIN+SPORTS+%D9%85%D9%84%D8%AE%D8%B5%D8%A7%D8%AA+%D8%B1%D8%B3%D9%85%D9%8A%D8%A9',
    fallbackUrl: 'yt-resolve://beIN+SPORTS+News+live',
    officialUrl: 'https://www.beinsports.com/ar-mena',
    country: 'مشفّرة · مقاطع رسمية',
    isHealthy: true,
  },
  {
    id: 'tv-bein-sport-2',
    name: 'بي إن سبورت الإخبارية (مباشر وملخصات رسمية)',
    category: 'sports',
    streamType: 'embed',
    streamUrl: 'yt-resolve://beIN+SPORTS+%D8%A7%D9%84%D8%A5%D8%AE%D8%A8%D8%A7%D8%B1%D9%8A%D8%A9+%D9%85%D8%A8%D8%A7%D8%B4%D8%B1',
    fallbackUrl: 'yt-resolve://beIN+SPORTS+highlights',
    officialUrl: 'https://www.beinsports.com/ar-mena',
    country: 'رياضة · مقاطع رسمية',
    isHealthy: true,
  },
  {
    id: 'tv-bein-sport-3',
    name: 'بي إن سبورت 3 (ملخصات رسمية · مشفرة)',
    category: 'sports',
    streamType: 'embed',
    streamUrl: 'yt-resolve://beIN+SPORTS+Champions+League+highlights',
    fallbackUrl: 'yt-resolve://beIN+SPORTS+Arabia',
    officialUrl: 'https://www.beinsports.com/ar-mena',
    country: 'مشفّرة · مقاطع رسمية',
    isHealthy: true,
  },
  {
    id: 'tv-bein-sport-1-fr',
    name: 'بي إن سبورت فرنسا (beIN SPORTS FR · ملخصات رسمية)',
    category: 'sports',
    streamType: 'embed',
    streamUrl: 'yt-resolve://beIN+SPORTS+France+resumes+officiels',
    fallbackUrl: 'yt-resolve://beIN+SPORTS+FR+highlights',
    officialUrl: 'https://www.beinsports.com/france',
    country: 'مشفّرة · فرنسي رسمي',
    isHealthy: true,
  },
  {
    id: 'tv-aljazeera-ar',
    name: 'قناة الجزيرة الإخبارية HD',
    category: 'news',
    streamType: 'hls',
    streamUrl: '/api/media/hls-proxy?url=' + encodeURIComponent('https://live-hls-web-aja.getaj.net/AJA/index.m3u8'),
    fallbackUrl: 'https://live-hls-web-aja.getaj.net/AJA/index.m3u8',
    officialUrl: 'https://www.aljazeera.net/live',
    country: 'قطر',
    isHealthy: true,
  },
  {
    id: 'tv-aljazeera-mubasher',
    name: 'قناة الجزيرة مباشر',
    category: 'news',
    streamType: 'hls',
    streamUrl: '/api/media/hls-proxy?url=' + encodeURIComponent('https://live-hls-web-ajm.getaj.net/AJM/index.m3u8'),
    fallbackUrl: 'https://live-hls-web-ajm.getaj.net/AJM/index.m3u8',
    officialUrl: 'https://www.aljazeera.net/live',
    country: 'قطر',
    isHealthy: true,
  },
  {
    id: 'tv-asharq-news',
    name: 'الشرق للأخبار المباشر',
    category: 'news',
    streamType: 'hls',
    streamUrl: 'https://live-news.asharq.com/asharq.m3u8',
    officialUrl: 'https://asharq.com',
    country: 'عالمية',
    isHealthy: true,
  },
  {
    id: 'tv-alhadath',
    name: 'قناة الحدث الإخبارية HD',
    category: 'news',
    streamType: 'hls',
    streamUrl: 'https://shd-gcp-live.edgenextcdn.net/live/bitmovin-hadath/2ff87ec4c2f3ede35295a20637d9f8fd/index.m3u8',
    officialUrl: 'https://www.alhadath.net',
    country: 'السعودية',
    isHealthy: true,
  },
  {
    id: 'tv-ekhbariya-sa',
    name: 'قناة الإخبارية السعودية HD',
    category: 'news',
    streamType: 'hls',
    streamUrl: 'https://shd-gcp-live.edgenextcdn.net/live/bitmovin-al-ekhbaria/297b3ef1cd0633ad9cfba7473a686a06/index.m3u8',
    officialUrl: 'https://www.alekhbariya.net',
    country: 'السعودية',
    isHealthy: true,
  },
  {
    id: 'tv-skynews-ar',
    name: 'سكاي نيوز عربية المباشر',
    category: 'news',
    streamType: 'hls',
    streamUrl: '/api/media/hls-proxy?url=' + encodeURIComponent('https://stream.skynewsarabia.com/hls/sna.m3u8'),
    fallbackUrl: 'https://stream.skynewsarabia.com/hls/sna.m3u8',
    officialUrl: 'https://www.skynewsarabia.com',
    country: 'الإمارات',
    isHealthy: true,
  },
  {
    id: 'tv-iraqia-sports',
    name: 'القناة العراقية الرياضية المباشرة',
    category: 'sports',
    streamType: 'hls',
    streamUrl: 'https://imn-live.esite-lab.com/hls/iraqia-sports-1.m3u8',
    officialUrl: 'https://imn.iq',
    country: 'العراق',
    isHealthy: true,
  },
  {
    id: 'tv-africa24-sport',
    name: 'Africa 24 Sport الرياضية المباشرة',
    category: 'sports',
    streamType: 'hls',
    streamUrl: 'https://africa24.vedge.infomaniak.com/livecast/ik:africa24sport/manifest.m3u8',
    officialUrl: 'https://africa24tv.com',
    country: 'أفريقيا',
    isHealthy: true,
  },
  {
    id: 'tv-atfal-mawaheb',
    name: 'قناة أطفال ومواهب للأسرة والطفل',
    category: 'kids',
    streamType: 'hls',
    streamUrl: 'https://5aafcc5de91f1.streamlock.net/atfal1.com/atfal2/playlist.m3u8',
    officialUrl: 'https://atfal1.com',
    country: 'أطفال ورسوم',
    isHealthy: true,
  },
  {
    id: 'tv-amou-yazid',
    name: 'قناة عمو يزيد الجزائرية للأطفال (Amou Yazid)',
    category: 'kids',
    streamType: 'hls',
    streamUrl: '/api/media/hls-proxy?url=' + encodeURIComponent('http://mkstream.servehttp.com:1940/AmouYazid/ay1/playlist.m3u8'),
    officialUrl: 'https://www.entv.dz',
    country: 'الجزائر · أطفال',
    isHealthy: true,
  },
  {
    id: 'tv-akili-kids',
    name: 'قناة عالم الطفولة التعليمية (Akili Kids)',
    category: 'kids',
    streamType: 'hls',
    streamUrl: 'https://m6.livecdn.io/akilikids.co.ke/akilikids.smil/playlist.m3u8',
    officialUrl: 'https://akilikids.com',
    country: 'تعليم الأطفال',
    isHealthy: true,
  },
  {
    id: 'tv-3abn-kids',
    name: 'قناة القصص والمغامرات التربوية للأطفال',
    category: 'kids',
    streamType: 'hls',
    streamUrl: 'https://3abn.bozztv.com/3abn2/Kids_live/smil:Kids_live.smil/playlist.m3u8',
    officialUrl: 'https://3abnkids.tv',
    country: 'أطفال وتربية',
    isHealthy: true,
  },
  {
    id: 'tv-kids-toyor-aljanah',
    name: 'قناة طيور الجنة للأطفال (Toyor Al Janah)',
    category: 'kids',
    streamType: 'embed',
    streamUrl: 'yt-resolve://%D9%82%D9%86%D8%A7%D8%A9+%D8%B7%D9%8A%D9%88%D8%B1+%D8%A7%D9%84%D8%AC%D9%86%D8%A9+%D8%A3%D9%86%D8%A7%D8%B4%D9%8A%D8%AF+%D8%A7%D9%84%D8%A3%D8%B7%D9%81%D8%A7%D9%84+Toyor+Al+Janah',
    fallbackUrl: 'https://5aafcc5de91f1.streamlock.net/atfal1.com/atfal2/playlist.m3u8',
    officialUrl: 'https://www.youtube.com/@toyoraljanahtv',
    country: 'أطفال وأناشيد',
    isHealthy: true,
  },
  {
    id: 'tv-kids-toyor-baby',
    name: 'قناة طيور بيبي للأطفال (Toyor Baby)',
    category: 'kids',
    streamType: 'embed',
    streamUrl: 'yt-resolve://%D8%B7%D9%8A%D9%88%D8%B1+%D8%A8%D9%8A%D8%A8%D9%8A+Toyor+Baby+%D8%A8%D8%AB+%D9%85%D8%A8%D8%A7%D8%B4%D8%B1',
    fallbackUrl: 'https://5aafcc5de91f1.streamlock.net/atfal1.com/atfal2/playlist.m3u8',
    officialUrl: 'https://www.youtube.com/@ToYorBaby',
    country: 'أطفال وبراعم',
    isHealthy: true,
  },
  {
    id: 'tv-kids-karameesh',
    name: 'قناة كراميش للأطفال (Karameesh)',
    category: 'kids',
    streamType: 'embed',
    streamUrl: 'yt-resolve://%D9%82%D9%86%D8%A7%D8%A9+%D9%83%D8%B1%D8%A7%D9%85%D9%8A%D8%B4+Karameesh+%D8%A8%D8%AB+%D9%85%D8%A8%D8%A7%D8%B4%D8%B1',
    fallbackUrl: 'https://5aafcc5de91f1.streamlock.net/atfal1.com/atfal2/playlist.m3u8',
    officialUrl: 'https://www.youtube.com/@KarameeshChannel',
    country: 'أطفال وأناشيد',
    isHealthy: true,
  },
  {
    id: 'tv-kids-spacetoon',
    name: 'قناة سبيستون للرسوم المتحركة (Spacetoon)',
    category: 'kids',
    streamType: 'embed',
    streamUrl: 'yt-resolve://Spacetoon+%D8%B3%D8%A8%D9%8A%D8%B3%D8%AA%D9%88%D9%86+%D8%B1%D8%B3%D9%88%D9%85+%D9%85%D8%AA%D8%AD%D8%B1%D9%83%D8%A9+%D8%A8%D8%A7%D9%84%D8%B9%D8%B1%D8%A8%D9%8A%D8%A9',
    fallbackUrl: 'https://5aafcc5de91f1.streamlock.net/atfal1.com/atfal2/playlist.m3u8',
    officialUrl: 'https://www.youtube.com/@spacetoon',
    country: 'رسوم متحركة',
    isHealthy: true,
  },
  {
    id: 'tv-kids-mbc3',
    name: 'قناة MBC3 كرتون ومغامرات الأطفال',
    category: 'kids',
    streamType: 'embed',
    streamUrl: 'yt-resolve://MBC3+%D9%83%D8%B1%D8%AA%D9%88%D9%86+%D9%88%D8%A8%D8%B1%D8%A7%D9%85%D8%AC+%D8%A7%D9%84%D8%A3%D8%B7%D9%81%D8%A7%D9%84+%D8%A8%D8%A7%D9%84%D8%B9%D8%B1%D8%A8%D9%8A%D8%A9',
    fallbackUrl: 'https://5aafcc5de91f1.streamlock.net/atfal1.com/atfal2/playlist.m3u8',
    officialUrl: 'https://www.youtube.com/@mbc3',
    country: 'رسوم متحركة',
    isHealthy: true,
  },
  {
    id: 'tv-kids-cn-arabic',
    name: 'كرتون نتورك بالعربية (Cartoon Network Arabic)',
    category: 'kids',
    streamType: 'embed',
    streamUrl: 'yt-resolve://Cartoon+Network+Arabic+%D9%83%D8%B1%D8%AA%D9%88%D9%86+%D9%86%D8%AA%D9%88%D8%B1%D9%83+%D8%A8%D8%A7%D9%84%D8%B9%D8%B1%D8%A8%D9%8A%D8%A9',
    fallbackUrl: 'https://5aafcc5de91f1.streamlock.net/atfal1.com/atfal2/playlist.m3u8',
    officialUrl: 'https://www.youtube.com/@cartoonnetworkmena',
    country: 'رسوم متحركة',
    isHealthy: true,
  },
  {
    id: 'tv-kids-majid',
    name: 'قناة ماجد للأطفال والترفيه التربوي (Majid Kids TV)',
    category: 'kids',
    streamType: 'embed',
    streamUrl: 'yt-resolve://Majid+Kids+TV+%D9%82%D9%86%D8%A7%D8%A9+%D9%85%D8%A7%D8%AC%D8%AF+%D9%84%D9%84%D8%A3%D8%B7%D9%81%D8%A7%D9%84',
    fallbackUrl: 'https://5aafcc5de91f1.streamlock.net/atfal1.com/atfal2/playlist.m3u8',
    officialUrl: 'https://www.youtube.com/@MajidTV',
    country: 'الإمارات · أطفال',
    isHealthy: true,
  },
  {
    id: 'tv-kids-baraem',
    name: 'قناة براعم التعليمية لرياض الأطفال (Baraem)',
    category: 'kids',
    streamType: 'embed',
    streamUrl: 'yt-resolve://%D9%82%D9%86%D8%A7%D8%A9+%D8%A8%D8%B1%D8%A7%D8%B9%D9%85+Baraem+%D9%84%D9%84%D8%A3%D8%B7%D9%81%D8%A7%D9%84',
    fallbackUrl: 'https://5aafcc5de91f1.streamlock.net/atfal1.com/atfal2/playlist.m3u8',
    officialUrl: 'https://www.baraem.tv',
    country: 'أطفال وتعليم',
    isHealthy: true,
  },
  {
    id: 'yt-makkah-live',
    name: 'يوتيوب مباشر — بث المسجد الحرام بمكة 24/7',
    category: 'islamic',
    streamType: 'embed',
    streamUrl: 'https://www.youtube.com/embed/live_stream?channel=UCos52azQNBgW63_9uDJoP2w&autoplay=1',
    officialUrl: 'https://www.youtube.com/@SaudiQuranTv',
    country: 'يوتيوب مباشر · مكة',
    isHealthy: true,
  },
  {
    id: 'yt-aljazeera-live',
    name: 'يوتيوب مباشر — قناة الجزيرة الإخبارية',
    category: 'news',
    streamType: 'embed',
    streamUrl: 'https://www.youtube.com/embed/live_stream?channel=UCfiwzLy-8yKzIbsmZTzxDgw&autoplay=1',
    officialUrl: 'https://www.youtube.com/@aljazeera',
    country: 'يوتيوب مباشر · إخبارية',
    isHealthy: true,
  },
  // قنوات سورية (Syrian Channels)
  {
    id: 'tv-syria-main',
    name: 'القناة السورية الفضائية المباشرة',
    category: 'news',
    streamType: 'hls',
    streamUrl: '/api/media/hls-proxy?url=' + encodeURIComponent('http://82.137.248.20:1935/SyrianTV/syriantv/playlist.m3u8'),
    fallbackUrl: 'yt-resolve://%D8%A7%D9%84%D9%82%D9%86%D8%A7%D8%A9+%D8%A7%D9%84%D8%B3%D9%88%D8%B1%D9%8A%D8%A9+%D8%A8%D8%AB+%D9%85%D8%A8%D8%A7%D8%B4%D8%B1',
    officialUrl: 'https://www.youtube.com/results?search_query=%D8%A7%D9%84%D9%82%D9%86%D8%A7%D8%A9+%D8%A7%D9%84%D8%B3%D9%88%D8%B1%D9%8A%D8%A9+%D8%A8%D8%AB+%D9%85%D8%A8%D8%A7%D8%B4%D8%B1',
    country: 'سوريا · الشام',
    isHealthy: true,
  },
  {
    id: 'tv-syria-drama',
    name: 'قناة سوريا دراما الفضائية',
    category: 'documentary',
    streamType: 'embed',
    streamUrl: 'yt-resolve://%D8%B3%D9%88%D8%B1%D9%8A%D8%A7+%D8%AF%D8%B1%D8%A7%D9%85%D8%A7+%D8%A8%D8%AB+%D9%85%D8%A8%D8%A7%D8%B4%D8%B1',
    officialUrl: 'https://www.youtube.com/results?search_query=%D8%B3%D9%88%D8%B1%D9%8A%D8%A7+%D8%AF%D8%B1%D8%A7%D9%85%D8%A7+%D8%A8%D8%AB+%D9%85%D8%A8%D8%A7%D8%B4%D8%B1',
    country: 'سوريا · دراما وتراث',
    isHealthy: true,
  },
  {
    id: 'tv-noor-alsham',
    name: 'قناة نور الشام الدينية والثقافية',
    category: 'islamic',
    streamType: 'embed',
    streamUrl: 'yt-resolve://%D9%82%D9%86%D8%A7%D8%A9+%D9%86%D9%88%D8%B1+%D8%A7%D9%84%D8%B4%D8%A7%D9%85+%D8%A8%D8%AB+%D9%85%D8%A8%D8%A7%D8%B4%D8%B1',
    officialUrl: 'https://www.youtube.com/results?search_query=%D9%86%D9%88%D8%B1+%D8%A7%D9%84%D8%B4%D8%A7%D9%85+%D8%A8%D8%AB+%D9%85%D8%A8%D8%A7%D8%B4%D8%B1',
    country: 'سوريا · دمشق',
    isHealthy: true,
  },
  {
    id: 'tv-syria-tv-live',
    name: 'تلفزيون سوريا المباشر — أخبار وبرامج',
    category: 'news',
    streamType: 'embed',
    streamUrl: 'https://www.youtube.com/embed/live_stream?channel=UCJsZ22yL1J0r6Q3s7fT_Q8w&autoplay=1',
    officialUrl: 'https://www.syria.tv',
    country: 'سوريا · إخبارية',
    isHealthy: true,
  },
  {
    id: 'tv-syria-ikhbariya',
    name: 'قناة الإخبارية السورية والثقافية',
    category: 'news',
    streamType: 'embed',
    streamUrl: 'yt-resolve://%D8%A7%D9%84%D8%A5%D8%AE%D8%A8%D8%A7%D8%B1%D9%8A%D8%A9+%D8%A7%D9%84%D8%B3%D9%88%D8%B1%D9%8A%D8%A9+%D8%A8%D8%AB+%D9%85%D8%A8%D8%A7%D8%B4%D8%B1',
    officialUrl: 'https://www.youtube.com/results?search_query=%D8%A7%D9%84%D8%A5%D8%AE%D8%A8%D8%A7%D8%B1%D9%8A%D8%A9+%D8%A7%D9%84%D8%B3%D9%88%D8%B1%D9%8A%D8%A9+%D8%A8%D8%AB+%D9%85%D8%A8%D8%A7%D8%B4%D8%B1',
    country: 'سوريا · الشام',
    isHealthy: true,
  },
  // قنوات جزائرية إضافية (More Algerian TV Channels)
  {
    id: 'tv-dz-a3-news',
    name: 'الجزائرية الثالثة الإخبارية (TV3 A3)',
    category: 'algeria',
    streamType: 'embed',
    streamUrl: 'yt-resolve://%D8%A7%D9%84%D8%AC%D8%B2%D8%A7%D8%A6%D8%B1%D9%8A%D8%A9+%D8%A7%D9%84%D8%AB%D8%A7%D9%84%D8%AB%D8%A9+%D8%A8%D8%AB+%D9%85%D8%A8%D8%A7%D8%B4%D8%B1+EPTV',
    officialUrl: 'https://www.entv.dz',
    country: 'الجزائر · التلفزيون العمومي',
    isHealthy: true,
  },
  {
    id: 'tv-dz-tv1-terrestre',
    name: 'القناة الوطنية الجزائرية الأولى (TV1)',
    category: 'algeria',
    streamType: 'embed',
    streamUrl: 'yt-resolve://%D8%A7%D9%84%D9%82%D9%86%D8%A7%D8%A9+%D8%A7%D9%84%D8%AC%D8%B2%D8%A7%D8%A6%D8%B1%D9%8A%D8%A9+%D8%A7%D9%84%D8%A3%D9%88%D9%84%D9%89+%D8%A8%D8%AB+%D9%85%D8%A8%D8%A7%D8%B4%D8%B1',
    officialUrl: 'https://www.entv.dz',
    country: 'الجزائر · التلفزيون العمومي',
    isHealthy: true,
  },
  {
    id: 'tv-dz-quran-tv5',
    name: 'قناة القرآن الكريم الجزائرية (TV5 Coran)',
    category: 'islamic',
    streamType: 'embed',
    streamUrl: 'yt-resolve://%D9%82%D9%86%D8%A7%D8%A9+%D8%A7%D9%84%D9%82%D8%B1%D8%A2%D9%86+%D8%A7%D9%84%D9%83%D8%B1%D9%8A%D9%85+%D8%A7%D9%84%D8%AC%D8%B2%D8%A7%D8%A6%D8%B1%D9%8A%D8%A9+%D8%A8%D8%AB+%D9%85%D8%A8%D8%A7%D8%B4%D8%B1',
    officialUrl: 'https://www.entv.dz',
    country: 'الجزائر · قرآن',
    isHealthy: true,
  },
  {
    id: 'tv-dz-elmaarifa-tv7',
    name: 'قناة المعرفة التعليمية الجزائرية (TV7 El Maarifa)',
    category: 'algeria',
    streamType: 'embed',
    streamUrl: 'yt-resolve://%D9%82%D9%86%D8%A7%D8%A9+%D8%A7%D9%84%D9%85%D8%B9%D8%B1%D9%81%D8%A9+%D8%A7%D9%84%D8%AC%D8%B2%D8%A7%D8%A6%D8%B1%D9%8A%D8%A9+TV7',
    officialUrl: 'https://www.entv.dz',
    country: 'الجزائر · تربية ومعرفة',
    isHealthy: true,
  },
  {
    id: 'tv-dz-edhakira-tv8',
    name: 'قناة الذاكرة الجزائرية التاريخية (TV8 Edhakira)',
    category: 'algeria',
    streamType: 'embed',
    streamUrl: 'yt-resolve://%D9%82%D9%86%D8%A7%D8%A9+%D8%A7%D9%84%D8%B0%D8%A7%D9%83%D8%B1%D8%A9+%D8%A7%D9%84%D8%AC%D8%B2%D8%A7%D8%A6%D8%B1%D9%8A%D8%A9+TV8',
    officialUrl: 'https://www.entv.dz',
    country: 'الجزائر · تاريخ وذاكرة',
    isHealthy: true,
  },
  {
    id: 'tv-dz-tamazight-tv4',
    name: 'القناة الأمازيغية الجزائرية (TV4 Tamazight)',
    category: 'algeria',
    streamType: 'embed',
    streamUrl: 'yt-resolve://TV4+Tamazight+Algerie+direct',
    officialUrl: 'https://www.entv.dz',
    country: 'الجزائر',
    isHealthy: true,
  },
  {
    id: 'tv-dz-samira',
    name: 'قناة سميرة تي في الجزائرية للأسرة والطبخ (Samira TV)',
    category: 'algeria',
    streamType: 'embed',
    streamUrl: 'yt-resolve://Samira+TV+%D8%A8%D8%AB+%D9%85%D8%A8%D8%A7%D8%B4%D8%B1',
    officialUrl: 'https://www.youtube.com/results?search_query=Samira+TV',
    country: 'الجزائر · الأسرة',
    isHealthy: true,
  },
  {
    id: 'tv-dz-elwatania',
    name: 'قناة الوطنية الجزائرية (El Watania TV)',
    category: 'algeria',
    streamType: 'embed',
    streamUrl: 'yt-resolve://%D9%82%D9%86%D8%A7%D8%A9+%D8%A7%D9%84%D9%88%D8%B7%D9%86%D9%8A%D8%A9+%D8%A7%D9%84%D8%AC%D8%B2%D8%A7%D8%A6%D8%B1%D9%8A%D8%A9+%D8%A8%D8%AB+%D9%85%D8%A8%D8%A7%D8%B4%D8%B1',
    officialUrl: 'https://www.youtube.com/results?search_query=%D8%A7%D9%84%D9%88%D8%B7%D9%86%D9%8A%D8%A9+TV',
    country: 'الجزائر',
    isHealthy: true,
  },
  // قنوات إسلامية ووثائقية وأطفال إضافية
  {
    id: 'tv-almajd-quran',
    name: 'قناة المجد للقرآن الكريم — تلاوات خاشعة 24/7',
    category: 'islamic',
    streamType: 'embed',
    streamUrl: 'yt-resolve://%D9%82%D9%86%D8%A7%D8%A9+%D8%A7%D9%84%D9%85%D8%AC%D8%AF+%D9%84%D9%84%D9%82%D8%B1%D8%A2%D9%86+%D8%A7%D9%84%D9%83%D8%B1%D9%8A%D9%85+%D8%A8%D8%AB+%D9%85%D8%A8%D8%A7%D8%B4%D8%B1',
    officialUrl: 'https://www.almajdtv.com',
    country: 'إسلامية عالمية',
    isHealthy: true,
  },
  {
    id: 'tv-alresalah-islamic',
    name: 'قناة الرسالة الفضائية — فكر ودعوة وسيرة',
    category: 'islamic',
    streamType: 'embed',
    streamUrl: 'yt-resolve://%D9%82%D9%86%D8%A7%D8%A9+%D8%A7%D9%84%D8%B1%D8%B3%D8%A7%D9%84%D8%A9+%D8%A8%D8%AB+%D9%85%D8%A8%D8%A7%D8%B4%D8%B1',
    officialUrl: 'https://alresalah.net',
    country: 'إسلامية عالمية',
    isHealthy: true,
  },
  {
    id: 'tv-doc-aljazeera-doc',
    name: 'الجزيرة الوثائقية — أفلام تاريخية وعلمية',
    category: 'documentary',
    streamType: 'embed',
    streamUrl: 'yt-resolve://%D8%A7%D9%84%D8%AC%D8%B2%D9%8A%D8%B1%D8%A9+%D8%A7%D9%84%D9%88%D8%AB%D8%A7%D8%A6%D9%82%D9%8A%D8%A9+%D8%A8%D8%AB+%D9%85%D8%A8%D8%A7%D8%B4%D8%B1',
    officialUrl: 'https://doc.aljazeera.net',
    country: 'وثائقية عالمية',
    isHealthy: true,
  },
  {
    id: 'tv-doc-natgeo-ad',
    name: 'ناشيونال جيوغرافيك أبوظبي — الطبيعة والهندسة',
    category: 'documentary',
    streamType: 'embed',
    streamUrl: 'yt-resolve://%D9%86%D8%A7%D8%B4%D9%8A%D9%88%D9%86%D8%A7%D9%84+%D8%AC%D9%8A%D9%88%D8%BA%D8%B1%D8%A7%D9%81%D9%8A%D9%83+%D8%A3%D8%A8%D9%88%D8%B8%D8%A8%D9%8A+%D8%A8%D8%AB+%D9%85%D8%A8%D8%A7%D8%B4%D8%B1',
    officialUrl: 'https://www.natgeotv.com/ae',
    country: 'وثائقية وتقنية',
    isHealthy: true,
  },
  {
    id: 'tv-kids-spacetoon',
    name: 'قناة سبيستون وتلفزيون الأطفال الهادف',
    category: 'kids',
    streamType: 'embed',
    streamUrl: 'yt-resolve://%D8%B3%D8%A8%D9%8A%D8%B3%D8%AA%D9%88%D9%86+%D8%A8%D8%AB+%D9%85%D8%A8%D8%A7%D8%B4%D8%B1+Spacetoon+Live',
    officialUrl: 'https://spacetoon.com',
    country: 'أطفال ورسوم',
    isHealthy: true,
  },
  // وثائقيات كبرى: الجزيرة 360 + المجد الوثائقية + ناشيونال جيوغرافيك
  {
    id: 'tv-doc-aljazeera-360',
    name: 'الجزيرة 360 (Al Jazeera 360 — وثائقيات وبرامج)',
    category: 'documentary',
    streamType: 'embed',
    streamUrl: 'yt-resolve://Al+Jazeera+360+%D8%A7%D9%84%D8%AC%D8%B2%D9%8A%D8%B1%D8%A9+360',
    officialUrl: 'https://www.aljazeera360.com',
    country: 'قطر · وثائقية عالمية',
    isHealthy: true,
  },
  {
    id: 'tv-doc-almajd-doc',
    name: 'قناة المجد الوثائقية (Al-Majd Documentary)',
    category: 'documentary',
    streamType: 'embed',
    streamUrl: 'yt-resolve://%D9%82%D9%86%D8%A7%D8%A9+%D8%A7%D9%84%D9%85%D8%AC%D8%AF+%D8%A7%D9%84%D9%88%D8%AB%D8%A7%D8%A6%D9%82%D9%8A%D8%A9+%D8%A8%D8%AB+%D9%85%D8%A8%D8%A7%D8%B4%D8%B1',
    officialUrl: 'https://www.almajdtv.com',
    country: 'إسلامية وثائقية',
    isHealthy: true,
  },
  {
    id: 'tv-doc-natgeo-wild',
    name: 'ناشيونال جيوغرافيك وايلد (Nat Geo Wild — عالم الحيوان)',
    category: 'documentary',
    streamType: 'embed',
    streamUrl: 'yt-resolve://National+Geographic+Wild+documentary+live',
    officialUrl: 'https://www.nationalgeographic.com/tv',
    country: 'وثائقية · أمريكا/عالمي',
    isHealthy: true,
  },
  // قنوات فرنسية وبريطانية وأمريكية رسمية مفتوحة 24/7
  {
    id: 'tv-fr-france24-fr',
    name: 'فرانس 24 الفرنسية المباشرة (France 24 FR HD)',
    category: 'news',
    streamType: 'hls',
    streamUrl: 'https://live.france24.com/hls/live/2037179/F24_FR_HI_HLS/master.m3u8',
    fallbackUrl: 'yt-resolve://France+24+en+direct+fr',
    officialUrl: 'https://www.france24.com/fr/',
    country: 'فرنسا · أوروبا',
    isHealthy: true,
  },
  {
    id: 'tv-fr-france24-ar',
    name: 'فرانس 24 العربية المباشرة (France 24 AR HD)',
    category: 'news',
    streamType: 'hls',
    streamUrl: 'https://live.france24.com/hls/live/2037222/F24_AR_HI_HLS/master.m3u8',
    fallbackUrl: 'yt-resolve://France+24+Arabic+live',
    officialUrl: 'https://www.france24.com/ar/',
    country: 'فرنسا · أوروبا',
    isHealthy: true,
  },
  {
    id: 'tv-en-france24-en',
    name: 'France 24 English Live HD',
    category: 'news',
    streamType: 'hls',
    streamUrl: 'https://live.france24.com/hls/live/2037218/F24_EN_HI_HLS/master.m3u8',
    fallbackUrl: 'yt-resolve://France+24+English+live',
    officialUrl: 'https://www.france24.com/en/',
    country: 'فرنسا · بريطانيا · عالمي',
    isHealthy: true,
  },
  {
    id: 'tv-en-dw-en',
    name: 'DW English HD (الألمانية الدولية)',
    category: 'documentary',
    streamType: 'hls',
    streamUrl: 'https://dwamdstream102.akamaized.net/hls/live/2015525/dwstream102/index.m3u8',
    officialUrl: 'https://www.dw.com/en/',
    country: 'أوروبا · عالمي',
    isHealthy: true,
  },
  {
    id: 'tv-en-euronews-en',
    name: 'Euronews English / FR المباشرة',
    category: 'news',
    streamType: 'hls',
    streamUrl: 'https://euronews-euronews-world-1-au.samsung.wurl.tv/playlist.m3u8',
    fallbackUrl: 'yt-resolve://Euronews+English+live',
    officialUrl: 'https://www.euronews.com/',
    country: 'أوروبا · عالمي',
    isHealthy: true,
  },
  {
    id: 'tv-us-abc-news',
    name: 'ABC News Live (أمريكا مباشرة HD)',
    category: 'news',
    streamType: 'hls',
    streamUrl: 'https://content.uplynk.com/channel/3324f2467c414329b3b0cc5cd987b6be.m3u8',
    fallbackUrl: 'yt-resolve://ABC+News+Live+US',
    officialUrl: 'https://abcnews.go.com/Live',
    country: 'أمريكا · عالمي',
    isHealthy: true,
  },
  {
    id: 'tv-us-cbs-news',
    name: 'CBS News 24/7 (أمريكا مباشرة)',
    category: 'news',
    streamType: 'hls',
    streamUrl: 'https://cbsn-us.cbsnstream.cbsnews.com/out/v1/55a8648e8f134e82a470f83d562deeca/master.m3u8',
    fallbackUrl: 'yt-resolve://CBS+News+live',
    officialUrl: 'https://www.cbsnews.com/live/',
    country: 'أمريكا · عالمي',
    isHealthy: true,
  },
  {
    id: 'tv-uk-sky-news',
    name: 'Sky News UK Live (بريطانيا مباشرة)',
    category: 'news',
    streamType: 'embed',
    streamUrl: 'yt-resolve://Sky+News+Live+UK',
    officialUrl: 'https://news.sky.com/watch-live',
    country: 'بريطانيا · أوروبا',
    isHealthy: true,
  },
  {
    id: 'tv-tr-trt-world',
    name: 'TRT World English Live HD',
    category: 'news',
    streamType: 'hls',
    streamUrl: 'https://tv-trtworld.medya.trt.com.tr/master.m3u8',
    officialUrl: 'https://www.trtworld.com/live',
    country: 'تركيا · عالمي',
    isHealthy: true,
  },
];

const DEFAULT_RADIO_STATIONS: RadioStationDto[] = [
  {
    id: 'radio-quran-dz',
    name: 'إذاعة القرآن الكريم الجزائرية',
    region: 'الجزائر',
    category: 'quran',
    streamUrl: 'https://webradio.tda.dz/Coran_64K.mp3',
    fallbackUrl: 'https://webradio.tda.dz/Quran_64K.mp3',
    frequency: '94.2 FM',
  },
  {
    id: 'radio-chaine1-dz',
    name: 'الإذاعة الجزائرية القناة الأولى',
    region: 'الجزائر',
    category: 'national_dz',
    streamUrl: 'https://webradio.tda.dz/Chaine1_64K.mp3',
    frequency: '94.7 FM',
  },
  {
    id: 'radio-chaine2-dz',
    name: 'الإذاعة الجزائرية القناة الثانية',
    region: 'الجزائر',
    category: 'national_dz',
    streamUrl: 'https://webradio.tda.dz/Chaine2_64K.mp3',
  },
  {
    id: 'radio-chaine3-dz',
    name: 'الإذاعة الجزائرية القناة الثالثة',
    region: 'الجزائر',
    category: 'national_dz',
    streamUrl: 'https://webradio.tda.dz/Chaine3_64K.mp3',
  },
  {
    id: 'radio-jowhara-dz',
    name: 'إذاعة جيل أف إم الجزائر (Jil FM)',
    region: 'الجزائر',
    category: 'national_dz',
    streamUrl: 'https://webradio.tda.dz/Jeunesse_64K.mp3',
  },
  {
    id: 'radio-makkah-quran',
    name: 'إذاعة القرآن الكريم من مكة المكرمة',
    region: 'السعودية',
    category: 'quran',
    streamUrl: 'https://stream.radiojar.com/8s5u5tpdtwzuv',
    fallbackUrl: 'https://live.kwikmotion.com/sbrksaquranradiolive/srpksaquranradio/playlist.m3u8',
  },
  {
    id: 'radio-cairo-quran',
    name: 'إذاعة القرآن الكريم من القاهرة',
    region: 'مصر',
    category: 'quran',
    streamUrl: 'https://n0a.radiojar.com/8s5u5tpdtwzuv',
  },
  {
    id: 'radio-alger-bahdja',
    name: 'إذاعة البهجة (الجزائر العاصمة)',
    region: 'الجزائر العاصمة',
    category: 'wilaya_dz',
    wilayaCode: '16',
    streamUrl: 'https://webradio.tda.dz/ElBahdja_64K.mp3',
    frequency: '94.2 FM',
  },
  {
    id: 'radio-oran-31',
    name: 'إذاعة وهران الجهوية',
    region: 'وهران',
    category: 'wilaya_dz',
    wilayaCode: '31',
    streamUrl: 'https://webradio.tda.dz/Oran_64K.mp3',
  },
  {
    id: 'radio-constantine-25',
    name: 'إذاعة قسنطينة الجهوية',
    region: 'قسنطينة',
    category: 'wilaya_dz',
    wilayaCode: '25',
    streamUrl: 'https://webradio.tda.dz/Constantine_64K.mp3',
  },
  {
    id: 'radio-tiziouzou-15',
    name: 'إذاعة تيزي وزو الجهوية',
    region: 'تيزي وزو',
    category: 'wilaya_dz',
    wilayaCode: '15',
    streamUrl: 'https://webradio.tda.dz/TiziOuzou_64K.mp3',
  },
  {
    id: 'radio-tebessa-12',
    name: 'إذاعة تبسة الجهوية',
    region: 'تبسة',
    category: 'wilaya_dz',
    wilayaCode: '12',
    streamUrl: 'https://webradio.tda.dz/Tebessa_64K.mp3',
  },
  {
    id: 'radio-tlemcen-13',
    name: 'إذاعة تلمسان الجهوية',
    region: 'تلمسان',
    category: 'wilaya_dz',
    wilayaCode: '13',
    streamUrl: 'https://webradio.tda.dz/Tlemcen_64K.mp3',
  },
  {
    id: 'radio-setif-19',
    name: 'إذاعة سطيف الجهوية',
    region: 'سطيف',
    category: 'wilaya_dz',
    wilayaCode: '19',
    streamUrl: 'https://webradio.tda.dz/Setif_64K.mp3',
  },
  {
    id: 'radio-batna-05',
    name: 'إذاعة الأوراس — باتنة الجهوية',
    region: 'باتنة',
    category: 'wilaya_dz',
    wilayaCode: '05',
    streamUrl: 'https://webradio.tda.dz/Batna_64K.mp3',
  },
  {
    id: 'radio-zitouna-tn',
    name: 'إذاعة الزيتونة للقرآن الكريم (تونس)',
    region: 'تونس',
    category: 'quran',
    streamUrl: 'https://zitouna.ice.infomaniak.ch/zitouna-128.mp3',
    frequency: '102.9 FM',
  },
  {
    id: 'radio-mohammed6-ma',
    name: 'إذاعة محمد السادس للقرآن الكريم (المغرب)',
    region: 'المغرب',
    category: 'quran',
    streamUrl: 'https://cdnamd-hls-globecast.akamaized.net/live/ramdisk/radio_mohammed_6/hls_snrt_radio/index.m3u8',
  },
  {
    id: 'radio-madinah-sunnah',
    name: 'إذاعة نداء الإسلام والمسجد النبوي',
    region: 'المدينة المنورة',
    category: 'quran',
    streamUrl: 'https://stream.radiojar.com/0tpy1h0kxtzuv',
  },
  {
    id: 'radio-aljazeera-audio',
    name: 'إذاعة الجزيرة الإخبارية الصوتية',
    region: 'قطر',
    category: 'arab_world',
    streamUrl: 'https://live-hls-audio-web-aja.getaj.net/AJA/index.m3u8',
  },
  {
    id: 'radio-bbc-world',
    name: 'إذاعة بي بي سي عربي (BBC Arabic)',
    region: 'بريطانيا / عالمية',
    category: 'arab_world',
    streamUrl: 'https://stream.live.vc.bbcmedia.co.uk/bbc_arabic_radio',
  },
  {
    id: 'radio-mc-doualiya',
    name: 'إذاعة مونت كارلو الدولية (فرنسا)',
    region: 'فرنسا / عالمية',
    category: 'arab_world',
    streamUrl: 'https://montecarlodoualiya128k.ice.infomaniak.ch/mc-doualiya.mp3',
  },
];

const CUSTOM_M3U_STORAGE_KEY = 'maalem_custom_m3u_channels_v1';
const CUSTOM_M3U_RADIO_KEY = 'maalem_custom_m3u_radios_v1';

function inferM3uCategory(groupTitle: string, name: string): Exclude<MediaChannelCategory, 'all'> {
  const txt = `${groupTitle} ${name}`.toLowerCase();
  if (/sport|bein|alkass|كأس|رياض|match|foot|كرة/.test(txt)) return 'sports';
  if (/alger|dz|جزائر|entv|echorouk|ennahar|samira|el.?hayat|el.?bilad|النهار|الشروق|الحياة|البلاد/.test(txt)) return 'algeria';
  if (/quran|islam|makkah|madinah|قرآن|إسلام|ديني|مكة|المدينة|سنة|إقرأ/.test(txt)) return 'islamic';
  if (/doc|nat.?geo|وثائق|تاريخ|علوم|علمية/.test(txt)) return 'documentary';
  if (/kid|cartoon|طفل|أطفال|كرتون|براعم|سبيستون|spacetoon/.test(txt)) return 'kids';
  return 'news';
}

function isRadioStreamEntry(lineExtinf: string, groupTitle: string, name: string, url: string): boolean {
  const ext = lineExtinf.toLowerCase();
  const txt = `${groupTitle} ${name}`.toLowerCase();
  const u = url.toLowerCase();
  if (/radio\s*=\s*"true"|type\s*=\s*"radio"/i.test(ext)) return true;
  if (/\.(mp3|aac|ogg|opus|flac|wav|pls|m3u8?\?.*audio)(\?|$)/i.test(u)) return true;
  if (/icecast|shoutcast|zeno\.fm|streamtheworld|infomaniak|bbcmedia|radiojar|webradio|radionomy|listen2myradio|live\.fm/.test(u)) return true;
  if (/\bradio\b|\bfm\b|\bam\b|إذاعة|اذاعة|راديو/.test(txt) && !/\.mp4|\.ts|tv\s|قناة|تلفاز/i.test(txt)) return true;
  return false;
}

function inferCountryLabel(tvgCountry: string, groupTitle: string, name: string): string {
  const raw = (tvgCountry || groupTitle || '').trim();
  const txt = `${raw} ${name}`.toLowerCase();
  if (/\bdz\b|alger|جزائر|entv|echorouk|ennahar|el.?bilad|el.?hayat|samira|bahia|bahiyya/.test(txt)) return 'الجزائر';
  if (/\bma\b|morocc|maroc|مغرب|2m|arryadia|al.?aoula/.test(txt)) return 'المغرب';
  if (/\btn\b|tunis|تونس|watania|hannibal|nessma/.test(txt)) return 'تونس';
  if (/\beg\b|egypt|مصر|nile|mbc\s*masr|on\s*time|cbc|dmc/.test(txt)) return 'مصر';
  if (/\bsa\b|saudi|سعود|makkah|madinah|mbc|rotana|alarabiya|الإخبارية/.test(txt)) return 'السعودية';
  if (/\bqa\b|qatar|قطر|jazeera|alkass|الجزيرة|الكأس/.test(txt)) return 'قطر';
  if (/\bae\b|uae|emirat|إمارات|dubai|abu\s*dhabi|دبي|أبوظبي|sky\s*news/.test(txt)) return 'الإمارات';
  if (/\bjo\b|jordan|أردن|roya|رؤيا/.test(txt)) return 'الأردن';
  if (/\blb\b|lebanon|لبنان|mtv|lbc|al.?mayadeen|المنار/.test(txt)) return 'لبنان';
  if (/\bsy\b|syria|سوريا/.test(txt)) return 'سوريا';
  if (/\biq\b|iraq|عراق|al.?sumaria|sharqiya/.test(txt)) return 'العراق';
  if (/\bly\b|libya|ليبيا/.test(txt)) return 'ليبيا';
  if (/\bkw\b|kuwait|كويت/.test(txt)) return 'الكويت';
  if (/\bom\b|oman|عمان/.test(txt)) return 'عُمان';
  if (/\bps\b|palestin|فلسطين|aqsa/.test(txt)) return 'فلسطين';
  if (/\btr\b|turk|تركيا|trt/.test(txt)) return 'تركيا';
  if (/\bfr\b|france|فرنسا|tf1|france\s*24|tv5/.test(txt)) return 'فرنسا';
  if (/\buk\b|\bgb\b|britain|bbc|بريطانيا/.test(txt)) return 'بريطانيا';
  if (/\bus\b|usa|united\s*states|cnn|fox/.test(txt)) return 'الولايات المتحدة';
  if (/\bde\b|german|ألمانيا|dw\s/.test(txt)) return 'ألمانيا';
  if (/\bes\b|spain|إسبانيا|rtve/.test(txt)) return 'إسبانيا';
  if (raw) return raw.replace(/[;|]+/g, ' · ').slice(0, 40);
  return 'دولية / عامة';
}

function normalizeManualStreamUrl(rawUrl: string): { streamUrl: string; fallbackUrl?: string; streamType: 'hls' | 'embed' } {
  const trimmed = rawUrl.trim();
  const isYt = /youtube\.com|youtu\.be/i.test(trimmed);
  if (isYt) return { streamUrl: trimmed, streamType: 'embed' };
  const isHls = /\.m3u8(\?|$)/i.test(trimmed) || /\.m3u(\?|$)/i.test(trimmed) || trimmed.startsWith('http://');
  if (isHls) {
    return {
      streamUrl: `/api/media/hls-proxy?url=${encodeURIComponent(trimmed)}`,
      fallbackUrl: trimmed,
      streamType: 'hls',
    };
  }
  return { streamUrl: trimmed, fallbackUrl: trimmed, streamType: 'hls' };
}

function parseM3uPlaylistStructured(rawText: string): {
  tvChannels: LiveTvChannelDto[];
  radioStations: RadioStationDto[];
  countries: string[];
} {
  const lines = rawText.replace(/\r/g, '').split('\n').map((l) => l.trim()).filter(Boolean);
  const tvChannels: LiveTvChannelDto[] = [];
  const radioStations: RadioStationDto[] = [];
  const countrySet = new Set<string>();

  let pendingExtinf = '';
  let pendingName = '';
  let pendingGroup = '';
  let pendingCountry = '';
  let pendingLogo = '';

  for (const line of lines) {
    if (line.startsWith('#EXTINF')) {
      pendingExtinf = line;
      const grpMatch = line.match(/group-title="([^"]*)"/i);
      pendingGroup = grpMatch ? grpMatch[1].trim() : '';
      const countryMatch = line.match(/tvg-country="([^"]*)"/i);
      pendingCountry = countryMatch ? countryMatch[1].trim() : '';
      const logoMatch = line.match(/tvg-logo="([^"]*)"/i);
      pendingLogo = logoMatch ? logoMatch[1].trim() : '';
      const commaIdx = line.lastIndexOf(',');
      pendingName = commaIdx >= 0 ? line.slice(commaIdx + 1).trim() : '';
      continue;
    }
    if (line.startsWith('#EXTGRP:')) {
      pendingGroup = line.slice(8).trim();
      continue;
    }
    if (line.startsWith('#')) continue;
    if (/^https?:\/\//i.test(line)) {
      const name = pendingName || (() => {
        try {
          const u = new URL(line);
          return u.pathname.split('/').filter(Boolean).pop()?.replace(/\.(m3u8?|mp3|aac)$/i, '') || u.hostname;
        } catch {
          return 'بث مضاف يدوياً';
        }
      })();
      const countryLabel = inferCountryLabel(pendingCountry, pendingGroup, name);
      const isRadio = isRadioStreamEntry(pendingExtinf, pendingGroup, name, line);

      if (isRadio) {
        const radioItem: RadioStationDto = {
          id: `m3u-rad-${Date.now()}-${radioStations.length}-${Math.random().toString(36).slice(2, 6)}`,
          name,
          region: countryLabel,
          category: countryLabel === 'الجزائر' ? 'national_dz' : /quran|قرآن|قران/.test(`${pendingGroup} ${name}`.toLowerCase()) ? 'quran' : 'arab_world',
          streamUrl: line,
          frequency: pendingGroup || 'راديو M3U',
        };
        const blockedCheck = { name: radioItem.name, officialUrl: radioItem.streamUrl, country: radioItem.region };
        if (!isBlockedIsraeliChannel(blockedCheck as LiveTvChannelDto)) {
          radioStations.push(radioItem);
          countrySet.add(countryLabel);
        }
      } else {
        const norm = normalizeManualStreamUrl(line);
        const item: LiveTvChannelDto = {
          id: `m3u-${Date.now()}-${tvChannels.length}-${Math.random().toString(36).slice(2, 6)}`,
          name,
          category: inferM3uCategory(`${pendingGroup} ${countryLabel}`, name),
          streamType: norm.streamType,
          streamUrl: norm.streamUrl,
          fallbackUrl: norm.fallbackUrl,
          officialUrl: line,
          logoUrl: /^https?:\/\//i.test(pendingLogo) ? pendingLogo : undefined,
          country: countryLabel,
          isHealthy: true,
        };
        if (!isBlockedIsraeliChannel(item)) {
          tvChannels.push(item);
          countrySet.add(countryLabel);
        }
      }

      pendingExtinf = '';
      pendingName = '';
      pendingGroup = '';
      pendingCountry = '';
      pendingLogo = '';
    }
  }
  return { tvChannels, radioStations, countries: Array.from(countrySet) };
}

function readStoredM3uChannels(): LiveTvChannelDto[] {
  try {
    const raw = localStorage.getItem(CUSTOM_M3U_STORAGE_KEY);
    if (!raw) return [];
    const arr = JSON.parse(raw);
    if (!Array.isArray(arr)) return [];
    return arr.filter((c): c is LiveTvChannelDto => Boolean(c && c.id && c.name && c.streamUrl) && !isBlockedIsraeliChannel(c));
  } catch {
    return [];
  }
}

function readStoredM3uRadios(): RadioStationDto[] {
  try {
    const raw = localStorage.getItem(CUSTOM_M3U_RADIO_KEY);
    if (!raw) return [];
    const arr = JSON.parse(raw);
    if (!Array.isArray(arr)) return [];
    return arr.filter((r): r is RadioStationDto => Boolean(r && r.id && r.name && r.streamUrl));
  } catch {
    return [];
  }
}

interface MediaLiveChannelsViewProps {
  language: Language;
  initialTab?: 'tv' | 'radio';
  lockMode?: boolean;
  isDeveloper?: boolean;
  livePlatformMeetingUrl?: string;
  livePlatformMeetingTitle?: string;
  isDeveloperMeetingLive?: boolean;
  onOpenDeveloperSpace?: () => void;
}

function formatSyncLabel(iso: string | null): string {
  if (!iso) return 'تحديث تلقائي كل ٢٤ ساعة';
  try {
    const dt = new Date(iso);
    return `آخر مزامنة: ${dt.toLocaleTimeString('ar-DZ', { hour: '2-digit', minute: '2-digit' })}`;
  } catch {
    return 'تحديث تلقائي كل ٢٤ ساعة';
  }
}

export const MediaLiveChannelsView: React.FC<MediaLiveChannelsViewProps> = ({
  language,
  initialTab = 'tv',
  lockMode = false,
  isDeveloper = false,
  livePlatformMeetingUrl,
  livePlatformMeetingTitle,
  isDeveloperMeetingLive,
  onOpenDeveloperSpace,
}) => {
  const [sectionTab, setSectionTab] = useState<'tv' | 'radio'>(initialTab);
  const [customM3uChannels, setCustomM3uChannels] = useState<LiveTvChannelDto[]>(() => readStoredM3uChannels());
  const [customM3uRadios, setCustomM3uRadios] = useState<RadioStationDto[]>(() => readStoredM3uRadios());
  const [m3uCountryFilter, setM3uCountryFilter] = useState<string>('all');
  const [m3uPanelOpen, setM3uPanelOpen] = useState(false);
  const [m3uMode, setM3uMode] = useState<'single' | 'paste' | 'url'>('url');
  const [singleName, setSingleName] = useState('');
  const [singleUrl, setSingleUrl] = useState('');
  const [singleCategory, setSingleCategory] = useState<Exclude<MediaChannelCategory, 'all'>>('algeria');
  const [m3uPasteText, setM3uPasteText] = useState('');
  const [m3uRemoteUrl, setM3uRemoteUrl] = useState('');
  const [m3uBusy, setM3uBusy] = useState(false);
  const [m3uFeedback, setM3uFeedback] = useState<{ kind: 'ok' | 'err'; text: string } | null>(null);
  const radioRetryStepRef = useRef<number>(0);
  const [category, setCategory] = useState<MediaChannelCategory>('all');
  const [countryGroup, setCountryGroup] = useState<CountryRegionGroup>('all');
  const [healthyOnly, setHealthyOnly] = useState<boolean>(false);
  const [tvQuery, setTvQuery] = useState('');
  const [channels, setChannels] = useState<LiveTvChannelDto[]>(DEFAULT_CURATED_CHANNELS);
  const [channelsLoading, setChannelsLoading] = useState(false);
  const [channelsLastSynced, setChannelsLastSynced] = useState<string | null>(null);
  const [selectedChannelId, setSelectedChannelId] = useState<string>(DEFAULT_CURATED_CHANNELS[0].id);
  const [streamErrorId, setStreamErrorId] = useState<string | null>(null);
  const [channelPage, setChannelPage] = useState<number>(1);
  const [tickerHeadlines, setTickerHeadlines] = useState<Array<{ id: string; title: string; source: string }>>([]);
  const videoRef = useRef<HTMLVideoElement | null>(null);

  // Radio State (+ Worldwide Countries Directory)
  const [radioStations, setRadioStations] = useState<RadioStationDto[]>(DEFAULT_RADIO_STATIONS);
  const [radioLoading, setRadioLoading] = useState(false);
  const [radioLastSynced, setRadioLastSynced] = useState<string | null>(null);
  const [radioFilter, setRadioFilter] = useState<'all' | 'national_dz' | 'wilaya_dz' | 'quran' | 'arab_world' | 'world_country'>('wilaya_dz');
  const [radioCountryGroup, setRadioCountryGroup] = useState<CountryRegionGroup>('all');
  const [radioQuery, setRadioQuery] = useState('');
  const [worldCountries, setWorldCountries] = useState<Array<{ code: string; nameAr: string; flag: string; regionAr: string }>>([]);
  const [selectedWorldCountryCode, setSelectedWorldCountryCode] = useState<string>('');
  const [worldCountrySearch, setWorldCountrySearch] = useState('');
  const [worldCountryStations, setWorldCountryStations] = useState<RadioStationDto[]>([]);
  const [worldCountryLoading, setWorldCountryLoading] = useState(false);
  const [activeStation, setActiveStation] = useState<RadioStationDto | null>(DEFAULT_RADIO_STATIONS[0]);
  const [isRadioPlaying, setIsRadioPlaying] = useState(false);
  const [isRadioMuted, setIsRadioMuted] = useState(false);
  const [radioError, setRadioError] = useState<string | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [volumeState, setVolumeState] = useState<AudioVolumeSettings>(getAudioVolumeSettings);

  useEffect(() => {
    return subscribeAudioVolume((next) => {
      setVolumeState(next);
      const eff = getEffectiveVolume('media');
      if (videoRef.current) {
        videoRef.current.volume = eff;
        videoRef.current.muted = eff <= 0.001;
      }
      if (audioRef.current) {
        audioRef.current.volume = eff;
        audioRef.current.muted = isRadioMuted || eff <= 0.001;
      }
    });
  }, [isRadioMuted]);

  const [customUrlMediaTick, setCustomUrlMediaTick] = useState(0);

  useEffect(() => {
    const syncCustomMedia = () => setCustomUrlMediaTick((t) => t + 1);
    window.addEventListener(ONLINE_CONTENT_SYNC_EVENT, syncCustomMedia);
    window.addEventListener('storage', syncCustomMedia);
    return () => {
      window.removeEventListener(ONLINE_CONTENT_SYNC_EVENT, syncCustomMedia);
      window.removeEventListener('storage', syncCustomMedia);
    };
  }, []);

  const customAddedTvChannels = useMemo<LiveTvChannelDto[]>(() => {
    const rows = getOnlineLinksByCategory('tv_radio_links');
    return rows
      .filter((r) => !/\.(mp3|aac|ogg|wav)$/i.test(r.url) && !r.url.includes('webradio'))
      .map((r) => ({
        id: `custom-tv-${r.id}`,
        name: r.title,
        category: 'algeria',
        streamType: r.url.includes('.m3u8') ? 'hls' : 'embed',
        streamUrl: r.url,
        officialUrl: r.url,
        country: 'مضافة من الإدارة',
        isHealthy: true,
      }));
  }, [customUrlMediaTick]);

  const customAddedRadios = useMemo<RadioStationDto[]>(() => {
    const rows = getOnlineLinksByCategory('tv_radio_links');
    return rows
      .filter((r) => /\.(mp3|aac|ogg|wav)$/i.test(r.url) || r.url.includes('webradio') || r.url.includes('radio'))
      .map((r) => ({
        id: `custom-rad-${r.id}`,
        name: r.title,
        region: 'إذاعة مضافة من الإدارة',
        category: 'arab_world',
        streamUrl: r.url,
        frequency: 'بث مباشر',
      }));
  }, [customUrlMediaTick]);

  const fetchChannels = useCallback(async (forceRefresh = false) => {
    setChannelsLoading(true);
    try {
      let loaded: LiveTvChannelDto[] = [];
      try {
        const res = await fetch(forceRefresh ? '/api/media/channels?refresh=1' : '/api/media/channels');
        if (res.ok) {
          const data = (await res.json()) as {
            channels?: LiveTvChannelDto[];
            lastSyncedAt?: string;
          };
          if (Array.isArray(data.channels)) {
            loaded = data.channels.filter((ch) => !isBlockedIsraeliChannel(ch));
          }
          if (data.lastSyncedAt) setChannelsLastSynced(data.lastSyncedAt);
        }
      } catch {
        // Proceed to client-side public IPTV fallback
      }

      // Direct public HTTPS fallback so 1000+ free-to-air channels always load even inside standalone APKs
      if (loaded.length < 250) {
        try {
          const [streamsRes, metaRes] = await Promise.all([
            fetch('https://iptv-org.github.io/api/streams.json'),
            fetch('https://iptv-org.github.io/api/channels.json'),
          ]);
          if (streamsRes.ok) {
            const streams = (await streamsRes.json()) as Array<{ channel?: string; url?: string }>;
            const metaList = metaRes.ok
              ? ((await metaRes.json()) as Array<{ id?: string; name?: string; country?: string; categories?: string[]; website?: string }>)
              : [];
            const metaMap = new Map<string, { name: string; country: string; categories: string[]; website: string }>();
            for (const m of metaList) {
              if (!m?.id) continue;
              metaMap.set(m.id.toLowerCase(), {
                name: m.name || m.id,
                country: m.country || 'عالمية',
                categories: Array.isArray(m.categories) ? m.categories : [],
                website: m.website || 'https://iptv-org.github.io',
              });
            }
            const seen = new Set<string>(loaded.map((c) => c.id));
            const extra: LiveTvChannelDto[] = [];
            for (const s of streams) {
              if (extra.length >= 1100) break;
              const u = (s.url || '').trim();
              const cid = (s.channel || '').toLowerCase();
              if (!u.startsWith('https://') || !u.includes('.m3u8')) continue;
              if (!cid || cid.endsWith('.il')) continue;
              const id = `iptv-direct-${cid.replace(/[^a-z0-9_-]/g, '')}`;
              if (seen.has(id)) continue;
              const meta = metaMap.get(cid);
              const cats = meta?.categories || [];
              const mappedCat: LiveTvChannelDto['category'] = cats.includes('religious')
                ? 'islamic'
                : cats.includes('documentary') || cats.includes('science') || cats.includes('education')
                  ? 'documentary'
                  : cats.includes('sports')
                    ? 'sports'
                    : cats.includes('kids') || cats.includes('animation')
                      ? 'kids'
                      : meta?.country === 'DZ'
                        ? 'algeria'
                        : 'news';
              const cCode = meta?.country || '';
              const entry: LiveTvChannelDto = {
                id,
                name: meta?.name || cid.replace(/\.[a-z]{2}$/i, '').slice(0, 42),
                category: mappedCat,
                streamType: 'hls',
                streamUrl: u,
                officialUrl: meta?.website || 'https://iptv-org.github.io',
                country:
                  cCode === 'DZ' ? 'الجزائر' :
                  cCode === 'FR' ? 'فرنسا · أوروبا' :
                  cCode === 'GB' || cCode === 'UK' ? 'بريطانيا · أوروبا' :
                  cCode === 'US' ? 'أمريكا · عالمي' :
                  cCode === 'SA' ? 'السعودية' :
                  cCode === 'EG' ? 'مصر' :
                  cCode === 'MA' ? 'المغرب' :
                  cCode === 'TN' ? 'تونس' :
                  cCode === 'QA' ? 'قطر' :
                  cCode === 'AE' ? 'الإمارات' : 'عالمية',
                isHealthy: true,
              };
              if (isBlockedIsraeliChannel(entry)) continue;
              seen.add(id);
              extra.push(entry);
            }
            loaded = [...loaded, ...extra];
            setChannelsLastSynced(new Date().toISOString());
          }
        } catch {
          // keep curated + partial list
        }
      }

      // Always keep curated flagship Algeria, Docs, Islamic, FR/UK/US channels at the front
      const curatedIds = new Set(DEFAULT_CURATED_CHANNELS.map((c) => c.id));
      const finalMerged = [
        ...DEFAULT_CURATED_CHANNELS,
        ...loaded.filter((c) => !curatedIds.has(c.id)),
      ];
      setChannels(finalMerged);
      setStreamErrorId(null);
    } finally {
      setChannelsLoading(false);
    }
  }, []);

  const fetchRadioStations = useCallback(async (forceRefresh = false) => {
    setRadioLoading(true);
    try {
      const res = await fetch(forceRefresh ? '/api/radio/stations?refresh=1' : '/api/radio/stations');
      if (!res.ok) return;
      const data = (await res.json()) as {
        stations?: RadioStationDto[];
        lastSyncedAt?: string;
      };
      const rows = Array.isArray(data.stations) ? data.stations : [];
      if (rows.length > 0) {
        setRadioStations(rows);
        setActiveStation((prev) => prev || rows[0]);
      }
      if (data.lastSyncedAt) setRadioLastSynced(data.lastSyncedAt);
    } catch {
      // Keep fallback radio stations
    } finally {
      setRadioLoading(false);
    }
  }, []);

  // Load daily auto-synced TV channels & live news ticker on mount
  useEffect(() => {
    void fetchChannels(false);
    void fetch('/api/news/headlines?v=4')
      .then((r) => (r.ok ? r.json() : null))
      .then((d: { headlines?: Array<{ id: string; title: string; source: string }> } | null) => {
        if (Array.isArray(d?.headlines)) setTickerHeadlines(filterCleanHeadlines(d.headlines).slice(0, 12));
      })
      .catch(() => undefined);
  }, [fetchChannels]);

  useEffect(() => {
    setChannelPage(1);
  }, [category, countryGroup, tvQuery, healthyOnly]);

  // Fetch daily auto-synced Radio stations & worldwide countries list when entering Radio tab
  useEffect(() => {
    if (sectionTab !== 'radio') return;
    if (radioStations.length <= DEFAULT_RADIO_STATIONS.length) {
      void fetchRadioStations(false);
    }
    if (worldCountries.length === 0) {
      fetch('/api/radio/countries')
        .then((r) => (r.ok ? r.json() : null))
        .then((d: { countries?: Array<{ code: string; nameAr: string; flag: string; regionAr: string }> } | null) => {
          if (Array.isArray(d?.countries) && d.countries.length > 0) {
            setWorldCountries(d.countries);
          }
        })
        .catch(() => undefined);
    }
  }, [sectionTab, radioStations.length, fetchRadioStations, worldCountries.length]);

  const loadWorldCountryRadio = useCallback(async (countryCode: string) => {
    if (!countryCode) return;
    setSelectedWorldCountryCode(countryCode);
    setRadioFilter('world_country');
    setWorldCountryLoading(true);
    try {
      const res = await fetch(`/api/radio/by-country?code=${encodeURIComponent(countryCode)}`);
      if (res.ok) {
        const data = (await res.json()) as { stations?: RadioStationDto[] };
        setWorldCountryStations(Array.isArray(data.stations) ? data.stations : []);
      } else {
        setWorldCountryStations([]);
      }
    } catch {
      setWorldCountryStations([]);
    } finally {
      setWorldCountryLoading(false);
    }
  }, []);

  useEffect(() => {
    setSectionTab(initialTab);
  }, [initialTab]);

  const persistCustomM3u = useCallback((next: LiveTvChannelDto[]) => {
    setCustomM3uChannels(next);
    try {
      localStorage.setItem(CUSTOM_M3U_STORAGE_KEY, JSON.stringify(next));
    } catch {
      // ignore quota error
    }
  }, []);

  const persistCustomM3uRadios = useCallback((next: RadioStationDto[]) => {
    setCustomM3uRadios(next);
    try {
      localStorage.setItem(CUSTOM_M3U_RADIO_KEY, JSON.stringify(next));
    } catch {
      // ignore quota error
    }
  }, []);

  const handleAddSingleChannel = useCallback(() => {
    const name = singleName.trim();
    const rawUrl = singleUrl.trim();
    if (!name || !/^https?:\/\//i.test(rawUrl)) {
      setM3uFeedback({ kind: 'err', text: 'يرجى إدخال اسم القناة أو الإذاعة ورابط بث صحيح يبدأ بـ http:// أو https://' });
      return;
    }
    const isRadio = isRadioStreamEntry('', '', name, rawUrl);
    if (isRadio) {
      const radioEntry: RadioStationDto = {
        id: `m3u-rad-single-${Date.now()}`,
        name,
        region: inferCountryLabel('', '', name),
        category: 'arab_world',
        streamUrl: rawUrl,
        frequency: 'إذاعة مضافة',
      };
      persistCustomM3uRadios([radioEntry, ...customM3uRadios]);
      setActiveStation(radioEntry);
      setSingleName('');
      setSingleUrl('');
      setM3uFeedback({ kind: 'ok', text: `تم التعرف تلقائياً على إذاعة راديو: تم نقل "${radioEntry.name}" إلى تبويب الراديو ضمن (${radioEntry.region}).` });
      return;
    }
    const norm = normalizeManualStreamUrl(rawUrl);
    const entry: LiveTvChannelDto = {
      id: `m3u-single-${Date.now()}`,
      name,
      category: singleCategory,
      streamType: norm.streamType,
      streamUrl: norm.streamUrl,
      fallbackUrl: norm.fallbackUrl,
      officialUrl: rawUrl,
      country: inferCountryLabel('', singleCategory, name),
      isHealthy: true,
    };
    if (isBlockedIsraeliChannel(entry)) {
      setM3uFeedback({ kind: 'err', text: 'تم رفض هذا الرابط وفق سياسة الحظر المعتمدة في التطبيق.' });
      return;
    }
    persistCustomM3u([entry, ...customM3uChannels]);
    setSelectedChannelId(entry.id);
    setSingleName('');
    setSingleUrl('');
    setM3uFeedback({ kind: 'ok', text: `تمت إضافة قناة التلفاز "${entry.name}" وتنظيمها ضمن (${entry.country}).` });
  }, [singleName, singleUrl, singleCategory, customM3uChannels, customM3uRadios, persistCustomM3u, persistCustomM3uRadios]);

  const applyStructuredM3uImport = useCallback(
    (rawContent: string, truncatedNote = '') => {
      const { tvChannels, radioStations, countries } = parseM3uPlaylistStructured(rawContent);
      if (tvChannels.length === 0 && radioStations.length === 0) {
        setM3uFeedback({ kind: 'err', text: 'لم يتم العثور على روابط قنوات أو إذاعات صالحة داخل النص (تأكد من وجود روابط http/https).' });
        return;
      }
      const existingTv = new Set(customM3uChannels.map((c) => c.fallbackUrl || c.streamUrl));
      const uniqueTv = tvChannels.filter((it) => !existingTv.has(it.fallbackUrl || it.streamUrl));
      const nextTv = [...uniqueTv, ...customM3uChannels].slice(0, 600);
      persistCustomM3u(nextTv);

      const existingRad = new Set(customM3uRadios.map((r) => r.streamUrl));
      const uniqueRad = radioStations.filter((r) => !existingRad.has(r.streamUrl));
      const nextRad = [...uniqueRad, ...customM3uRadios].slice(0, 400);
      persistCustomM3uRadios(nextRad);

      if (uniqueTv[0]) setSelectedChannelId(uniqueTv[0].id);
      if (uniqueRad[0] && uniqueTv.length === 0) setActiveStation(uniqueRad[0]);
      setM3uCountryFilter('all');
      setM3uFeedback({
        kind: 'ok',
        text: `تم التنظيم التلقائي بنجاح: ${formatDigits(uniqueTv.length)} قناة تلفاز و${formatDigits(uniqueRad.length)} محطة راديو (تم فصلها في تبويب الراديو) موزّعة على ${formatDigits(countries.length)} دولة/باقة${truncatedNote}.`,
      });
    },
    [customM3uChannels, customM3uRadios, persistCustomM3u, persistCustomM3uRadios]
  );

  const handleImportPastedM3u = useCallback(() => {
    applyStructuredM3uImport(m3uPasteText);
    setM3uPasteText('');
  }, [m3uPasteText, applyStructuredM3uImport]);

  const handleFetchRemoteM3u = useCallback(async () => {
    const url = m3uRemoteUrl.trim();
    if (!/^https?:\/\//i.test(url)) {
      setM3uFeedback({ kind: 'err', text: 'يرجى إدخال رابط ملف M3U صحيح يبدأ بـ http:// أو https://' });
      return;
    }
    setM3uBusy(true);
    setM3uFeedback(null);
    try {
      const res = await fetch(`/api/media/fetch-m3u?url=${encodeURIComponent(url)}`);
      const data = (await res.json()) as { ok?: boolean; content?: string; truncated?: boolean; error?: string };
      if (!res.ok || !data.content) {
        setM3uFeedback({ kind: 'err', text: 'تعذر جلب ملف M3U من الرابط المحدد؛ جرب لصق المحتوى يدوياً.' });
        return;
      }
      applyStructuredM3uImport(data.content, data.truncated ? ' (تم تحليل أول جزء من القائمة الكبيرة)' : '');
      setM3uRemoteUrl('');
    } catch {
      setM3uFeedback({ kind: 'err', text: 'حدث خطأ أثناء الاتصال بالخادم لجلب قائمة M3U.' });
    } finally {
      setM3uBusy(false);
    }
  }, [m3uRemoteUrl, applyStructuredM3uImport]);

  const handleRemoveCustomM3u = useCallback(
    (id: string) => {
      persistCustomM3u(customM3uChannels.filter((c) => c.id !== id));
    },
    [customM3uChannels, persistCustomM3u]
  );

  const handleRemoveCustomM3uRadio = useCallback(
    (id: string) => {
      persistCustomM3uRadios(customM3uRadios.filter((r) => r.id !== id));
    },
    [customM3uRadios, persistCustomM3uRadios]
  );

  const m3uCountryCounts = useMemo(() => {
    const map = new Map<string, number>();
    customM3uChannels.forEach((c) => {
      const key = c.country || 'دولية / عامة';
      map.set(key, (map.get(key) || 0) + 1);
    });
    return Array.from(map.entries()).sort((a, b) => b[1] - a[1]);
  }, [customM3uChannels]);

  const mergedChannels = useMemo(() => {
    const manualAll = [...customM3uChannels, ...customAddedTvChannels];
    const ids = new Set(manualAll.map((c) => c.id));
    return [...manualAll, ...channels.filter((c) => !ids.has(c.id))];
  }, [customM3uChannels, customAddedTvChannels, channels]);

  const mergedRadioStations = useMemo(() => {
    const manualRadios = [...customM3uRadios, ...customAddedRadios];
    const ids = new Set(manualRadios.map((r) => r.id));
    return [...manualRadios, ...radioStations.filter((r) => !ids.has(r.id))];
  }, [customM3uRadios, customAddedRadios, radioStations]);

  const categories: { id: MediaChannelCategory; label: string }[] = useMemo(() => {
    const countOf = (id: MediaChannelCategory) =>
      id === 'all' ? mergedChannels.length : mergedChannels.filter((c) => c.category === id).length;
    return [
      { id: 'all', label: `جميع القنوات (${formatDigits(countOf('all'))})` },
      { id: 'islamic', label: `الإسلامية والقرآن (${formatDigits(countOf('islamic'))})` },
      { id: 'documentary', label: `الوثائقية والعلوم (${formatDigits(countOf('documentary'))})` },
      { id: 'algeria', label: `الجزائرية (${formatDigits(countOf('algeria'))})` },
      { id: 'news', label: `العربية والإخبارية (${formatDigits(countOf('news'))})` },
      { id: 'sports', label: `الرياضية (${formatDigits(countOf('sports'))})` },
      { id: 'kids', label: `الأطفال والرسوم (${formatDigits(countOf('kids'))})` },
    ];
  }, [mergedChannels]);

  const filteredChannels = useMemo(() => {
    const q = tvQuery.trim().toLowerCase();
    return mergedChannels.filter((c) => {
      if (healthyOnly && !c.isHealthy) return false;
      if (category !== 'all' && c.category !== category) return false;
      if (!matchCountryGroup(`${c.country} ${c.name}`, countryGroup)) return false;
      if (!q) return true;
      return c.name.toLowerCase().includes(q) || c.country.toLowerCase().includes(q);
    });
  }, [mergedChannels, category, countryGroup, tvQuery, healthyOnly]);

  const CHANNELS_PER_PAGE = 24;
  const totalChannelPages = Math.max(1, Math.ceil(filteredChannels.length / CHANNELS_PER_PAGE));
  const safeChannelPage = Math.min(channelPage, totalChannelPages);
  const paginatedChannels = useMemo(() => {
    const start = (safeChannelPage - 1) * CHANNELS_PER_PAGE;
    return filteredChannels.slice(start, start + CHANNELS_PER_PAGE);
  }, [filteredChannels, safeChannelPage]);

  const activeChannel = useMemo(() => {
    return (
      filteredChannels.find((c) => c.id === selectedChannelId) ||
      filteredChannels.find((c) => c.isHealthy) ||
      filteredChannels[0] ||
      mergedChannels[0]
    );
  }, [filteredChannels, selectedChannelId, mergedChannels]);

  const tvStageWrapperRef = useRef<HTMLDivElement | null>(null);
  const [tvFullscreen, setTvFullscreen] = useState(false);
  const [tvRotated90, setTvRotated90] = useState(false);
  const [tvFillMode, setTvFillMode] = useState<'contain' | 'cover'>('contain');
  const [forceProxyPlay, setForceProxyPlay] = useState(false);
  const [hlsEmbedFallbackId, setHlsEmbedFallbackId] = useState<string | null>(null);
  const [selectedBackupIdx, setSelectedBackupIdx] = useState<number>(0);

  const activeChannelLinks = useMemo(
    () => (activeChannel ? getChannelBackupLinks(activeChannel) : []),
    [activeChannel]
  );

  useEffect(() => {
    setSelectedBackupIdx(0);
    setHlsEmbedFallbackId(null);
    setStreamErrorId(null);
  }, [activeChannel?.id]);

  const activeStreamLink =
    activeChannelLinks[selectedBackupIdx] ||
    activeChannelLinks[0] || {
      label: 'الرابط الأساسي',
      url: activeChannel?.streamUrl || '',
      type: activeChannel?.streamType || 'hls',
    };

  const toggleTvFullscreen = async () => {
    if (!tvFullscreen) {
      setTvFullscreen(true);
      if (tvStageWrapperRef.current?.requestFullscreen) {
        await tvStageWrapperRef.current.requestFullscreen().catch(() => undefined);
      }
      try {
        const ori = screen.orientation as unknown as { lock?: (o: string) => Promise<void> };
        await ori?.lock?.('landscape');
      } catch {
        // software rotation available
      }
    } else {
      setTvFullscreen(false);
      setTvRotated90(false);
      if (document.fullscreenElement) {
        await document.exitFullscreen().catch(() => undefined);
      }
      try {
        const ori = screen.orientation as unknown as { unlock?: () => void };
        ori?.unlock?.();
      } catch {
        // ignore
      }
    }
  };

  const toggleTvPiP = async () => {
    const el = videoRef.current as (HTMLVideoElement & {
      requestPictureInPicture?: () => Promise<void>;
    }) | null;
    if (!el) return;
    try {
      if (document.pictureInPictureElement) {
        await document.exitPictureInPicture();
      } else if (typeof el.requestPictureInPicture === 'function') {
        await el.requestPictureInPicture();
      }
    } catch {
      // PiP not supported or blocked in current webview
    }
  };

  const cycleNextServer = () => {
    if (activeChannelLinks.length <= 1) {
      setForceProxyPlay((v) => !v);
      return;
    }
    const nextIdx = (selectedBackupIdx + 1) % activeChannelLinks.length;
    setStreamErrorId(null);
    setHlsEmbedFallbackId(null);
    setSelectedBackupIdx(nextIdx);
  };

  // Attach HLS.js directly when watching an HLS stream (auto-switches cleanly through backupLinks if stalled)
  useEffect(() => {
    if (sectionTab !== 'tv' || !activeChannel || !activeStreamLink.url) return;
    setHlsEmbedFallbackId(null);
    if (activeStreamLink.type === 'embed') {
      setStreamErrorId(null);
      return;
    }
    const videoEl = videoRef.current;
    if (!videoEl) return;

    setStreamErrorId(null);
    let hls: Hls | null = null;
    const primaryUrl = activeStreamLink.url;
    const isHttpInsecure = primaryUrl.startsWith('http://');
    const proxyOfPrimary = primaryUrl.startsWith('/api/media/hls-proxy')
      ? primaryUrl
      : `/api/media/hls-proxy?url=${encodeURIComponent(primaryUrl)}`;
    const candidates: string[] = [];
    if (forceProxyPlay || isHttpInsecure || primaryUrl.includes('cdn.omxx.net')) {
      candidates.push(proxyOfPrimary);
      if (!primaryUrl.startsWith('/api/media/hls-proxy') && !isHttpInsecure) {
        candidates.push(primaryUrl);
      }
    } else {
      candidates.push(primaryUrl);
      if (!primaryUrl.startsWith('/api/media/hls-proxy')) {
        candidates.push(proxyOfPrimary);
      }
    }
    for (const lnk of activeChannelLinks) {
      if (lnk.type !== 'hls') continue;
      const lnkUrl =
        lnk.url.startsWith('http://') && !lnk.url.startsWith('/api/media/hls-proxy')
          ? `/api/media/hls-proxy?url=${encodeURIComponent(lnk.url)}`
          : lnk.url;
      if (!candidates.includes(lnkUrl)) {
        candidates.push(lnkUrl);
      }
    }
    let stepIndex = 0;

    const triggerYoutubeOrErrorFallback = () => {
      const embedIdx = activeChannelLinks.findIndex((l) => l.type === 'embed');
      if (embedIdx >= 0) {
        setSelectedBackupIdx(embedIdx);
        setHlsEmbedFallbackId(activeChannel.id);
        setStreamErrorId(null);
      } else {
        setStreamErrorId(activeChannel.id);
      }
    };

    const attachUrl = (srcUrl: string) => {
      if (hls) {
        hls.destroy();
        hls = null;
      }
      if (videoEl.canPlayType('application/vnd.apple.mpegurl')) {
        videoEl.src = srcUrl;
        videoEl.play().catch(() => {
          // User tap may be needed
        });
      } else if (Hls.isSupported()) {
        hls = new Hls({
          enableWorker: true,
          lowLatencyMode: false,
          manifestLoadingTimeOut: 18000,
          manifestLoadingMaxRetry: 3,
          levelLoadingTimeOut: 18000,
          fragLoadingTimeOut: 20000,
          fragLoadingMaxRetry: 4,
          liveSyncDurationCount: 3,
          liveMaxLatencyDurationCount: 10,
          maxBufferLength: 30,
          backBufferLength: 30,
        });
        hls.loadSource(srcUrl);
        hls.attachMedia(videoEl);
        hls.on(Hls.Events.MANIFEST_PARSED, () => {
          videoEl.play().catch(() => {
            // ignore autoplay block
          });
        });
        hls.on(Hls.Events.ERROR, (_ev, data) => {
          if (data.fatal) {
            if (data.type === Hls.ErrorTypes.MEDIA_ERROR && hls) {
              try {
                hls.recoverMediaError();
                return;
              } catch {
                // fall through to next candidate
              }
            }
            stepIndex += 1;
            if (stepIndex < candidates.length) {
              attachUrl(candidates[stepIndex]);
            } else {
              triggerYoutubeOrErrorFallback();
            }
          }
        });
      } else {
        triggerYoutubeOrErrorFallback();
      }
    };

    attachUrl(candidates[0]);

    return () => {
      if (hls) hls.destroy();
    };
  }, [sectionTab, activeChannel, activeStreamLink.url, activeStreamLink.type, activeChannelLinks, forceProxyPlay]);

  const buildRadioCandidates = (station: RadioStationDto): string[] => {
    const rawList = [station.streamUrl, station.fallbackUrl].filter((u): u is string => Boolean(u && u.trim()));
    const list: string[] = [];
    for (const u of rawList) {
      list.push(u);
      if (!u.includes('.m3u8')) {
        list.push(`/api/radio/proxy?url=${encodeURIComponent(u)}`);
      }
    }
    return Array.from(new Set(list));
  };

  const playRadioStation = (station: RadioStationDto, candidateIdx = 0) => {
    setActiveStation(station);
    setRadioError(null);
    radioRetryStepRef.current = candidateIdx;
    const el = audioRef.current;
    if (!el) return;
    const candidates = buildRadioCandidates(station);
    const src = candidates[candidateIdx];
    if (!src) {
      setIsRadioPlaying(false);
      setRadioError('تعذر الاتصال ببث هذه المحطة حالياً؛ جرب تحديث الروابط اليومي أو اختيار محطة أخرى.');
      return;
    }
    el.src = src;
    const eff = getEffectiveVolume('media');
    el.volume = eff;
    el.muted = isRadioMuted || eff <= 0.001;
    el.play()
      .then(() => setIsRadioPlaying(true))
      .catch(() => {
        if (candidateIdx + 1 < candidates.length) {
          playRadioStation(station, candidateIdx + 1);
        } else {
          setIsRadioPlaying(false);
          setRadioError('تعذر الاتصال ببث هذه المحطة حالياً؛ جرب تحديث الروابط اليومي أو اختيار محطة قريبة.');
        }
      });
  };

  const toggleRadioPause = () => {
    const el = audioRef.current;
    if (!el || !activeStation) return;
    if (isRadioPlaying) {
      el.pause();
      setIsRadioPlaying(false);
    } else if (!el.src) {
      playRadioStation(activeStation, 0);
    } else {
      el.play()
        .then(() => setIsRadioPlaying(true))
        .catch(() => playRadioStation(activeStation, radioRetryStepRef.current + 1));
    }
  };

  useEffect(() => {
    if (sectionTab !== 'radio' || !activeStation) return;
    bindLockScreenMediaSession(
      {
        title: activeStation.name,
        artist: activeStation.region,
        album: 'إذاعات الراديو المباشرة',
      },
      {
        onPlay: () => {
          if (audioRef.current) {
            void audioRef.current.play().then(() => setIsRadioPlaying(true)).catch(() => {});
          }
        },
        onPause: () => {
          audioRef.current?.pause();
          setIsRadioPlaying(false);
        },
        onStop: () => {
          audioRef.current?.pause();
          setIsRadioPlaying(false);
          clearLockScreenMediaSession();
        },
      }
    );
  }, [sectionTab, activeStation, isRadioPlaying]);

  const filteredWorldCountries = useMemo(() => {
    const q = worldCountrySearch.trim().toLowerCase();
    if (!q) return worldCountries;
    return worldCountries.filter(
      (c) =>
        c.nameAr.toLowerCase().includes(q) ||
        c.code.toLowerCase().includes(q) ||
        c.regionAr.toLowerCase().includes(q)
    );
  }, [worldCountries, worldCountrySearch]);

  const filteredRadios = useMemo(() => {
    const q = radioQuery.trim().toLowerCase();
    if (radioFilter === 'world_country') {
      if (!q) return worldCountryStations;
      return worldCountryStations.filter(
        (st) => st.name.toLowerCase().includes(q) || st.region.toLowerCase().includes(q)
      );
    }
    return mergedRadioStations.filter((st) => {
      if (radioFilter !== 'all' && st.category !== radioFilter) return false;
      if (!matchCountryGroup(`${st.region} ${st.name}`, radioCountryGroup)) return false;
      if (!q) return true;
      return (
        st.name.toLowerCase().includes(q) ||
        st.region.toLowerCase().includes(q) ||
        (st.wilayaCode || '').includes(q)
      );
    });
  }, [mergedRadioStations, worldCountryStations, radioFilter, radioCountryGroup, radioQuery]);

  const renderCategoryIcon = (cat: Exclude<MediaChannelCategory, 'all'>) => {
    if (cat === 'documentary') return <Film className="w-4 h-4 text-amber-500" />;
    if (cat === 'algeria') return <Flag className="w-4 h-4 text-emerald-600" />;
    if (cat === 'news') return <Newspaper className="w-4 h-4 text-[var(--accent-primary)]" />;
    if (cat === 'sports') return <Trophy className="w-4 h-4 text-[var(--accent-gold)]" />;
    if (cat === 'kids') return <Baby className="w-4 h-4 text-[var(--accent-gold)]" />;
    return <Radio className="w-4 h-4 text-[var(--accent-primary)]" />;
  };

  return (
    <div className="space-y-6 pb-8 w-full max-w-full min-w-0 overflow-x-clip">
      {/* Shared radio audio element with multi-hop proxy recovery */}
      <audio
        ref={audioRef}
        onError={() => {
          if (!activeStation) return;
          const nextIdx = radioRetryStepRef.current + 1;
          const candidates = buildRadioCandidates(activeStation);
          if (nextIdx < candidates.length) {
            playRadioStation(activeStation, nextIdx);
          } else {
            setIsRadioPlaying(false);
            setRadioError('تعذر تشغيل بث هذه الإذاعة من المصدر الحالي — جرب إذاعة قريبة أو زر التحديث.');
          }
        }}
      />

      {/* Top Header + Dedicated Live TV or Radio Mode Switcher */}
      <section className="rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 sm:p-7 shadow-[var(--shadow-card)] space-y-5">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center gap-2 text-xs font-semibold text-[var(--accent-primary)]">
              {sectionTab === 'tv' ? <Tv className="w-4 h-4" /> : <Radio className="w-4 h-4" />}
              <span>
                {sectionTab === 'tv'
                  ? 'البث التلفزيوني واليوتيوب المباشر المحدث تلقائياً'
                  : 'المذياع الرقمي والراديو المباشر المحدث تلقائياً'}
              </span>
              <span className="px-2.5 py-0.5 rounded-full bg-emerald-500/15 text-emerald-700 text-[11px] font-bold">
                {formatSyncLabel(sectionTab === 'tv' ? channelsLastSynced : radioLastSynced)}
              </span>
            </div>
            <h2 className="text-xl sm:text-2xl font-bold text-[var(--text-primary)] font-arabic-serif">
              {sectionTab === 'tv'
                ? language === 'ar'
                  ? 'القنوات التلفزيونية المباشرة وقنوات يوتيوب الحية'
                  : 'Live TV & YouTube Live Broadcasts'
                : language === 'ar'
                  ? 'إذاعات الراديو المباشرة (الجزائر 69 ولاية والقرآن والعالم العربي)'
                  : 'Live Radio Stations (Algeria 69 Wilayas, Quran & Arab World)'}
            </h2>
            <p className="text-xs sm:text-sm text-[var(--text-secondary)] max-w-2xl leading-relaxed">
              {sectionTab === 'tv'
                ? 'تشغيل مباشر لقنوات الحرمين الشريفين، القنوات الإخبارية والوثائقية، القنوات الجزائرية، وبث يوتيوب المباشر على مدار الساعة.'
                : 'استمع مباشرة لإذاعات القرآن الكريم وإذاعات الجزائر الوطنية والولائية (69 ولاية) والإذاعات العربية عبر خادم بث محمي ومعزز.'}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              disabled={sectionTab === 'tv' ? channelsLoading : radioLoading}
              onClick={() => (sectionTab === 'tv' ? void fetchChannels(true) : void fetchRadioStations(true))}
              className="min-h-[42px] px-3.5 py-2 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface-alt)] text-[var(--text-primary)] text-xs font-bold inline-flex items-center gap-2 hover:border-[var(--accent-primary)] transition"
            >
              <RefreshCw className={`w-4 h-4 ${(sectionTab === 'tv' ? channelsLoading : radioLoading) ? 'animate-spin' : ''}`} />
              <span>تحديث وفحص البث الآن</span>
            </button>

            {onOpenDeveloperSpace && (
              <button
                type="button"
                onClick={onOpenDeveloperSpace}
                className="min-h-[42px] px-3.5 py-2 rounded-2xl border border-[var(--accent-primary)] bg-[var(--accent-soft)] text-[var(--accent-primary)] text-xs font-semibold inline-flex items-center gap-2 hover:bg-[var(--accent-primary)] hover:text-[var(--accent-contrast)] transition"
              >
                <Compass className="w-4 h-4" />
                <span>{isDeveloperMeetingLive ? 'البث مع المطور جارٍ' : 'فضاء المطور والدردشة'}</span>
              </button>
            )}
          </div>
        </div>

        {isDeveloperMeetingLive && (
          <div className="rounded-2xl border border-[var(--accent-gold)]/40 bg-[var(--gold-soft)] p-4 flex flex-wrap items-center justify-between gap-3">
            <div>
              <div className="text-xs font-bold text-[var(--accent-gold)]">مجلس مباشر مفتوح الآن</div>
              <div className="text-sm font-bold text-[var(--text-primary)]">
                {livePlatformMeetingTitle || 'لقاء المطور بالمشتركين'}
              </div>
              {livePlatformMeetingUrl && (
                <div className="text-[11px] text-[var(--text-secondary)]">{livePlatformMeetingUrl}</div>
              )}
            </div>
            {onOpenDeveloperSpace && (
              <button
                type="button"
                onClick={onOpenDeveloperSpace}
                className="min-h-[40px] px-4 py-2 rounded-xl bg-[var(--accent-primary)] text-[var(--accent-contrast)] text-xs font-bold"
              >
                دخول قاعة اللقاء المباشر
              </button>
            )}
          </div>
        )}

        {/* TV vs Radio Mode Tabs (Shown only if not locked to dedicated tool) */}
        {!lockMode && (
          <div className="grid grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => setSectionTab('tv')}
              className="min-h-[48px] px-4 py-3 rounded-2xl text-xs sm:text-sm font-bold flex items-center justify-center gap-2 transition"
              style={{
                backgroundColor: sectionTab === 'tv' ? 'var(--accent-primary)' : 'var(--bg-surface-alt)',
                color: sectionTab === 'tv' ? 'var(--accent-contrast)' : 'var(--text-secondary)',
                border: '1px solid var(--border-subtle)',
              }}
            >
              <Tv className="w-4 h-4" />
              <span>البث التلفزيوني ({formatDigits(mergedChannels.length)} قناة)</span>
            </button>
            <button
              type="button"
              onClick={() => setSectionTab('radio')}
              className="min-h-[48px] px-4 py-3 rounded-2xl text-xs sm:text-sm font-bold flex items-center justify-center gap-2 transition"
              style={{
                backgroundColor: sectionTab === 'radio' ? 'var(--accent-primary)' : 'var(--bg-surface-alt)',
                color: sectionTab === 'radio' ? 'var(--accent-contrast)' : 'var(--text-secondary)',
                border: '1px solid var(--border-subtle)',
              }}
            >
              <Radio className="w-4 h-4" />
              <span>راديو الجزائر والوطن العربي ({formatDigits(mergedRadioStations.length || 105)})</span>
            </button>
          </div>
        )}
      </section>

      {/* SECTION 1: DIRECT IN-APP LIVE TV */}
      {sectionTab === 'tv' && activeChannel && (
        <>
          <section className="rounded-2xl border border-[var(--accent-gold)]/45 bg-[var(--bg-surface)] p-4 shadow-[var(--shadow-card)] space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-2 text-xs sm:text-sm font-bold text-[var(--text-primary)]">
                  <Upload className="w-4 h-4 text-[var(--accent-gold)]" />
                  <span>إضافة رابط / قائمة M3U (تنظيم تلقائي للقنوات والراديو والدول)</span>
                  {customM3uChannels.length > 0 && (
                    <span className="px-2 py-0.5 rounded-full bg-[var(--gold-soft)] text-[var(--accent-gold)] text-[11px] font-bold">
                      {formatDigits(customM3uChannels.length)} تلفاز
                    </span>
                  )}
                  {customM3uRadios.length > 0 && (
                    <span className="px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-700 text-[11px] font-bold">
                      {formatDigits(customM3uRadios.length)} راديو
                    </span>
                  )}
                </div>
                <button
                  type="button"
                  onClick={() => setM3uPanelOpen((v) => !v)}
                  className="min-h-[38px] px-3.5 rounded-xl bg-[var(--accent-primary)] text-[var(--accent-contrast)] text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>{m3uPanelOpen ? 'إغلاق لوحة الإضافة' : 'إضافة رابط / M3U'}</span>
                </button>
              </div>

              {m3uPanelOpen && (
                <div className="space-y-3 pt-2 border-t border-[var(--border-subtle)]">
                  <div className="flex flex-wrap gap-2">
                    {[
                      { id: 'single' as const, label: 'رابط قناة مباشرة' },
                      { id: 'paste' as const, label: 'لصق نص #EXTM3U' },
                      { id: 'url' as const, label: 'استيراد من رابط .m3u' },
                    ].map((tab) => (
                      <button
                        key={tab.id}
                        type="button"
                        onClick={() => {
                          setM3uMode(tab.id);
                          setM3uFeedback(null);
                        }}
                        className={`min-h-[36px] px-3 rounded-xl text-xs font-bold border transition ${
                          m3uMode === tab.id
                            ? 'bg-[var(--accent-gold)] text-white border-[var(--accent-gold)]'
                            : 'bg-[var(--bg-surface-alt)] text-[var(--text-secondary)] border-[var(--border-subtle)]'
                        }`}
                      >
                        {tab.label}
                      </button>
                    ))}
                  </div>

                  {m3uMode === 'single' && (
                    <div className="grid grid-cols-1 sm:grid-cols-12 gap-2.5">
                      <input
                        type="text"
                        value={singleName}
                        onChange={(e) => setSingleName(e.target.value)}
                        placeholder="اسم القناة (مثال: الجزائرية الأولى HD)"
                        className="sm:col-span-4 min-h-[42px] px-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-alt)] text-xs text-[var(--text-primary)]"
                      />
                      <input
                        type="url"
                        dir="ltr"
                        value={singleUrl}
                        onChange={(e) => setSingleUrl(e.target.value)}
                        placeholder="https://.../index.m3u8 أو رابط يوتيوب"
                        className="sm:col-span-5 min-h-[42px] px-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-alt)] text-xs text-[var(--text-primary)]"
                      />
                      <select
                        value={singleCategory}
                        onChange={(e) => setSingleCategory(e.target.value as Exclude<MediaChannelCategory, 'all'>)}
                        className="sm:col-span-3 min-h-[42px] px-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-alt)] text-xs text-[var(--text-primary)]"
                      >
                        <option value="algeria">الجزائرية</option>
                        <option value="sports">الرياضية</option>
                        <option value="news">الإخبارية</option>
                        <option value="islamic">الإسلامية</option>
                        <option value="documentary">الوثائقية</option>
                        <option value="kids">الأطفال</option>
                      </select>
                      <button
                        type="button"
                        onClick={handleAddSingleChannel}
                        className="sm:col-span-12 min-h-[42px] rounded-xl bg-emerald-600 text-white text-xs font-bold hover:bg-emerald-700 transition"
                      >
                        إضافة القناة وتشغيلها فوراً
                      </button>
                    </div>
                  )}

                  {m3uMode === 'paste' && (
                    <div className="space-y-2.5">
                      <textarea
                        rows={5}
                        dir="ltr"
                        value={m3uPasteText}
                        onChange={(e) => setM3uPasteText(e.target.value)}
                        placeholder={`#EXTM3U\n#EXTINF:-1 group-title="الجزائر",ENTV TV1\nhttp://example.com/live/index.m3u8`}
                        className="w-full p-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-alt)] text-xs font-mono text-[var(--text-primary)]"
                      />
                      <button
                        type="button"
                        onClick={handleImportPastedM3u}
                        className="w-full min-h-[42px] rounded-xl bg-emerald-600 text-white text-xs font-bold hover:bg-emerald-700 transition"
                      >
                        تحليل واستيراد قنوات M3U الآن
                      </button>
                    </div>
                  )}

                  {m3uMode === 'url' && (
                    <div className="flex flex-col sm:flex-row gap-2.5">
                      <input
                        type="url"
                        dir="ltr"
                        value={m3uRemoteUrl}
                        onChange={(e) => setM3uRemoteUrl(e.target.value)}
                        placeholder="https://example.com/playlist.m3u"
                        className="flex-1 min-h-[42px] px-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-alt)] text-xs text-[var(--text-primary)]"
                      />
                      <button
                        type="button"
                        disabled={m3uBusy}
                        onClick={() => void handleFetchRemoteM3u()}
                        className="min-h-[42px] px-5 rounded-xl bg-emerald-600 text-white text-xs font-bold hover:bg-emerald-700 disabled:opacity-60 transition whitespace-nowrap"
                      >
                        {m3uBusy ? 'جاري الجلب...' : 'جلب واستيراد القائمة'}
                      </button>
                    </div>
                  )}

                  {m3uFeedback && (
                    <div
                      className={`px-3 py-2 rounded-xl text-xs font-bold ${
                        m3uFeedback.kind === 'ok'
                          ? 'bg-emerald-500/15 text-emerald-700'
                          : 'bg-rose-500/15 text-rose-700'
                      }`}
                    >
                      {m3uFeedback.text}
                    </div>
                  )}

                  {customM3uChannels.length > 0 && (
                    <div className="space-y-2 pt-2 border-t border-[var(--border-subtle)]">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="text-[11px] font-bold text-[var(--text-secondary)]">
                          قنوات التلفاز المستوردة والمنظمة حسب البلد ({formatDigits(customM3uChannels.length)}):
                        </div>
                        <button
                          type="button"
                          onClick={() => persistCustomM3u([])}
                          className="text-[10px] font-bold text-rose-600 hover:underline cursor-pointer"
                        >
                          مسح الكل
                        </button>
                      </div>

                      {m3uCountryCounts.length > 1 && (
                        <div className="flex flex-wrap gap-1.5">
                          <button
                            type="button"
                            onClick={() => setM3uCountryFilter('all')}
                            className="px-2.5 py-1 rounded-lg text-[10px] font-bold border cursor-pointer"
                            style={{
                              backgroundColor: m3uCountryFilter === 'all' ? 'var(--accent-primary)' : 'var(--bg-surface-alt)',
                              color: m3uCountryFilter === 'all' ? 'var(--accent-contrast)' : 'var(--text-secondary)',
                              borderColor: 'var(--border-subtle)',
                            }}
                          >
                            الكل ({formatDigits(customM3uChannels.length)})
                          </button>
                          {m3uCountryCounts.map(([country, cnt]) => (
                            <button
                              key={country}
                              type="button"
                              onClick={() => setM3uCountryFilter(country)}
                              className="px-2.5 py-1 rounded-lg text-[10px] font-bold border cursor-pointer"
                              style={{
                                backgroundColor: m3uCountryFilter === country ? 'var(--accent-gold)' : 'var(--bg-surface-alt)',
                                color: m3uCountryFilter === country ? '#FFFFFF' : 'var(--text-secondary)',
                                borderColor: 'var(--border-subtle)',
                              }}
                            >
                              {country} ({formatDigits(cnt)})
                            </button>
                          ))}
                        </div>
                      )}

                      <div className="space-y-1.5 max-h-48 overflow-y-auto">
                        {customM3uChannels
                          .filter((ch) => m3uCountryFilter === 'all' || (ch.country || 'دولية / عامة') === m3uCountryFilter)
                          .map((ch) => (
                            <div
                              key={ch.id}
                              className="flex items-center justify-between gap-2 px-3 py-2 rounded-xl bg-[var(--bg-surface-alt)] text-xs"
                            >
                              <button
                                type="button"
                                onClick={() => setSelectedChannelId(ch.id)}
                                className="text-start font-bold text-[var(--text-primary)] truncate flex-1 flex items-center gap-2 cursor-pointer"
                              >
                                <span className="truncate">{ch.name}</span>
                                <span className="text-[10px] px-1.5 py-0.5 rounded bg-[var(--accent-soft)] text-[var(--accent-primary)] shrink-0">
                                  {ch.country || 'عامة'}
                                </span>
                              </button>
                              <button
                                type="button"
                                onClick={() => handleRemoveCustomM3u(ch.id)}
                                aria-label="حذف القناة"
                                className="p-1.5 rounded-lg text-rose-600 hover:bg-rose-500/10 cursor-pointer"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          ))}
                      </div>
                    </div>
                  )}

                  {customM3uRadios.length > 0 && (
                    <div className="space-y-2 pt-2 border-t border-[var(--border-subtle)]">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="text-[11px] font-bold text-emerald-700">
                          محطات الراديو المفصولة تلقائياً ({formatDigits(customM3uRadios.length)}):
                        </div>
                        <button
                          type="button"
                          onClick={() => setSectionTab('radio')}
                          className="text-[10px] font-extrabold text-[var(--accent-primary)] hover:underline cursor-pointer"
                        >
                          فتح تبويب الراديو ↗
                        </button>
                      </div>
                      <div className="space-y-1.5 max-h-36 overflow-y-auto">
                        {customM3uRadios.map((rad) => (
                          <div
                            key={rad.id}
                            className="flex items-center justify-between gap-2 px-3 py-1.5 rounded-xl bg-emerald-500/10 text-xs"
                          >
                            <button
                              type="button"
                              onClick={() => {
                                setActiveStation(rad);
                                setSectionTab('radio');
                              }}
                              className="text-start font-bold text-[var(--text-primary)] truncate flex-1 flex items-center gap-2 cursor-pointer"
                            >
                              <span className="truncate">{rad.name}</span>
                              <span className="text-[10px] px-1.5 py-0.5 rounded bg-emerald-500/20 text-emerald-800 shrink-0">
                                {rad.region}
                              </span>
                            </button>
                            <button
                              type="button"
                              onClick={() => handleRemoveCustomM3uRadio(rad.id)}
                              aria-label="حذف الإذاعة"
                              className="p-1 rounded-lg text-rose-600 hover:bg-rose-500/10 cursor-pointer"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}
            </section>

          <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-center">
            <div className="md:col-span-4 relative">
              <Search className="w-4 h-4 text-[var(--text-muted)] absolute top-1/2 -translate-y-1/2 start-3.5 pointer-events-none" />
              <input
                type="text"
                value={tvQuery}
                onChange={(e) => setTvQuery(e.target.value)}
                placeholder="ابحث عن قناة (مثل: وثائقية، الجزيرة، الجزائر)..."
                className="w-full min-h-[44px] ps-10 pe-4 py-2 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)]"
              />
            </div>
            <div className="md:col-span-8 flex flex-wrap items-center gap-2">
              {categories.map((cat) => {
                const active = category === cat.id;
                return (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => setCategory(cat.id)}
                    className={`min-h-[40px] px-3.5 py-1.5 rounded-xl text-xs font-bold border transition whitespace-nowrap ${
                      active
                        ? 'bg-[var(--accent-primary)] text-[var(--accent-contrast)] border-[var(--accent-primary)]'
                        : 'bg-[var(--bg-surface)] text-[var(--text-secondary)] border-[var(--border-subtle)] hover:text-[var(--text-primary)]'
                    }`}
                  >
                    {cat.label}
                  </button>
                );
              })}
              <button
                type="button"
                onClick={() => setHealthyOnly((v) => !v)}
                className={`min-h-[40px] px-3 py-1.5 rounded-xl text-xs font-bold border transition whitespace-nowrap ${
                  healthyOnly
                    ? 'bg-emerald-600 text-white border-emerald-600'
                    : 'bg-[var(--bg-surface)] text-emerald-700 border-[var(--border-subtle)]'
                }`}
              >
                {healthyOnly ? 'المتصلة الآن فقط ✓' : 'إظهار المتصلة فقط'}
              </button>
            </div>
          </div>

          {/* Country / Region Grouping Bar for TV */}
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-[11px] font-bold text-[var(--text-secondary)] inline-flex items-center gap-1 me-1">
              <Globe className="w-3.5 h-3.5 text-[var(--accent-primary)]" />
              <span>تصنيف الدول:</span>
            </span>
            {COUNTRY_GROUP_OPTIONS.map((grp) => (
              <button
                key={grp.id}
                type="button"
                onClick={() => setCountryGroup(grp.id)}
                className={`min-h-[32px] px-3 rounded-xl text-[11px] font-bold border cursor-pointer transition ${
                  countryGroup === grp.id
                    ? 'bg-[var(--accent-gold)] text-white border-[var(--accent-gold)]'
                    : 'bg-[var(--bg-surface)] text-[var(--text-secondary)] border-[var(--border-subtle)]'
                }`}
              >
                {grp.label}
              </button>
            ))}
          </div>

          {/* Direct Embedded HLS / YouTube Live Player Stage — Clean Unobstructed Video */}
          <div className="rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] overflow-hidden shadow-[var(--shadow-card)]">
            {activeStreamLink.type === 'embed' || hlsEmbedFallbackId === activeChannel.id ? (
              <YouTubeEmbedPlayer
                key={`${activeChannel.id}-${selectedBackupIdx}-${activeStreamLink.url}`}
                embedUrl={
                  activeStreamLink.type === 'embed'
                    ? activeStreamLink.url
                    : activeChannel.fallbackUrl?.includes('youtube.com/embed') ||
                        activeChannel.fallbackUrl?.startsWith('yt-resolve://')
                      ? activeChannel.fallbackUrl
                      : `yt-resolve://${encodeURIComponent(`${activeChannel.name} بث مباشر`)}`
                }
                title={activeChannel.name}
                searchFallbackQuery={`${activeChannel.name} بث مباشر`}
                preferLive
                autoplay
              />
            ) : tvFullscreen ? (
              <>
                <div className="aspect-video w-full bg-slate-950 flex items-center justify-center text-xs text-slate-400">
                  جاري العرض بملء الشاشة...
                </div>
                {createPortal(
                  <div
                    ref={tvStageWrapperRef}
                    className="fixed inset-0 z-[9999] bg-black flex items-center justify-center overflow-hidden touch-none"
                    style={{ width: '100dvw', height: '100dvh' }}
                  >
                    <div
                      className="flex items-center justify-center bg-black relative overflow-hidden transition-transform duration-300"
                      style={
                        tvRotated90
                          ? {
                              width: '100dvh',
                              height: '100dvw',
                              transform: 'rotate(90deg)',
                              transformOrigin: 'center center',
                              flexShrink: 0,
                            }
                          : { width: '100%', height: '100%' }
                      }
                    >
                      <video
                        ref={videoRef}
                        controls
                        autoPlay
                        playsInline
                        className={`w-full h-full bg-black ${tvFillMode === 'cover' ? 'object-cover' : 'object-contain'}`}
                      />
                      {/* Floating edge controls inside rotated coordinate space */}
                      <div className="absolute top-3 left-3 right-3 z-40 flex items-center justify-between gap-2 pointer-events-none">
                        <div className="flex items-center gap-2 pointer-events-auto">
                          <button
                            type="button"
                            onClick={() => void toggleTvFullscreen()}
                            className="min-h-[38px] px-3 rounded-full bg-black/70 hover:bg-black/85 backdrop-blur-md text-white border border-white/20 text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
                          >
                            <Minimize2 className="w-3.5 h-3.5" />
                            <span>خروج</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => setTvRotated90((v) => !v)}
                            className="min-h-[38px] px-3 rounded-full bg-black/70 hover:bg-black/85 backdrop-blur-md text-white border border-white/20 text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
                          >
                            <RotateCw className="w-3.5 h-3.5" />
                            <span>{tvRotated90 ? 'عمودي' : 'عرضي'}</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => setTvFillMode((m) => (m === 'contain' ? 'cover' : 'contain'))}
                            className="min-h-[38px] px-3 rounded-full bg-black/70 hover:bg-black/85 backdrop-blur-md text-white border border-white/20 text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
                          >
                            <Maximize2 className="w-3.5 h-3.5" />
                            <span>{tvFillMode === 'cover' ? 'أصلي' : 'ملء الشاشة'}</span>
                          </button>
                        </div>
                        <span className="px-3 py-1 rounded-full bg-black/60 text-white/90 text-[11px] font-bold backdrop-blur-md border border-white/15 truncate max-w-[42%]">
                          {activeChannel.name}
                        </span>
                      </div>
                    </div>
                  </div>,
                  document.body
                )}
              </>
            ) : (
              <div
                ref={tvStageWrapperRef}
                className="relative w-full bg-slate-950"
              >
                <div className="relative bg-slate-950 aspect-video w-full flex items-center justify-center overflow-hidden">
                  <video
                    ref={videoRef}
                    controls
                    autoPlay
                    playsInline
                    className="w-full h-full bg-black object-contain"
                  />

                  {streamErrorId === activeChannel.id && (
                    <div className="absolute inset-0 z-30 bg-slate-950/92 text-white p-6 flex flex-col items-center justify-center text-center gap-3">
                      <Tv className="w-10 h-10 text-sky-400" />
                      <div className="text-sm sm:text-base font-bold">{activeChannel.name}</div>
                      <p className="text-xs text-slate-300 max-w-md leading-relaxed">
                        تعذر التقاط الرابط الحالي؛ جرب اختيار أحد الروابط البديلة أو تحديث القائمة اليومي.
                      </p>
                      <div className="flex flex-wrap items-center justify-center gap-2">
                        <button
                          type="button"
                          onClick={() => {
                            setStreamErrorId(null);
                            setHlsEmbedFallbackId(activeChannel.id);
                          }}
                          className="min-h-[40px] px-4 py-2 rounded-xl bg-emerald-600 text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
                        >
                          <Play className="w-3.5 h-3.5" />
                          <span>فتح عبر البث المباشر يوتيوب</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setStreamErrorId(null);
                            setForceProxyPlay((v) => !v);
                          }}
                          className="min-h-[40px] px-4 py-2 rounded-xl bg-sky-600 text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
                        >
                          <RefreshCw className="w-3.5 h-3.5" />
                          <span>البروكسي المدمج</span>
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            )}

            <div className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="space-y-1 min-w-0">
                <div className="flex items-center gap-2 text-xs font-bold text-[var(--accent-primary)]">
                  <span>{activeChannel.country}</span>
                  <span
                    className={`px-2 py-0.5 rounded-full text-[10px] font-bold inline-flex items-center gap-1 ${
                      streamErrorId === activeChannel.id
                        ? 'bg-rose-500/15 text-rose-600'
                        : activeChannel.isHealthy
                          ? 'bg-emerald-500/15 text-emerald-700'
                          : 'bg-amber-500/15 text-amber-700'
                    }`}
                  >
                    <span
                      className={`w-1.5 h-1.5 rounded-full ${
                        streamErrorId === activeChannel.id
                          ? 'bg-rose-500'
                          : 'bg-emerald-500 animate-pulse'
                      }`}
                    />
                    {streamErrorId === activeChannel.id
                      ? 'المصدر متوقف — جرّب السيرفر البديل'
                      : `مباشر · ${activeStreamLink.label}`}
                  </span>
                </div>
                <h3 className="text-base sm:text-lg font-bold text-[var(--text-primary)] font-arabic-serif">
                  {activeChannel.name}
                </h3>
              </div>
              <div className="flex flex-wrap items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={cycleNextServer}
                  className="min-h-[38px] px-3 rounded-xl border border-[var(--accent-primary)]/40 bg-[var(--accent-soft)] text-[var(--accent-primary)] text-xs font-extrabold inline-flex items-center gap-1 cursor-pointer"
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                  <span>تبديل السيرفر / الجودة</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    cycleNextServer();
                    void fetchChannels(true);
                  }}
                  disabled={channelsLoading}
                  className="min-h-[38px] px-3 rounded-xl border border-emerald-500/40 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 text-xs font-extrabold inline-flex items-center gap-1 cursor-pointer disabled:opacity-60"
                  title="تحديث قائمة القنوات والبحث عن السيرفر المتاح تلقائياً"
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${channelsLoading ? 'animate-spin' : ''}`} />
                  <span>البحث عن سيرفر متاح وتحديث</span>
                </button>
                {activeStreamLink.type === 'hls' && hlsEmbedFallbackId !== activeChannel.id && (
                  <>
                    <button
                      type="button"
                      onClick={() => void toggleTvFullscreen()}
                      className="min-h-[38px] px-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-alt)] text-xs font-bold inline-flex items-center gap-1 cursor-pointer"
                    >
                      {tvFullscreen ? <Minimize2 className="w-3.5 h-3.5" /> : <Maximize2 className="w-3.5 h-3.5" />}
                      <span>{tvFullscreen ? 'تصغير' : 'تكبير'}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => void toggleTvPiP()}
                      className="min-h-[38px] px-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-alt)] text-xs font-bold inline-flex items-center gap-1 cursor-pointer"
                    >
                      <Tv className="w-3.5 h-3.5" />
                      <span>PiP</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        if (!tvFullscreen) {
                          setTvFullscreen(true);
                          setTvRotated90(true);
                        } else {
                          setTvRotated90((v) => !v);
                        }
                      }}
                      className="min-h-[38px] px-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-alt)] text-xs font-bold inline-flex items-center gap-1 cursor-pointer"
                    >
                      <RotateCw className="w-3.5 h-3.5" />
                      <span>تدوير</span>
                    </button>
                  </>
                )}
                <a
                  href={activeChannel.officialUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="min-h-[38px] px-3.5 py-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-alt)] text-xs font-bold text-[var(--text-primary)] inline-flex items-center gap-1.5 shrink-0"
                >
                  <ExternalLink className="w-3.5 h-3.5" />
                  <span>المصدر</span>
                </a>
              </div>
            </div>

            {/* Interactive Multi-Link Backup Switcher Bar */}
            {activeChannelLinks.length > 0 && (
              <div
                className="px-4 sm:px-5 py-3 border-t flex flex-wrap items-center gap-2"
                style={{
                  borderColor: 'var(--border-subtle)',
                  backgroundColor: 'var(--bg-surface-alt)',
                }}
              >
                <span className="text-[11px] font-extrabold shrink-0" style={{ color: 'var(--text-secondary)' }}>
                  روابط التشغيل البديلة ({formatDigits(activeChannelLinks.length)}):
                </span>
                {activeChannelLinks.map((lnk, idx) => {
                  const isCurrent =
                    idx === selectedBackupIdx &&
                    !(hlsEmbedFallbackId === activeChannel.id && lnk.type === 'hls');
                  return (
                    <button
                      key={`${lnk.label}-${idx}`}
                      type="button"
                      onClick={() => {
                        setHlsEmbedFallbackId(null);
                        setStreamErrorId(null);
                        setSelectedBackupIdx(idx);
                      }}
                      className="min-h-[32px] px-3 py-1 rounded-xl text-[11px] font-bold transition-all cursor-pointer"
                      style={{
                        backgroundColor: isCurrent ? 'var(--accent-primary)' : 'var(--bg-surface)',
                        color: isCurrent ? 'var(--accent-contrast)' : 'var(--text-primary)',
                        border: `1px solid ${isCurrent ? 'var(--accent-primary)' : 'var(--border-subtle)'}`,
                      }}
                    >
                      {lnk.label}
                    </button>
                  );
                })}
              </div>
            )}

            {/* Live Breaking News Broadcast Ticker directly inside TV Stage */}
            {tickerHeadlines.length > 0 && (
              <div
                className="px-4 py-2 flex items-center gap-3 text-white border-t border-white/10 overflow-hidden"
                style={{ background: 'linear-gradient(90deg, #991B1B 0%, #B91C1C 60%, #7F1D1D 100%)' }}
              >
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-white text-red-700 text-[10px] font-black shrink-0 animate-pulse">
                  <Zap className="w-3 h-3 animate-bounce" />
                  <span>شريط الأخبار</span>
                </span>
                <div dir="ltr" className="flex-1 overflow-hidden whitespace-nowrap">
                  <div
                    className="inline-flex w-max items-center gap-8 text-xs font-bold animate-ticker-rtl"
                    style={{ animationDuration: '44s' }}
                  >
                    {[...tickerHeadlines, ...tickerHeadlines].map((hl, i) => (
                      <span key={`${hl.id}-${i}`} dir="rtl" className="inline-flex items-center gap-1.5 shrink-0">
                        <span className="text-amber-300">[{hl.source}]</span>
                        <span>{hl.title}</span>
                        <span className="text-red-200/70">•</span>
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Channel Cards Grid (Paginated 24 per page for snappy 300+ channel browsing) */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5 items-stretch">
            {paginatedChannels.map((ch) => {
              const isSelected = activeChannel.id === ch.id;
              const linksCount = getChannelBackupLinks(ch).length;
              return (
                <button
                  key={ch.id}
                  type="button"
                  onClick={() => setSelectedChannelId(ch.id)}
                  className={`text-start rounded-2xl border p-4 flex flex-col justify-between gap-3 transition ${
                    isSelected
                      ? 'bg-[var(--accent-soft)] border-[var(--accent-primary)] shadow-sm'
                      : 'bg-[var(--bg-surface)] border-[var(--border-subtle)] hover:border-[var(--accent-primary)]/40'
                  }`}
                >
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[11px] font-bold text-[var(--accent-primary)] flex items-center gap-1.5">
                        <span className={`w-2 h-2 rounded-full ${ch.isHealthy ? 'bg-emerald-500' : 'bg-amber-500'}`} />
                        {ch.country}
                      </span>
                      {renderCategoryIcon(ch.category)}
                    </div>
                    <h4 className="font-bold text-sm text-[var(--text-primary)]">{ch.name}</h4>
                  </div>
                  <div className="flex items-center justify-between gap-2 pt-2 border-t border-[var(--border-subtle)] text-xs font-bold text-[var(--accent-primary)]">
                    <span className="inline-flex items-center gap-1.5">
                      <Play className="w-3.5 h-3.5" />
                      {isSelected ? 'قيد التشغيل في الشاشة' : 'تشغيل البث المباشر'}
                    </span>
                    <span className="px-2 py-0.5 rounded-lg bg-[var(--bg-surface-alt)] text-[10px] font-bold text-[var(--text-secondary)]">
                      {formatDigits(linksCount)} روابط
                    </span>
                  </div>
                </button>
              );
            })}
          </div>

          {totalChannelPages > 1 && (
            <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
              <span className="text-xs font-bold" style={{ color: 'var(--text-muted)' }}>
                صفحة {formatDigits(safeChannelPage)} من {formatDigits(totalChannelPages)} · إجمالي النتائج: {formatDigits(filteredChannels.length)} قناة
              </span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={safeChannelPage <= 1}
                  onClick={() => setChannelPage((p) => Math.max(1, p - 1))}
                  className="min-h-[38px] px-4 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-xs font-bold disabled:opacity-40 cursor-pointer"
                >
                  السابق
                </button>
                <button
                  type="button"
                  disabled={safeChannelPage >= totalChannelPages}
                  onClick={() => setChannelPage((p) => Math.min(totalChannelPages, p + 1))}
                  className="min-h-[38px] px-4 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-xs font-bold disabled:opacity-40 cursor-pointer"
                >
                  التالي
                </button>
              </div>
            </div>
          )}
        </>
      )}

      {/* SECTION 2: LIVE RADIO TUNER (58 WILAYAS + NATIONAL + WORLD) */}
      {sectionTab === 'radio' && (
        <div className="space-y-5">
          {/* Active Tuner Bar */}
          <div className="rounded-3xl border border-[var(--border-subtle)] bg-gradient-to-br from-[#0e3f73] via-[#135396] to-[#0a2d54] text-white p-5 sm:p-6 shadow-[var(--shadow-card)] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-1">
              <div className="text-xs text-sky-200 font-semibold">
                {activeStation ? `${activeStation.region} · ${activeStation.frequency || 'بث رقمي مباشر'}` : 'المذياع الرقمي اليومي'}
              </div>
              <h3 className="text-lg sm:text-xl font-bold font-arabic-serif">
                {activeStation ? activeStation.name : 'اختر محطة إذاعية للاستماع الفوري'}
              </h3>
              {radioError && <div className="text-xs text-amber-300">{radioError}</div>}
            </div>
            <div className="flex flex-wrap items-center gap-2.5 shrink-0">
              <button
                type="button"
                onClick={toggleRadioPause}
                disabled={!activeStation}
                className="min-h-[44px] px-5 py-2.5 rounded-2xl bg-white text-[#0e3f73] text-xs sm:text-sm font-bold inline-flex items-center gap-2 disabled:opacity-50"
              >
                {isRadioPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
                <span>{isRadioPlaying ? 'إيقاف البث' : 'تشغيل المحطة'}</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  const next = !isRadioMuted;
                  setIsRadioMuted(next);
                  if (audioRef.current) audioRef.current.muted = next || getEffectiveVolume('media') <= 0.001;
                }}
                aria-label="كتم الصوت"
                className="w-11 h-11 rounded-2xl bg-white/15 hover:bg-white/25 flex items-center justify-center text-white"
              >
                {isRadioMuted || volumeState.isMuted || volumeState.mediaVolume === 0 ? (
                  <VolumeX className="w-5 h-5" />
                ) : (
                  <Volume2 className="w-5 h-5" />
                )}
              </button>
              <div className="flex items-center gap-2 bg-white/10 px-3 py-2 rounded-2xl">
                <input
                  type="range"
                  min={0}
                  max={100}
                  step={5}
                  value={volumeState.mediaVolume}
                  onChange={(e) =>
                    updateAudioVolumeSettings({
                      mediaVolume: Number(e.target.value),
                      isMuted: false,
                    })
                  }
                  aria-label="مستوى صوت الراديو والبث"
                  className="w-24 accent-sky-300 cursor-pointer"
                />
                <span className="text-[11px] font-bold tabular-nums text-sky-100 w-9 text-center">
                  {formatDigits(volumeState.mediaVolume)}%
                </span>
              </div>
            </div>
          </div>

          {/* Search & Category Filters */}
          <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-center">
            <div className="md:col-span-4 relative">
              <Search className="w-4 h-4 text-[var(--text-muted)] absolute top-1/2 -translate-y-1/2 start-3.5 pointer-events-none" />
              <input
                type="text"
                value={radioQuery}
                onChange={(e) => setRadioQuery(e.target.value)}
                placeholder="ابحث باسم الولاية أو الرقم (مثل: 12 تبسة)..."
                className="w-full min-h-[44px] ps-10 pe-4 py-2 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)]"
              />
            </div>
            <div className="md:col-span-8 flex flex-wrap gap-2">
              {[
                { id: 'wilaya_dz', label: 'الولايات الـ 69 (الجزائر)' },
                { id: 'national_dz', label: 'الوطنية الجزائرية' },
                { id: 'quran', label: 'إذاعات القرآن الكريم' },
                { id: 'arab_world', label: 'الوطن العربي والعالم' },
                { id: 'world_country', label: `دول العالم (${formatDigits(worldCountries.length || 145)})` },
                { id: 'all', label: 'الكل' },
              ].map((tab) => {
                const active = radioFilter === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => {
                      setRadioFilter(tab.id as typeof radioFilter);
                      if (tab.id === 'world_country' && !selectedWorldCountryCode) {
                        void loadWorldCountryRadio('SA');
                      }
                    }}
                    className={`min-h-[40px] px-3.5 py-1.5 rounded-xl text-xs font-bold border transition ${
                      active
                        ? 'bg-[var(--accent-primary)] text-[var(--accent-contrast)] border-[var(--accent-primary)]'
                        : 'bg-[var(--bg-surface)] text-[var(--text-secondary)] border-[var(--border-subtle)]'
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Worldwide Countries Radio Browser */}
          <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3.5 sm:p-4 space-y-3">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
              <div className="flex items-center gap-2 text-xs font-extrabold text-[var(--text-primary)]">
                <Globe className="w-4 h-4 text-[var(--accent-primary)] shrink-0" />
                <span>استكشاف إذاعات جميع دول العالم ({formatDigits(worldCountries.length || 145)} دولة):</span>
              </div>
              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 w-full sm:w-auto">
                <input
                  type="search"
                  value={worldCountrySearch}
                  onChange={(e) => setWorldCountrySearch(e.target.value)}
                  placeholder="ابحث عن دولة (مثال: تركيا، فرنسا، سوريا)..."
                  className="min-h-[36px] px-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-alt)] text-xs text-[var(--text-primary)] w-full sm:w-52"
                />
                <select
                  value={selectedWorldCountryCode}
                  onChange={(e) => void loadWorldCountryRadio(e.target.value)}
                  aria-label="اختر دولة للاستماع لإذاعاتها"
                  className="min-h-[36px] px-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-alt)] text-xs font-bold text-[var(--text-primary)] w-full sm:w-56"
                >
                  <option value="">اختر أي دولة من القائمة...</option>
                  {filteredWorldCountries.map((c) => (
                    <option key={c.code} value={c.code}>
                      {c.flag} {c.nameAr} — {c.regionAr}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="flex flex-wrap gap-1.5">
              {[
                { code: 'DZ', label: '🇩🇿 الجزائر' },
                { code: 'SA', label: '🇸🇦 السعودية' },
                { code: 'EG', label: '🇪🇬 مصر' },
                { code: 'SY', label: '🇸🇾 سوريا' },
                { code: 'PS', label: '🇵🇸 فلسطين' },
                { code: 'MA', label: '🇲🇦 المغرب' },
                { code: 'TN', label: '🇹🇳 تونس' },
                { code: 'IQ', label: '🇮🇶 العراق' },
                { code: 'TR', label: '🇹🇷 تركيا' },
                { code: 'FR', label: '🇫🇷 فرنسا' },
                { code: 'GB', label: '🇬🇧 بريطانيا' },
                { code: 'US', label: '🇺🇸 أمريكا' },
                { code: 'MY', label: '🇲🇾 ماليزيا' },
                { code: 'ID', label: '🇮🇩 إندونيسيا' },
              ].map((quick) => {
                const active = radioFilter === 'world_country' && selectedWorldCountryCode === quick.code;
                return (
                  <button
                    key={quick.code}
                    type="button"
                    onClick={() => void loadWorldCountryRadio(quick.code)}
                    className={`min-h-[30px] px-2.5 py-1 rounded-xl text-[11px] font-bold border cursor-pointer transition ${
                      active
                        ? 'bg-[var(--accent-primary)] text-[var(--accent-contrast)] border-[var(--accent-primary)]'
                        : 'bg-[var(--bg-surface-alt)] text-[var(--text-secondary)] border-[var(--border-subtle)]'
                    }`}
                  >
                    {quick.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Country Grouping Bar for Radio */}
          {radioFilter !== 'world_country' && (
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="text-[11px] font-bold text-[var(--text-secondary)] inline-flex items-center gap-1 me-1">
                <Globe className="w-3.5 h-3.5 text-[var(--accent-primary)]" />
                <span>دول وقارات الراديو:</span>
              </span>
              {COUNTRY_GROUP_OPTIONS.map((grp) => (
                <button
                  key={`rgrp-${grp.id}`}
                  type="button"
                  onClick={() => {
                    setRadioCountryGroup(grp.id);
                    if (grp.id !== 'all' && grp.id !== 'algeria' && radioFilter === 'wilaya_dz') {
                      setRadioFilter('all');
                    }
                  }}
                  className={`min-h-[32px] px-3 rounded-xl text-[11px] font-bold border cursor-pointer transition ${
                    radioCountryGroup === grp.id
                      ? 'bg-[var(--accent-gold)] text-white border-[var(--accent-gold)]'
                      : 'bg-[var(--bg-surface)] text-[var(--text-secondary)] border-[var(--border-subtle)]'
                  }`}
                >
                  {grp.label}
                </button>
              ))}
            </div>
          )}

          {/* Stations Grid */}
          {radioLoading || worldCountryLoading ? (
            <div className="p-8 text-center rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-sm text-[var(--text-muted)]">
              {worldCountryLoading
                ? 'جاري جلب محطات البث الحي للدولة المختارة من خوادم الإذاعة العالمية...'
                : 'جاري مزامنة وتحديث محطات الراديو الوطنية والـ 69 ولاية وجميع دول العالم...'}
            </div>
          ) : filteredRadios.length === 0 ? (
            <div className="p-8 text-center rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-sm text-[var(--text-muted)]">
              لم يُعثر على محطات مطابقة حالياً — جرب اختيار دولة أخرى من القائمة أعلاه.
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 items-stretch">
              {filteredRadios.map((st) => {
                const isSelected = activeStation?.id === st.id;
                return (
                  <button
                    key={st.id}
                    type="button"
                    onClick={() => playRadioStation(st)}
                    className={`text-start p-4 rounded-2xl border flex items-center justify-between gap-3 transition ${
                      isSelected
                        ? 'bg-[var(--accent-soft)] border-[var(--accent-primary)] shadow-sm'
                        : 'bg-[var(--bg-surface)] border-[var(--border-subtle)] hover:border-[var(--accent-primary)]/40'
                    }`}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div
                        className="w-10 h-10 rounded-xl flex items-center justify-center font-bold text-xs tabular-nums shrink-0"
                        style={{
                          backgroundColor: isSelected ? 'var(--accent-primary)' : 'var(--bg-surface-alt)',
                          color: isSelected ? 'var(--accent-contrast)' : 'var(--accent-primary)',
                        }}
                      >
                        {st.wilayaCode || <Radio className="w-4 h-4" />}
                      </div>
                      <div className="min-w-0">
                        <div className="text-xs sm:text-sm font-bold text-[var(--text-primary)] truncate">
                          {st.name}
                        </div>
                        <div className="text-[11px] text-[var(--text-muted)] truncate">{st.region}</div>
                      </div>
                    </div>
                    <Play className="w-4 h-4 text-[var(--accent-primary)] shrink-0" />
                  </button>
                );
              })}
            </div>
          )}

          <RadioBrowserLivePanel />
        </div>
      )}
    </div>
  );
};
