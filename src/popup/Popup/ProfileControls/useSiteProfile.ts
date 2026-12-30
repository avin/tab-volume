import { useEffect, useRef, useState } from "preact/hooks";
import { errorMessage } from "@/messaging";
import { saveProfile, watchProfile } from "@/profile-storage";
import type { Profile } from "@/profile";

export function useSiteProfile(hostname: string, initialProfile: Profile) {
  const [profile, setProfile] = useState(initialProfile);
  const [saveError, setSaveError] = useState("");
  const currentProfile = useRef(initialProfile);
  const pendingWrites = useRef(0);
  const latestWrite = useRef(0);

  function showProfile(value: Profile) {
    currentProfile.current = value;
    setProfile(value);
  }

  useEffect(() => {
    return watchProfile(hostname, (value) => {
      // Storage events can echo older slider positions while a newer write is pending.
      if (pendingWrites.current === 0) {
        showProfile(value);
      }
    });
  }, [hostname]);

  async function updateProfile(patch: Partial<Profile>) {
    const next = { ...currentProfile.current, ...patch };
    const write = ++latestWrite.current;
    pendingWrites.current++;
    showProfile(next);

    try {
      await saveProfile(hostname, next);
      if (write === latestWrite.current) {
        setSaveError("");
      }
    } catch (error) {
      if (write === latestWrite.current) {
        setSaveError(`Could not save this profile. ${errorMessage(error)}`);
      }
    } finally {
      pendingWrites.current--;
    }
  }

  return { profile, saveError, updateProfile };
}
