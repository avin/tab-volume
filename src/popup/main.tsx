import { render } from "preact";
import { useEffect, useId, useRef, useState } from "preact/hooks";
import { openTab, saveProfile, setTabEnabled, watchProfile } from "../popup-api";
import { BAND_FREQUENCIES, createDefaultProfile, type Profile } from "../profile";
import "./style.css";

type Session = Awaited<ReturnType<typeof openTab>>;
type Panel = "equalizer" | "compressor" | "limiter";

const PANELS = [
  { id: "equalizer", label: "Equalizer" },
  { id: "compressor", label: "Compressor" },
  { id: "limiter", label: "Limiter" },
] as const;

const COMPRESSOR_CONTROLS = [
  { key: "threshold", label: "Threshold", min: -100, max: 0, step: 1, unit: "dB" },
  { key: "knee", label: "Knee", min: 0, max: 40, step: 1, unit: "dB" },
  { key: "ratio", label: "Ratio", min: 1, max: 20, step: 0.1, unit: ":1" },
  { key: "attack", label: "Attack", min: 0, max: 1000, step: 1, unit: "ms" },
  { key: "release", label: "Release", min: 0, max: 1000, step: 1, unit: "ms" },
  { key: "makeup", label: "Makeup gain", min: 0, max: 18, step: 0.5, unit: "dB" },
] as const;

const LIMITER_CONTROLS = [
  { key: "ceiling", label: "Ceiling", min: -24, max: 0, step: 0.5, unit: "dB" },
  { key: "release", label: "Release", min: 10, max: 500, step: 1, unit: "ms" },
] as const;

function message(error: unknown) {
  return error instanceof Error ? error.message : String(error);
}

function signed(value: number) {
  if (value === 0) return "0";
  return value > 0 ? `+${value}` : `−${-value}`;
}

function unitValue(value: number, unit: string) {
  const formatted = value < 0 ? `−${-value}` : String(value);
  return unit === "%" || unit === ":1" ? formatted + unit : `${formatted} ${unit}`;
}

type ToggleProps = {
  label: string;
  accessibleLabel?: string;
  checked: boolean;
  disabled?: boolean;
  onChange: (checked: boolean) => void;
};

function Toggle({ label, accessibleLabel, checked, disabled, onChange }: ToggleProps) {
  return (
    <label className="switch">
      <span>{label}</span>
      <input
        type="checkbox"
        role="switch"
        aria-label={accessibleLabel}
        checked={checked}
        disabled={disabled}
        onChange={(event) => onChange(event.currentTarget.checked)}
      />
      <span className="switch-track" aria-hidden="true" />
    </label>
  );
}

type RangeProps = {
  id: string;
  value: number;
  min: number;
  max: number;
  step: number;
  valueText: string;
  onChange: (value: number) => void;
};

function Range({ id, value, min, max, step, valueText, onChange }: RangeProps) {
  return (
    <input
      className="range"
      type="range"
      id={id}
      min={min}
      max={max}
      step={step}
      value={value}
      aria-valuetext={valueText}
      style={{ "--fill": `${((value - min) / (max - min)) * 100}%` }}
      onInput={(event) => onChange(event.currentTarget.valueAsNumber)}
    />
  );
}

function Slider({
  label,
  unit,
  ...props
}: Omit<RangeProps, "id" | "valueText"> & { label: string; unit: string }) {
  const id = useId();
  const formatted = unitValue(props.value, unit);
  return (
    <div className="slider">
      <div className="slider-heading">
        <label for={id}>{label}</label>
        <output for={id} aria-live="off">
          {formatted}
        </output>
      </div>
      <Range {...props} id={id} valueText={formatted} />
    </div>
  );
}

function Volume({
  profile,
  update,
}: {
  profile: Profile;
  update: (patch: Partial<Profile>) => void;
}) {
  return (
    <section className="volume" aria-labelledby="volume-label">
      <div className="volume-heading">
        <div>
          <label className="field-label" id="volume-label" for="volume">
            Volume
          </label>
          <output className="volume-value" for="volume" aria-live="off">
            {profile.volume}
            <span>%</span>
          </output>
        </div>
        <Toggle label="Mono" checked={profile.mono} onChange={(mono) => update({ mono })} />
      </div>
      <Range
        id="volume"
        min={0}
        max={200}
        step={1}
        value={profile.volume}
        valueText={unitValue(profile.volume, "%")}
        onChange={(volume) => update({ volume })}
      />
      <div className="volume-scale" aria-hidden="true">
        <span>0%</span>
        <span>100%</span>
        <span>200%</span>
      </div>
    </section>
  );
}

