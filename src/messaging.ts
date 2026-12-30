import type { SiteProfile } from "./effect-presets";
import type { Profile } from "./profile";

export interface TabState {
  tabId: number;
  hostname: string;
  siteProfile: SiteProfile;
  enabled: boolean;
  error?: string;
}

export type BackgroundMessage =
  | { target: "background"; type: "open"; tabId: number }
  | { target: "background"; type: "enable"; tabId: number; enabled: boolean };

export type AudioMessage =
  | {
      target: "audio";
      type: "start";
      tabId: number;
      hostname: string;
      streamId: string;
      profile: Profile;
    }
  | { target: "audio"; type: "profile"; hostname: string; profile: Profile }
  | { target: "audio"; type: "status"; tabId: number }
  | { target: "audio"; type: "stop"; tabId: number }
  | { target: "audio"; type: "navigate"; tabId: number; hostname: string | undefined };

type Reply<T> = { ok: true; value: T } | { ok: false; error: string };

export function errorMessage(error: unknown): string {
  return error instanceof Error ? error.message : String(error);
}

export async function request<T>(message: AudioMessage | BackgroundMessage): Promise<T> {
  const reply: Reply<T> = await chrome.runtime.sendMessage(message);
  if (!reply.ok) {
    throw new Error(reply.error);
  }
  return reply.value;
}

export function respond<T>(result: Promise<T>, sendResponse: (reply: Reply<T>) => void): void {
  void result.then(
    (value) => sendResponse({ ok: true, value }),
    (error: unknown) => sendResponse({ ok: false, error: errorMessage(error) }),
  );
}
