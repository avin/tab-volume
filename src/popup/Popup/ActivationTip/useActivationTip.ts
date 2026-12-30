import { useEffect, useState } from "preact/hooks";

const DISMISSED_KEY = "activation-tip-dismissed";

export function useActivationTip() {
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    void chrome.storage.local
      .get(DISMISSED_KEY)
      .then((values) => setIsVisible(values[DISMISSED_KEY] !== true))
      .catch(console.error);
  }, []);

  function dismiss() {
    setIsVisible(false);
    void chrome.storage.local.set({ [DISMISSED_KEY]: true }).catch(console.error);
  }

  return { isVisible, dismiss };
}
