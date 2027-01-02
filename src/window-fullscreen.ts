interface ExpandedWindow {
  windowId: number;
  previousState: `${chrome.windows.WindowState}`;
}

function storageKey(tabId: number): string {
  return `fullscreen:${tabId}`;
}

// Chrome keeps page fullscreen inside the tab area while the tab is captured,
// so the window has to enter and leave fullscreen separately.
export async function syncWindowFullscreen(tabId: number, fullscreen: boolean): Promise<void> {
  const key = storageKey(tabId);
  const stored = await chrome.storage.session.get(key);
  const expanded = stored[key] as ExpandedWindow | undefined;
  if (fullscreen === (expanded !== undefined)) {
    return;
  }

  if (expanded) {
    await chrome.storage.session.remove(key);
    const browserWindow = await chrome.windows.get(expanded.windowId).catch(() => undefined);
    // The window may be closed, or the user may have left fullscreen with F11.
    if (browserWindow?.state === "fullscreen") {
      await chrome.windows.update(expanded.windowId, { state: expanded.previousState });
    }
    return;
  }

  const { windowId } = await chrome.tabs.get(tabId);
  const { state } = await chrome.windows.get(windowId);
  if (state === undefined || state === "fullscreen") {
    return;
  }
  // Save the state first so a service worker restart cannot lose it.
  await chrome.storage.session.set({
    [key]: { windowId, previousState: state } satisfies ExpandedWindow,
  });
  await chrome.windows.update(windowId, { state: "fullscreen" });
}
