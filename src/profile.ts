export const BAND_FREQUENCIES = [
  31.25, 62.5, 125, 250, 500, 1000, 2000, 4000, 8000, 16000,
] as const;

export interface Profile {
  volume: number;
  mono: boolean;
  eq: number[];
  compressor: {
    enabled: boolean;
    threshold: number;
    knee: number;
    ratio: number;
    attack: number;
    release: number;
    makeup: number;
  };
  limiter: {
    enabled: boolean;
    ceiling: number;
    release: number;
  };
}

export function createDefaultProfile(): Profile {
  return {
    volume: 100,
    mono: false,
    eq: BAND_FREQUENCIES.map(() => 0),
    compressor: {
      enabled: false,
      threshold: -24,
      knee: 30,
      ratio: 4,
      attack: 3,
      release: 250,
      makeup: 0,
    },
    limiter: {
      enabled: false,
      ceiling: -1,
      release: 100,
    },
  };
}

export function hostnameFromUrl(url: string | undefined): string | undefined {
  if (!url) {
    return undefined;
  }
  const { protocol, hostname } = new URL(url);
  if (protocol === "http:" || protocol === "https:") {
    return hostname.replace(/\.$/, "");
  }
}
