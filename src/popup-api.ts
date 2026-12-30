import { request, type TabState } from "./messaging";

export { saveProfile, watchProfile } from "./profile-storage";

export async function openTab(): Promise<TabState> {
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  if (tab?.id === undefined) {
    throw new Error("No active tab.");
  }
  return request({ target: "background", type: "open", tabId: tab.id });
}

export function setTabEnabled(tabId: number, enabled: boolean): Promise<boolean> {
  return request({ target: "background", type: "enable", tabId, enabled });
}
