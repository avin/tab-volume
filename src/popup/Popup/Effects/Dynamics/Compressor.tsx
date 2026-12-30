import type { Profile } from "@/profile";
import { Dynamics } from "./Dynamics";

const CONTROLS = [
  { key: "threshold", label: "Threshold", min: -100, max: 0, step: 1, unit: "dB" },
  { key: "knee", label: "Knee", min: 0, max: 40, step: 1, unit: "dB" },
  { key: "ratio", label: "Ratio", min: 1, max: 20, step: 0.1, unit: ":1" },
  { key: "attack", label: "Attack", min: 0, max: 1000, step: 1, unit: "ms" },
  { key: "release", label: "Release", min: 0, max: 1000, step: 1, unit: "ms" },
  { key: "makeup", label: "Makeup gain", min: 0, max: 18, step: 0.5, unit: "dB" },
] as const;

interface Props {
  settings: Profile["compressor"];
  onChange: (settings: Profile["compressor"]) => void;
}

export function Compressor({ settings, onChange }: Props) {
  return (
    <Dynamics
      enableLabel="Enable compressor"
      settings={settings}
      controls={CONTROLS}
      onChange={onChange}
    />
  );
}
