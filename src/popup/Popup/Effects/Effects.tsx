import type { TargetedKeyboardEvent } from "preact";
import { useState } from "preact/hooks";
import type { Profile } from "@/profile";
import { Compressor } from "./Dynamics/Compressor";
import { Limiter } from "./Dynamics/Limiter";
import { Equalizer } from "./Equalizer/Equalizer";
import styles from "./Effects.module.css";

type Settings = Pick<Profile, "eq" | "compressor" | "limiter">;

interface Props {
  settings: Settings;
  onChange: (patch: Partial<Settings>) => void;
}

export function Effects({ settings, onChange }: Props) {
  const [activeIndex, setActiveIndex] = useState(0);
  const panels = [
    {
      id: "equalizer",
      label: "Equalizer",
      content: <Equalizer gains={settings.eq} onChange={(eq) => onChange({ eq })} />,
    },
    {
      id: "compressor",
      label: "Compressor",
      content: (
        <Compressor
          settings={settings.compressor}
          onChange={(compressor) => onChange({ compressor })}
        />
      ),
    },
    {
      id: "limiter",
      label: "Limiter",
      content: (
        <Limiter settings={settings.limiter} onChange={(limiter) => onChange({ limiter })} />
      ),
    },
  ];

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
