import { editEffect, resetSiteProfile, selectPreset, type SiteProfile } from "@/effect-presets";
import type { Profile } from "@/profile";
import { Effects } from "../Effects/Effects";
import { StatusMessage } from "../StatusMessage/StatusMessage";
import { Volume } from "../Volume/Volume";
import { useSiteProfile } from "./useSiteProfile";
import styles from "./ProfileControls.module.css";

interface Props {
  hostname: string;
  initialProfile: SiteProfile;
}

export function ProfileControls({ hostname, initialProfile }: Props) {
  const { siteProfile, saveError, updateProfile } = useSiteProfile(hostname, initialProfile);
  const { profile, presets } = siteProfile;

  function updateVolume(patch: Partial<Pick<Profile, "volume" | "mono">>) {
    updateProfile((current) => ({ ...current, profile: { ...current.profile, ...patch } }));
  }

  return (
    <>
      {saveError && <StatusMessage variant="error">{saveError}</StatusMessage>}
      <Volume
        volume={profile.volume}
        isMono={profile.mono}
        onVolumeChange={(volume) => updateVolume({ volume })}
        onMonoChange={(mono) => updateVolume({ mono })}
      />
      <Effects
        settings={profile}
        presets={presets}
        onEffectChange={(effect, settings) =>
          updateProfile((current) => editEffect(current, effect, settings))
        }
        onPresetChange={(effect, id) =>
          updateProfile((current) => selectPreset(current, effect, id))
        }
      />
      <footer className={styles.footer}>
        <button
          type="button"
          className={styles.reset}
          onClick={() => updateProfile(resetSiteProfile)}
        >
          Reset profile
        </button>
      </footer>
    </>
  );
}
