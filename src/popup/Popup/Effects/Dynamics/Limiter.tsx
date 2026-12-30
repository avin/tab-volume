import type { Profile } from "@/profile";
import { Dynamics } from "./Dynamics";

const CONTROLS = [
  { key: "ceiling", label: "Ceiling", min: -24, max: 0, step: 0.5, unit: "dB" },
  { key: "release", label: "Release", min: 10, max: 500, step: 1, unit: "ms" },
] as const;

interface Props {
  settings: Profile["limiter"];
  onChange: (settings: Profile["limiter"]) => void;
}

export function Limiter({ settings, onChange }: Props) {
  return (
    <Dynamics
      enableLabel="Enable limiter"
      settings={settings}
      controls={CONTROLS}
      onChange={onChange}
    />
  );
}
