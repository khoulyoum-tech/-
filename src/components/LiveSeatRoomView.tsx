import React, { useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  Award,
  Ban,
  BookOpen,
  CalendarClock,
  Check,
  Coins,
  Copy,
  Crown,
  Eye,
  EyeOff,
  Gift,
  Hand,
  Headphones,
  HeartHandshake,
  Lock,
  MapPin,
  MessageCircle,
  MessagesSquare,
  Mic,
  MicOff,
  PhoneCall,
  PhoneOff,
  Pin,
  Radio,
  Search,
  Send,
  Settings,
  ShieldCheck,
  Sparkles,
  Trash2,
  Trophy,
  Unlock,
  UserCheck,
  UserMinus,
  UserPlus,
  Users,
  Volume2,
  X,
  Youtube,
} from 'lucide-react';
import { User } from 'firebase/auth';
import {
  AccessRole,
  BackendRoomFullState,
  CallHallMemberRecord,
  CommunityMessageRecord,
  DirectMessageRecord,
  DirectThreadRecord,
  GATHERING_CIRCLES,
  GatheringCircleId,
  LiveSeatRequestRecord,
  LiveSeatRoomRecord,
  LiveSeatRoomThemeStyle,
  LiveSeatRoomType,
  LiveSeatSlotRecord,
  PublicParticipantRecord,
  ROOM_GIFT_CATALOG,
  RoomGiftRecord,
  SubscriberRecord,
  auth,
  deleteCommunityMessage,
  deleteSeatRequest,
  fetchBackendRoomState,
  hasDeveloperPortalAccess,
  initializeLiveSeatSlotsIfEmpty,
  joinCallHall,
  leaveOrKickCallHallMember,
  loadLocalRegisteredMember,
  moderateSeatSlot,
  openOrGetDirectThread,
  postBackendRoomAction,
  postCommunityMessage,
  respondSeatRequest,
  saveLiveSeatRoomConfig,
  sendDirectMessage,
  sendRoomGift,
  signInWithGoogle,
  submitSeatRequest,
  subscribeToCallHallMembers,
  subscribeToCommunityMessages,
  subscribeToDirectMessages,
  subscribeToDirectThreads,
  subscribeToLiveSeatRequests,
  subscribeToLiveSeatRoom,
  subscribeToLiveSeatSlots,
  subscribeToMySubscriberRecord,
  subscribeToPublicParticipants,
  subscribeToRoomGifts,
  syncEarnedCoinsToFirestore,
  syncPublicParticipantPresence,
  takeOrLeaveSeat,
  togglePinCommunityMessage,
  updateCallHallMemberState,
} from '../firebase';
import { Language } from '../types';
import { formatDigits } from '../data/adhkar';
import { COMPETITION_QUESTIONS_BANK } from '../data/competitionsBank';
import {
  playBellTone,
  playGiftCelebrationFx,
  playReminderChime,
  playTasbeehCrystalTone,
  playTasbeehTap,
} from '../utils/sound';
import {
  COINS_SYNC_EVENT,
  awardEngagementCoins,
  getEngagementMultiplier,
  loadLocalCoins,
  saveLocalCoins,
  spendLocalCoins,
} from '../utils/coinsManager';
import { YouTubeEmbedPlayer } from './YouTubeEmbedPlayer';

interface LiveSeatRoomViewProps {
  language: Language;
  currentUser: User | null;
  accessRole: AccessRole;
  userWilaya?: string;
  dhikrScore?: number;
  onOpenDeveloperSpace?: () => void;
  onOpenPodcastStudio?: () => void;
  onOpenAuth?: () => void;
}

type RoomWorkspaceTab = 'stage' | 'call_hall' | 'gathering' | 'participants' | 'quiz';
type RoomSwitchId =
  | 'main'
  | 'quran_hifz'
  | 'vip_elite'
  | 'developers_lounge'
  | 'podcast_stage'
  | 'thinkers_salon'
  | 'readers_majlis'
  | 'adhkar_majlis';

const MULTI_ROOMS: { id: RoomSwitchId; labelAr: string; defaultType: LiveSeatRoomType }[] = [
  { id: 'main', labelAr: 'المجلس الرئيسي المفتوح', defaultType: 'general' },
  { id: 'podcast_stage', labelAr: 'منصة بث البودكاست الحي', defaultType: 'general' },
  { id: 'quran_hifz', labelAr: 'حلقة القرآن والتلاوة', defaultType: 'quran_hifz' },
  { id: 'thinkers_salon', labelAr: 'مجلس المفكرين والفلسفة', defaultType: 'general' },
  { id: 'readers_majlis', labelAr: 'نادي القراء والمكتبة', defaultType: 'general' },
  { id: 'adhkar_majlis', labelAr: 'مجلس الأذكار والسكينة', defaultType: 'quran_hifz' },
  { id: 'vip_elite', labelAr: 'مجلس كبار الأعضاء VIP', defaultType: 'vip_elite' },
  { id: 'developers_lounge', labelAr: 'ديوان المطورين والشباب', defaultType: 'developers' },
];

function extractYoutubeVideoId(raw: string): string {
  const clean = raw.trim();
  if (!clean) return '';
  if (/^[a-zA-Z0-9_-]{11}$/.test(clean)) return clean;
  const m = clean.match(/(?:v=|\/embed\/|youtu\.be\/)([a-zA-Z0-9_-]{11})/);
  return m ? m[1] : '';
}

const STAGE_THEMES: Record<
  LiveSeatRoomThemeStyle,
  { label: string; bgGradient: string; accent: string; ring: string }
> = {
  royal_azure: {
    label: 'السماوي الملكي',
    bgGradient: 'linear-gradient(135deg, #092c54 0%, #10559a 55%, #072242 100%)',
    accent: '#38BDF8',
    ring: 'rgba(56, 189, 248, 0.45)',
  },
  gold_majlis: {
    label: 'المجلس الذهبي',
    bgGradient: 'linear-gradient(135deg, #2b1d0c 0%, #5c3d15 55%, #1d1206 100%)',
    accent: '#FBBF24',
    ring: 'rgba(251, 191, 36, 0.45)',
  },
  emerald_dome: {
    label: 'القبة الزمردية',
    bgGradient: 'linear-gradient(135deg, #063d2d 0%, #0d6a52 55%, #04281f 100%)',
    accent: '#34D399',
    ring: 'rgba(52, 211, 153, 0.45)',
  },
  night_stars: {
    label: 'سكون الليل والنجوم',
    bgGradient: 'linear-gradient(135deg, #090d1f 0%, #1a2146 55%, #060916 100%)',
    accent: '#818CF8',
    ring: 'rgba(129, 140, 248, 0.45)',
  },
};