function Band({
  frequency,
  value,
  onChange,
}: {
  frequency: number;
  value: number;
  onChange: (value: number) => void;
}) {
  const id = useId();
  const position = ((12 - value) / 24) * 100;
  const label = frequency >= 1000 ? `${frequency / 1000}k` : String(Math.round(frequency));

  return (
    <div className="band">
      <output
        for={id}
        className={value === 0 ? "band-value" : "band-value adjusted"}
        aria-live="off"
      >
        {signed(value)}
      </output>
      <div
        className="band-control"
        style={{
          "--position": `${position}%`,
          "--gain-start": `${Math.min(position, 50)}%`,
          "--gain-size": `${Math.abs(position - 50)}%`,
        }}
      >
        <div className="band-rail" aria-hidden="true">
          <span className="band-gain" />
          <span className="band-thumb" />
        </div>
        <input
          id={id}
          type="range"
          min={-12}
          max={12}
          step={0.5}
          value={value}
          aria-label={`${frequency} Hz gain`}
          aria-valuetext={`${signed(value)} dB`}
          aria-orientation="vertical"
          onInput={(event) => onChange(event.currentTarget.valueAsNumber)}
        />
      </div>
      <span className="band-frequency" aria-hidden="true">
        {label}
      </span>
    </div>
  );
}

function Equalizer({ eq, onChange }: { eq: number[]; onChange: (eq: number[]) => void }) {
  return (
    <div className="equalizer">
      <div className="eq-scale" aria-hidden="true">
        <span>+12</span>
        <span>0</span>
        <span>−12</span>
      </div>
      <div className="eq-bands">
        {BAND_FREQUENCIES.map((frequency, index) => (
          <Band
            key={frequency}
            frequency={frequency}
            value={eq[index]}
            onChange={(value) => onChange(eq.map((gain, band) => (band === index ? value : gain)))}
          />
        ))}
      </div>
      <div className="eq-units" aria-hidden="true">
        <span>dB</span>
        <span>Hz</span>
      </div>
    </div>
  );
}

function Dynamics<T extends { enabled: boolean }>({
  name,
  settings,
  controls,
  update,
}: {
  name: string;
  settings: T;
  controls: readonly {
    key: keyof T;
    label: string;
    min: number;
    max: number;
    step: number;
    unit: string;
  }[];
  update: (settings: T) => void;
}) {
  return (
    <div className="dynamics">
      <Toggle
        label={`Enable ${name}`}
        checked={settings.enabled}
        onChange={(enabled) => update({ ...settings, enabled })}
      />
      <div className="dynamics-grid">
        {controls.map(({ key, ...control }) => (
          <Slider
            key={String(key)}
            {...control}
            value={Number(settings[key])}
            onChange={(value) => update({ ...settings, [key]: value })}
          />
        ))}
      </div>
    </div>
  );
}

function ProcessingPanels({
  profile,
  update,
}: {
  profile: Profile;
  update: (patch: Partial<Profile>) => void;
}) {
  const [active, setActive] = useState<Panel>("equalizer");
  return (
    <div className="processing">
      <div
        className="tabs"
        role="tablist"
        aria-label="Audio effects"
        onKeyDown={(event) => {
          const current = PANELS.findIndex(({ id }) => id === active);
          let next: number;
          switch (event.key) {
            case "ArrowLeft":
              next = (current + PANELS.length - 1) % PANELS.length;
              break;
            case "ArrowRight":
              next = (current + 1) % PANELS.length;
              break;
            case "Home":
              next = 0;
              break;
            case "End":
              next = PANELS.length - 1;
              break;
            default:
              return;
          }
          event.preventDefault();
          setActive(PANELS[next].id);
          event.currentTarget.querySelectorAll("button")[next].focus();
        }}
      >
        {PANELS.map(({ id, label }) => (
          <button
            key={id}
            type="button"
            role="tab"
            id={`tab-${id}`}
            aria-controls={`panel-${id}`}
            aria-selected={active === id}
            tabIndex={active === id ? 0 : -1}
            onClick={() => setActive(id)}
          >
            {label}
          </button>
        ))}
      </div>
      {PANELS.map(({ id }) => (
        <div
          key={id}
          className="panel"
          role="tabpanel"
          id={`panel-${id}`}
          aria-labelledby={`tab-${id}`}
          hidden={id !== active}
        >
          {id === "equalizer" && <Equalizer eq={profile.eq} onChange={(eq) => update({ eq })} />}
          {id === "compressor" && (
            <Dynamics
              name="compressor"
              settings={profile.compressor}
              controls={COMPRESSOR_CONTROLS}
              update={(compressor) => update({ compressor })}
            />
          )}
          {id === "limiter" && (
            <Dynamics
              name="limiter"
              settings={profile.limiter}
              controls={LIMITER_CONTROLS}
              update={(limiter) => update({ limiter })}
            />
          )}
        </div>
      ))}
    </div>
  );
}

