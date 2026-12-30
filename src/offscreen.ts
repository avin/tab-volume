import { AudioChain } from "./audio/audio-chain";
import { respond, type AudioMessage } from "./messaging";
import type { Profile } from "./profile";

interface Session {
  hostname: string;
  chain: AudioChain;
  close: () => Promise<void>;
}

const sessions = new Map<number, Session>();

async function start(
  tabId: number,
  hostname: string,
  streamId: string,
  profile: Profile,
): Promise<void> {
  // Chrome requires these extension-specific getUserMedia constraints for tab streams.
  const audio = { mandatory: { chromeMediaSource: "tab", chromeMediaSourceId: streamId } };
  const stream = await navigator.mediaDevices.getUserMedia({
    audio: audio as MediaTrackConstraints,
    video: false,
  });
  const context = new AudioContext();

  function stopTracks(): void {
    for (const track of stream.getTracks()) {
      track.stop();
    }
  }

  try {
    await context.audioWorklet.addModule(chrome.runtime.getURL("peak-limiter.js"));
    await context.resume();
    const source = context.createMediaStreamSource(stream);
    const chain = new AudioChain(context, source, profile);
    const session: Session = {
      hostname,
      chain,
      async close() {
        chain.disconnect();
        stopTracks();
        await context.close();
      },
    };
    sessions.set(tabId, session);
    for (const track of stream.getAudioTracks()) {
      track.addEventListener("ended", () => {
        if (sessions.get(tabId) === session) {
          void stop(tabId).catch(console.error);
        }
      });
      if (track.readyState === "ended") {
        await stop(tabId);
        throw new Error("Tab audio stopped during capture.");
      }
    }
  } catch (error) {
    stopTracks();
    if (context.state !== "closed") {
      await context.close();
    }
    throw error;
  }
}

async function stop(tabId: number): Promise<void> {
  const session = sessions.get(tabId);
  if (session) {
    sessions.delete(tabId);
    await session.close();
  }
}

async function handleAudioMessage(message: AudioMessage): Promise<string | null | void> {
  switch (message.type) {
    case "status":
      return sessions.get(message.tabId)?.hostname ?? null;
    case "start":
      await start(message.tabId, message.hostname, message.streamId, message.profile);
      return;
    case "profile":
      for (const session of sessions.values()) {
        if (session.hostname === message.hostname) {
          session.chain.update(message.profile);
        }
      }
      return;
    case "navigate":
      if (sessions.get(message.tabId)?.hostname === message.hostname) {
        return;
      }
      break;
    case "stop":
      break;
  }
  await stop(message.tabId);
}

chrome.runtime.onMessage.addListener((message: AudioMessage, _sender, sendResponse) => {
  if (message.target !== "audio") {
    return;
  }
  respond(handleAudioMessage(message), sendResponse);
  return true;
});
