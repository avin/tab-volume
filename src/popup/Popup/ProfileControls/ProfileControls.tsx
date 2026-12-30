import { createDefaultProfile, type Profile } from "@/profile";
import { Effects } from "../Effects/Effects";
import { StatusMessage } from "../StatusMessage/StatusMessage";
import { Volume } from "../Volume/Volume";
import { useSiteProfile } from "./useSiteProfile";
import styles from "./ProfileControls.module.css";

interface Props {
  hostname: string;
  initialProfile: Profile;
}

export function ProfileControls({ hostname, initialProfile }: Props) {
  const { profile, saveError, updateProfile } = useSiteProfile(hostname, initialProfile);

  return (
    <>
      {saveError && <StatusMessage variant="error">{saveError}</StatusMessage>}
      <Volume
        volume={profile.volume}
        isMono={profile.mono}
        onVolumeChange={(volume) => updateProfile({ volume })}
        onMonoChange={(mono) => updateProfile({ mono })}
      />
      <Effects settings={profile} onChange={updateProfile} />
      <footer className={styles.footer}>
        <button
          type="button"
          className={styles.reset}
          onClick={() => updateProfile(createDefaultProfile())}
        >
          Reset profile
        </button>
      </footer>
    </>
  );
}
