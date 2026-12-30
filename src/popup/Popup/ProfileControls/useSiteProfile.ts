import { useEffect, useRef, useState } from "preact/hooks";
import type { SiteProfile } from "@/effect-presets";
import { errorMessage } from "@/messaging";
import { readSiteProfile, saveSiteProfile, watchSiteProfile } from "@/profile-storage";

export function useSiteProfile(hostname: string, initialProfile: SiteProfile) {
  const [siteProfile, setSiteProfile] = useState(initialProfile);
  const [saveError, setSaveError] = useState("");
  const currentProfile = useRef(initialProfile);
  const latestSave = useRef(Promise.resolve());

  function showProfile(value: SiteProfile) {
    currentProfile.current = value;
    setSiteProfile(value);
  }

  useEffect(() => {
    let revision = 0;
    async function synchronize() {
      const read = ++revision;
      const saving = latestSave.current;
      await saving;
      if (read !== revision || saving !== latestSave.current) {
        return;
      }

      const value = await readSiteProfile(hostname);
      if (read === revision && saving === latestSave.current) {
        showProfile(value);
      }
    }

    function onChanged() {
      void synchronize().catch(console.error);
    }
    const unsubscribe = watchSiteProfile(hostname, onChanged);
    onChanged();
    return () => {
      revision++;
      unsubscribe();
    };
  }, [hostname]);

  function updateProfile(update: (current: SiteProfile) => SiteProfile) {
    const next = update(currentProfile.current);
    if (next === currentProfile.current) {
      return;
    }
    showProfile(next);

    const saving = saveSiteProfile(hostname, next).then(
      () => {
        if (saving === latestSave.current) {
          setSaveError("");
        }
      },
      (error: unknown) => {
        if (saving === latestSave.current) {
          setSaveError(`Could not save this profile. ${errorMessage(error)}`);
        }
      },
    );
    latestSave.current = saving;
  }

  return { siteProfile, saveError, updateProfile };
}
