import { errorMessage, request, respond, type BackgroundMessage, type TabState } from "./messaging";
import { hostnameFromUrl, type Profile } from "./profile";
import { readProfile, readSiteProfile, watchProfiles } from "./profile-storage";
import { syncWindowFullscreen } from "./window-fullscreen";

const OFFSCREEN_PAGE = "offscreen.html";
let operations: Promise<unknown> = Promise.resolve();

// Serialize profile updates with capture startup and shutdown.
function enqueue<T>(operation: () => Promise<T>): Promise<T> {
  const result = operations.then(operation);
  operations = result.catch(() => undefined);
  return result;
}

async function hasOffscreen(): Promise<boolean> {
  const documents = await chrome.runtime.getContexts({
    contextTypes: ["OFFSCREEN_DOCUMENT"],
    documentUrls: [chrome.runtime.getURL(OFFSCREEN_PAGE)],
  });
  return documents.length !== 0;
}

async function ensureOffscreen(): Promise<void> {
  if (!(await hasOffscreen())) {
    await chrome.offscreen.createDocument({
      url: OFFSCREEN_PAGE,
      reasons: ["USER_MEDIA"],
      justification: "Process and play the audio of tabs enabled by the user.",
    });
  }
}

function bypassKey(tabId: number): string {
  return `bypass:${tabId}`;
}

async function tabHostname(tabId: number): Promise<string> {
  const tab = await chrome.tabs.get(tabId);
  const hostname = hostnameFromUrl(tab.url);
  if (!hostname) {
    throw new Error("Open an HTTP or HTTPS page to control its audio.");
  }
  return hostname;
}

async function startTab(tabId: number, hostname: string, profile: Profile): Promise<void> {
  await ensureOffscreen();
  const capturedHost = await request<string | null>({ target: "audio", type: "status", tabId });
  if (capturedHost === hostname) {
    return;
  }
  if (capturedHost !== null) {
    await stopTab(tabId);
  }
  if ((await tabHostname(tabId)) !== hostname) {
    throw new Error("The tab navigated to another site.");
  }
  const streamId = await chrome.tabCapture.getMediaStreamId({ targetTabId: tabId });
  await request({ target: "audio", type: "start", tabId, hostname, streamId, profile });
}

async function stopTab(tabId: number): Promise<void> {
  if (await hasOffscreen()) {
    await request({ target: "audio", type: "stop", tabId });
  }
}

async function refreshAction(tabId: number): Promise<void> {
  const captures = await chrome.tabCapture.getCapturedTabs();
  const capturing = captures.some(
    (capture) => capture.tabId === tabId && capture.status === "active",
  );
  const processing =
    capturing &&
    (await hasOffscreen()) &&
    (await request<string | null>({ target: "audio", type: "status", tabId })) !== null;
  const icon = processing ? "tab-volume" : "tab-volume-off";
  await Promise.all([
    chrome.action.setIcon({
      tabId,
      path: { 16: `icons/${icon}-16.png`, 32: `icons/${icon}-32.png` },
    }),
    chrome.action.setTitle({
      tabId,
      title: processing ? "Tab Volume — processing audio" : "Tab Volume — processing off",
    }),
  ]);
}

async function refreshFullscreen(tabId: number, pageFullscreen: boolean): Promise<void> {
  const tab = await chrome.tabs.get(tabId).catch(() => undefined);
  await syncWindowFullscreen(tabId, pageFullscreen && tab?.active === true);
}

async function openTab(tabId: number): Promise<TabState> {
  const hostname = await tabHostname(tabId);
  const key = bypassKey(tabId);
  const [siteProfile, bypass] = await Promise.all([
    readSiteProfile(hostname),
    chrome.storage.session.get(key),
  ]);
  if (bypass[key] === true) {
    return { tabId, hostname, siteProfile, enabled: false };
  }
  try {
    await startTab(tabId, hostname, siteProfile.profile);
    return { tabId, hostname, siteProfile, enabled: true };
  } catch (error) {
    return { tabId, hostname, siteProfile, enabled: false, error: errorMessage(error) };
  }
}

async function setEnabled(tabId: number, enabled: boolean): Promise<boolean> {
  const key = bypassKey(tabId);
  if (enabled) {
    const hostname = await tabHostname(tabId);
    await startTab(tabId, hostname, await readProfile(hostname));
    await chrome.storage.session.remove(key);
  } else {
    await stopTab(tabId);
    await chrome.storage.session.set({ [key]: true });
  }
  return enabled;
}

chrome.runtime.onMessage.addListener((message: BackgroundMessage, _sender, sendResponse) => {
  if (message.target !== "background") {
    return;
  }
  if (message.type === "open") {
    respond(
      enqueue(() => openTab(message.tabId)),
      sendResponse,
    );
  } else {
    respond(
      enqueue(() => setEnabled(message.tabId, message.enabled)),
      sendResponse,
    );
  }
  return true;
});

chrome.tabs.onUpdated.addListener((tabId, change, tab) => {
  const navigating = change.url !== undefined || change.status === "loading";
  if (!navigating && change.status !== "complete") {
    return;
  }
  const hostname = hostnameFromUrl(change.url ?? tab.pendingUrl ?? tab.url);
  void enqueue(async () => {
    if (!(await hasOffscreen())) {
      return;
    }
    if (navigating) {
      await request({ target: "audio", type: "navigate", tabId, hostname });
    }
    if (change.status === "complete") {
      await refreshAction(tabId);
    }
  }).catch(console.error);
});

chrome.tabCapture.onStatusChanged.addListener(({ tabId, status, fullscreen }) => {
  void enqueue(() => refreshFullscreen(tabId, status === "active" && fullscreen)).catch(
    console.error,
  );
  if (status !== "pending") {
    void enqueue(() => refreshAction(tabId)).catch(console.error);
  }
});

// Restore the tab strip when the user switches away from a fullscreen tab.
chrome.tabs.onActivated.addListener(() => {
  void enqueue(async () => {
    for (const { tabId, status, fullscreen } of await chrome.tabCapture.getCapturedTabs()) {
      await refreshFullscreen(tabId, status === "active" && fullscreen);
    }
  }).catch(console.error);
});

chrome.tabs.onRemoved.addListener((tabId) => {
  void enqueue(async () => {
    await Promise.all([stopTab(tabId), chrome.storage.session.remove(bypassKey(tabId))]);
  }).catch(console.error);
});

watchProfiles((hostname, profile) => {
  void enqueue(async () => {
    if (await hasOffscreen()) {
      await request({ target: "audio", type: "profile", hostname, profile });
    }
  }).catch(console.error);
});
