import type { TargetedKeyboardEvent } from "preact";
import { useState } from "preact/hooks";
import { EFFECT_PRESETS, type Effect, type PresetSelections } from "@/effect-presets";
import type { Profile } from "@/profile";
import { Compressor } from "./Dynamics/Compressor";
import { Limiter } from "./Dynamics/Limiter";
import { Equalizer } from "./Equalizer/Equalizer";
import { PresetSelect } from "./PresetSelect/PresetSelect";
import styles from "./Effects.module.css";

interface Props {
  settings: Pick<Profile, Effect>;
  presets: PresetSelections;
  onEffectChange: <Key extends Effect>(effect: Key, settings: Profile[Key]) => void;
  onPresetChange: (effect: Effect, id: string) => void;
}

export function Effects({ settings, presets, onEffectChange, onPresetChange }: Props) {
  const [activeIndex, setActiveIndex] = useState(0);
  const panels = [
    {
      id: "equalizer",
      effect: "eq",
      label: "Equalizer",
      content: <Equalizer gains={settings.eq} onChange={(eq) => onEffectChange("eq", eq)} />,
    },
    {
      id: "compressor",
      effect: "compressor",
      label: "Compressor",
      content: (
        <Compressor
          settings={settings.compressor}
          onChange={(compressor) => onEffectChange("compressor", compressor)}
        />
      ),
    },
    {
      id: "limiter",
      effect: "limiter",
      label: "Limiter",
      content: (
        <Limiter
          settings={settings.limiter}
          onChange={(limiter) => onEffectChange("limiter", limiter)}
        />
      ),
    },
  ] as const;
  const activePanel = panels[activeIndex];
  const activePreset = presets[activePanel.effect];

  function onTabKeyDown(event: TargetedKeyboardEvent<HTMLDivElement>) {
    let nextIndex: number;
    switch (event.key) {
      case "ArrowLeft":
        nextIndex = (activeIndex + panels.length - 1) % panels.length;
        break;
      case "ArrowRight":
        nextIndex = (activeIndex + 1) % panels.length;
        break;
      case "Home":
        nextIndex = 0;
        break;
      case "End":
        nextIndex = panels.length - 1;
        break;
      default:
        return;
    }

    event.preventDefault();
    setActiveIndex(nextIndex);
    event.currentTarget.querySelectorAll("button")[nextIndex].focus();
  }

  return (
    <div className={styles.effects}>
      <div className={styles.toolbar}>
        <div
          className={styles.tabs}
          role="tablist"
          aria-label="Audio effects"
          onKeyDown={onTabKeyDown}
        >
          {panels.map(({ id, label }, index) => (
            <button
              key={id}
              type="button"
              role="tab"
              id={`tab-${id}`}
              aria-controls={`panel-${id}`}
              aria-selected={activeIndex === index}
              tabIndex={activeIndex === index ? 0 : -1}
              onClick={() => setActiveIndex(index)}
            >
              {label}
            </button>
          ))}
        </div>
        <PresetSelect
          effectLabel={activePanel.label}
          options={EFFECT_PRESETS[activePanel.effect]}
          value={activePreset.selected}
          hasCustom={activePreset.custom !== undefined}
          onChange={(preset) => onPresetChange(activePanel.effect, preset)}
        />
      </div>
      {panels.map(({ id, content }, index) => (
        <div
          key={id}
          className={styles.panel}
          role="tabpanel"
          id={`panel-${id}`}
          aria-labelledby={`tab-${id}`}
          hidden={activeIndex !== index}
        >
          {content}
        </div>
      ))}
    </div>
  );
}
