import { Toggle } from "@/popup/common/Toggle/Toggle";
import { ActivationTip } from "./ActivationTip/ActivationTip";
import { useActivationTip } from "./ActivationTip/useActivationTip";
import { PopupHeader } from "./PopupHeader/PopupHeader";
import { ProfileControls } from "./ProfileControls/ProfileControls";
import { StatusMessage } from "./StatusMessage/StatusMessage";
import { useKeyboardNavigation } from "./useKeyboardNavigation";
import { useTabSession } from "./useTabSession";

export function Popup() {
  const { session, setProcessing } = useTabSession();
  const activationTip = useActivationTip();
  const isKeyboardNavigating = useKeyboardNavigation();
  const tab = session.status === "ready" ? session.tab : undefined;
  const error = session.status === "unavailable" ? session.error : tab?.error;

  return (
    <main data-keyboard-navigation={isKeyboardNavigating ? "" : undefined}>
      <PopupHeader hostname={tab?.hostname}>
        {session.status === "ready" && (
          <Toggle
            label={session.tab.enabled ? "Processing" : "Bypassed"}
            accessibleLabel="Audio processing for this tab"
            checked={session.tab.enabled}
            disabled={session.isChangingProcessing}
            onChange={(enabled) => void setProcessing(enabled)}
          />
        )}
      </PopupHeader>
      {tab && activationTip.isVisible && <ActivationTip onDismiss={activationTip.dismiss} />}
      {error && <StatusMessage variant="error">{error}</StatusMessage>}
      {tab && <ProfileControls hostname={tab.hostname} initialProfile={tab.siteProfile} />}
      {session.status === "loading" && (
        <StatusMessage variant="loading">Opening tab controls…</StatusMessage>
      )}
    </main>
  );
}
