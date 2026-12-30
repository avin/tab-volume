import { useEffect, useState } from "preact/hooks";
import { errorMessage, type TabState } from "@/messaging";
import { openTab, setTabEnabled } from "@/popup-api";

type Session =
  | { status: "loading" }
  | { status: "unavailable"; error: string }
  | { status: "ready"; tab: TabState; isChangingProcessing: boolean };

export function useTabSession() {
  const [session, setSession] = useState<Session>({ status: "loading" });

  useEffect(() => {
    void openTab().then(
      (tab) => setSession({ status: "ready", tab, isChangingProcessing: false }),
      (error: unknown) => setSession({ status: "unavailable", error: errorMessage(error) }),
    );
  }, []);

  async function setProcessing(enabled: boolean) {
    if (session.status !== "ready") {
      return;
    }

    const { tab } = session;
    setSession({ ...session, isChangingProcessing: true });

    let updatedTab: TabState;
    try {
      const active = await setTabEnabled(tab.tabId, enabled);
      updatedTab = { ...tab, enabled: active, error: undefined };
    } catch (error) {
      updatedTab = { ...tab, error: errorMessage(error) };
    }
    setSession({ status: "ready", tab: updatedTab, isChangingProcessing: false });
  }

  return { session, setProcessing };
}
