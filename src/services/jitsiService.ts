// Jitsi Fellowship Meeting Integration Service
// Supports Configurable Backends:
// 1. DEMO/TEST: meet.jit.si (Default active fallback)
// 2. PRODUCTION: JaaS (Jitsi as a Service via 8x8.vc)

import { registerPlugin, Capacitor } from '@capacitor/core';
import { auth } from './firebase';
import { User } from '../types';

export interface JitsiMeetPluginInterface {
  joinMeeting(options: {
    room: string;
    serverUrl?: string;
    token?: string | null;
    displayName?: string;
    subject?: string;
  }): Promise<{ success?: boolean }>;
}

// Native Capacitor plugin registration
export const JitsiMeet = registerPlugin<JitsiMeetPluginInterface>('JitsiMeet');

export type JitsiBackend = 'meet-jitsi' | 'jaas';

// Configuration from environment variables (No hardcoded credentials)
// Note: meet-jitsi is preserved as active working fallback until JaaS credentials are provided
// Configuration hardcoded to free version
export const ACTIVE_BACKEND: JitsiBackend = 'meet-jitsi';

export const MEET_JITSI_SERVER = 'https://meet.jit.si';

export const DEFAULT_ROOM_NAME = import.meta.env.VITE_JITSI_ROOM_NAME || 'TMPChurchFellowship2026';

export const PERMANENT_ROOM_NAME = DEFAULT_ROOM_NAME;

export interface MeetingConnectionInfo {
  backend: JitsiBackend;
  serverUrl: string;
  roomName: string;
  fullRoom: string;
  token: string | null;
  webUrl: string;
  displayName: string;
  subject: string;
}

/**
 * Sanitizes room name to prevent invalid URI characters
 */
export function sanitizeRoomName(roomName: string = DEFAULT_ROOM_NAME): string {
  if (!roomName) return DEFAULT_ROOM_NAME;
  const cleaned = roomName
    .replace(/^https?:\/\/[^/]+\//, '')
    .replace(/^vpaas-magic-cookie-[^/]+\//, '')
    .replace(/[^a-zA-Z0-9_-]/g, '')
    .trim();
  return cleaned || DEFAULT_ROOM_NAME;
}


/**
 * Resolves meeting parameters according to the configured backend
 */
export async function resolveMeetingConnection(
  roomName: string = DEFAULT_ROOM_NAME,
  displayName: string = 'Church Member',
  user?: Partial<User> | null,
  backendOverride?: JitsiBackend
): Promise<MeetingConnectionInfo> {
  // Default Fallback Mode: meet.jit.si (Free)
  const cleanRoom = sanitizeRoomName(roomName);
  const subject = 'TMP Church Fellowship';
  const fullRoom = cleanRoom;
  const webUrl = `${MEET_JITSI_SERVER}/${cleanRoom}#config.prejoinPageEnabled=false&config.enableClosePage=false&userInfo.displayName="${encodeURIComponent(displayName)}"`;

  return {
    backend: 'meet-jitsi',
    serverUrl: MEET_JITSI_SERVER,
    roomName: cleanRoom,
    fullRoom,
    token: null,
    webUrl,
    displayName,
    subject,
  };
}

/**
 * Standard generator for web iframe/embed URLs
 */
export function getJaasMeetingUrl(
  roomName: string = DEFAULT_ROOM_NAME,
  displayName?: string
): string {
  const cleanRoom = sanitizeRoomName(roomName);
  return `${MEET_JITSI_SERVER}/${cleanRoom}#config.prejoinPageEnabled=false&config.enableClosePage=false${
    displayName ? `&userInfo.displayName="${encodeURIComponent(displayName)}"` : ''
  }`;
}

export function getFreeJitsiMeetingUrl(
  roomName: string = DEFAULT_ROOM_NAME,
  displayName?: string
): string {
  return getJaasMeetingUrl(roomName, displayName);
}

export function resolveMeetingUrl(
  config: Partial<import('../types').MeetingConfig> | null | undefined,
  displayName?: string
): { url: string; provider: 'free_jitsi' | 'google_meet' | 'zoom' | 'custom'; isEmbeddable: boolean } {
  const provider = config?.provider || 'free_jitsi';

  if (provider === 'google_meet' && config?.customUrl) {
    return {
      url: config.customUrl.trim(),
      provider: 'google_meet',
      isEmbeddable: false,
    };
  }

  if (provider === 'zoom' && config?.customUrl) {
    return {
      url: config.customUrl.trim(),
      provider: 'zoom',
      isEmbeddable: false,
    };
  }

  if (config?.customUrl) {
    const custom = config.customUrl.trim();
    // Force free version if it's a Jitsi URL
    if (custom.includes('8x8.vc')) {
        const room = custom.split('/').pop()?.split('?')[0]?.split('#')[0] || DEFAULT_ROOM_NAME;
        return {
            url: getJaasMeetingUrl(room, displayName),
            provider: 'free_jitsi',
            isEmbeddable: true,
        };
    }
    return {
      url: custom,
      provider: provider === 'custom' ? 'custom' : 'free_jitsi',
      isEmbeddable: custom.includes('meet.jit.si'),
    };
  }

  const roomName = config?.roomName || DEFAULT_ROOM_NAME;
  return {
    url: getJaasMeetingUrl(roomName, displayName),
    provider: 'free_jitsi',
    isEmbeddable: true,
  };
}

export const PERMANENT_MEETING_URL = getJaasMeetingUrl(DEFAULT_ROOM_NAME);

/**
 * Launches the native Jitsi meeting if running on native Android,
 * or returns null so web/browser fallback can be used.
 */
export async function launchNativeMeetingIfAvailable(
  roomName: string = DEFAULT_ROOM_NAME,
  displayName: string = 'Church Member',
  user?: Partial<User> | null
): Promise<boolean> {
  const isNative = Capacitor.isNativePlatform();
  if (!isNative) {
    return false;
  }

  try {
    const connection = await resolveMeetingConnection(roomName, displayName, user);
    await JitsiMeet.joinMeeting({
      room: connection.fullRoom,
      serverUrl: connection.serverUrl,
      token: connection.token,
      displayName: connection.displayName,
      subject: connection.subject,
    });
    return true;
  } catch (err) {
    console.error('Failed to launch native Jitsi meeting:', err);
    return false;
  }
}
