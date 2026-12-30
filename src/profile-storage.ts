import { createDefaultProfile, type Profile } from "./profile";

const PROFILE_PREFIX = "profile:";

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

export async function saveProfile(hostname: string, profile: Profile): Promise<void> {
  await chrome.storage.local.set({ [profileKey(hostname)]: profile });
}

export function watchProfile(hostname: string, listener: (profile: Profile) => void): () => void {
  return watchProfiles((changedHostname, profile) => {
    if (changedHostname === hostname) {
      listener(profile);
    }
  });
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