function App() {
  const [session, setSession] = useState<Session>();
  const [profile, setProfile] = useState<Profile>();
  const [captureError, setCaptureError] = useState("");
  const [saveError, setSaveError] = useState("");
  const [changingCapture, setChangingCapture] = useState(false);
  const currentProfile = useRef<Profile | undefined>(undefined);
  const pendingWrites = useRef(0);
  const latestWrite = useRef(0);

  function showProfile(value: Profile) {
    currentProfile.current = value;
    setProfile(value);
  }

  useEffect(() => {
    void openTab().then(
      (tab) => {
        showProfile(tab.profile);
        setCaptureError(tab.error ?? "");
        setSession(tab);
      },
      (error: unknown) => setCaptureError(message(error)),
    );
  }, []);

  const hostname = session?.hostname;
  useEffect(() => {
    if (!hostname) return;
    return watchProfile(hostname, (value) => {
      if (pendingWrites.current === 0) showProfile(value);
    });
  }, [hostname]);

  function update(patch: Partial<Profile>) {
    if (!hostname || !currentProfile.current) return;
    const next = { ...currentProfile.current, ...patch };
    const write = ++latestWrite.current;
    pendingWrites.current++;
    showProfile(next);
    void saveProfile(hostname, next)
      .then(
        () => {
          if (write === latestWrite.current) setSaveError("");
        },
        (error: unknown) => {
          if (write === latestWrite.current) {
            setSaveError(`Could not save this profile. ${message(error)}`);
          }
        },
      )
      .finally(() => pendingWrites.current--);
  }

  async function toggleCapture(enabled: boolean) {
    if (!session) return;
    setChangingCapture(true);
    try {
      const active = await setTabEnabled(session.tabId, enabled);
      setSession({ ...session, enabled: active });
      setCaptureError("");
    } catch (error) {
      setCaptureError(message(error));
    } finally {
      setChangingCapture(false);
    }
  }

  return (
    <main>
      <header className="header">
        <div className="brand">
          <div className="brand-mark" aria-hidden="true">
            <i />
            <i />
            <i />
            <i />
            <i />
          </div>
          <div className="brand-text">
            <h1>Tab Volume</h1>
            {hostname && <p title={hostname}>{hostname}</p>}
          </div>
        </div>
        {session && (
          <Toggle
            label={session.enabled ? "Processing" : "Bypassed"}
            accessibleLabel="Audio processing for this tab"
            checked={session.enabled}
            disabled={changingCapture}
            onChange={(enabled) => void toggleCapture(enabled)}
          />
        )}
      </header>
      {captureError && (
        <p className="error" role="alert">
          {captureError}
        </p>
      )}
      {saveError && (
        <p className="error" role="alert">
          {saveError}
        </p>
      )}
      {profile && hostname ? (
        <>
          <Volume profile={profile} update={update} />
          <ProcessingPanels profile={profile} update={update} />
          <footer>
            <button type="button" className="reset" onClick={() => update(createDefaultProfile())}>
              Reset profile
            </button>
          </footer>
        </>
      ) : (
        !captureError && (
          <p className="loading" role="status">
            Opening tab controls…
          </p>
        )
      )}
    </main>
  );
}

render(<App />, document.getElementById("app")!);
