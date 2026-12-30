import { createDefaultProfile, type Profile } from "./profile";

export type Effect = "eq" | "compressor" | "limiter";

interface Preset<Settings> {
  id: string;
  label: string;
  settings: Settings;
}

interface PresetSelection<Settings> {
  selected: string;
  custom?: Settings;
}

export type PresetSelections = { [Key in Effect]: PresetSelection<Profile[Key]> };

export interface SiteProfile {
  profile: Profile;
  presets: PresetSelections;
}

const defaults = createDefaultProfile();

export const EFFECT_PRESETS: { [Key in Effect]: readonly Preset<Profile[Key]>[] } = {
  eq: [
    { id: "default", label: "Default", settings: defaults.eq },
    { id: "bass-boost", label: "Bass Boost", settings: [4, 6, 5, 2, 0, 0, 0, 0, 0, 0] },
    { id: "voice-clarity", label: "Voice Clarity", settings: [-6, -5, -3, -1, 0, 2, 4, 3, 0, -1] },
    { id: "treble-boost", label: "Treble Boost", settings: [0, 0, 0, 0, 0, 0, 1, 3, 4, 4] },
  ],
  compressor: [
    { id: "default", label: "Default", settings: defaults.compressor },
    {
      id: "voice",
      label: "Voice",
      settings: {
        enabled: true,
        threshold: -22,
        knee: 12,
        ratio: 3,
        attack: 8,
        release: 120,
        makeup: 2,
      },
    },
    {
      id: "music",
      label: "Music",
      settings: {
        enabled: true,
        threshold: -16,
        knee: 18,
        ratio: 2,
        attack: 25,
        release: 200,
        makeup: 1,
      },
    },
    {
      id: "night-mode",
      label: "Night Mode",
      settings: {
        enabled: true,
        threshold: -32,
        knee: 20,
        ratio: 6,
        attack: 5,
        release: 300,
        makeup: 4,
      },
    },
  ],
  limiter: [
    { id: "default", label: "Default", settings: defaults.limiter },
    {
      id: "peak-protection",
      label: "Peak Protection",
      settings: { enabled: true, ceiling: -1, release: 80 },
    },
    {
      id: "soft-ceiling",
      label: "Soft Ceiling",
      settings: { enabled: true, ceiling: -3, release: 160 },
    },
    {
      id: "fast-peaks",
      label: "Fast Peaks",
      settings: { enabled: true, ceiling: -0.5, release: 40 },
    },
  ],
};

function initialSelection<Settings extends Profile[Effect]>(
  settings: Settings,
  defaultSettings: Settings,
): PresetSelection<Settings> {
  const keys = Object.keys(defaultSettings) as (keyof Settings)[];
  if (
    keys.length === Object.keys(settings).length &&
    keys.every((key) => settings[key] === defaultSettings[key])
  ) {
    return { selected: "default" };
  }
  return { selected: "custom", custom: settings };
}

export function initialPresetSelections(profile: Profile): PresetSelections {
  return {
    eq: initialSelection(profile.eq, defaults.eq),
    compressor: initialSelection(profile.compressor, defaults.compressor),
    limiter: initialSelection(profile.limiter, defaults.limiter),
  };
}

export function selectPreset<Key extends Effect>(
  current: SiteProfile,
  effect: Key,
  id: string,
): SiteProfile {
  const selection = current.presets[effect];
  const settings =
    id === "custom"
      ? selection.custom
      : EFFECT_PRESETS[effect].find((preset) => preset.id === id)?.settings;
  if (!settings || selection.selected === id) {
    return current;
  }
  return {
    profile: { ...current.profile, [effect]: settings },
    presets: { ...current.presets, [effect]: { ...selection, selected: id } },
  };
}

export function editEffect<Key extends Effect>(
  current: SiteProfile,
  effect: Key,
  settings: Profile[Key],
): SiteProfile {
  return {
    profile: { ...current.profile, [effect]: settings },
    presets: { ...current.presets, [effect]: { selected: "custom", custom: settings } },
  };
}

export function resetSiteProfile({ presets }: SiteProfile): SiteProfile {
  return {
    profile: createDefaultProfile(),
    presets: {
      eq: { ...presets.eq, selected: "default" },
      compressor: { ...presets.compressor, selected: "default" },
      limiter: { ...presets.limiter, selected: "default" },
    },
  };
}