export const LiveSeatRoomView: React.FC<LiveSeatRoomViewProps> = ({
  language,
  currentUser,
  accessRole,
  userWilaya = 'تبسة، الجزائر',
  dhikrScore = 0,
  onOpenDeveloperSpace,
  onOpenPodcastStudio,
  onOpenAuth,
}) => {
  const [localRegMember, setLocalRegMember] = useState(() => loadLocalRegisteredMember());
  useEffect(() => {
    const syncM = () => setLocalRegMember(loadLocalRegisteredMember());
    window.addEventListener('maalem-member-changed', syncM);
    return () => window.removeEventListener('maalem-member-changed', syncM);
  }, []);

  const actorUser = useMemo<User | null>(() => {
    if (currentUser) return currentUser;
    if (!localRegMember) return null;
    return {
      uid: localRegMember.uid,
      displayName: localRegMember.displayName,
      email: localRegMember.email,
      photoURL: localRegMember.photoURL || null,
      emailVerified: true,
    } as unknown as User;
  }, [currentUser, localRegMember]);

  const hasFirebaseUser = Boolean(auth.currentUser);
  const [backendRoomState, setBackendRoomState] = useState<BackendRoomFullState | null>(null);

  const isStaff =
    accessRole === 'developer' ||
    accessRole === 'super_admin' ||
    accessRole === 'moderator' ||
    accessRole === 'editor';
  const [roomId, setRoomId] = useState<RoomSwitchId>('main');
  const [viewerMode, setViewerMode] = useState<'member' | 'guest'>('member');
  const [workspaceTab, setWorkspaceTab] = useState<RoomWorkspaceTab>('stage');
  const [room, setRoom] = useState<LiveSeatRoomRecord | null>(null);
  const [slots, setSlots] = useState<LiveSeatSlotRecord[]>([]);
  const [requests, setRequests] = useState<LiveSeatRequestRecord[]>([]);
  const [roomGifts, setRoomGifts] = useState<RoomGiftRecord[]>([]);
  const [mySubscriber, setMySubscriber] = useState<SubscriberRecord | null>(null);
  const [localCoins, setLocalCoins] = useState<number>(() => loadLocalCoins(currentUser?.uid));
  const [sendingGiftKey, setSendingGiftKey] = useState<string | null>(null);
  const [giftRecipientName, setGiftRecipientName] = useState<string>('أهل المجلس');
  const [giftQuantity, setGiftQuantity] = useState<1 | 5 | 10>(1);
  const [showGiftStoreModal, setShowGiftStoreModal] = useState(false);
  const [activeGiftStageFx, setActiveGiftStageFx] = useState<{
    id: number;
    emoji: string;
    label: string;
    senderName: string;
    recipientName: string;
    cost: number;
    qty: number;
    tier: 'standard' | 'royal' | 'legendary';
    gradient: string;
  } | null>(null);
  const [messages, setMessages] = useState<CommunityMessageRecord[]>([]);
  const [participants, setParticipants] = useState<PublicParticipantRecord[]>([]);
  const [participantSearch, setParticipantSearch] = useState('');
  const [directThreads, setDirectThreads] = useState<DirectThreadRecord[]>([]);
  const [activeThread, setActiveThread] = useState<DirectThreadRecord | null>(null);
  const [directMessages, setDirectMessages] = useState<DirectMessageRecord[]>([]);
  const [dmText, setDmText] = useState('');
  const [sendingDm, setSendingDm] = useState(false);
  const [openingDmUid, setOpeningDmUid] = useState<string | null>(null);
  const [joiningCircleId, setJoiningCircleId] = useState<GatheringCircleId | null>(null);

  const [chatText, setChatText] = useState('');
  const [sendingChat, setSendingChat] = useState(false);
  const [requestNote, setRequestNote] = useState('');
  const [statusNotice, setStatusNotice] = useState<string | null>(null);
  const [showAdminDrawer, setShowAdminDrawer] = useState(false);
  const [floatingReactions, setFloatingReactions] = useState<
    { id: number; emoji: string; xOffset: number }[]
  >([]);
  const [localAudioActive, setLocalAudioActive] = useState(false);
  const [earMonitorOn, setEarMonitorOn] = useState(true);
  const [stealthDeveloperMode, setStealthDeveloperMode] = useState(accessRole === 'developer');
  const [callHallMembers, setCallHallMembers] = useState<CallHallMemberRecord[]>([]);
  const [inspectSeatIndex, setInspectSeatIndex] = useState<number | null>(null);
  const [customAssignName, setCustomAssignName] = useState('');

  // Room Podcast Broadcast & Interactive Live Poll State
  const [podcastLiveMode, setPodcastLiveMode] = useState(false);
  const [podcastEpisodeName, setPodcastEpisodeName] = useState('حلقة نقاش مباشر: بناء العقل والعلم');
  const [pollVotes, setPollVotes] = useState<[number, number, number]>([14, 9, 11]);
  const [myPollChoice, setMyPollChoice] = useState<number | null>(null);

  // Interactive Group Quiz State (المسابقات والأسئلة الدينية الجماعية)
  const [quizTopic, setQuizTopic] = useState<'all' | 'quran' | 'seerah' | 'fiqh'>('all');
  const [quizIndex, setQuizIndex] = useState(0);
  const [quizPickedOption, setQuizPickedOption] = useState<number | null>(null);
  const [quizRoundScores, setQuizRoundScores] = useState<Record<string, { name: string; score: number }>>(() => {
    try {
      const raw = localStorage.getItem('maalem_group_quiz_scores_v1');
      return raw ? (JSON.parse(raw) as Record<string, { name: string; score: number }>) : {};
    } catch {
      return {};
    }
  });

  // Admin form draft synced when room changes
  const [draftTitle, setDraftTitle] = useState('مجلس الذكر والحوار المفتوح');
  const [draftAnnouncement, setDraftAnnouncement] = useState('أهلاً بكم في الغرفة التفاعلية المباشرة — تلاوات، مدارسة، ودردشة إسلامية هادفة');
  const [draftSeatCount, setDraftSeatCount] = useState<4 | 6 | 8 | 12>(8);
  const [draftIsLive, setDraftIsLive] = useState(true);
  const [draftChatEnabled, setDraftChatEnabled] = useState(true);
  const [draftRequestsEnabled, setDraftRequestsEnabled] = useState(true);
  const [draftCallHallEnabled, setDraftCallHallEnabled] = useState(true);
  const [draftTheme, setDraftTheme] = useState<LiveSeatRoomThemeStyle>('royal_azure');
  const [draftRoomType, setDraftRoomType] = useState<LiveSeatRoomType>('general');
  const [draftAssistantName, setDraftAssistantName] = useState('');
  const [draftAssistantUid, setDraftAssistantUid] = useState('');
  const [draftYoutubeVideoId, setDraftYoutubeVideoId] = useState('');
  const [savingConfig, setSavingConfig] = useState(false);

  const micStreamRef = useRef<MediaStream | null>(null);
  const micTimerRef = useRef<number | null>(null);
  const micCtxRef = useRef<AudioContext | null>(null);
  const micMonitorGainRef = useRef<GainNode | null>(null);
  const micProcessorRef = useRef<ScriptProcessorNode | null>(null);

  // Real-time /ws/live-room WebSocket & Remote Audio Playback Jitter Buffer
  const liveWsRef = useRef<WebSocket | null>(null);
  const playCtxRef = useRef<AudioContext | null>(null);
  const nextPlayTimeRef = useRef<number>(0);
  const [wsAudioConnected, setWsAudioConnected] = useState(false);
  const [speakerReceiverMuted, setSpeakerReceiverMuted] = useState(false);
  const speakerMutedRef = useRef(false);
  const [remoteSpeakingUids, setRemoteSpeakingUids] = useState<Record<string, number>>({});
  const [activeRemoteVoiceName, setActiveRemoteVoiceName] = useState<string | null>(null);

  useEffect(() => {
    speakerMutedRef.current = speakerReceiverMuted;
  }, [speakerReceiverMuted]);

  useEffect(() => {
    if (accessRole === 'developer') setStealthDeveloperMode(true);
  }, [accessRole]);

  useEffect(() => {
    if (micMonitorGainRef.current && micCtxRef.current) {
      micMonitorGainRef.current.gain.setTargetAtTime(earMonitorOn ? 0.55 : 0, micCtxRef.current.currentTime, 0.02);
    }
  }, [earMonitorOn]);

  // Helper: play incoming 16kHz Int16 PCM base64 audio cleanly without overlaps
  const enqueueRemotePcmAudio = (pcmBase64: string, sampleRate = 16000, speakerUid?: string, speakerName?: string) => {
    if (speakerMutedRef.current) return;
    try {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!playCtxRef.current || playCtxRef.current.state === 'closed') {
        playCtxRef.current = new AudioCtx({ sampleRate: 16000 });
        nextPlayTimeRef.current = playCtxRef.current.currentTime + 0.05;
      }
      const ctx = playCtxRef.current;
      if (ctx.state === 'suspended') {
        void ctx.resume().catch(() => undefined);
      }

      const binStr = atob(pcmBase64);
      const byteLen = binStr.length;
      if (byteLen < 4) return;
      const bytes = new Uint8Array(byteLen);
      for (let i = 0; i < byteLen; i++) bytes[i] = binStr.charCodeAt(i);
      const int16 = new Int16Array(bytes.buffer);
      const float32 = new Float32Array(int16.length);
      for (let i = 0; i < int16.length; i++) {
        float32[i] = Math.max(-1, Math.min(1, int16[i] / 32768));
      }

      const audioBuffer = ctx.createBuffer(1, float32.length, sampleRate);
      audioBuffer.copyToChannel(float32, 0);

      const source = ctx.createBufferSource();
      source.buffer = audioBuffer;
      source.connect(ctx.destination);

      const now = ctx.currentTime;
      if (nextPlayTimeRef.current < now + 0.02 || nextPlayTimeRef.current > now + 0.6) {
        nextPlayTimeRef.current = now + 0.04;
      }
      source.start(nextPlayTimeRef.current);
      nextPlayTimeRef.current += audioBuffer.duration;

      if (speakerUid) {
        setRemoteSpeakingUids((prev) => ({ ...prev, [speakerUid]: Date.now() + 900 }));
      }
      if (speakerName) {
        setActiveRemoteVoiceName(speakerName);
      }
    } catch {
      // ignore malformed remote PCM frame
    }
  };

  // Connect /ws/live-room audio channel per roomId
  useEffect(() => {
    let closedByCleanup = false;
    let reconnectTimer: number | null = null;
    let pingTimer: number | null = null;
    const guestFallbackUid = `listener_${Math.random().toString(36).slice(2, 9)}`;

    const connectLiveWs = () => {
      if (closedByCleanup) return;
      try {
        const proto = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
        const ws = new WebSocket(`${proto}//${window.location.host}/ws/live-room`);
        liveWsRef.current = ws;

        ws.onopen = () => {
          setWsAudioConnected(true);
          ws.send(
            JSON.stringify({
              type: 'join_room',
              roomId,
              uid: actorUser?.uid || guestFallbackUid,
              name: actorUser?.displayName || 'مستمع',
              isStealth: accessRole === 'developer' && stealthDeveloperMode,
            })
          );
          if (pingTimer) window.clearInterval(pingTimer);
          pingTimer = window.setInterval(() => {
            if (ws.readyState === WebSocket.OPEN) {
              ws.send(JSON.stringify({ type: 'ping' }));
            }
          }, 20000);
        };

        ws.onmessage = (ev) => {
          try {
            const msg = JSON.parse(String(ev.data)) as {
              type?: string;
              roomId?: string;
              uid?: string;
              name?: string;
              rate?: number;
              pcmBase64?: string;
              isSpeaking?: boolean;
              state?: BackendRoomFullState;
            };
            if (msg.roomId && msg.roomId !== roomId) return;
            if (msg.type === 'audio_pcm' && msg.pcmBase64) {
              enqueueRemotePcmAudio(msg.pcmBase64, msg.rate || 16000, msg.uid, msg.name);
            } else if (msg.type === 'speaking_state' && msg.uid) {
              setRemoteSpeakingUids((prev) => ({
                ...prev,
                [msg.uid!]: msg.isSpeaking ? Date.now() + 1400 : 0,
              }));
            } else if (msg.type === 'room_state_sync' && msg.state) {
              setBackendRoomState(msg.state);
            }
          } catch {
            // ignore
          }
        };

        ws.onclose = () => {
          setWsAudioConnected(false);
          if (pingTimer) window.clearInterval(pingTimer);
          if (!closedByCleanup) {
            reconnectTimer = window.setTimeout(connectLiveWs, 2500);
          }
        };
      } catch {
        setWsAudioConnected(false);
      }
    };

    connectLiveWs();

    const pruneTimer = window.setInterval(() => {
      const now = Date.now();
      setRemoteSpeakingUids((prev) => {
        const next: Record<string, number> = {};
        let changed = false;
        for (const [k, exp] of Object.entries(prev)) {
          if (exp > now) next[k] = exp;
          else changed = true;
        }
        return changed ? next : prev;
      });
    }, 800);

    return () => {
      closedByCleanup = true;
      if (reconnectTimer) window.clearTimeout(reconnectTimer);
      if (pingTimer) window.clearInterval(pingTimer);
      window.clearInterval(pruneTimer);
      try {
        if (liveWsRef.current?.readyState === WebSocket.OPEN) {
          liveWsRef.current.send(JSON.stringify({ type: 'leave_room' }));
        }
        liveWsRef.current?.close();
      } catch {
        // ignore
      }
      liveWsRef.current = null;
      setWsAudioConnected(false);
    };
  }, [roomId, actorUser?.uid, actorUser?.displayName, accessRole, stealthDeveloperMode]);

  // Authoritative Server Room + Call Hall DB Polling & Sync (/api/db/rooms/:roomId/state)
  useEffect(() => {
    let cancelled = false;
    const syncBackend = () => {
      void fetchBackendRoomState(roomId).then((st) => {
        if (!cancelled && st) {
          setBackendRoomState(st);
        }
      });
    };
    syncBackend();
    const timer = window.setInterval(syncBackend, 4000);
    return () => {
      cancelled = true;
      window.clearInterval(timer);
    };
  }, [roomId]);

  useEffect(() => {
    const roomMeta = MULTI_ROOMS.find((r) => r.id === roomId) || MULTI_ROOMS[0];
    setDraftTitle(roomMeta.labelAr);
    setDraftRoomType(roomMeta.defaultType);

    const unsubRoom = subscribeToLiveSeatRoom(roomId, (data) => {
      setRoom(data);
      if (data) {
        setDraftTitle(data.title);
        setDraftAnnouncement(data.announcement);
        setDraftSeatCount(data.seatCount);
        setDraftIsLive(data.isLive);
        setDraftChatEnabled(data.chatEnabled);
        setDraftRequestsEnabled(data.requestsEnabled);
        setDraftCallHallEnabled(data.callHallEnabled !== false);
        setDraftTheme(data.themeStyle);
        setDraftRoomType(data.roomType);
        setDraftAssistantName(data.assistantName || '');
        setDraftAssistantUid(data.assistantUid || '');
        setDraftYoutubeVideoId(data.youtubeVideoId || '');
        void fetch('/api/db/rooms', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            roomId: data.roomId,
            title: data.title,
            announcement: data.announcement,
            seatCount: data.seatCount,
            isLive: data.isLive,
            roomType: data.roomType,
          }),
        }).catch(() => undefined);
      }
    });
    const unsubSlots = subscribeToLiveSeatSlots(roomId, setSlots);
    const unsubReqs = subscribeToLiveSeatRequests(roomId, setRequests);
    const unsubGifts = subscribeToRoomGifts(roomId, setRoomGifts);
    const unsubMsgs = subscribeToCommunityMessages(setMessages);
    const unsubCallHall = subscribeToCallHallMembers(roomId, setCallHallMembers);
    return () => {
      unsubRoom();
      unsubSlots();
      unsubReqs();
      unsubGifts();
      unsubMsgs();
      unsubCallHall();
    };
  }, [roomId]);

  // Subscribe to public_participants + server /api/db/members, direct_threads, and own coins balance
  useEffect(() => {
    fetch('/api/db/members')
      .then((r) => (r.ok ? r.json() : null))
      .then((payload: { members?: Array<{ uid: string; displayName: string; wilaya?: string; joinedAt?: string }> } | null) => {
        if (payload?.members && payload.members.length > 0 && !hasFirebaseUser) {
          const mapped: PublicParticipantRecord[] = payload.members.map((m) => ({
            uid: m.uid,
            displayName: m.displayName,
            wilaya: m.wilaya || 'تبسة، الجزائر',
            dhikrScore: 0,
            online: true,
            circleId: 'fajr_dhikr',
          }));
          setParticipants((prev) => {
            const byUid = new Map(prev.map((p) => [p.uid, p]));
            for (const m of mapped) {
              if (!byUid.has(m.uid)) byUid.set(m.uid, m);
            }
            return Array.from(byUid.values());
          });
        }
      })
      .catch(() => undefined);

    if (!actorUser) {
      setDirectThreads([]);
      setActiveThread(null);
      setDirectMessages([]);
      setMySubscriber(null);
      return;
    }
    const unsubParticipants = hasFirebaseUser ? subscribeToPublicParticipants(setParticipants) : () => undefined;
    const unsubThreads = hasFirebaseUser ? subscribeToDirectThreads(actorUser.uid, setDirectThreads) : () => undefined;
    const unsubSub = hasFirebaseUser ? subscribeToMySubscriberRecord(actorUser.uid, (subData) => {
      setMySubscriber(subData);
      if (subData && typeof subData.coins === 'number') {
        setLocalCoins(saveLocalCoins(actorUser.uid, subData.coins));
      }
    }) : () => undefined;
    return () => {
      unsubParticipants();
      unsubThreads();
      unsubSub();
    };
  }, [actorUser, hasFirebaseUser]);

  useEffect(() => {
    setLocalCoins(loadLocalCoins(actorUser?.uid));
    const onCoinsSync = (e: Event) => {
      const detail = (e as CustomEvent<{ uid?: string; coins?: number }>).detail;
      if (typeof detail?.coins === 'number') {
        setLocalCoins(detail.coins);
      } else {
        setLocalCoins(loadLocalCoins(actorUser?.uid));
      }
    };
    window.addEventListener(COINS_SYNC_EVENT, onCoinsSync as EventListener);
    return () => window.removeEventListener(COINS_SYNC_EVENT, onCoinsSync as EventListener);
  }, [actorUser?.uid]);

  // Subscribe to messages inside selected 1-on-1 direct thread
  useEffect(() => {
    if (!actorUser || !hasFirebaseUser || !activeThread) {
      setDirectMessages([]);
      return;
    }
    const unsubDm = subscribeToDirectMessages(
      activeThread.threadId,
      actorUser.uid,
      setDirectMessages
    );
    return () => unsubDm();
  }, [actorUser, hasFirebaseUser, activeThread]);

  // Clean up microphone stream on unmount
  useEffect(() => {
    return () => {
      if (micTimerRef.current) window.clearInterval(micTimerRef.current);
      if (micStreamRef.current) {
        micStreamRef.current.getTracks().forEach((tr) => tr.stop());
      }
    };
  }, []);

  const roomPreset = MULTI_ROOMS.find((r) => r.id === roomId) || MULTI_ROOMS[0];

  const effectiveRoom: LiveSeatRoomRecord = {
    roomId,
    title: room?.title || backendRoomState?.config?.roomTitle || roomPreset.labelAr,
    announcement:
      room?.announcement ||
      backendRoomState?.config?.roomTopic ||
      'غرفة المقاعد الصوتية التفاعلية والدردشة الجماعية بإشراف إدارة التطبيق',
    hostUid: room?.hostUid || '',
    hostName: room?.hostName || 'إدارة معالم الأذكار',
    seatCount: room?.seatCount || 8,
    isLive: room?.isLive ?? backendRoomState?.config?.isLive ?? true,
    chatEnabled: room?.chatEnabled ?? true,
    requestsEnabled: room?.requestsEnabled ?? backendRoomState?.config?.allowMemberJoinRequests ?? true,
    callHallEnabled: room?.callHallEnabled ?? backendRoomState?.config?.callHallEnabled ?? true,
    callHallMuteAll: room?.callHallMuteAll ?? false,
    themeStyle:
      room?.themeStyle ||
      (backendRoomState?.config?.themeStyle as LiveSeatRoomThemeStyle) ||
      (roomId === 'quran_hifz'
        ? 'emerald_dome'
        : roomId === 'vip_elite'
          ? 'gold_majlis'
          : roomId === 'developers_lounge'
            ? 'night_stars'
            : 'royal_azure'),
    roomType: room?.roomType || roomPreset.defaultType,
    assistantUid: room?.assistantUid || '',
    assistantName: room?.assistantName || '',
    youtubeVideoId: room?.youtubeVideoId || '',
    bannedUids: room?.bannedUids || [],
  };

  const isCircleAssistant = Boolean(
    actorUser &&
      ((effectiveRoom.assistantUid && effectiveRoom.assistantUid === actorUser.uid) ||
        (effectiveRoom.assistantName &&
          actorUser.displayName &&
          effectiveRoom.assistantName.trim() === actorUser.displayName.trim()))
  );
  const canModerateRoom = isStaff || isCircleAssistant;

  const seatSlots = useMemo(() => {
    const map = new Map<number, LiveSeatSlotRecord>();
    // Seed from authoritative backend room DB seats
    if (backendRoomState?.seats) {
      for (const bs of backendRoomState.seats) {
        const idx = bs.seatNumber - 1;
        if (idx >= 0) {
          map.set(idx, {
            seatId: `seat_${bs.seatNumber}`,
            roomId,
            seatIndex: idx,
            occupantUid: bs.occupantUid || '',
            occupantName: bs.occupantName || '',
            occupantRole: (bs.occupantRole as LiveSeatSlotRecord['occupantRole']) || 'none',
            isLocked: bs.status === 'locked',
            isMuted: bs.isMuted,
            isSpeaking: bs.isSpeaking,
          });
        }
      }
    }
    const seenUids = new Set<string>();
    const sortedSlots = [...slots].sort((a, b) => a.seatIndex - b.seatIndex);
    for (const s of sortedSlots) {
      if (s.occupantUid) {
        if (seenUids.has(s.occupantUid)) {
          map.set(s.seatIndex, {
            ...s,
            occupantUid: '',
            occupantName: '',
            occupantRole: 'none',
            isMuted: false,
            isSpeaking: false,
          });
          continue;
        }
        seenUids.add(s.occupantUid);
      }
      if (!map.has(s.seatIndex) || s.occupantUid) {
        map.set(s.seatIndex, s);
      }
    }
    const list: LiveSeatSlotRecord[] = [];
    for (let i = 0; i < effectiveRoom.seatCount; i++) {
      list.push(
        map.get(i) || {
          seatId: `seat_${i + 1}`,
          roomId,
          seatIndex: i,
          occupantUid: '',
          occupantName: '',
          occupantRole: 'none',
          isLocked: false,
          isMuted: false,
          isSpeaking: false,
        }
      );
    }
    return list;
  }, [backendRoomState?.seats, slots, effectiveRoom.seatCount, roomId]);

  const effectiveCallHallMembers = useMemo<CallHallMemberRecord[]>(() => {
    const byUid = new Map<string, CallHallMemberRecord>();
    for (const m of backendRoomState?.callHallMembers || []) {
      byUid.set(m.uid, m);
    }
    for (const m of callHallMembers) {
      byUid.set(m.uid, m);
    }
    return Array.from(byUid.values());
  }, [backendRoomState?.callHallMembers, callHallMembers]);

  const effectiveRequests = useMemo<LiveSeatRequestRecord[]>(() => {
    const byUid = new Map<string, LiveSeatRequestRecord>();
    for (const r of backendRoomState?.requests || []) {
      byUid.set(r.requesterUid, {
        userId: r.requesterUid,
        roomId,
        displayName: r.requesterName,
        note: r.note,
        status: r.status,
      });
    }
    for (const r of requests) {
      byUid.set(r.userId, r);
    }
    return Array.from(byUid.values());
  }, [backendRoomState?.requests, requests, roomId]);

  const effectiveMessages = useMemo<CommunityMessageRecord[]>(() => {
    const merged: CommunityMessageRecord[] = [...messages];
    const existingIds = new Set(messages.map((m) => m.id));
    for (const bm of backendRoomState?.chatMessages || []) {
      if (!existingIds.has(bm.id)) {
        merged.push({
          id: bm.id,
          authorUid: bm.senderUid,
          authorName: bm.senderName,
          authorRole: 'subscriber',
          text: bm.text,
          isPinned: false,
        });
      }
    }
    return merged;
  }, [messages, backendRoomState?.chatMessages]);

  const mySeat = useMemo(
    () => (actorUser ? seatSlots.find((s) => s.occupantUid === actorUser.uid) : undefined),
    [seatSlots, actorUser]
  );

  const myRequest = useMemo(
    () => (actorUser ? effectiveRequests.find((r) => r.userId === actorUser.uid) : undefined),
    [effectiveRequests, actorUser]
  );

  const isBanned = Boolean(
    actorUser && effectiveRoom.bannedUids.includes(actorUser.uid)
  );

  const stageTheme = STAGE_THEMES[effectiveRoom.themeStyle] || STAGE_THEMES.royal_azure;

  const pinnedMessages = useMemo(() => effectiveMessages.filter((m) => m.isPinned), [effectiveMessages]);
  const chatChronological = useMemo(() => [...effectiveMessages].reverse(), [effectiveMessages]);

  const occupiedCount = useMemo(
    () => seatSlots.filter((s) => Boolean(s.occupantUid)).length,
    [seatSlots]
  );

  const onlineParticipantsCount = useMemo(
    () => Math.max(participants.filter((p) => p.online).length, effectiveCallHallMembers.length),
    [participants, effectiveCallHallMembers.length]
  );

  const myParticipantRecord = useMemo(
    () => (actorUser ? participants.find((p) => p.uid === actorUser.uid) : undefined),
    [participants, actorUser]
  );

  const filteredParticipants = useMemo(() => {
    const q = participantSearch.trim().toLowerCase();
    const sorted = [...participants].sort((a, b) => {
      if (a.online !== b.online) return a.online ? -1 : 1;
      return b.dhikrScore - a.dhikrScore;
    });
    if (!q) return sorted;
    return sorted.filter(
      (p) =>
        p.displayName.toLowerCase().includes(q) ||
        p.wilaya.toLowerCase().includes(q)
    );
  }, [participants, participantSearch]);

  const notify = (msg: string) => {
    setStatusNotice(msg);
    window.setTimeout(() => setStatusNotice(null), 3200);
  };

  const requestMemberSignIn = async (): Promise<User | null> => {
    if (actorUser) return actorUser;
    if (onOpenAuth) {
      notify('سجّل عضويتك في التطبيق أو عبر فيسبوك أو جوجل للمشاركة والتحدث في القاعة.');
      onOpenAuth();
      return null;
    }
    const cred = await signInWithGoogle();
    return cred.user;
  };

  const handleJoinCircle = async (circleId: GatheringCircleId, titleAr: string) => {
    const member = await requestMemberSignIn();
    if (!member) return;
    setJoiningCircleId(circleId);
    try {
      if (hasFirebaseUser) {
        await syncPublicParticipantPresence(member, {
          online: true,
          wilaya: userWilaya,
          dhikrScore,
          circleId,
        });
      }
      notify(`تم تسجيل حضورك في ${titleAr} بنجاح.`);
    } finally {
      setJoiningCircleId(null);
    }
  };

  const handleCopyCircleInvite = async (circleTitle: string, scheduleAr: string) => {
    const shareText = `دعوة مباركة للانضمام إلى «${circleTitle}» (${scheduleAr}) في برنامج التجمع — أذكار المسلم بتبسة.`;
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(shareText);
      }
      notify('تم نسخ دعوة الحلقة لمشاركتها مع الأهل والإخوة.');
    } catch {
      notify('تعذر النسخ التلقائي — يمكنك دعوة الإخوة من غرفة التجمع.');
    }
  };

  const handleOpenPrivateChat = async (target: PublicParticipantRecord) => {
    const member = await requestMemberSignIn();
    if (!member) return;
    if (target.uid === member.uid) return;
    if (!hasFirebaseUser) {
      notify('المراسلة الخاصة الفردية تتطلب ربط حساب جوجل أو المراسلة عبر الدردشة الجماعية.');
      return;
    }
    setOpeningDmUid(target.uid);
    try {
      const thread = await openOrGetDirectThread(member, target, directThreads);
      setActiveThread(thread);
      setWorkspaceTab('participants');
    } finally {
      setOpeningDmUid(null);
    }
  };

  const handleSendDirectMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!actorUser || !hasFirebaseUser || !activeThread || !dmText.trim()) return;
    setSendingDm(true);
    try {
      await sendDirectMessage(actorUser, activeThread, dmText);
      setDmText('');
    } finally {
      setSendingDm(false);
    }
  };

  // Real-time microphone PCM network broadcaster (/ws/live-room) + local earpiece monitor & speaking pulse
  const startLocalMicMonitor = async (seatIndex: number) => {
    if (!navigator.mediaDevices?.getUserMedia) {
      notify('متصفحك لا يدعم التقاط الميكروفون مباشرة.');
      return;
    }
    try {
      stopLocalMicMonitor();
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true },
      });
      micStreamRef.current = stream;
      setLocalAudioActive(true);
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      const ctx = new AudioCtx();
      if (ctx.state === 'suspended') {
        await ctx.resume();
      }
      if (playCtxRef.current && playCtxRef.current.state === 'suspended') {
        void playCtxRef.current.resume().catch(() => undefined);
      }
      micCtxRef.current = ctx;
      const src = ctx.createMediaStreamSource(stream);
      const analyser = ctx.createAnalyser();
      analyser.fftSize = 256;
      src.connect(analyser);

      // Route to ear monitor gain (optional headphone loopback)
      const monitorGain = ctx.createGain();
      monitorGain.gain.value = earMonitorOn ? 0.55 : 0;
      src.connect(monitorGain);
      monitorGain.connect(ctx.destination);
      micMonitorGainRef.current = monitorGain;

      // Real-time 16kHz Int16 PCM encoder & WebSocket relay so all listeners in the room hear the speaker!
      const processor = ctx.createScriptProcessor(4096, 1, 1);
      const silentSink = ctx.createGain();
      silentSink.gain.value = 0;
      src.connect(processor);
      processor.connect(silentSink);
      silentSink.connect(ctx.destination);
      micProcessorRef.current = processor;

      const targetRate = 16000;
      processor.onaudioprocess = (ev) => {
        const ws = liveWsRef.current;
        if (!ws || ws.readyState !== WebSocket.OPEN) return;
        const input = ev.inputBuffer.getChannelData(0);
        const ratio = Math.max(1, ctx.sampleRate / targetRate);
        const outLen = Math.max(1, Math.floor(input.length / ratio));
        const pcm16 = new Int16Array(outLen);
        let peak = 0;
        for (let i = 0; i < outLen; i++) {
          const sample = Math.max(-1, Math.min(1, input[Math.min(input.length - 1, Math.floor(i * ratio))] || 0));
          const abs = Math.abs(sample);
          if (abs > peak) peak = abs;
          pcm16[i] = sample < 0 ? sample * 0x8000 : sample * 0x7fff;
        }
        if (peak < 0.008) return; // Gate background silence to save bandwidth

        const bytes = new Uint8Array(pcm16.buffer);
        let bin = '';
        for (let i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
        ws.send(
          JSON.stringify({
            type: 'audio_pcm',
            roomId,
            rate: targetRate,
            pcmBase64: btoa(bin),
          })
        );
      };

      const buf = new Uint8Array(analyser.frequencyBinCount);
      let lastSpeaking = false;
      if (micTimerRef.current) window.clearInterval(micTimerRef.current);
      micTimerRef.current = window.setInterval(() => {
        analyser.getByteFrequencyData(buf);
        let sum = 0;
        for (let i = 0; i < buf.length; i++) sum += buf[i];
        const avg = sum / buf.length;
        const speaking = avg > 14;
        if (speaking !== lastSpeaking) {
          lastSpeaking = speaking;
          if (liveWsRef.current?.readyState === WebSocket.OPEN && actorUser) {
            liveWsRef.current.send(
              JSON.stringify({ type: 'speaking_state', roomId, isSpeaking: speaking })
            );
          }
          if (actorUser && seatIndex >= 0) {
            void postBackendRoomAction(roomId, {
              action: 'speaking',
              uid: actorUser.uid,
              speaking,
            }).then((st) => st && setBackendRoomState(st));
            if (hasFirebaseUser) {
              void takeOrLeaveSeat(roomId, seatIndex, actorUser, accessRole, 'speaking', {
                isSpeaking: speaking,
              });
            }
          }
        }
      }, 500);
    } catch {
      setLocalAudioActive(false);
      notify('يرجى السماح بصلاحية الميكروفون من إعدادات المتصفح.');
    }
  };

  const stopLocalMicMonitor = () => {
    if (micTimerRef.current) {
      window.clearInterval(micTimerRef.current);
      micTimerRef.current = null;
    }
    if (micProcessorRef.current) {
      micProcessorRef.current.onaudioprocess = null;
      try {
        micProcessorRef.current.disconnect();
      } catch {
        // ignore
      }
      micProcessorRef.current = null;
    }
    if (micMonitorGainRef.current) {
      micMonitorGainRef.current.gain.value = 0;
      micMonitorGainRef.current = null;
    }
    if (micCtxRef.current) {
      void micCtxRef.current.close().catch(() => undefined);
      micCtxRef.current = null;
    }
    if (micStreamRef.current) {
      micStreamRef.current.getTracks().forEach((tr) => tr.stop());
      micStreamRef.current = null;
    }
    setLocalAudioActive(false);
  };

  const syncSeatModeration = async (
    seatIdx: number,
    patch: Partial<{
      occupantUid: string;
      occupantName: string;
      occupantRole: LiveSeatSlotRecord['occupantRole'];
      isLocked: boolean;
      isMuted: boolean;
      isSpeaking: boolean;
    }>
  ) => {
    const seatNumber = seatIdx + 1;
    if (patch.occupantUid) {
      const st = await postBackendRoomAction(roomId, {
        action: 'take_seat',
        seatNumber,
        uid: patch.occupantUid,
        name: patch.occupantName || 'مشارك',
        role: patch.occupantRole || 'subscriber',
      });
      if (st) setBackendRoomState(st);
    } else if (patch.occupantUid === '') {
      const st = await postBackendRoomAction(roomId, {
        action: 'moderate_seat',
        seatNumber,
        operation: 'kick',
      });
      if (st) setBackendRoomState(st);
    } else if (typeof patch.isLocked === 'boolean') {
      const st = await postBackendRoomAction(roomId, {
        action: 'moderate_seat',
        seatNumber,
        operation: patch.isLocked ? 'lock' : 'unlock',
      });
      if (st) setBackendRoomState(st);
    } else if (typeof patch.isMuted === 'boolean') {
      const st = await postBackendRoomAction(roomId, {
        action: 'toggle_mute',
        seatNumber,
        muted: patch.isMuted,
      });
      if (st) setBackendRoomState(st);
    }
    if (hasFirebaseUser) {
      await moderateSeatSlot(roomId, seatIdx, patch);
    }
  };

  const handleTapSeat = async (slot: LiveSeatSlotRecord) => {
    if (canModerateRoom && !(actorUser && slot.occupantUid === actorUser.uid)) {
      if (accessRole === 'developer' && stealthDeveloperMode) {
        setInspectSeatIndex(slot.seatIndex);
        return;
      }
      if (slot.occupantUid) {
        setInspectSeatIndex(slot.seatIndex);
        return;
      }
    }
    if (viewerMode === 'guest') {
      notify('أنت في وضع المستمع الزائر — بدّل إلى وضع العضو للصعود إلى المقعد.');
      return;
    }
    const member = await requestMemberSignIn();
    if (!member) return;
    if (isBanned) {
      notify('تم تقييد صعودك للمقاعد من طرف إدارة الغرفة.');
      return;
    }
    if (slot.occupantUid === member.uid) {
      stopLocalMicMonitor();
      const st = await postBackendRoomAction(roomId, {
        action: 'leave_seat',
        seatNumber: slot.seatIndex + 1,
        uid: member.uid,
      });
      if (st) setBackendRoomState(st);
      if (hasFirebaseUser) {
        await takeOrLeaveSeat(roomId, slot.seatIndex, member, accessRole, 'leave');
      }
      notify('تم نزولك من المقعد بنجاح.');
      return;
    }
    if (slot.occupantUid) {
      if (canModerateRoom) {
        setInspectSeatIndex(slot.seatIndex);
      } else {
        notify(`المقعد محجوز حالياً لـ ${slot.occupantName}`);
      }
      return;
    }
    if (slot.isLocked && !canModerateRoom) {
      notify('هذا المقعد مقفل من المشرف — يمكنك تقديم طلب صعود بالأسفل.');
      return;
    }
    if (!effectiveRoom.requestsEnabled && !canModerateRoom && myRequest?.status !== 'approved') {
      notify('الصعود التلقائي متوقف — اطلب إذن المشرف أولاً.');
      return;
    }
    const st = await postBackendRoomAction(roomId, {
      action: 'take_seat',
      seatNumber: slot.seatIndex + 1,
      uid: member.uid,
      name: member.displayName || 'عضو مشارك',
      role: accessRole,
      photoURL: member.photoURL || '',
    });
    if (st) setBackendRoomState(st);
    if (hasFirebaseUser) {
      if (mySeat) {
        stopLocalMicMonitor();
        await takeOrLeaveSeat(roomId, mySeat.seatIndex, member, accessRole, 'leave');
      }
      await initializeLiveSeatSlotsIfEmpty(roomId, effectiveRoom.seatCount);
      await takeOrLeaveSeat(roomId, slot.seatIndex, member, accessRole, 'take');
    }
    notify(`أنت الآن على المقعد رقم ${formatDigits(slot.seatIndex + 1)}`);
    void startLocalMicMonitor(slot.seatIndex);
  };

  const handleToggleMyMic = async () => {
    if (!actorUser || !mySeat) return;
    const nextMuted = !mySeat.isMuted;
    const st = await postBackendRoomAction(roomId, {
      action: 'toggle_mute',
      seatNumber: mySeat.seatIndex + 1,
      muted: nextMuted,
    });
    if (st) setBackendRoomState(st);
    if (hasFirebaseUser) {
      await takeOrLeaveSeat(roomId, mySeat.seatIndex, actorUser, accessRole, 'toggle_mute');
    }
    if (nextMuted) {
      stopLocalMicMonitor();
    } else {
      void startLocalMicMonitor(mySeat.seatIndex);
    }
  };

  const handleRequestMic = async () => {
    const member = await requestMemberSignIn();
    if (!member) return;
    if (isBanned) {
      notify('لا يمكنك إرسال طلب حالياً.');
      return;
    }
    const openSlot = seatSlots.find((s) => !s.occupantUid && !s.isLocked) || seatSlots[0];
    const st = await postBackendRoomAction(roomId, {
      action: 'submit_request',
      seatNumber: (openSlot?.seatIndex ?? 0) + 1,
      uid: member.uid,
      name: member.displayName || 'عضو',
      role: accessRole,
      note: requestNote || 'أطلب الانضمام للمنصة الصوتية',
    });
    if (st) setBackendRoomState(st);
    if (hasFirebaseUser) {
      await submitSeatRequest(roomId, member, requestNote || 'أطلب الانضمام للمنصة الصوتية');
    }
    setRequestNote('');
    notify('تم إرسال طلب الصعود للمنصة بنجاح.');
  };

  const handleStaffApproveAndSeat = async (req: LiveSeatRequestRecord) => {
    const emptySlot = seatSlots.find((s) => !s.occupantUid && !s.isLocked);
    const matchingBackendReq = backendRoomState?.requests?.find((r) => r.requesterUid === req.userId);
    if (matchingBackendReq) {
      const st = await postBackendRoomAction(roomId, {
        action: 'respond_request',
        requestId: matchingBackendReq.id,
        decision: 'approved',
      });
      if (st) setBackendRoomState(st);
    }
    if (hasFirebaseUser) {
      await respondSeatRequest(roomId, req.userId, 'approved');
    }
    if (emptySlot) {
      await syncSeatModeration(emptySlot.seatIndex, {
        occupantUid: req.userId,
        occupantName: req.displayName,
        occupantRole: 'subscriber',
        isLocked: false,
        isMuted: false,
        isSpeaking: false,
      });
      notify(`تمت الموافقة وصعود ${req.displayName} للمقعد ${formatDigits(emptySlot.seatIndex + 1)}`);
    } else {
      notify('تمت الموافقة — لا يوجد مقعد شاغر حالياً.');
    }
  };

  const handleSaveRoomConfig = async () => {
    if (!actorUser || !canModerateRoom) return;
    setSavingConfig(true);
    try {
      const st = await postBackendRoomAction(roomId, {
        action: 'save_config',
        config: {
          roomTitle: draftTitle,
          roomTopic: draftAnnouncement,
          isLive: draftIsLive,
          allowMemberJoinRequests: draftRequestsEnabled,
          callHallEnabled: draftCallHallEnabled,
          themeStyle: draftTheme,
          roomType: draftRoomType,
          updatedBy: actorUser.displayName || 'الإدارة',
        },
      });
      if (st) setBackendRoomState(st);
      if (hasFirebaseUser) {
        await saveLiveSeatRoomConfig(roomId, actorUser, {
          title: draftTitle,
          announcement: draftAnnouncement,
          seatCount: draftSeatCount,
          isLive: draftIsLive,
          chatEnabled: draftChatEnabled,
          requestsEnabled: draftRequestsEnabled,
          callHallEnabled: draftCallHallEnabled,
          themeStyle: draftTheme,
          roomType: draftRoomType,
          assistantUid: draftAssistantUid,
          assistantName: draftAssistantName,
          youtubeVideoId: extractYoutubeVideoId(draftYoutubeVideoId),
        });
      }
      notify('تم تحديث إعدادات الغرفة والمقاعد مباشرة للجميع.');
      setShowAdminDrawer(false);
    } finally {
      setSavingConfig(false);
    }
  };

  const handleBanOccupant = async (slot: LiveSeatSlotRecord) => {
    if (!actorUser || !canModerateRoom || !slot.occupantUid) return;
    const nextBanned = Array.from(new Set([...effectiveRoom.bannedUids, slot.occupantUid]));
    if (hasFirebaseUser) {
      await saveLiveSeatRoomConfig(roomId, actorUser, {
        title: effectiveRoom.title,
        announcement: effectiveRoom.announcement,
        seatCount: effectiveRoom.seatCount,
        isLive: effectiveRoom.isLive,
        chatEnabled: effectiveRoom.chatEnabled,
        requestsEnabled: effectiveRoom.requestsEnabled,
        themeStyle: effectiveRoom.themeStyle,
        bannedUids: nextBanned,
      });
    }
    await syncSeatModeration(slot.seatIndex, {
      occupantUid: '',
      occupantName: '',
      occupantRole: 'none',
      isMuted: false,
      isSpeaking: false,
    });
    notify(`تم إنزال وحظر ${slot.occupantName} من المقاعد.`);
  };

  const effectiveCoins = mySubscriber?.coins ?? localCoins;

  const triggerGiftCelebration = (
    gift: (typeof ROOM_GIFT_CATALOG)[number],
    senderName: string,
    recipientName: string,
    qty: number
  ) => {
    const id = Date.now();
    playGiftCelebrationFx(gift.key, gift.tier);
    setActiveGiftStageFx({
      id,
      emoji: gift.emoji,
      label: qty > 1 ? `${gift.label} ×${qty}` : gift.label,
      senderName,
      recipientName,
      cost: gift.cost * qty,
      qty,
      tier: gift.tier,
      gradient: gift.gradient,
    });
    for (let i = 0; i < Math.min(6, qty + 2); i += 1) {
      window.setTimeout(() => handleSendReaction(gift.emoji), i * 160);
    }
    window.setTimeout(() => {
      setActiveGiftStageFx((cur) => (cur?.id === id ? null : cur));
    }, 3900);
  };

  const handleSendRoomGift = async (
    gift: (typeof ROOM_GIFT_CATALOG)[number],
    qtyOverride?: 1 | 5 | 10
  ) => {
    const member = await requestMemberSignIn();
    if (!member) return;
    const qty = qtyOverride ?? giftQuantity;
    const totalCost = gift.cost * qty;
    if (effectiveCoins < totalCost) {
      notify(
        `رصيدك (${formatDigits(effectiveCoins)} عملة) أقل من تكلفة الهدية (${formatDigits(totalCost)} عملة). تفاعل في الأذكار أو المسابقات أو اطلب تنقيط المطور!`
      );
      setShowGiftStoreModal(true);
      return;
    }

    setSendingGiftKey(gift.key);
    try {
      const senderDisplay = member.displayName || 'عضو';
      const recDisplay = giftRecipientName.trim() || 'أهل المجلس';
      const st = await postBackendRoomAction(roomId, {
        action: 'send_gift',
        giftKey: gift.key,
        giftLabel: qty > 1 ? `${gift.label} ×${qty}` : gift.label,
        emoji: gift.emoji,
        uid: member.uid,
        name: senderDisplay,
        recipientName: recDisplay,
        seatNumber: 1,
      });
      if (st) setBackendRoomState(st);

      if (hasFirebaseUser) {
        const remaining = await sendRoomGift(roomId, member, recDisplay, gift, qty);
        saveLocalCoins(member.uid, remaining, 'gift_sent');
      } else {
        spendLocalCoins(totalCost, member.uid);
      }

      triggerGiftCelebration(gift, senderDisplay, recDisplay, qty);
      notify(`تم إرسال هدية «${gift.label}${qty > 1 ? ` ×${qty}` : ''}» مع المؤثرات إلى ${recDisplay}!`);
    } catch (err) {
      if (err instanceof Error && err.message === 'INSUFFICIENT_COINS') {
        notify('رصيد العملات لا يكفي لهذه الهدية — تفاعل في التطبيق لمضاعفة رصيدك أو اطلب تنقيط المطور.');
      } else {
        notify('تعذر إرسال الهدية حالياً.');
      }
    } finally {
      setSendingGiftKey(null);
    }
  };

  const handleEarnEngagementBonus = async (baseAmount: number, reason: string) => {
    const res = awardEngagementCoins(baseAmount, reason, actorUser?.uid);
    setLocalCoins(res.nextCoins);
    if (hasFirebaseUser && actorUser) {
      const synced = await syncEarnedCoinsToFirestore(actorUser, res.awarded, reason);
      if (typeof synced === 'number') setLocalCoins(saveLocalCoins(actorUser.uid, synced));
    }
    playTasbeehCrystalTone();
    notify(`مبارك! حصلت على +${formatDigits(res.awarded)} عملة (${reason}) · المضاعف الحالي ×${formatDigits(res.multiplier)}`);
  };

  const handleSendReaction = (emoji: string) => {
    const id = Date.now() + Math.floor(Math.random() * 1000);
    const xOffset = Math.floor(Math.random() * 70) - 35;
    setFloatingReactions((prev) => [...prev.slice(-10), { id, emoji, xOffset }]);
    window.setTimeout(() => {
      setFloatingReactions((prev) => prev.filter((item) => item.id !== id));
    }, 1800);
  };

  const handleSendChat = async (e: React.FormEvent) => {
    e.preventDefault();
    const member = await requestMemberSignIn();
    if (!member) return;
    if (!chatText.trim()) return;
    if (!effectiveRoom.chatEnabled && !isStaff) {
      notify('الدردشة مقفلة مؤقتاً من طرف الإدارة.');
      return;
    }
    setSendingChat(true);
    try {
      const clean = chatText.trim();
      const st = await postBackendRoomAction(roomId, {
        action: 'send_chat',
        uid: member.uid,
        name: member.displayName || 'عضو',
        text: clean,
      });
      if (st) setBackendRoomState(st);
      if (hasFirebaseUser) {
        await postCommunityMessage(member, accessRole, clean);
      }
      setChatText('');
    } finally {
      setSendingChat(false);
    }
  };

  const pendingRequests = effectiveRequests.filter((r) => r.status === 'pending');

  return (
    <div dir={language === 'ar' ? 'rtl' : 'ltr'} className="space-y-4 w-full max-w-full min-w-0 overflow-x-clip">
      {/* Unified Gathering Program Switcher Bar */}
      <div
        className="rounded-3xl p-2 border flex flex-wrap items-center justify-between gap-2"
        style={{
          backgroundColor: 'var(--bg-surface)',
          borderColor: 'var(--border-subtle)',
          boxShadow: 'var(--shadow-card)',
        }}
      >
        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={() => setWorkspaceTab('stage')}
            className="min-h-[42px] px-3.5 py-2 rounded-2xl text-xs sm:text-sm font-bold flex items-center gap-2 transition-colors cursor-pointer"
            style={{
              backgroundColor: workspaceTab === 'stage' ? 'var(--accent-primary)' : 'transparent',
              color: workspaceTab === 'stage' ? 'var(--accent-contrast)' : 'var(--text-secondary)',
            }}
          >
            <Radio className="w-4 h-4" />
            <span>قاعة المقاعد والصوت</span>
          </button>

          <button
            type="button"
            onClick={() => setWorkspaceTab('call_hall')}
            className="min-h-[42px] px-3.5 py-2 rounded-2xl text-xs sm:text-sm font-bold flex items-center gap-2 transition-colors cursor-pointer"
            style={{
              backgroundColor: workspaceTab === 'call_hall' ? 'var(--accent-primary)' : 'transparent',
              color: workspaceTab === 'call_hall' ? 'var(--accent-contrast)' : 'var(--text-secondary)',
            }}
          >
            <PhoneCall className="w-4 h-4" />
            <span>قاعة الاتصال ({formatDigits(effectiveCallHallMembers.length)})</span>
          </button>

          <button
            type="button"
            onClick={() => setWorkspaceTab('gathering')}
            className="min-h-[42px] px-3.5 py-2 rounded-2xl text-xs sm:text-sm font-bold flex items-center gap-2 transition-colors cursor-pointer"
            style={{
              backgroundColor: workspaceTab === 'gathering' ? 'var(--accent-primary)' : 'transparent',
              color: workspaceTab === 'gathering' ? 'var(--accent-contrast)' : 'var(--text-secondary)',
            }}
          >
            <HeartHandshake className="w-4 h-4" />
            <span>برنامج التجمع والحلقات</span>
          </button>

          <button
            type="button"
            onClick={() => setWorkspaceTab('participants')}
            className="min-h-[42px] px-3.5 py-2 rounded-2xl text-xs sm:text-sm font-bold flex items-center gap-2 transition-colors cursor-pointer"
            style={{
              backgroundColor: workspaceTab === 'participants' ? 'var(--accent-primary)' : 'transparent',
              color: workspaceTab === 'participants' ? 'var(--accent-contrast)' : 'var(--text-secondary)',
            }}
          >
            <MessagesSquare className="w-4 h-4" />
            <span>
              المشاركون والتواصل ({formatDigits(actorUser ? onlineParticipantsCount : 0)})
            </span>
          </button>

          <button
            type="button"
            onClick={() => setWorkspaceTab('quiz')}
            className="min-h-[42px] px-3.5 py-2 rounded-2xl text-xs sm:text-sm font-bold flex items-center gap-2 transition-colors cursor-pointer"
            style={{
              backgroundColor: workspaceTab === 'quiz' ? 'var(--accent-primary)' : 'transparent',
              color: workspaceTab === 'quiz' ? 'var(--accent-contrast)' : 'var(--text-secondary)',
            }}
          >
            <Trophy className="w-4 h-4" />
            <span>المسابقات الدينية الجماعية</span>
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {accessRole === 'developer' && (
            <button
              type="button"
              onClick={() => setStealthDeveloperMode((v) => !v)}
              className={`px-3 py-1.5 rounded-2xl text-xs font-extrabold flex items-center gap-1.5 cursor-pointer border ${
                stealthDeveloperMode
                  ? 'bg-slate-900 text-amber-300 border-amber-400/50'
                  : 'bg-amber-400 text-slate-950 border-amber-500'
              }`}
              title="الدخول بصمت وتخفي كامل عن قائمة الأعضاء مع كامل صلاحيات الإدارة"
            >
              {stealthDeveloperMode ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
              <span>{stealthDeveloperMode ? 'متخفي كمطور (غير مرئي للأعضاء)' : 'ظهور علني كمطور'}</span>
            </button>
          )}
          <div
            className="px-3 py-1.5 rounded-2xl text-xs font-bold flex items-center gap-2"
            style={{
              backgroundColor: 'var(--bg-surface-alt)',
              color: 'var(--text-primary)',
              border: '1px solid var(--border-subtle)',
            }}
          >
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse" />
            <span>
              {actorUser
                ? `المتواجدون الآن: ${formatDigits(onlineParticipantsCount)} من ${formatDigits(participants.length || effectiveCallHallMembers.length)}`
                : 'سجّل الدخول لرؤية المتواجدين'}
            </span>
          </div>
        </div>
      </div>

      {/* Mode 1B: All-Members Call Hall Controlled by Moderator & Developer */}
      {workspaceTab === 'call_hall' && (() => {
        const isInCall = Boolean(actorUser && effectiveCallHallMembers.some((m) => m.uid === actorUser.uid));
        const myCallEntry = actorUser ? effectiveCallHallMembers.find((m) => m.uid === actorUser.uid) : undefined;
        const visibleCallMembers = effectiveCallHallMembers.filter(
          (m) => !(m.role === 'developer' && m.uid !== actorUser?.uid)
        );
        return (
          <div
            className="rounded-3xl p-4 sm:p-6 border space-y-4 text-white w-full max-w-full min-w-0 overflow-x-clip"
            style={{
              background: 'linear-gradient(145deg, #070d1d 0%, #101b3d 55%, #062134 100%)',
              borderColor: 'rgba(34, 211, 238, 0.35)',
            }}
          >
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/15 pb-3">
              <div>
                <h2 className="font-arabic-display text-xl font-bold flex items-center gap-2 text-cyan-300">
                  <PhoneCall className="w-5 h-5" />
                  <span>قاعة الاتصال الجماعي لجميع الأعضاء والمشاركين</span>
                </h2>
                <p className="text-xs text-white/75 mt-0.5">
                  مكالمة صوتية مفتوحة يتحكم فيها المشرف والمطور (كتم الكل، رفع اليد، ترقية للمنصة، أو إنزال)
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                {canModerateRoom && actorUser && (
                  <>
                    <button
                      type="button"
                      onClick={async () => {
                        const nextEnabled = !(effectiveRoom.callHallEnabled !== false);
                        const st = await postBackendRoomAction(roomId, {
                          action: 'save_config',
                          config: { callHallEnabled: nextEnabled },
                        });
                        if (st) setBackendRoomState(st);
                        if (hasFirebaseUser) {
                          void saveLiveSeatRoomConfig(roomId, actorUser, {
                            title: effectiveRoom.title,
                            announcement: effectiveRoom.announcement,
                            seatCount: effectiveRoom.seatCount,
                            isLive: effectiveRoom.isLive,
                            chatEnabled: effectiveRoom.chatEnabled,
                            requestsEnabled: effectiveRoom.requestsEnabled,
                            callHallEnabled: nextEnabled,
                            callHallMuteAll: effectiveRoom.callHallMuteAll,
                            themeStyle: effectiveRoom.themeStyle,
                          });
                        }
                      }}
                      className={`px-3 py-1.5 rounded-xl text-xs font-bold cursor-pointer border ${
                        effectiveRoom.callHallEnabled !== false
                          ? 'bg-emerald-500 text-slate-950 border-emerald-300'
                          : 'bg-rose-600 text-white border-rose-400'
                      }`}
                    >
                      {effectiveRoom.callHallEnabled !== false ? 'القاعة مفتوحة للاتصال ✓' : 'القاعة مقفلة من المشرف'}
                    </button>
                    <button
                      type="button"
                      onClick={async () => {
                        const nextMuteAll = !effectiveRoom.callHallMuteAll;
                        if (hasFirebaseUser) {
                          void saveLiveSeatRoomConfig(roomId, actorUser, {
                            title: effectiveRoom.title,
                            announcement: effectiveRoom.announcement,
                            seatCount: effectiveRoom.seatCount,
                            isLive: effectiveRoom.isLive,
                            chatEnabled: effectiveRoom.chatEnabled,
                            requestsEnabled: effectiveRoom.requestsEnabled,
                            callHallEnabled: effectiveRoom.callHallEnabled !== false,
                            callHallMuteAll: nextMuteAll,
                            themeStyle: effectiveRoom.themeStyle,
                          });
                        }
                        notify(nextMuteAll ? 'تم تفعيل الكتم الجماعي.' : 'تم فك الكتم الجماعي.');
                      }}
                      className={`px-3 py-1.5 rounded-xl text-xs font-bold cursor-pointer ${
                        effectiveRoom.callHallMuteAll
                          ? 'bg-amber-400 text-slate-950'
                          : 'bg-white/15 text-white hover:bg-white/25'
                      }`}
                    >
                      {effectiveRoom.callHallMuteAll ? 'فك الكتم الجماعي' : 'كتم جميع المشاركين'}
                    </button>
                  </>
                )}
              </div>
            </div>

            {accessRole === 'developer' && stealthDeveloperMode && (
              <div className="rounded-2xl px-3.5 py-2.5 bg-amber-400/15 border border-amber-300/40 text-xs font-bold text-amber-200 flex items-center gap-2">
                <EyeOff className="w-4 h-4 shrink-0" />
                <span>وضع التخفي مفعّل: يمكنك إدارة جميع المشاركين وكتمهم وإصعادهم للمنصة دون ظهور اسمك في قائمة الاتصال.</span>
              </div>
            )}

            <div className="flex flex-wrap items-center gap-2">
              {!isInCall ? (
                <button
                  type="button"
                  disabled={effectiveRoom.callHallEnabled === false && !canModerateRoom}
                  onClick={async () => {
                    const member = await requestMemberSignIn();
                    if (!member) return;
                    if (accessRole === 'developer' && stealthDeveloperMode) {
                      notify('أنت في وضع التخفي — يمكنك تشغيل مراقب الصوت أو التحويل للظهور العلني للانضمام بالاسم.');
                      void startLocalMicMonitor(-1);
                      return;
                    }
                    const st = await postBackendRoomAction(roomId, {
                      action: 'join_call',
                      uid: member.uid,
                      name: member.displayName || 'عضو مشارك',
                      photoURL: member.photoURL || '',
                      role: accessRole,
                      wilaya: userWilaya,
                    });
                    if (st) setBackendRoomState(st);
                    if (hasFirebaseUser) {
                      await joinCallHall(roomId, member, accessRole, Boolean(effectiveRoom.callHallMuteAll));
                    }
                    void startLocalMicMonitor(-1);
                    notify('انضممت إلى قاعة الاتصال الجماعي.');
                  }}
                  className="px-4 py-2.5 rounded-2xl bg-gradient-to-r from-cyan-400 to-emerald-400 text-slate-950 text-xs sm:text-sm font-extrabold flex items-center gap-2 cursor-pointer disabled:opacity-50"
                >
                  <PhoneCall className="w-4 h-4" />
                  <span>انضمام إلى قاعة الاتصال الجماعي</span>
                </button>
              ) : (
                <>
                  <button
                    type="button"
                    onClick={async () => {
                      if (!actorUser || !myCallEntry) return;
                      if (effectiveRoom.callHallMuteAll && !canModerateRoom) {
                        notify('تم تفعيل الكتم الجماعي من المشرف حالياً.');
                        return;
                      }
                      const nextMute = !myCallEntry.isMuted;
                      const st = await postBackendRoomAction(roomId, {
                        action: 'update_call',
                        uid: actorUser.uid,
                        patch: { isMuted: nextMute },
                      });
                      if (st) setBackendRoomState(st);
                      if (hasFirebaseUser) {
                        await updateCallHallMemberState(roomId, actorUser.uid, { isMuted: nextMute });
                      }
                      if (nextMute) stopLocalMicMonitor();
                      else void startLocalMicMonitor(-1);
                    }}
                    className={`px-3.5 py-2 rounded-2xl text-xs font-bold flex items-center gap-1.5 cursor-pointer ${
                      myCallEntry?.isMuted ? 'bg-rose-500 text-white' : 'bg-emerald-500 text-white'
                    }`}
                  >
                    {myCallEntry?.isMuted ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
                    <span>{myCallEntry?.isMuted ? 'المايك مكتوم' : 'المايك مفتوح في الاتصال'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={async () => {
                      if (!actorUser || !myCallEntry) return;
                      const nextHand = !myCallEntry.handRaised;
                      const st = await postBackendRoomAction(roomId, {
                        action: 'update_call',
                        uid: actorUser.uid,
                        patch: { handRaised: nextHand, isHandRaised: nextHand },
                      });
                      if (st) setBackendRoomState(st);
                      if (hasFirebaseUser) {
                        void updateCallHallMemberState(roomId, actorUser.uid, { handRaised: nextHand });
                      }
                    }}
                    className={`px-3.5 py-2 rounded-2xl text-xs font-bold flex items-center gap-1.5 cursor-pointer ${
                      myCallEntry?.handRaised ? 'bg-amber-400 text-slate-950' : 'bg-white/15 text-white'
                    }`}
                  >
                    <Hand className="w-4 h-4" />
                    <span>{myCallEntry?.handRaised ? 'اليد مرفوعة ✋' : 'رفع اليد للتحدث'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={async () => {
                      stopLocalMicMonitor();
                      if (actorUser) {
                        const st = await postBackendRoomAction(roomId, {
                          action: 'leave_call',
                          uid: actorUser.uid,
                        });
                        if (st) setBackendRoomState(st);
                        if (hasFirebaseUser) await leaveOrKickCallHallMember(roomId, actorUser.uid);
                      }
                    }}
                    className="px-3.5 py-2 rounded-2xl text-xs font-bold bg-rose-600/80 hover:bg-rose-600 text-white flex items-center gap-1.5 cursor-pointer"
                  >
                    <PhoneOff className="w-4 h-4" />
                    <span>مغادرة المكالمة</span>
                  </button>
                </>
              )}

              <button
                type="button"
                onClick={() => setEarMonitorOn((v) => !v)}
                className={`px-3 py-2 rounded-2xl text-xs font-bold border flex items-center gap-1.5 cursor-pointer ${
                  earMonitorOn ? 'bg-cyan-500/20 border-cyan-300 text-cyan-200' : 'bg-white/10 border-white/20 text-white/75'
                }`}
              >
                <Headphones className="w-4 h-4" />
                <span>{earMonitorOn ? 'سماع صوتي أثناء الاتصال: مفعل' : 'تفعيل سماع صوتي'}</span>
              </button>
            </div>

            {visibleCallMembers.length === 0 ? (
              <div className="rounded-2xl p-6 text-center bg-white/5 border border-white/10 text-xs text-white/75">
                لا يوجد مشاركون في قاعة الاتصال بعد — اضغط «انضمام إلى قاعة الاتصال الجماعي» لبدء المحادثة الصوتية الجماعية.
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
                {visibleCallMembers.map((cm) => {
                  const isMe = cm.uid === actorUser?.uid;
                  return (
                    <div
                      key={cm.uid}
                      className="rounded-2xl p-3 bg-white/10 border border-white/15 flex items-center justify-between gap-2"
                    >
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5">
                          <span className="text-xs sm:text-sm font-bold truncate">
                            {cm.displayName} {isMe ? '(أنت)' : ''}
                          </span>
                          {cm.handRaised && <span className="text-xs">✋</span>}
                        </div>
                        <p className="text-[11px] text-white/70">
                          {cm.isMuted || effectiveRoom.callHallMuteAll ? 'مكتوم الصوت' : 'متاح للتحدث 🎙️'}
                        </p>
                      </div>
                      {canModerateRoom && (
                        <div className="flex items-center gap-1 shrink-0">
                          <button
                            type="button"
                            onClick={async () => {
                              const st = await postBackendRoomAction(roomId, {
                                action: 'update_call',
                                uid: cm.uid,
                                patch: { isMuted: !cm.isMuted },
                              });
                              if (st) setBackendRoomState(st);
                              if (hasFirebaseUser) {
                                void updateCallHallMemberState(roomId, cm.uid, { isMuted: !cm.isMuted });
                              }
                            }}
                            className="p-1.5 rounded-lg bg-white/15 hover:bg-white/25 cursor-pointer"
                            title={cm.isMuted ? 'فتح المايك' : 'كتم المايك'}
                          >
                            {cm.isMuted ? <Mic className="w-3.5 h-3.5 text-emerald-300" /> : <MicOff className="w-3.5 h-3.5 text-amber-300" />}
                          </button>
                          <button
                            type="button"
                            onClick={async () => {
                              const open = seatSlots.find((s) => !s.occupantUid && !s.isLocked);
                              if (!open) {
                                notify('كل المقاعد مشغولة — أفرغ مقعداً أولاً.');
                                return;
                              }
                              await syncSeatModeration(open.seatIndex, {
                                occupantUid: cm.uid,
                                occupantName: cm.displayName,
                                occupantRole: cm.role === 'developer' ? 'subscriber' : cm.role,
                                isLocked: false,
                                isMuted: false,
                                isSpeaking: false,
                              });
                              notify(`تم إصعاد ${cm.displayName} إلى المقعد ${formatDigits(open.seatIndex + 1)}`);
                            }}
                            className="p-1.5 rounded-lg bg-cyan-500/30 hover:bg-cyan-500/50 cursor-pointer"
                            title="إصعاد إلى مقعد المنصة"
                          >
                            <UserPlus className="w-3.5 h-3.5 text-cyan-200" />
                          </button>
                          <button
                            type="button"
                            onClick={async () => {
                              const st = await postBackendRoomAction(roomId, {
                                action: 'leave_call',
                                uid: cm.uid,
                              });
                              if (st) setBackendRoomState(st);
                              if (hasFirebaseUser) void leaveOrKickCallHallMember(roomId, cm.uid);
                            }}
                            className="p-1.5 rounded-lg bg-rose-600/70 hover:bg-rose-600 cursor-pointer"
                            title="إنزال من قاعة الاتصال"
                          >
                            <UserMinus className="w-3.5 h-3.5 text-white" />
                          </button>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        );
      })()}

      {/* Mode 4: Group Religious Competitions & Live Q&A (المسابقات الدينية الجماعية) */}
      {workspaceTab === 'quiz' && (() => {
        const filteredBank =
          quizTopic === 'all'
            ? COMPETITION_QUESTIONS_BANK
            : COMPETITION_QUESTIONS_BANK.filter((q) => q.category === quizTopic);
        const activeQ = filteredBank[quizIndex % filteredBank.length] || COMPETITION_QUESTIONS_BANK[0];
        const myKey = actorUser?.uid || 'local_guest';
        const myName = actorUser?.displayName || 'أنت (مشارك محلي)';

        const leaderboardEntries = Object.entries(quizRoundScores)
          .map(([uid, info]) => ({ uid, ...info }))
          .sort((a, b) => b.score - a.score);

        const handlePickQuizOption = (idx: number) => {
          if (quizPickedOption !== null) return;
          setQuizPickedOption(idx);
          const correct = idx === activeQ.correctIndex;
          playTasbeehTap(correct);
          if (correct) {
            setQuizRoundScores((prev) => {
              const cur = prev[myKey]?.score || 0;
              const next = {
                ...prev,
                [myKey]: { name: myName, score: cur + activeQ.points },
              };
              try {
                localStorage.setItem('maalem_group_quiz_scores_v1', JSON.stringify(next));
              } catch {
                // ignore
              }
              return next;
            });
            notify(`إجابة صحيحة! +${formatDigits(activeQ.points)} نقطة في رصيد المسابقة.`);
          } else {
            notify('حاول في السؤال التالي — راجع التفسير بالأسفل.');
          }
        };

        const handleNextRound = () => {
          setQuizIndex((i) => (i + 1) % filteredBank.length);
          setQuizPickedOption(null);
        };

        const handleAnnounceQuestionInChat = async () => {
          const member = await requestMemberSignIn();
          if (!member) return;
          const qText = `🏆 سؤال المسابقة الجماعية (${activeQ.categoryLabel}): ${activeQ.question}`;
          const st = await postBackendRoomAction(roomId, {
            action: 'send_chat',
            uid: member.uid,
            name: member.displayName || 'عضو مشارك',
            role: accessRole,
            text: qText,
          });
          if (st) setBackendRoomState(st);
          if (hasFirebaseUser) {
            await postCommunityMessage(member, accessRole, qText);
          }
          notify('تم نشر السؤال في الدردشة الجماعية للمشاركين!');
        };

        return (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
            <div
              className="lg:col-span-8 rounded-3xl p-5 sm:p-6 border space-y-4"
              style={{
                backgroundColor: 'var(--bg-surface)',
                borderColor: 'var(--border-subtle)',
                boxShadow: 'var(--shadow-card)',
              }}
            >
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="font-arabic-display text-xl font-bold text-[var(--text-primary)] flex items-center gap-2">
                    <Award className="w-5 h-5 text-[var(--accent-gold)]" />
                    <span>المسابقات والأسئلة الدينية الجماعية</span>
                  </h2>
                  <p className="text-xs text-[var(--text-muted)] mt-0.5">
                    جولات تفاعلية في القرآن والسيرة والفقه بمشاركة الحاضرين في المجلس المباشر
                  </p>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {(
                    [
                      { id: 'all', label: 'الكل' },
                      { id: 'quran', label: 'القرآن' },
                      { id: 'seerah', label: 'السيرة' },
                      { id: 'fiqh', label: 'الفقه' },
                    ] as const
                  ).map((tp) => (
                    <button
                      key={tp.id}
                      type="button"
                      onClick={() => {
                        setQuizTopic(tp.id);
                        setQuizIndex(0);
                        setQuizPickedOption(null);
                      }}
                      className="min-h-[36px] px-3 py-1 rounded-xl text-xs font-bold border"
                      style={{
                        backgroundColor: quizTopic === tp.id ? 'var(--accent-primary)' : 'var(--bg-surface-alt)',
                        color: quizTopic === tp.id ? 'var(--accent-contrast)' : 'var(--text-secondary)',
                        borderColor: 'var(--border-subtle)',
                      }}
                    >
                      {tp.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-bold">
                <span className="text-[var(--accent-gold)]">
                  السؤال {formatDigits((quizIndex % filteredBank.length) + 1)} من {formatDigits(filteredBank.length)} · {activeQ.categoryLabel}
                </span>
                <span className="text-[var(--accent-primary)]">
                  قيمة السؤال: {formatDigits(activeQ.points)} نقطة
                </span>
              </div>

              <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface-alt)] p-4 sm:p-5">
                <h3 className="text-base sm:text-lg font-bold font-arabic-serif leading-relaxed text-[var(--text-primary)]">
                  {activeQ.question}
                </h3>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {activeQ.options.map((opt, idx) => {
                  const picked = quizPickedOption === idx;
                  const isCorrect = idx === activeQ.correctIndex;
                  const revealed = quizPickedOption !== null;
                  return (
                    <button
                      key={idx}
                      type="button"
                      disabled={revealed}
                      onClick={() => handlePickQuizOption(idx)}
                      className="min-h-[48px] px-4 py-3 rounded-2xl border text-start text-xs sm:text-sm font-bold transition"
                      style={{
                        backgroundColor: revealed
                          ? isCorrect
                            ? 'rgba(16,185,129,0.18)'
                            : picked
                            ? 'rgba(239,68,68,0.16)'
                            : 'var(--bg-surface-alt)'
                          : 'var(--bg-surface-alt)',
                        borderColor: revealed
                          ? isCorrect
                            ? '#10b981'
                            : picked
                            ? '#ef4444'
                            : 'var(--border-subtle)'
                          : 'var(--border-subtle)',
                      }}
                    >
                      {formatDigits(idx + 1)}. {opt}
                    </button>
                  );
                })}
              </div>

              {quizPickedOption !== null && (
                <div className="rounded-2xl border border-[var(--accent-gold)]/40 bg-[var(--gold-soft)] p-3.5 text-xs sm:text-sm leading-relaxed text-[var(--text-primary)]">
                  <strong>الفائدة العلمية: </strong>
                  {activeQ.explanation}
                </div>
              )}

              <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                {isStaff && (
                  <button
                    type="button"
                    onClick={() => void handleAnnounceQuestionInChat()}
                    className="min-h-[42px] px-4 py-2 rounded-xl border border-[var(--accent-primary)] bg-[var(--accent-soft)] text-[var(--accent-primary)] text-xs font-bold inline-flex items-center gap-1.5"
                  >
                    <Send className="w-3.5 h-3.5" />
                    <span>طرح السؤال في الدردشة الجماعية</span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={handleNextRound}
                  className="min-h-[42px] px-5 py-2 rounded-xl bg-[var(--accent-primary)] text-[var(--accent-contrast)] text-xs font-bold ms-auto"
                >
                  السؤال التالي
                </button>
              </div>
            </div>

            {/* Live Group Leaderboard */}
            <aside
              className="lg:col-span-4 rounded-3xl p-5 border space-y-3"
              style={{
                backgroundColor: 'var(--bg-surface)',
                borderColor: 'var(--border-subtle)',
                boxShadow: 'var(--shadow-card)',
              }}
            >
              <div className="flex items-center justify-between">
                <h3 className="text-sm sm:text-base font-bold text-[var(--text-primary)] flex items-center gap-2">
                  <Trophy className="w-4 h-4 text-[var(--accent-gold)]" />
                  <span>ترتيب المتسابقين</span>
                </h3>
                <span className="text-[11px] font-bold text-[var(--text-muted)]">
                  المتواجدون: {formatDigits(participants.filter((p) => p.online).length || 1)}
                </span>
              </div>

              <div className="space-y-2 max-h-72 overflow-y-auto">
                {leaderboardEntries.length === 0 ? (
                  <div className="rounded-2xl bg-[var(--bg-surface-alt)] p-4 text-center text-xs text-[var(--text-muted)]">
                    أجب عن السؤال الأول لتسجيل اسمك في لوحة المتسابقين!
                  </div>
                ) : (
                  leaderboardEntries.map((entry, rank) => (
                    <div
                      key={entry.uid}
                      className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-alt)] px-3 py-2.5 flex items-center justify-between text-xs"
                    >
                      <div className="flex items-center gap-2 min-w-0">
                        <span className="w-6 h-6 rounded-lg bg-[var(--gold-soft)] text-[var(--accent-gold)] font-bold flex items-center justify-center shrink-0">
                          {formatDigits(rank + 1)}
                        </span>
                        <span className="font-bold truncate">{entry.name}</span>
                      </div>
                      <span className="font-bold text-[var(--accent-primary)] shrink-0">
                        {formatDigits(entry.score)} نقطة
                      </span>
                    </div>
                  ))
                )}
              </div>
            </aside>
          </div>
        );
      })()}

      {/* Mode 2: Gathering Circles Program (برنامج التجمع والحلقات) */}
      {workspaceTab === 'gathering' && (
        <div className="space-y-4">
          {statusNotice && (
            <div
              className="rounded-2xl px-4 py-2.5 text-xs font-bold border"
              style={{
                backgroundColor: 'var(--accent-soft)',
                borderColor: 'var(--accent-primary)',
                color: 'var(--accent-primary)',
              }}
            >
              {statusNotice}
            </div>
          )}

          <div
            className="rounded-3xl p-5 sm:p-6 border"
            style={{
              backgroundColor: 'var(--bg-surface)',
              borderColor: 'var(--border-subtle)',
              boxShadow: 'var(--shadow-card)',
            }}
          >
            <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
              <div>
                <h2 className="font-arabic-display text-xl sm:text-2xl font-bold" style={{ color: 'var(--text-primary)' }}>
                  برنامج التجمع الإيماني والحلقات الجماعية
                </h2>
                <p className="text-xs sm:text-sm mt-1" style={{ color: 'var(--text-secondary)' }}>
                  اختر حلقة الذكر أو الختمة أو مدارسة العلم وسجّل حضورك ليظهر لإخوانك في التجمع المباشر
                </p>
              </div>
              {!actorUser && (
                <button
                  type="button"
                  onClick={() => void requestMemberSignIn()}
                  className="px-4 py-2.5 rounded-2xl text-xs font-bold cursor-pointer"
                  style={{
                    backgroundColor: 'var(--accent-primary)',
                    color: 'var(--accent-contrast)',
                  }}
                >
                  تسجيل الدخول للمشاركة
                </button>
              )}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {GATHERING_CIRCLES.map((circle) => {
                const circleMembers = participants.filter((p) => p.circleId === circle.id);
                const circleOnline = circleMembers.filter((p) => p.online).length;
                const isJoined = myParticipantRecord?.circleId === circle.id;

                return (
                  <div
                    key={circle.id}
                    className="rounded-2xl p-4 border flex flex-col justify-between gap-3"
                    style={{
                      backgroundColor: isJoined ? 'var(--accent-soft)' : 'var(--bg-surface-alt)',
                      borderColor: isJoined ? 'var(--accent-primary)' : 'var(--border-subtle)',
                    }}
                  >
                    <div className="space-y-2">
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <div
                            className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0"
                            style={{
                              backgroundColor: 'var(--bg-surface)',
                              color: 'var(--accent-primary)',
                              border: '1px solid var(--border-subtle)',
                            }}
                          >
                            <BookOpen className="w-4 h-4" />
                          </div>
                          <div>
                            <h3 className="text-sm sm:text-base font-bold" style={{ color: 'var(--text-primary)' }}>
                              {circle.titleAr}
                            </h3>
                            <p className="text-[11px] flex items-center gap-1" style={{ color: 'var(--text-muted)' }}>
                              <CalendarClock className="w-3.5 h-3.5" />
                              <span>{circle.scheduleAr}</span>
                            </p>
                          </div>
                        </div>
                        {isJoined && (
                          <span
                            className="px-2 py-0.5 rounded-lg text-[10px] font-bold flex items-center gap-1 shrink-0"
                            style={{ backgroundColor: 'var(--accent-primary)', color: 'var(--accent-contrast)' }}
                          >
                            <UserCheck className="w-3 h-3" />
                            <span>منضم</span>
                          </span>
                        )}
                      </div>

                      <p className="text-xs leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
                        {circle.subtitleAr}
                      </p>

                      <div className="flex flex-wrap items-center gap-2 text-[11px] font-semibold">
                        <span
                          className="px-2.5 py-1 rounded-xl"
                          style={{ backgroundColor: 'var(--bg-surface)', color: 'var(--accent-gold)' }}
                        >
                          الورد المقترح: {circle.goalAr}
                        </span>
                        <span
                          className="px-2.5 py-1 rounded-xl"
                          style={{ backgroundColor: 'var(--bg-surface)', color: 'var(--text-primary)' }}
                        >
                          المسجلون: {formatDigits(circleMembers.length)} ({formatDigits(circleOnline)} متصل)
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 pt-2 border-t" style={{ borderColor: 'var(--border-subtle)' }}>
                      <button
                        type="button"
                        disabled={joiningCircleId === circle.id}
                        onClick={() => void handleJoinCircle(circle.id, circle.titleAr)}
                        className="flex-1 min-h-[38px] px-3 py-1.5 rounded-xl text-xs font-bold cursor-pointer disabled:opacity-60"
                        style={{
                          backgroundColor: isJoined ? 'var(--bg-surface)' : 'var(--accent-primary)',
                          color: isJoined ? 'var(--accent-primary)' : 'var(--accent-contrast)',
                          border: isJoined ? '1px solid var(--accent-primary)' : 'none',
                        }}
                      >
                        {joiningCircleId === circle.id
                          ? 'جاري التسجيل...'
                          : isJoined
                            ? 'تحديث حضوري في الحلقة'
                            : 'انضم وسجّل حضورك'}
                      </button>

                      <button
                        type="button"
                        onClick={() => void handleCopyCircleInvite(circle.titleAr, circle.scheduleAr)}
                        className="min-h-[38px] px-3 py-1.5 rounded-xl text-xs font-semibold flex items-center gap-1 cursor-pointer"
                        style={{
                          backgroundColor: 'var(--bg-surface)',
                          color: 'var(--text-secondary)',
                          border: '1px solid var(--border-subtle)',
                        }}
                        title="نسخ دعوة التجمع"
                      >
                        <Copy className="w-3.5 h-3.5" />
                        <span>دعوة</span>
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* Mode 3: Live Participants Directory & Direct 1-on-1 Messaging */}
      {workspaceTab === 'participants' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
          {/* Participants List */}
          <div
            className="lg:col-span-6 rounded-3xl p-4 sm:p-5 border space-y-3"
            style={{
              backgroundColor: 'var(--bg-surface)',
              borderColor: 'var(--border-subtle)',
              boxShadow: 'var(--shadow-card)',
            }}
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="text-base font-bold" style={{ color: 'var(--text-primary)' }}>
                  دليل المشاركين المتواجدين
                </h2>
                <p className="text-[11px]" style={{ color: 'var(--text-muted)' }}>
                  المشاركون المتواجدون الآن: {formatDigits(onlineParticipantsCount)} · الإجمالي: {formatDigits(participants.length)}
                </p>
              </div>
              {!actorUser && (
                <button
                  type="button"
                  onClick={() => void requestMemberSignIn()}
                  className="px-3 py-1.5 rounded-xl text-xs font-bold cursor-pointer"
                  style={{
                    backgroundColor: 'var(--accent-primary)',
                    color: 'var(--accent-contrast)',
                  }}
                >
                  دخول للتواصل
                </button>
              )}
            </div>

            {!actorUser ? (
              <div
                className="rounded-2xl p-6 text-center space-y-3"
                style={{ backgroundColor: 'var(--bg-surface-alt)' }}
              >
                <Users className="w-8 h-8 mx-auto" style={{ color: 'var(--accent-primary)' }} />
                <p className="text-xs sm:text-sm font-medium" style={{ color: 'var(--text-secondary)' }}>
                  سجّل عضويتك (من التطبيق أو عبر فيسبوك أو جوجل) لعرض المشاركين المتواجدين ومراسلتهم في الخير.
                </p>
              </div>
            ) : (
              <>
                <div className="relative">
                  <Search
                    className="w-4 h-4 absolute top-1/2 -translate-y-1/2 pointer-events-none right-3"
                    style={{ color: 'var(--text-muted)' }}
                  />
                  <input
                    type="search"
                    value={participantSearch}
                    onChange={(e) => setParticipantSearch(e.target.value)}
                    placeholder="ابحث بالاسم أو الولاية..."
                    className="w-full min-h-[40px] pr-9 pl-3 py-2 rounded-xl text-xs border outline-none"
                    style={{
                      backgroundColor: 'var(--bg-surface-alt)',
                      borderColor: 'var(--border-subtle)',
                      color: 'var(--text-primary)',
                    }}
                  />
                </div>

                <div className="max-h-96 overflow-y-auto space-y-2 pr-0.5">
                  {filteredParticipants.length === 0 ? (
                    <p className="text-center py-6 text-xs" style={{ color: 'var(--text-muted)' }}>
                      لا يوجد مشاركون مطابقون للبحث حالياً.
                    </p>
                  ) : (
                    filteredParticipants.map((p) => {
                      const isMe = p.uid === actorUser.uid;
                      const circleInfo = GATHERING_CIRCLES.find((c) => c.id === p.circleId);
                      return (
                        <div
                          key={p.uid}
                          className="rounded-2xl p-3 border flex items-center justify-between gap-2.5"
                          style={{
                            backgroundColor: isMe ? 'var(--accent-soft)' : 'var(--bg-surface-alt)',
                            borderColor: isMe ? 'var(--accent-primary)' : 'var(--border-subtle)',
                          }}
                        >
                          <div className="min-w-0 flex-1">
                            <div className="flex items-center gap-2">
                              <span
                                className={`w-2.5 h-2.5 rounded-full shrink-0 ${
                                  p.online ? 'bg-emerald-500' : 'bg-slate-400'
                                }`}
                                title={p.online ? 'متصل الآن' : 'غير متصل'}
                              />
                              <span className="text-xs sm:text-sm font-bold truncate" style={{ color: 'var(--text-primary)' }}>
                                {p.displayName} {isMe ? '(أنت)' : ''}
                              </span>
                            </div>
                            <div className="mt-1 flex flex-wrap items-center gap-2 text-[11px]" style={{ color: 'var(--text-muted)' }}>
                              <span className="inline-flex items-center gap-1">
                                <MapPin className="w-3 h-3" />
                                {p.wilaya}
                              </span>
                              <span>·</span>
                              <span>{circleInfo?.titleAr || 'حلقة الفجر'}</span>
                              <span>·</span>
                              <span>{formatDigits(p.dhikrScore)} تسبيحة</span>
                            </div>
                          </div>

                          {!isMe && (
                            <button
                              type="button"
                              disabled={openingDmUid === p.uid}
                              onClick={() => void handleOpenPrivateChat(p)}
                              className="px-3 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 shrink-0 cursor-pointer disabled:opacity-60"
                              style={{
                                backgroundColor: 'var(--accent-primary)',
                                color: 'var(--accent-contrast)',
                              }}
                            >
                              <MessageCircle className="w-3.5 h-3.5" />
                              <span>{openingDmUid === p.uid ? 'فتح...' : 'مراسلة'}</span>
                            </button>
                          )}
                        </div>
                      );
                    })
                  )}
                </div>
              </>
            )}
          </div>

          {/* Direct 1-on-1 Chat Panel & Recent Conversations */}
          <div
            className="lg:col-span-6 rounded-3xl p-4 sm:p-5 border space-y-3"
            style={{
              backgroundColor: 'var(--bg-surface)',
              borderColor: 'var(--border-subtle)',
              boxShadow: 'var(--shadow-card)',
            }}
          >
            <div className="flex items-center justify-between gap-2">
              <div>
                <h2 className="text-base font-bold" style={{ color: 'var(--text-primary)' }}>
                  التواصل الخاص الآمن (رسالة ثنائية)
                </h2>
                <p className="text-[11px]" style={{ color: 'var(--text-muted)' }}>
                  المحادثات محمية ومرئية لطرفي المحادثة فقط
                </p>
              </div>
              {activeThread && (
                <button
                  type="button"
                  onClick={() => setActiveThread(null)}
                  className="px-2.5 py-1 rounded-xl text-xs font-semibold cursor-pointer"
                  style={{
                    backgroundColor: 'var(--bg-surface-alt)',
                    color: 'var(--text-secondary)',
                  }}
                >
                  المحادثات ({formatDigits(directThreads.length)})
                </button>
              )}
            </div>

            {!actorUser ? (
              <p className="text-center py-10 text-xs" style={{ color: 'var(--text-muted)' }}>
                سجّل الدخول لبدء مراسلة خاصة مع أحد المشاركين في حلقات التجمع.
              </p>
            ) : !activeThread ? (
              <div className="space-y-2">
                {directThreads.length === 0 ? (
                  <div
                    className="rounded-2xl p-6 text-center space-y-2"
                    style={{ backgroundColor: 'var(--bg-surface-alt)' }}
                  >
                    <MessagesSquare className="w-7 h-7 mx-auto" style={{ color: 'var(--accent-gold)' }} />
                    <p className="text-xs leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
                      اختر أي مشارك من القائمة واضغط «مراسلة» لفتح محادثة خاصة فورية في الخير والدعاء.
                    </p>
                  </div>
                ) : (
                  directThreads.map((th) => {
                    const otherIdx = th.participantIds[0] === actorUser.uid ? 1 : 0;
                    const peerName = th.participantNames[otherIdx] || 'مشارك';
                    return (
                      <button
                        key={th.threadId}
                        type="button"
                        onClick={() => setActiveThread(th)}
                        className="w-full text-start rounded-2xl p-3 border flex items-center justify-between gap-2 cursor-pointer transition-colors"
                        style={{
                          backgroundColor: 'var(--bg-surface-alt)',
                          borderColor: 'var(--border-subtle)',
                        }}
                      >
                        <div className="min-w-0 flex-1">
                          <p className="text-xs sm:text-sm font-bold truncate" style={{ color: 'var(--text-primary)' }}>
                            {peerName}
                          </p>
                          <p className="text-[11px] truncate mt-0.5" style={{ color: 'var(--text-muted)' }}>
                            {th.lastMessage || 'محادثة جديدة — ابدأ بالسلام'}
                          </p>
                        </div>
                        <MessageCircle className="w-4 h-4 shrink-0" style={{ color: 'var(--accent-primary)' }} />
                      </button>
                    );
                  })
                )}
              </div>
            ) : (
              <div className="space-y-3">
                <div
                  className="rounded-2xl px-3.5 py-2 flex items-center justify-between"
                  style={{ backgroundColor: 'var(--accent-soft)' }}
                >
                  <span className="text-xs sm:text-sm font-bold" style={{ color: 'var(--accent-primary)' }}>
                    محادثة مع:{' '}
                    {activeThread.participantIds[0] === actorUser.uid
                      ? activeThread.participantNames[1]
                      : activeThread.participantNames[0]}
                  </span>
                </div>

                <div className="max-h-64 overflow-y-auto space-y-2 pr-0.5">
                  {directMessages.length === 0 ? (
                    <p className="text-center py-6 text-xs" style={{ color: 'var(--text-muted)' }}>
                      ابدأ بتحية الإسلام والدعاء لأخيك بظهر الغيب.
                    </p>
                  ) : (
                    directMessages.map((dm) => {
                      const mine = dm.senderUid === actorUser.uid;
                      return (
                        <div
                          key={dm.msgId}
                          className={`rounded-2xl px-3 py-2 text-xs sm:text-sm max-w-[85%] ${
                            mine ? 'ms-auto' : 'me-auto'
                          }`}
                          style={{
                            backgroundColor: mine ? 'var(--accent-primary)' : 'var(--bg-surface-alt)',
                            color: mine ? 'var(--accent-contrast)' : 'var(--text-primary)',
                            border: mine ? 'none' : '1px solid var(--border-subtle)',
                          }}
                        >
                          <p className="break-words leading-relaxed">{dm.text}</p>
                        </div>
                      );
                    })
                  )}
                </div>

                <form onSubmit={(e) => void handleSendDirectMessage(e)} className="flex items-center gap-2 min-w-0 w-full">
                  <input
                    type="text"
                    value={dmText}
                    onChange={(e) => setDmText(e.target.value)}
                    placeholder="اكتب رسالتك الخاصة هنا..."
                    maxLength={800}
                    className="flex-1 min-w-0 w-full rounded-2xl px-3.5 py-2.5 text-xs sm:text-sm border outline-none"
                    style={{
                      backgroundColor: 'var(--bg-surface-alt)',
                      borderColor: 'var(--border-subtle)',
                      color: 'var(--text-primary)',
                    }}
                  />
                  <button
                    type="submit"
                    disabled={sendingDm || !dmText.trim()}
                    className="px-4 py-2.5 rounded-2xl text-xs font-bold flex items-center gap-1.5 cursor-pointer disabled:opacity-50 shrink-0"
                    style={{
                      backgroundColor: 'var(--accent-primary)',
                      color: 'var(--accent-contrast)',
                    }}
                  >
                    <Send className="w-4 h-4" />
                    <span>إرسال</span>
                  </button>
                </form>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Mode 1: Multi-Room Live Audio Stage, YouTube Sync, Gifts & Group Chat */}
      {workspaceTab === 'stage' && (
      <>
      {/* Multi-Room Switcher & Member/Guest Mode Bar */}
      <div
        className="rounded-2xl p-2.5 border flex flex-wrap items-center justify-between gap-2"
        style={{
          backgroundColor: 'var(--bg-surface)',
          borderColor: 'var(--border-subtle)',
        }}
      >
        <div className="flex flex-wrap items-center gap-1.5">
          {MULTI_ROOMS.map((r) => {
            const active = roomId === r.id;
            return (
              <button
                key={r.id}
                type="button"
                onClick={() => {
                  stopLocalMicMonitor();
                  setRoomId(r.id);
                }}
                className="min-h-[36px] px-3 py-1.5 rounded-xl text-xs font-bold border transition-colors cursor-pointer"
                style={{
                  backgroundColor: active ? 'var(--accent-primary)' : 'var(--bg-surface-alt)',
                  color: active ? 'var(--accent-contrast)' : 'var(--text-primary)',
                  borderColor: active ? 'var(--accent-primary)' : 'var(--border-subtle)',
                }}
              >
                {r.labelAr}
              </button>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setShowGiftStoreModal(true)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-extrabold bg-gradient-to-r from-amber-500/25 to-yellow-500/20 text-amber-600 border border-amber-500/40 cursor-pointer hover:brightness-105 transition"
            title="عرض رصيد الكوينز ومضاعفته ومتجر الهدايا"
          >
            <Coins className="w-4 h-4 text-amber-500" />
            <span>{formatDigits(effectiveCoins)} عملة</span>
            <span className="px-1.5 py-0.5 rounded-md bg-emerald-500/20 text-emerald-700 text-[10px]">
              ×{formatDigits(getEngagementMultiplier(actorUser?.uid))}
            </span>
          </button>
          <div className="inline-flex rounded-xl border border-[var(--border-subtle)] p-0.5 bg-[var(--bg-surface-alt)] text-[11px] font-bold">
            <button
              type="button"
              onClick={() => setViewerMode('member')}
              className="px-2.5 py-1 rounded-lg cursor-pointer"
              style={{
                backgroundColor: viewerMode === 'member' ? 'var(--accent-primary)' : 'transparent',
                color: viewerMode === 'member' ? 'var(--accent-contrast)' : 'var(--text-secondary)',
              }}
            >
              عضو مشارك
            </button>
            <button
              type="button"
              onClick={() => setViewerMode('guest')}
              className="px-2.5 py-1 rounded-lg cursor-pointer"
              style={{
                backgroundColor: viewerMode === 'guest' ? 'var(--accent-gold)' : 'transparent',
                color: viewerMode === 'guest' ? '#ffffff' : 'var(--text-secondary)',
              }}
            >
              مستمع زائر
            </button>
          </div>
        </div>
      </div>

      {/* Top Interactive Bigo-Live-Style Stage Header & Seats */}
      <div
        className="relative w-full max-w-full min-w-0 overflow-x-clip rounded-3xl p-3.5 sm:p-5 text-white shadow-xl border"
        style={{
          backgroundImage: stageTheme.bgGradient,
          borderColor: stageTheme.ring,
        }}
      >
        {/* Floating emoji reactions */}
        <div className="pointer-events-none absolute bottom-16 left-1/2 -translate-x-1/2 z-30 flex items-center justify-center">
          {floatingReactions.map((r) => (
            <span
              key={r.id}
              className="text-2xl animate-bounce"
              style={{ transform: `translateX(${r.xOffset}px)` }}
            >
              {r.emoji}
            </span>
          ))}
        </div>

        {/* Stage Top Bar (Responsive Wrapped Toolbar — Zero Mobile Clipping) */}
        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3 mb-4">
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-1.5 mb-1.5">
              <span
                className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-bold ${
                  effectiveRoom.isLive ? 'bg-red-500/90 text-white' : 'bg-white/15 text-white/85'
                }`}
              >
                <Radio className={`w-3.5 h-3.5 ${effectiveRoom.isLive ? 'animate-pulse' : ''}`} />
                {effectiveRoom.isLive ? 'بث حي مباشر' : 'الغرفة في وضع الهدوء'}
              </span>
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-white/15 text-white/95">
                <Users className="w-3.5 h-3.5" />
                {formatDigits(occupiedCount)} / {formatDigits(effectiveRoom.seatCount)} مقاعد مشغولة
              </span>
              <span
                className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold border ${
                  wsAudioConnected
                    ? 'bg-emerald-500/20 border-emerald-300/40 text-emerald-200'
                    : 'bg-white/10 border-white/20 text-white/75'
                }`}
              >
                <Volume2 className="w-3 h-3" />
                {wsAudioConnected
                  ? activeRemoteVoiceName
                    ? `يتحدث الآن: ${activeRemoteVoiceName}`
                    : 'قناة الصوت الشبكية متصلة ✓'
                  : 'جاري ربط قناة الصوت...'}
              </span>
              {effectiveRoom.assistantName && (
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-emerald-400/25 text-emerald-200 border border-emerald-300/30">
                  <UserCheck className="w-3.5 h-3.5" />
                  معلم/مساعد الحلقة: {effectiveRoom.assistantName}
                </span>
              )}
            </div>
            <h2 className="font-arabic-display text-lg sm:text-2xl font-bold leading-snug text-white">
              {effectiveRoom.title}
            </h2>
            {effectiveRoom.announcement && (
              <p className="mt-1 text-xs sm:text-sm text-white/85 leading-relaxed">
                {effectiveRoom.announcement}
              </p>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-1.5 sm:gap-2 w-full sm:w-auto sm:justify-end">
            <button
              type="button"
              onClick={() => {
                if (playCtxRef.current?.state === 'suspended') {
                  void playCtxRef.current.resume().catch(() => undefined);
                }
                setSpeakerReceiverMuted((v) => !v);
              }}
              className={`px-2.5 py-1.5 rounded-xl text-[11px] sm:text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer border ${
                speakerReceiverMuted
                  ? 'bg-rose-500/80 text-white border-rose-300'
                  : 'bg-cyan-500/25 text-cyan-100 border-cyan-300/40'
              }`}
              title="تشغيل أو كتم سماع أصوات المتحدثين في الغرفة"
            >
              <Volume2 className="w-3.5 h-3.5" />
              <span>{speakerReceiverMuted ? 'الصوت مكتوم 🔇' : 'الاستماع مفعل 🔊'}</span>
            </button>
            {onOpenPodcastStudio && (
              <button
                type="button"
                onClick={onOpenPodcastStudio}
                className="px-2.5 py-1.5 rounded-xl text-[11px] sm:text-xs font-bold flex items-center gap-1.5 bg-emerald-400 text-slate-950 hover:bg-emerald-300 transition-colors cursor-pointer shadow-sm"
              >
                <Radio className="w-3.5 h-3.5" />
                <span>استوديو البودكاست</span>
              </button>
            )}
            <button
              type="button"
              onClick={() => setPodcastLiveMode((v) => !v)}
              className={`px-2.5 py-1.5 rounded-xl text-[11px] sm:text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer border ${
                podcastLiveMode
                  ? 'bg-rose-500 text-white border-rose-300'
                  : 'bg-white/15 text-white border-white/25 hover:bg-white/25'
              }`}
            >
              <Mic className="w-3.5 h-3.5" />
              <span>{podcastLiveMode ? 'بث البودكاست نشط' : 'وضع البودكاست'}</span>
            </button>
            {canModerateRoom && (
              <button
                type="button"
                onClick={() => setShowAdminDrawer((v) => !v)}
                className="px-2.5 py-1.5 rounded-xl text-[11px] sm:text-xs font-bold flex items-center gap-1.5 bg-amber-400 text-slate-950 hover:bg-amber-300 transition-colors cursor-pointer shadow-sm"
              >
                <Settings className="w-3.5 h-3.5" />
                <span>تحكم المنصة ({pendingRequests.length})</span>
              </button>
            )}
            {hasDeveloperPortalAccess(accessRole) && onOpenDeveloperSpace && (
              <button
                type="button"
                onClick={onOpenDeveloperSpace}
                className="px-2.5 py-1.5 rounded-xl text-[11px] sm:text-xs font-bold flex items-center gap-1.5 bg-white/15 hover:bg-white/25 text-white border border-white/20 cursor-pointer"
              >
                <Crown className="w-3.5 h-3.5 text-amber-300" />
                <span>فضاء المطور</span>
              </button>
            )}
          </div>
        </div>

        {/* Podcast Live Broadcast Banner inside Room */}
        {(podcastLiveMode || roomId === 'podcast_stage') && (
          <div className="mb-4 rounded-2xl p-3.5 bg-black/45 border border-rose-400/50 backdrop-blur-md space-y-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-xs font-extrabold text-rose-300">
                <span className="w-2.5 h-2.5 rounded-full bg-rose-500 animate-ping" />
                <span>بث بودكاست مباشر من القاعة</span>
              </div>
              <div className="flex items-end gap-0.5 h-4" dir="ltr">
                {[35, 75, 55, 95, 65, 85, 45, 70].map((h, i) => (
                  <span
                    key={i}
                    className="w-1 rounded-full bg-emerald-400 animate-pulse"
                    style={{ height: `${h}%`, animationDelay: `${i * 90}ms` }}
                  />
                ))}
              </div>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <input
                type="text"
                value={podcastEpisodeName}
                onChange={(e) => setPodcastEpisodeName(e.target.value)}
                placeholder="عنوان حلقة البودكاست..."
                className="flex-1 min-w-0 w-full sm:w-auto rounded-xl px-3 py-1.5 text-xs font-bold bg-white/10 border border-white/20 text-white outline-none"
              />
              {onOpenPodcastStudio && (
                <button
                  type="button"
                  onClick={onOpenPodcastStudio}
                  className="px-3 py-1.5 rounded-xl bg-amber-400 text-slate-950 text-xs font-extrabold cursor-pointer"
                >
                  فتح مسجل البودكاست الكامل ←
                </button>
              )}
            </div>
          </div>
        )}

        {/* Synced YouTube Player inside Room (when configured) */}
        {effectiveRoom.youtubeVideoId && (
          <div className="mb-4 rounded-2xl overflow-hidden border border-white/20 bg-black/50">
            <YouTubeEmbedPlayer
              videoId={effectiveRoom.youtubeVideoId}
              title={`بث متزامن في ${effectiveRoom.title}`}
              searchFallbackQuery={effectiveRoom.title}
            />
          </div>
        )}

        {/* Status Toast */}
        {statusNotice && (
          <div className="mb-3 rounded-xl px-3 py-2 text-xs font-bold bg-black/40 border border-white/20 text-amber-200">
            {statusNotice}
          </div>
        )}

        {/* Developer / Moderator / Circle Assistant Stage Controls Modal via Portal (Never clips on phone screens) */}
        {canModerateRoom &&
          showAdminDrawer &&
          typeof document !== 'undefined' &&
          createPortal(
            <div
              dir="rtl"
              className="fixed inset-0 z-[9992] flex items-center justify-center p-3 sm:p-4 bg-black/75 backdrop-blur-sm overflow-y-auto"
              onClick={() => setShowAdminDrawer(false)}
            >
              <div
                className="w-full max-w-[min(100vw-24px,38rem)] max-h-[86dvh] overflow-y-auto overflow-x-hidden rounded-3xl p-4 sm:p-5 bg-slate-950 border border-amber-400/45 text-white shadow-2xl space-y-3.5 my-auto"
                onClick={(e) => e.stopPropagation()}
              >
                <div className="flex items-center justify-between gap-2 border-b border-white/15 pb-2.5">
                  <div className="flex items-center gap-2 text-xs sm:text-sm font-bold text-amber-300 min-w-0">
                    <ShieldCheck className="w-4 h-4 shrink-0" />
                    <span className="truncate">لوحة تحكم الغرفة والمقاعد</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => setShowAdminDrawer(false)}
                    className="p-1.5 rounded-xl bg-white/15 hover:bg-white/25 cursor-pointer shrink-0"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 min-w-0 w-full">
                  <div className="min-w-0">
                    <label className="block text-[11px] font-bold text-white/80 mb-1">عنوان الغرفة</label>
                    <input
                      type="text"
                      value={draftTitle}
                      onChange={(e) => setDraftTitle(e.target.value)}
                      className="w-full min-w-0 rounded-xl px-3 py-2 text-xs bg-white/10 border border-white/20 text-white placeholder-white/50 outline-none"
                    />
                  </div>
                  <div className="min-w-0">
                    <label className="block text-[11px] font-bold text-white/80 mb-1">مظهر المنصة</label>
                    <select
                      value={draftTheme}
                      onChange={(e) => setDraftTheme(e.target.value as LiveSeatRoomThemeStyle)}
                      className="w-full min-w-0 max-w-full rounded-xl px-3 py-2 text-xs bg-slate-900 border border-white/20 text-white outline-none truncate"
                    >
                      {(Object.keys(STAGE_THEMES) as LiveSeatRoomThemeStyle[]).map((k) => (
                        <option key={k} value={k}>
                          {STAGE_THEMES[k].label}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="min-w-0">
                    <label className="block text-[11px] font-bold text-white/80 mb-1">معلم / مساعد حلقة القرآن</label>
                    <div className="flex flex-col sm:flex-row gap-1.5 min-w-0 w-full">
                      <input
                        type="text"
                        value={draftAssistantName}
                        onChange={(e) => setDraftAssistantName(e.target.value)}
                        placeholder="اسم المعلم أو المساعد..."
                        className="flex-1 min-w-0 w-full rounded-xl px-3 py-2 text-xs bg-white/10 border border-white/20 text-white placeholder-white/50 outline-none"
                      />
                      {participants.length > 0 && (
                        <select
                          value={draftAssistantUid}
                          onChange={(e) => {
                            const picked = participants.find((p) => p.uid === e.target.value);
                            setDraftAssistantUid(e.target.value);
                            if (picked) setDraftAssistantName(picked.displayName);
                          }}
                          className="w-full sm:w-36 max-w-full min-w-0 rounded-xl px-2.5 py-2 text-[11px] bg-slate-900 border border-white/20 text-amber-200 outline-none truncate"
                          title="تعيين من الحاضرين"
                        >
                          <option value="">من الأعضاء</option>
                          {participants.map((p) => (
                            <option key={p.uid} value={p.uid}>
                              {p.displayName}
                            </option>
                          ))}
                        </select>
                      )}
                    </div>
                  </div>
                  <div className="min-w-0">
                    <label className="block text-[11px] font-bold text-white/80 mb-1">رابط أو معرف فيديو YouTube متزامن</label>
                    <input
                      type="text"
                      value={draftYoutubeVideoId}
                      onChange={(e) => setDraftYoutubeVideoId(e.target.value)}
                      placeholder="مثال: dQw4w9WgXcQ أو رابط يوتيوب"
                      className="w-full min-w-0 rounded-xl px-3 py-2 text-xs bg-white/10 border border-white/20 text-white placeholder-white/50 outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-white/80 mb-1">إعلان الغرفة المثبت</label>
                  <input
                    type="text"
                    value={draftAnnouncement}
                    onChange={(e) => setDraftAnnouncement(e.target.value)}
                    className="w-full min-w-0 rounded-xl px-3 py-2 text-xs bg-white/10 border border-white/20 text-white outline-none"
                  />
                </div>

                <div className="flex flex-wrap items-center gap-2 text-xs">
                  <div className="flex items-center gap-1.5 bg-white/10 px-2.5 py-1.5 rounded-xl">
                    <span className="font-bold">عدد المقاعد:</span>
                    {([4, 6, 8, 12] as const).map((cnt) => (
                      <button
                        key={cnt}
                        type="button"
                        onClick={() => setDraftSeatCount(cnt)}
                        className={`px-2 py-0.5 rounded-lg font-bold cursor-pointer ${
                          draftSeatCount === cnt ? 'bg-amber-400 text-slate-950' : 'bg-white/10 text-white'
                        }`}
                      >
                        {formatDigits(cnt)}
                      </button>
                    ))}
                  </div>

                  <button
                    type="button"
                    onClick={() => setDraftIsLive((v) => !v)}
                    className={`px-2.5 py-1.5 rounded-xl font-bold cursor-pointer ${
                      draftIsLive ? 'bg-red-500 text-white' : 'bg-white/15 text-white/80'
                    }`}
                  >
                    {draftIsLive ? 'حالة البث: مباشر' : 'حالة البث: متوقف'}
                  </button>

                  <button
                    type="button"
                    onClick={() => setDraftChatEnabled((v) => !v)}
                    className={`px-2.5 py-1.5 rounded-xl font-bold cursor-pointer ${
                      draftChatEnabled ? 'bg-emerald-500 text-white' : 'bg-white/15 text-white/80'
                    }`}
                  >
                    {draftChatEnabled ? 'الدردشة: مفتوحة' : 'الدردشة: مقفلة'}
                  </button>

                  <button
                    type="button"
                    onClick={() => setDraftRequestsEnabled((v) => !v)}
                    className={`px-2.5 py-1.5 rounded-xl font-bold cursor-pointer ${
                      draftRequestsEnabled ? 'bg-sky-500 text-white' : 'bg-white/15 text-white/80'
                    }`}
                  >
                    {draftRequestsEnabled ? 'الصعود المباشر: مسموح' : 'الصعود: بطلب فقط'}
                  </button>
                </div>

                {pendingRequests.length > 0 && (
                  <div className="rounded-xl bg-white/10 p-2.5 space-y-2">
                    <p className="text-[11px] font-bold text-amber-200">
                      طلبات الصعود للمنصة ({formatDigits(pendingRequests.length)})
                    </p>
                    <div className="space-y-1.5 max-h-36 overflow-y-auto">
                      {pendingRequests.map((req) => (
                        <div
                          key={req.userId}
                          className="flex items-center justify-between gap-2 rounded-lg bg-black/30 px-2.5 py-1.5 text-xs"
                        >
                          <div className="min-w-0">
                            <p className="font-bold truncate">{req.displayName}</p>
                            {req.note && <p className="text-[10px] text-white/75 truncate">{req.note}</p>}
                          </div>
                          <div className="flex items-center gap-1 shrink-0">
                            <button
                              type="button"
                              onClick={() => void handleStaffApproveAndSeat(req)}
                              className="p-1.5 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-white cursor-pointer"
                              title="موافقة وإصعاد"
                            >
                              <Check className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={async () => {
                                const matchingBackendReq = backendRoomState?.requests?.find((r) => r.requesterUid === req.userId);
                                if (matchingBackendReq) {
                                  const st = await postBackendRoomAction(roomId, {
                                    action: 'respond_request',
                                    requestId: matchingBackendReq.id,
                                    decision: 'rejected',
                                  });
                                  if (st) setBackendRoomState(st);
                                }
                                if (hasFirebaseUser) void respondSeatRequest(roomId, req.userId, 'rejected');
                              }}
                              className="p-1.5 rounded-lg bg-red-500/80 hover:bg-red-500 text-white cursor-pointer"
                              title="رفض"
                            >
                              <X className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                <div className="flex justify-end gap-2 pt-2 border-t border-white/15">
                  <button
                    type="button"
                    onClick={() => setShowAdminDrawer(false)}
                    className="px-3.5 py-2 rounded-xl text-xs font-bold bg-white/10 text-white hover:bg-white/20 cursor-pointer"
                  >
                    إلغاء
                  </button>
                  <button
                    type="button"
                    disabled={savingConfig}
                    onClick={() => void handleSaveRoomConfig()}
                    className="px-4 py-2 rounded-xl text-xs font-bold bg-amber-400 text-slate-950 hover:bg-amber-300 cursor-pointer disabled:opacity-60"
                  >
                    {savingConfig ? 'جاري الحفظ...' : 'حفظ ونشر الإعدادات'}
                  </button>
                </div>
              </div>
            </div>,
            document.body
          )}

        {/* Bigo-Live-Style Circular Multi-Seat Grid */}
        <div
          className={`grid gap-3 ${
            effectiveRoom.seatCount === 4
              ? 'grid-cols-2 sm:grid-cols-4'
              : effectiveRoom.seatCount === 6
                ? 'grid-cols-2 sm:grid-cols-6'
                : 'grid-cols-2 sm:grid-cols-4'
          }`}
        >
          {seatSlots.map((slot) => {
            const isOccupied = Boolean(slot.occupantUid);
            const isMe = Boolean(actorUser && slot.occupantUid === actorUser.uid);
            const isRemoteTalking = Boolean(slot.occupantUid && remoteSpeakingUids[slot.occupantUid] && remoteSpeakingUids[slot.occupantUid] > Date.now());
            const isSpeakingGlow = isOccupied && !slot.isMuted && (slot.isSpeaking || isRemoteTalking);

            return (
              <div
                key={slot.seatId}
                className="min-w-0 flex flex-col items-center gap-1.5 rounded-2xl p-2 bg-white/10 border border-white/15 backdrop-blur-sm"
              >
                <button
                  type="button"
                  onClick={() => void handleTapSeat(slot)}
                  className={`relative w-14 h-14 sm:w-16 sm:h-16 rounded-full flex items-center justify-center transition-all cursor-pointer ${
                    isOccupied
                      ? isSpeakingGlow
                        ? 'bg-emerald-500/30 ring-4 ring-emerald-400 animate-pulse'
                        : 'bg-white/20 ring-2 ring-amber-300/80'
                      : slot.isLocked
                        ? 'bg-black/35 border border-dashed border-white/25'
                        : 'bg-white/10 hover:bg-white/20 border border-dashed border-white/40'
                  }`}
                  title={
                    isMe
                      ? 'انقر لمغادرة المقعد'
                      : isOccupied
                        ? slot.occupantName
                        : slot.isLocked
                          ? 'مقعد مقفل'
                          : 'انقر للصعود لهذا المقعد'
                  }
                >
                  {isOccupied ? (
                    <span className="text-lg font-bold text-white">
                      {slot.occupantName.slice(0, 2)}
                    </span>
                  ) : slot.isLocked ? (
                    <Lock className="w-5 h-5 text-white/60" />
                  ) : (
                    <Mic className="w-5 h-5 text-white/80" />
                  )}

                  {/* Top seat number pill */}
                  <span className="absolute -top-1 -right-1 w-5 h-5 rounded-full bg-slate-950/85 border border-white/25 text-[10px] font-bold flex items-center justify-center text-amber-300">
                    {formatDigits(slot.seatIndex + 1)}
                  </span>

                  {/* Role crown badge */}
                  {isOccupied && (slot.occupantRole === 'developer' || slot.occupantRole === 'moderator') && (
                    <span className="absolute -top-1 -left-1 w-5 h-5 rounded-full bg-amber-400 text-slate-950 flex items-center justify-center shadow">
                      <Crown className="w-3 h-3" />
                    </span>
                  )}

                  {/* Mute status badge */}
                  {isOccupied && (
                    <span
                      className={`absolute -bottom-1 -right-1 w-5 h-5 rounded-full flex items-center justify-center ${
                        slot.isMuted ? 'bg-red-500 text-white' : 'bg-emerald-500 text-white'
                      }`}
                    >
                      {slot.isMuted ? <MicOff className="w-3 h-3" /> : <Volume2 className="w-3 h-3" />}
                    </span>
                  )}
                </button>

                <span className="text-[11px] font-bold text-center truncate w-full text-white">
                  {isOccupied
                    ? isMe
                      ? `${slot.occupantName} (أنت)`
                      : slot.occupantName
                    : slot.isLocked
                      ? 'مقفل'
                      : 'مقعد شاغر'}
                </span>

                {/* Staff per-seat quick actions */}
                {canModerateRoom && (
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() =>
                        void syncSeatModeration(slot.seatIndex, {
                          isLocked: !slot.isLocked,
                        })
                      }
                      className="p-1 rounded-lg bg-white/10 hover:bg-white/25 cursor-pointer"
                      title={slot.isLocked ? 'فتح المقعد' : 'قفل المقعد'}
                    >
                      {slot.isLocked ? (
                        <Unlock className="w-3 h-3 text-emerald-300" />
                      ) : (
                        <Lock className="w-3 h-3 text-amber-300" />
                      )}
                    </button>
                    {isOccupied && (
                      <>
                        <button
                          type="button"
                          onClick={() =>
                            void syncSeatModeration(slot.seatIndex, {
                              isMuted: !slot.isMuted,
                              isSpeaking: false,
                            })
                          }
                          className="p-1 rounded-lg bg-white/10 hover:bg-white/25 cursor-pointer"
                          title={slot.isMuted ? 'فتح المايك' : 'كتم المايك'}
                        >
                          {slot.isMuted ? (
                            <Mic className="w-3 h-3 text-emerald-300" />
                          ) : (
                            <MicOff className="w-3 h-3 text-red-300" />
                          )}
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            void syncSeatModeration(slot.seatIndex, {
                              occupantUid: '',
                              occupantName: '',
                              occupantRole: 'none',
                              isMuted: false,
                              isSpeaking: false,
                            })
                          }
                          className="p-1 rounded-lg bg-white/10 hover:bg-red-500/60 cursor-pointer"
                          title="إنزال من المقعد"
                        >
                          <UserMinus className="w-3 h-3 text-white" />
                        </button>
                        {slot.occupantUid !== actorUser?.uid && (
                          <button
                            type="button"
                            onClick={() => void handleBanOccupant(slot)}
                            className="p-1 rounded-lg bg-red-600/70 hover:bg-red-600 cursor-pointer"
                            title="حظر من المقاعد"
                          >
                            <Ban className="w-3 h-3 text-white" />
                          </button>
                        )}
                      </>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* Seat Controls, Ear Monitor, Soundboard FX & Reactions Strip */}
        <div className="mt-4 pt-3 border-t border-white/15 space-y-2.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-2">
              {mySeat ? (
                <>
                  <button
                    type="button"
                    onClick={() => void handleToggleMyMic()}
                    className={`px-3 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 cursor-pointer ${
                      mySeat.isMuted
                        ? 'bg-red-500 text-white'
                        : 'bg-emerald-500 text-white'
                    }`}
                  >
                    {mySeat.isMuted ? <MicOff className="w-3.5 h-3.5" /> : <Mic className="w-3.5 h-3.5" />}
                    <span>{mySeat.isMuted ? 'المايك مكتوم — اضغط للتحدث' : localAudioActive ? 'المايك نشط بالصوت' : 'المايك مفتوح'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setEarMonitorOn((v) => !v)}
                    className={`px-2.5 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1 cursor-pointer border ${
                      earMonitorOn ? 'bg-cyan-500/25 border-cyan-300 text-cyan-200' : 'bg-white/10 border-white/20 text-white/80'
                    }`}
                  >
                    <Headphones className="w-3.5 h-3.5" />
                    <span>{earMonitorOn ? 'سماع صوتي حياً ✓' : 'تشغيل سماع صوتي'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => void handleTapSeat(mySeat)}
                    className="px-3 py-1.5 rounded-xl text-xs font-bold bg-white/15 hover:bg-white/25 text-white cursor-pointer"
                  >
                    نزول من المقعد
                  </button>
                </>
              ) : (
                <div className="flex items-center gap-1.5 flex-wrap w-full sm:w-auto min-w-0">
                  <input
                    type="text"
                    value={requestNote}
                    onChange={(e) => setRequestNote(e.target.value)}
                    placeholder="ملاحظة قصيرة لطلب المايك..."
                    className="rounded-xl px-2.5 py-1.5 text-xs bg-white/10 border border-white/20 text-white placeholder-white/60 outline-none w-full sm:w-52 min-w-0"
                  />
                  <button
                    type="button"
                    onClick={() => void handleRequestMic()}
                    className="px-3 py-1.5 rounded-xl text-xs font-bold bg-amber-400 text-slate-950 hover:bg-amber-300 flex items-center gap-1.5 cursor-pointer shrink-0"
                  >
                    <Hand className="w-3.5 h-3.5" />
                    <span>{myRequest?.status === 'pending' ? 'تم إرسال طلبك' : 'طلب صعود للمايك'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setWorkspaceTab('call_hall')}
                    className="px-3 py-1.5 rounded-xl text-xs font-bold bg-cyan-400 text-slate-950 flex items-center gap-1.5 cursor-pointer shrink-0"
                  >
                    <PhoneCall className="w-3.5 h-3.5" />
                    <span>قاعة الاتصال ({formatDigits(effectiveCallHallMembers.length)})</span>
                  </button>
                  {myRequest && actorUser && hasFirebaseUser && (
                    <button
                      type="button"
                      onClick={() => void deleteSeatRequest(roomId, actorUser.uid)}
                      className="p-1.5 rounded-xl bg-white/15 hover:bg-white/25 text-white cursor-pointer"
                      title="إلغاء الطلب"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              )}
            </div>

            <div className="flex items-center gap-1.5">
              {['🤲', '❤️', '🌟', '🕌'].map((em) => (
                <button
                  key={em}
                  type="button"
                  onClick={() => handleSendReaction(em)}
                  className="w-8 h-8 rounded-xl bg-white/15 hover:bg-white/30 flex items-center justify-center text-base transition-transform active:scale-125 cursor-pointer"
                >
                  {em}
                </button>
              ))}
            </div>
          </div>

          {/* Bigo-Live Soundboard FX Strip */}
          <div className="flex flex-wrap items-center gap-1.5 text-[11px]">
            <span className="font-bold text-cyan-200">مؤثرات الغرفة الصوتية:</span>
            <button
              type="button"
              onClick={() => {
                playReminderChime();
                handleSendReaction('🌹');
              }}
              className="px-2.5 py-1 rounded-xl bg-white/10 hover:bg-cyan-500/30 border border-white/15 font-bold cursor-pointer"
            >
              🌸 نغمة ترحيب
            </button>
            <button
              type="button"
              onClick={() => {
                playTasbeehCrystalTone();
                handleSendReaction('✨');
              }}
              className="px-2.5 py-1 rounded-xl bg-white/10 hover:bg-amber-500/30 border border-white/15 font-bold cursor-pointer"
            >
              👏 تحية وتقدير
            </button>
            <button
              type="button"
              onClick={() => {
                playBellTone();
                handleSendReaction('🔔');
              }}
              className="px-2.5 py-1 rounded-xl bg-white/10 hover:bg-emerald-500/30 border border-white/15 font-bold cursor-pointer"
            >
              🔔 تنبيه المجلس
            </button>
          </div>
        </div>

        {/* Stealth Developer / Staff Seat Control Modal via Portal (Zero mobile viewport clipping) */}
        {canModerateRoom &&
          inspectSeatIndex !== null &&
          typeof document !== 'undefined' &&
          (() => {
            const slot = seatSlots.find((s) => s.seatIndex === inspectSeatIndex);
            if (!slot) return null;
            const isOccupied = Boolean(slot.occupantUid);
            return createPortal(
              <div
                dir="rtl"
                className="fixed inset-0 z-[9992] flex items-center justify-center p-3 sm:p-4 bg-black/75 backdrop-blur-sm overflow-y-auto"
                onClick={() => setInspectSeatIndex(null)}
              >
                <div
                  className="w-full max-w-[min(100vw-24px,28rem)] max-h-[86dvh] overflow-y-auto overflow-x-hidden rounded-3xl p-4 sm:p-5 bg-slate-900 border border-amber-400/45 text-white shadow-2xl space-y-3.5 my-auto"
                  onClick={(e) => e.stopPropagation()}
                >
                  <div className="flex items-center justify-between gap-2 border-b border-white/15 pb-2.5">
                    <h3 className="text-sm sm:text-base font-extrabold text-amber-300 flex items-center gap-2 min-w-0">
                      <ShieldCheck className="w-4 h-4 shrink-0" />
                      <span className="truncate">إدارة المقعد رقم {formatDigits(slot.seatIndex + 1)}</span>
                    </h3>
                    <button
                      type="button"
                      onClick={() => setInspectSeatIndex(null)}
                      className="px-2.5 py-1 rounded-xl bg-white/15 hover:bg-white/25 text-xs font-bold cursor-pointer shrink-0"
                    >
                      إغلاق
                    </button>
                  </div>

                  {isOccupied ? (
                    <div className="rounded-2xl p-3 bg-white/10 border border-white/15 space-y-2.5">
                      <p className="text-xs font-bold">
                        الموجود حالياً: <span className="text-cyan-300">{slot.occupantName}</span>
                      </p>
                      <div className="flex flex-wrap gap-2">
                        <button
                          type="button"
                          onClick={() =>
                            void syncSeatModeration(slot.seatIndex, {
                              isMuted: !slot.isMuted,
                              isSpeaking: false,
                            })
                          }
                          className="px-3 py-1.5 rounded-xl bg-amber-400 text-slate-950 text-xs font-bold cursor-pointer"
                        >
                          {slot.isMuted ? 'فتح المايك للعضو' : 'كتم مايك العضو'}
                        </button>
                        <button
                          type="button"
                          onClick={async () => {
                            await syncSeatModeration(slot.seatIndex, {
                              occupantUid: '',
                              occupantName: '',
                              occupantRole: 'none',
                              isMuted: false,
                              isSpeaking: false,
                            });
                            notify(`تم إنزال ${slot.occupantName} من المقعد.`);
                            setInspectSeatIndex(null);
                          }}
                          className="px-3 py-1.5 rounded-xl bg-rose-600 text-white text-xs font-bold cursor-pointer"
                        >
                          إنزال من المقعد فوراً
                        </button>
                        {slot.occupantUid !== actorUser?.uid && (
                          <button
                            type="button"
                            onClick={async () => {
                              await handleBanOccupant(slot);
                              setInspectSeatIndex(null);
                            }}
                            className="px-3 py-1.5 rounded-xl bg-red-800 text-white text-xs font-bold cursor-pointer"
                          >
                            حظر من الغرفة
                          </button>
                        )}
                      </div>
                    </div>
                  ) : (
                    <div className="space-y-3">
                      <p className="text-xs text-white/80">
                        اختر مشتركاً لإصعاده لهذا المقعد مباشرة، أو أضف اسماً يدوياً:
                      </p>
                      {participants.length > 0 && (
                        <div className="max-h-40 overflow-y-auto space-y-1.5">
                          {participants.slice(0, 20).map((p) => (
                            <button
                              key={p.uid}
                              type="button"
                              onClick={async () => {
                                await syncSeatModeration(slot.seatIndex, {
                                  occupantUid: p.uid,
                                  occupantName: p.displayName,
                                  occupantRole: 'subscriber',
                                  isLocked: false,
                                  isMuted: false,
                                  isSpeaking: false,
                                });
                                notify(`تمت إضافة ${p.displayName} إلى المقعد ${formatDigits(slot.seatIndex + 1)}`);
                                setInspectSeatIndex(null);
                              }}
                              className="w-full text-start px-3 py-2 rounded-xl bg-white/10 hover:bg-cyan-500/25 border border-white/15 text-xs font-bold flex items-center justify-between cursor-pointer"
                            >
                              <span className="truncate">{p.displayName} · {p.wilaya}</span>
                              <span className="text-cyan-300 shrink-0">إضافة +</span>
                            </button>
                          ))}
                        </div>
                      )}
                      <div className="flex flex-wrap gap-2">
                        <input
                          type="text"
                          value={customAssignName}
                          onChange={(e) => setCustomAssignName(e.target.value)}
                          placeholder="أو اكتب اسم ضيف/متحدث لإضافته..."
                          className="flex-1 min-w-0 rounded-xl px-3 py-2 text-xs bg-white/10 border border-white/20 text-white outline-none"
                        />
                        <button
                          type="button"
                          disabled={!customAssignName.trim()}
                          onClick={async () => {
                            const guestName = customAssignName.trim().slice(0, 80);
                            if (!guestName) return;
                            await syncSeatModeration(slot.seatIndex, {
                              occupantUid: `guest_${Date.now()}`,
                              occupantName: guestName,
                              occupantRole: 'subscriber',
                              isLocked: false,
                              isMuted: false,
                              isSpeaking: false,
                            });
                            setCustomAssignName('');
                            setInspectSeatIndex(null);
                          }}
                          className="px-3 py-2 rounded-xl bg-emerald-400 text-slate-950 text-xs font-extrabold cursor-pointer disabled:opacity-50 shrink-0"
                        >
                          إصعاد
                        </button>
                      </div>
                    </div>
                  )}

                  <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-white/15 text-xs">
                    <button
                      type="button"
                      onClick={() =>
                        void syncSeatModeration(slot.seatIndex, {
                          isLocked: !slot.isLocked,
                        })
                      }
                      className="px-3 py-1.5 rounded-xl bg-white/15 hover:bg-white/25 font-bold cursor-pointer"
                    >
                      {slot.isLocked ? 'فتح قفل المقعد 🔓' : 'قفل المقعد 🔒'}
                    </button>
                    {!(accessRole === 'developer' && stealthDeveloperMode) && actorUser && !isOccupied && (
                      <button
                        type="button"
                        onClick={async () => {
                          await handleTapSeat(slot);
                          setInspectSeatIndex(null);
                        }}
                        className="px-3 py-1.5 rounded-xl bg-cyan-400 text-slate-950 font-extrabold cursor-pointer"
                      >
                        الجلوس على هذا المقعد
                      </button>
                    )}
                  </div>
                </div>
              </div>,
              document.body
            );
          })()}

        {/* Fullscreen Stage Gift Graphic & Sound FX Celebration Portal */}
        {activeGiftStageFx &&
          typeof document !== 'undefined' &&
          createPortal(
            <div
              dir="rtl"
              className="fixed inset-0 z-[150] pointer-events-none flex items-center justify-center p-4"
            >
              <div
                className="relative w-full max-w-[min(100vw-24px,26rem)] rounded-[2rem] p-6 text-center text-white shadow-2xl border-[3px] border-double border-amber-300 bg-slate-950/95 backdrop-blur-xl animate-page-pop overflow-hidden"
                style={{
                  boxShadow: '0 24px 64px rgba(245, 158, 11, 0.38), inset 0 0 0 2px rgba(253, 224, 71, 0.25)',
                }}
              >
                <span aria-hidden="true" className="absolute top-3 right-4 text-sm text-amber-300/80">❖</span>
                <span aria-hidden="true" className="absolute top-3 left-4 text-sm text-amber-300/80">❖</span>
                <span aria-hidden="true" className="absolute bottom-3 right-4 text-sm text-amber-300/80">❖</span>
                <span aria-hidden="true" className="absolute bottom-3 left-4 text-sm text-amber-300/80">❖</span>
                <div
                  className={`mx-auto mb-3 w-24 h-24 rounded-3xl bg-gradient-to-br ${activeGiftStageFx.gradient} flex items-center justify-center shadow-[0_10px_35px_rgba(251,191,36,0.65)] ring-4 ring-amber-300/70`}
                >
                  <span className="text-5xl drop-shadow-lg">{activeGiftStageFx.emoji}</span>
                </div>
                <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-400/20 border border-amber-300/40 text-amber-200 text-xs font-extrabold mb-2">
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>
                    {activeGiftStageFx.tier === 'legendary'
                      ? 'هدية أسطورية مبهرة'
                      : activeGiftStageFx.tier === 'royal'
                      ? 'هدية ملكية مميزة'
                      : 'هدية محبة وتكريم'}
                  </span>
                </div>
                <h3 className="text-xl font-extrabold text-amber-300">
                  {activeGiftStageFx.label}
                </h3>
                <p className="mt-1.5 text-sm font-bold text-white">
                  من <span className="text-cyan-300">{activeGiftStageFx.senderName}</span> إلى{' '}
                  <span className="text-emerald-300">{activeGiftStageFx.recipientName}</span>
                </p>
                <p className="mt-2 text-xs text-amber-200/90 font-semibold">
                  بقيمة {formatDigits(activeGiftStageFx.cost)} عملة 🪙
                </p>
              </div>
            </div>,
            document.body
          )}

        {/* Gift Store & Coins Multiplier Modal via Portal */}
        {showGiftStoreModal &&
          typeof document !== 'undefined' &&
          createPortal(
            <div
              dir="rtl"
              className="fixed inset-0 z-[9993] flex items-center justify-center p-3 sm:p-4 bg-black/75 backdrop-blur-sm overflow-y-auto"
              onClick={() => setShowGiftStoreModal(false)}
            >
              <div
                className="w-full max-w-[min(100vw-24px,34rem)] max-h-[86dvh] overflow-y-auto overflow-x-hidden rounded-3xl p-4 sm:p-5 bg-slate-950 border border-amber-400/45 text-white shadow-2xl space-y-4 my-auto"
                onClick={(e) => e.stopPropagation()}
              >
                <div className="flex items-center justify-between gap-2 border-b border-white/15 pb-3">
                  <div className="flex items-center gap-2 min-w-0">
                    <Gift className="w-5 h-5 text-amber-300 shrink-0" />
                    <div className="min-w-0">
                      <h3 className="text-sm sm:text-base font-extrabold text-amber-300 truncate">
                        متجر الهدايا التفاعلية ومضاعفة الكوينز
                      </h3>
                      <p className="text-[11px] text-white/75">
                        رصيدك الحالي: <strong className="text-amber-300">{formatDigits(effectiveCoins)} عملة</strong> · هدية التسجيل 100 عملة!
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setShowGiftStoreModal(false)}
                    className="p-1.5 rounded-xl bg-white/15 hover:bg-white/25 cursor-pointer shrink-0"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                <div className="rounded-2xl p-3 bg-emerald-500/15 border border-emerald-400/35 space-y-2">
                  <p className="text-xs font-extrabold text-emerald-200">
                    كيف تزيد وتضاعف عملاتك (Coins)؟
                  </p>
                  <p className="text-[11px] text-white/85 leading-relaxed">
                    كل مشترك يبدأ بهدية <strong>100 كوينز</strong>، وتزداد تلقائياً بالذكر والتسبيح وقراءة القرآن والمسابقات (مع مضاعف يومي يصل إلى <strong>×3</strong>)، كما يمكن للمطور تنقيطك أو مضاعفة رصيدك مباشرة!
                  </p>
                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => void handleEarnEngagementBonus(5, 'ذكر ومشاركة في المجلس')}
                      className="px-3 py-1.5 rounded-xl bg-emerald-400 text-slate-950 text-xs font-extrabold cursor-pointer"
                    >
                      + اذكر الله واكسب عملات الآن
                    </button>
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2">
                  <input
                    type="text"
                    value={giftRecipientName}
                    onChange={(e) => setGiftRecipientName(e.target.value)}
                    placeholder="اسم المُهدى إليه..."
                    className="flex-1 min-w-0 rounded-xl px-3 py-2 text-xs bg-white/10 border border-white/20 text-white placeholder-white/60 outline-none"
                  />
                  <div className="flex items-center gap-1 bg-white/10 rounded-xl p-1">
                    {([1, 5, 10] as const).map((q) => (
                      <button
                        key={q}
                        type="button"
                        onClick={() => setGiftQuantity(q)}
                        className={`px-2.5 py-1 rounded-lg text-xs font-extrabold cursor-pointer ${
                          giftQuantity === q ? 'bg-amber-400 text-slate-950' : 'text-white/80 hover:bg-white/10'
                        }`}
                      >
                        ×{formatDigits(q)}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                  {ROOM_GIFT_CATALOG.map((g) => (
                    <button
                      key={g.key}
                      type="button"
                      disabled={sendingGiftKey === g.key}
                      onClick={() => {
                        setShowGiftStoreModal(false);
                        void handleSendRoomGift(g);
                      }}
                      className={`rounded-2xl p-3 bg-gradient-to-br ${g.gradient} border border-white/25 text-white flex flex-col items-center gap-1.5 shadow-lg hover:scale-[1.02] transition cursor-pointer disabled:opacity-50`}
                    >
                      <span className="text-3xl sm:text-4xl drop-shadow">{g.emoji}</span>
                      <span className="text-xs font-extrabold">{g.label}</span>
                      <span className="text-[10px] text-white/85">{g.fxHint}</span>
                      <span className="mt-0.5 px-2.5 py-0.5 rounded-full bg-black/35 text-[11px] font-extrabold text-amber-200">
                        {formatDigits(g.cost * giftQuantity)} 🪙
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            </div>,
            document.body
          )}

        {/* Interactive Gift Tray & Live Gift Feed — Clean Mobile Grid + Quick Recipient Selection */}
        <div className="mt-3 pt-3 border-t border-white/15 space-y-3">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 text-xs">
            <div className="flex items-center gap-2 font-extrabold text-amber-200 min-w-0">
              <Gift className="w-4 h-4 text-amber-300 shrink-0" />
              <span className="truncate">هدايا وتكريم أهل المجلس</span>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <div className="flex items-center gap-1 bg-white/10 rounded-xl p-0.5 shrink-0">
                {([1, 5, 10] as const).map((q) => (
                  <button
                    key={q}
                    type="button"
                    onClick={() => setGiftQuantity(q)}
                    className={`min-h-[34px] px-2.5 py-1 rounded-lg text-[11px] font-extrabold cursor-pointer ${
                      giftQuantity === q ? 'bg-amber-400 text-slate-950' : 'text-white/80'
                    }`}
                  >
                    ×{formatDigits(q)}
                  </button>
                ))}
              </div>
              <input
                type="text"
                value={giftRecipientName}
                onChange={(e) => setGiftRecipientName(e.target.value)}
                placeholder="اسم المُهدى إليه..."
                className="flex-1 min-w-[120px] rounded-xl px-3 py-2 text-xs bg-white/10 border border-white/20 text-white placeholder-white/60 outline-none"
              />
              <button
                type="button"
                onClick={() => setShowGiftStoreModal(true)}
                className="min-h-[38px] px-3.5 py-1.5 rounded-xl bg-amber-400 text-slate-950 font-extrabold text-[11px] cursor-pointer tabular-nums whitespace-nowrap shrink-0"
              >
                المتجر ({formatDigits(effectiveCoins)} 🪙)
              </button>
            </div>
          </div>

          {/* Quick-pick seated recipients */}
          <div className="flex flex-wrap items-center gap-1.5 text-[11px]">
            <span className="text-amber-200/80 font-bold shrink-0">إلى:</span>
            <button
              type="button"
              onClick={() => setGiftRecipientName('أهل المجلس')}
              className={`min-h-[34px] px-3 py-1 rounded-lg font-bold border cursor-pointer whitespace-nowrap ${
                giftRecipientName === 'أهل المجلس'
                  ? 'bg-emerald-500/30 border-emerald-300 text-emerald-100'
                  : 'bg-white/10 border-white/15 text-white/80 hover:bg-white/20'
              }`}
            >
              جميع أهل المجلس
            </button>
            {seatSlots
              .filter((s) => Boolean(s.occupantUid && s.occupantName))
              .slice(0, 6)
              .map((s) => (
                <button
                  key={s.seatId}
                  type="button"
                  onClick={() => setGiftRecipientName(s.occupantName)}
                  className={`min-h-[34px] px-3 py-1 rounded-lg font-bold border cursor-pointer truncate max-w-[140px] ${
                    giftRecipientName === s.occupantName
                      ? 'bg-amber-400 text-slate-950 border-amber-300'
                      : 'bg-white/10 border-white/15 text-white/85 hover:bg-white/20'
                  }`}
                >
                  {s.occupantName}
                </button>
              ))}
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-2.5">
            {ROOM_GIFT_CATALOG.map((g) => (
              <button
                key={g.key}
                type="button"
                disabled={sendingGiftKey === g.key}
                onClick={() => void handleSendRoomGift(g)}
                className={`relative overflow-hidden min-h-[118px] rounded-2xl p-3 bg-gradient-to-br ${g.gradient} hover:brightness-110 border border-white/30 text-white flex flex-col items-center justify-between gap-1.5 transition active:scale-95 cursor-pointer disabled:opacity-50`}
                style={{
                  boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.4), 0 8px 18px rgba(0,0,0,0.32)',
                }}
              >
                <span className="w-12 h-12 rounded-2xl bg-black/25 border border-white/20 flex items-center justify-center text-3xl drop-shadow-md">
                  {g.emoji}
                </span>
                <span className="text-xs font-extrabold truncate max-w-full">{g.label}</span>
                <span className="px-2.5 py-0.5 rounded-lg bg-black/45 border border-amber-300/35 text-[11px] font-extrabold text-amber-200 tabular-nums">
                  {formatDigits(g.cost * giftQuantity)} 🪙
                </span>
              </button>
            ))}
          </div>
          {roomGifts.length > 0 && (
            <div className="flex flex-wrap gap-1.5 pt-1">
              {roomGifts.slice(0, 6).map((gf) => {
                const icon = ROOM_GIFT_CATALOG.find((c) => c.key === gf.giftKey)?.emoji || '🎁';
                return (
                  <span
                    key={gf.id}
                    className="inline-flex items-center gap-1.5 px-3 py-1 rounded-xl bg-black/35 border border-amber-300/35 text-xs font-bold text-amber-100"
                  >
                    <Sparkles className="w-3.5 h-3.5 text-amber-300" />
                    <span>{gf.senderName} أهدى {icon} {gf.giftLabel} لـ {gf.recipientName}</span>
                  </span>
                );
              })}
            </div>
          )}
        </div>

        {/* Live Room Audience Topic Poll */}
        <div className="mt-3 pt-3 border-t border-white/15 space-y-2">
          <p className="text-xs font-extrabold text-cyan-200 flex items-center gap-1.5">
            <Award className="w-4 h-4" />
            <span>تصويت الحضور — موضوع الجلسة القادمة:</span>
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
            {[
              'التدبر القرآني والرقائق',
              'فكر مالك بن نبي والحضارة',
              'علم النفس الإيجابي وتزكية النفس',
            ].map((topic, idx) => {
              const total = Math.max(1, pollVotes[0] + pollVotes[1] + pollVotes[2]);
              const pct = Math.round((pollVotes[idx] / total) * 100);
              const picked = myPollChoice === idx;
              return (
                <button
                  key={topic}
                  type="button"
                  onClick={() => {
                    if (myPollChoice === idx) return;
                    setPollVotes((prev) => {
                      const next: [number, number, number] = [...prev] as [number, number, number];
                      if (myPollChoice !== null) next[myPollChoice] = Math.max(0, next[myPollChoice] - 1);
                      next[idx] += 1;
                      return next;
                    });
                    setMyPollChoice(idx);
                    playTasbeehTap(true);
                  }}
                  className={`relative overflow-hidden rounded-xl px-3 py-2 text-right border text-xs font-bold cursor-pointer transition ${
                    picked ? 'border-amber-300 bg-amber-400/20' : 'border-white/20 bg-white/10 hover:bg-white/15'
                  }`}
                >
                  <div
                    className="absolute inset-y-0 right-0 bg-emerald-400/20 pointer-events-none"
                    style={{ width: `${pct}%` }}
                  />
                  <div className="relative z-10 flex items-center justify-between gap-2">
                    <span className="truncate">{topic}</span>
                    <span className="text-[11px] text-amber-200 tabular-nums">{formatDigits(pct)}%</span>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Bigo-Live Bottom Control Bar (5 Stage Action Icons + Glowing Cyan Go LIVE + Mode Strip) */}
        <div className="mt-4 pt-4 border-t border-white/15 space-y-3">
          <div className="grid grid-cols-5 gap-2 text-center">
            <button
              type="button"
              onClick={() => {
                const openSlot = seatSlots.find((s) => !s.occupantUid && !s.isLocked);
                if (openSlot) void handleTapSeat(openSlot);
                else void handleRequestMic();
              }}
              className="flex flex-col items-center gap-1 py-1.5 rounded-xl hover:bg-white/10 cursor-pointer"
            >
              <span className="w-10 h-10 rounded-full bg-white/15 border border-white/20 flex items-center justify-center">
                <Users className="w-4 h-4 text-cyan-300" />
              </span>
              <span className="text-[10px] font-bold text-white/90">
                {language === 'fr' ? 'Places' : 'المقاعد'}
              </span>
            </button>

            <button
              type="button"
              onClick={() => {
                const keys = Object.keys(STAGE_THEMES) as LiveSeatRoomThemeStyle[];
                const next = keys[(keys.indexOf(draftTheme) + 1) % keys.length];
                setDraftTheme(next);
                if (canModerateRoom && actorUser) {
                  void postBackendRoomAction(roomId, {
                    action: 'save_config',
                    config: { themeStyle: next },
                  }).then((st) => st && setBackendRoomState(st));
                  if (hasFirebaseUser) {
                    void saveLiveSeatRoomConfig(roomId, actorUser, {
                      title: effectiveRoom.title,
                      announcement: effectiveRoom.announcement,
                      seatCount: effectiveRoom.seatCount,
                      isLive: effectiveRoom.isLive,
                      chatEnabled: effectiveRoom.chatEnabled,
                      requestsEnabled: effectiveRoom.requestsEnabled,
                      themeStyle: next,
                    });
                  }
                }
              }}
              className="flex flex-col items-center gap-1 py-1.5 rounded-xl hover:bg-white/10 cursor-pointer"
            >
              <span className="w-10 h-10 rounded-full bg-white/15 border border-white/20 flex items-center justify-center">
                <Sparkles className="w-4 h-4 text-amber-300" />
              </span>
              <span className="text-[10px] font-bold text-white/90">
                {language === 'fr' ? 'Thème' : 'المظهر'}
              </span>
            </button>

            <button
              type="button"
              onClick={() => {
                if (mySeat) void handleToggleMyMic();
                else void handleRequestMic();
              }}
              className="flex flex-col items-center gap-1 py-1.5 rounded-xl hover:bg-white/10 cursor-pointer"
            >
              <span className="w-10 h-10 rounded-full bg-white/15 border border-white/20 flex items-center justify-center">
                <Volume2 className="w-4 h-4 text-emerald-300" />
              </span>
              <span className="text-[10px] font-bold text-white/90">
                {language === 'fr' ? 'Mixer' : 'الميكسر'}
              </span>
            </button>

            <button
              type="button"
              onClick={() => {
                if (onOpenDeveloperSpace && hasDeveloperPortalAccess(accessRole)) onOpenDeveloperSpace();
                else setWorkspaceTab('gathering');
              }}
              className="flex flex-col items-center gap-1 py-1.5 rounded-xl hover:bg-white/10 cursor-pointer"
            >
              <span className="w-10 h-10 rounded-full bg-white/15 border border-white/20 flex items-center justify-center">
                <Crown className="w-4 h-4 text-yellow-300" />
              </span>
              <span className="text-[10px] font-bold text-white/90">
                {language === 'fr' ? 'Créateurs' : 'المبدعون'}
              </span>
            </button>

            <button
              type="button"
              onClick={() => setShowAdminDrawer((v) => !v)}
              className="flex flex-col items-center gap-1 py-1.5 rounded-xl hover:bg-white/10 cursor-pointer"
            >
              <span className="w-10 h-10 rounded-full bg-white/15 border border-white/20 flex items-center justify-center">
                <Settings className="w-4 h-4 text-white" />
              </span>
              <span className="text-[10px] font-bold text-white/90">
                {language === 'fr' ? 'Paramètres' : 'الإعدادات'}
              </span>
            </button>
          </div>

          <div className="max-w-sm mx-auto">
            <button
              type="button"
              onClick={() => {
                if (canModerateRoom && actorUser) {
                  const nextLive = !effectiveRoom.isLive;
                  setDraftIsLive(nextLive);
                  void postBackendRoomAction(roomId, {
                    action: 'save_config',
                    config: { isLive: nextLive },
                  }).then((st) => st && setBackendRoomState(st));
                  if (hasFirebaseUser) {
                    void saveLiveSeatRoomConfig(roomId, actorUser, {
                      title: effectiveRoom.title,
                      announcement: effectiveRoom.announcement,
                      seatCount: effectiveRoom.seatCount,
                      isLive: nextLive,
                      chatEnabled: effectiveRoom.chatEnabled,
                      requestsEnabled: effectiveRoom.requestsEnabled,
                      themeStyle: effectiveRoom.themeStyle,
                    });
                  }
                } else if (!mySeat) {
                  const openSlot = seatSlots.find((s) => !s.occupantUid && !s.isLocked);
                  if (openSlot) void handleTapSeat(openSlot);
                  else void handleRequestMic();
                } else {
                  void handleToggleMyMic();
                }
              }}
              className="w-full min-h-[46px] rounded-full bg-gradient-to-r from-cyan-400 via-sky-400 to-teal-300 text-slate-950 font-extrabold text-sm shadow-[0_0_24px_rgba(34,211,238,0.45)] hover:brightness-105 transition cursor-pointer flex items-center justify-center gap-2"
            >
              <Radio className="w-4 h-4" />
              <span>
                {canModerateRoom
                  ? effectiveRoom.isLive
                    ? language === 'fr'
                      ? 'En direct · Mettre en pause'
                      : 'البث المباشر نشط · إيقاف مؤقت'
                    : language === 'fr'
                      ? 'Go LIVE maintenant'
                      : 'بدء البث المباشر (Go LIVE)'
                  : mySeat
                    ? language === 'fr'
                      ? 'Micro en direct'
                      : 'أنت على البث المباشر'
                    : language === 'fr'
                      ? 'Rejoindre le LIVE'
                      : 'انضمام للبث المباشر'}
              </span>
            </button>
          </div>

          <div className="flex items-center justify-center gap-4 text-[11px] font-bold text-white/75">
            <button
              type="button"
              onClick={() => setRoomId('main')}
              className={`cursor-pointer ${roomId === 'main' ? 'text-cyan-300 underline underline-offset-4' : ''}`}
            >
              Multi-invité LIVE
            </button>
            <button
              type="button"
              onClick={() => setRoomId('quran_hifz')}
              className={`cursor-pointer ${roomId === 'quran_hifz' ? 'text-cyan-300 underline underline-offset-4' : ''}`}
            >
              Audio LIVE
            </button>
            <button
              type="button"
              onClick={() => setWorkspaceTab('quiz')}
              className="cursor-pointer hover:text-cyan-200"
            >
              Game LIVE
            </button>
          </div>
        </div>
      </div>

      {/* Prominent Live Group Chat Panel */}
      <div
        className="rounded-3xl p-3.5 sm:p-5 border min-w-0 w-full max-w-full overflow-x-clip"
        style={{
          backgroundColor: 'var(--bg-surface)',
          borderColor: 'var(--border-subtle)',
          boxShadow: 'var(--shadow-card)',
        }}
      >
        <div className="flex items-center justify-between gap-2 mb-3">
          <div className="flex items-center gap-2">
            <div
              className="w-9 h-9 rounded-2xl flex items-center justify-center"
              style={{ backgroundColor: 'var(--accent-soft)', color: 'var(--accent-primary)' }}
            >
              <MessageCircle className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold text-base" style={{ color: 'var(--text-primary)' }}>
                الدردشة الجماعية المباشرة
              </h3>
              <p className="text-[11px]" style={{ color: 'var(--text-muted)' }}>
                تواصل مباشر بين الأعضاء والمطور والمشرفين ({formatDigits(effectiveMessages.length)} رسالة)
              </p>
            </div>
          </div>

          {!actorUser && (
            <button
              type="button"
              onClick={() => void requestMemberSignIn()}
              className="px-3 py-1.5 rounded-xl text-xs font-bold cursor-pointer"
              style={{
                backgroundColor: 'var(--accent-primary)',
                color: 'var(--accent-contrast)',
              }}
            >
              دخول للمشاركة
            </button>
          )}
        </div>

        {/* Pinned Messages Banner */}
        {pinnedMessages.length > 0 && (
          <div
            className="mb-3 rounded-2xl p-2.5 border space-y-1"
            style={{
              backgroundColor: 'var(--gold-soft)',
              borderColor: 'rgba(180, 132, 36, 0.35)',
            }}
          >
            {pinnedMessages.slice(0, 2).map((pm) => (
              <div key={pm.id} className="flex items-start justify-between gap-2 text-xs">
                <div className="flex items-start gap-1.5 min-w-0">
                  <Pin className="w-3.5 h-3.5 shrink-0 mt-0.5 text-amber-600" />
                  <p className="font-bold truncate" style={{ color: 'var(--text-primary)' }}>
                    {pm.authorName}: <span className="font-normal">{pm.text}</span>
                  </p>
                </div>
                {isStaff && (
                  <button
                    type="button"
                    onClick={() => void togglePinCommunityMessage(pm)}
                    className="text-[10px] underline shrink-0 cursor-pointer"
                    style={{ color: 'var(--text-muted)' }}
                  >
                    إلغاء التثبيت
                  </button>
                )}
              </div>
            ))}
          </div>
        )}

        {/* Messages Feed */}
        <div className="max-h-72 overflow-y-auto space-y-2 mb-3 pr-1">
          {chatChronological.length === 0 ? (
            <p className="text-center py-6 text-xs" style={{ color: 'var(--text-muted)' }}>
              لا توجد رسائل بعد — ابدأ بالسلام والدعاء الطيب!
            </p>
          ) : (
            chatChronological.map((msg) => {
              const isMine = Boolean(actorUser && msg.authorUid === actorUser.uid);
              const badgeColor =
                msg.authorRole === 'developer'
                  ? 'bg-amber-500 text-slate-950'
                  : msg.authorRole === 'moderator'
                    ? 'bg-sky-600 text-white'
                    : msg.authorRole === 'editor'
                      ? 'bg-emerald-600 text-white'
                      : '';
              const badgeLabel =
                msg.authorRole === 'developer'
                  ? 'المطور'
                  : msg.authorRole === 'moderator'
                    ? 'مشرف'
                    : msg.authorRole === 'editor'
                      ? 'محرر'
                      : '';

              return (
                <div
                  key={msg.id}
                  className="rounded-2xl px-3 py-2 border flex items-start justify-between gap-2"
                  style={{
                    backgroundColor: isMine ? 'var(--accent-soft)' : 'var(--bg-surface-alt)',
                    borderColor: 'var(--border-subtle)',
                  }}
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-1.5 mb-0.5">
                      <span className="text-xs font-bold" style={{ color: 'var(--accent-primary)' }}>
                        {msg.authorName}
                      </span>
                      {badgeLabel && (
                        <span className={`px-1.5 py-0.5 rounded-md text-[9px] font-bold ${badgeColor}`}>
                          {badgeLabel}
                        </span>
                      )}
                    </div>
                    <p className="text-xs sm:text-sm leading-relaxed break-words" style={{ color: 'var(--text-primary)' }}>
                      {msg.text}
                    </p>
                  </div>

                  {(isStaff || isMine) && (
                    <div className="flex items-center gap-1 shrink-0">
                      {isStaff && (
                        <button
                          type="button"
                          onClick={() => void togglePinCommunityMessage(msg)}
                          className="p-1 rounded-lg hover:bg-black/10 cursor-pointer"
                          title={msg.isPinned ? 'إلغاء التثبيت' : 'تثبيت الرسالة'}
                        >
                          <Pin
                            className="w-3.5 h-3.5"
                            style={{ color: msg.isPinned ? 'var(--accent-gold)' : 'var(--text-muted)' }}
                          />
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => void deleteCommunityMessage(msg.id)}
                        className="p-1 rounded-lg hover:bg-red-500/15 cursor-pointer"
                        title="حذف الرسالة"
                      >
                        <Trash2 className="w-3.5 h-3.5 text-red-500" />
                      </button>
                    </div>
                  )}
                </div>
              );
            })
          )}
        </div>

        {/* Compose Bar */}
        <form onSubmit={(e) => void handleSendChat(e)} className="flex items-center gap-2 min-w-0 w-full">
          <input
            type="text"
            value={chatText}
            onChange={(e) => setChatText(e.target.value)}
            disabled={!effectiveRoom.chatEnabled && !isStaff}
            placeholder={
              !actorUser
                ? 'سجّل الدخول أو اربط فيسبوك للمشاركة في الدردشة...'
                : !effectiveRoom.chatEnabled && !isStaff
                  ? 'الدردشة مقفلة مؤقتاً من المشرف'
                  : 'اكتب رسالتك أو دعاءك للأعضاء...'
            }
            className="flex-1 min-w-0 w-full rounded-2xl px-3.5 py-2.5 text-xs sm:text-sm border outline-none"
            style={{
              backgroundColor: 'var(--bg-surface-alt)',
              borderColor: 'var(--border-subtle)',
              color: 'var(--text-primary)',
            }}
          />
          <button
            type="submit"
            disabled={sendingChat || (!chatText.trim() && Boolean(actorUser))}
            className="px-4 py-2.5 rounded-2xl text-xs font-bold flex items-center gap-1.5 cursor-pointer disabled:opacity-50 shrink-0"
            style={{
              backgroundColor: 'var(--accent-primary)',
              color: 'var(--accent-contrast)',
            }}
          >
            <Send className="w-4 h-4" />
            <span>إرسال</span>
          </button>
        </form>
      </div>
      </>
      )}
    </div>
  );
};
