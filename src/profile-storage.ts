import { initialPresetSelections, type PresetSelections, type SiteProfile } from "./effect-presets";
import { createDefaultProfile, type Profile } from "./profile";

const PROFILE_PREFIX = "profile:";
const PRESETS_PREFIX = "presets:";

function profileKey(hostname: string): string {
  return PROFILE_PREFIX + hostname;
}

export async function readProfile(hostname: string): Promise<Profile> {
  const key = profileKey(hostname);
  const values = await chrome.storage.local.get<Record<string, Profile>>({
    [key]: createDefaultProfile(),
  });
  return values[key];
}

export async function readSiteProfile(hostname: string): Promise<SiteProfile> {
  const key = profileKey(hostname);
  const presetsKey = PRESETS_PREFIX + hostname;
  const values = await chrome.storage.local.get([key, presetsKey]);
  const profile = (values[key] as Profile | undefined) ?? createDefaultProfile();
  const presets =
    (values[presetsKey] as PresetSelections | undefined) ?? initialPresetSelections(profile);
  return { profile, presets };
}

export async function saveSiteProfile(
  hostname: string,
  { profile, presets }: SiteProfile,
): Promise<void> {
  await chrome.storage.local.set({
    [profileKey(hostname)]: profile,
    [PRESETS_PREFIX + hostname]: presets,
  });
}

export function watchSiteProfile(hostname: string, listener: () => void): () => void {
  const key = profileKey(hostname);
  const presetsKey = PRESETS_PREFIX + hostname;
  function onChanged(changes: Record<string, chrome.storage.StorageChange>): void {
    if (changes[key] || changes[presetsKey]) {
      listener();
    }
  }
  chrome.storage.local.onChanged.addListener(onChanged);
  return () => chrome.storage.local.onChanged.removeListener(onChanged);
}

export function watchProfiles(listener: (hostname: string, profile: Profile) => void): () => void {
  function onChanged(changes: Record<string, chrome.storage.StorageChange>): void {
    for (const [key, change] of Object.entries(changes)) {
      if (key.startsWith(PROFILE_PREFIX)) {
        const profile = change.newValue as Profile | undefined;
        listener(key.slice(PROFILE_PREFIX.length), profile ?? createDefaultProfile());
      }
    }
  }

  chrome.storage.local.onChanged.addListener(onChanged);
  return () => chrome.storage.local.onChanged.removeListener(onChanged);
}
