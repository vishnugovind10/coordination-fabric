"use client";

import { motion } from "framer-motion";
import {
  Activity,
  ArrowRight,
  Download,
  Gauge,
  GitBranch,
  RadioTower,
  ShieldAlert,
  SlidersHorizontal,
  Sparkles,
  Zap,
} from "lucide-react";
import { useMemo, useRef, useState, type ComponentType } from "react";
import { runCoordinationEngine } from "@/lib/coordination-engine";
import {
  COORDINATION_EVENTS,
  COORDINATION_PRESSURES,
  INFRASTRUCTURE_CONSTRAINTS,
  INFRASTRUCTURE_FRICTIONS,
  INTENT_CLASSES,
  PRESSURE_DESCRIPTIONS,
  SCENARIO_PRESETS,
  TEMPORAL_DRIFTS,
} from "@/lib/coordination-engine/catalog";
import { DEFAULT_COORDINATION_INPUT } from "@/simulation/defaults";
import type {
  CoordinationInput,
  CoordinationPressure,
  InfrastructureConstraint,
  InfrastructureFriction,
  IntentClass,
  OperationalMetrics,
  ScenarioPreset,
  TemporalDrift,
} from "@/types/coordination";
import { type InspectPayload, TopologyMap } from "./TopologyMap";

const metricRows: Array<{
  key: keyof OperationalMetrics;
  label: string;
  invert?: boolean;
}> = [
  { key: "coordinationStability", label: "Coordination Stability", invert: true },
  { key: "routingConcentration", label: "Routing Concentration" },
  { key: "congestionLoad", label: "Congestion Load" },
  { key: "executionFragmentation", label: "Execution Fragmentation" },
  { key: "infrastructureStress", label: "Infrastructure Stress" },
  { key: "trustDegradation", label: "Trust Degradation" },
];

const stateTone = {
  Stable: "text-emerald-200 border-emerald-300/30 bg-emerald-300/10",
  Contested: "text-sky-200 border-sky-300/30 bg-sky-300/10",
  Saturated: "text-amber-200 border-amber-300/30 bg-amber-300/10",
  Fragmented: "text-orange-200 border-orange-300/30 bg-orange-300/10",
  Captured: "text-rose-200 border-rose-300/30 bg-rose-300/10",
};

export function CoordinationFabricApp() {
  const [input, setInput] = useState<CoordinationInput>(DEFAULT_COORDINATION_INPUT);
  const [eventCursor, setEventCursor] = useState(0);
  const [inspect, setInspect] = useState<InspectPayload | null>(null);
  const [exporting, setExporting] = useState(false);
  const graphRef = useRef<HTMLDivElement | null>(null);
  const result = useMemo(() => runCoordinationEngine(input), [input]);

  function updateInput(patch: Partial<CoordinationInput>) {
    setInput((current) => ({
      ...current,
      ...patch,
      event: patch.event === undefined ? current.event : patch.event,
    }));
  }

  function simulate() {
    setInput((current) => ({
      ...current,
      event: null,
      iteration: current.iteration + 1,
    }));
  }

  function triggerEvent() {
    const nextEvent =
      COORDINATION_EVENTS[
        (eventCursor +
          COORDINATION_PRESSURES.indexOf(input.pressure) +
          SCENARIO_PRESETS.indexOf(input.scenario)) %
          COORDINATION_EVENTS.length
      ];
    setEventCursor((current) => current + 1);
    setInput((current) => ({
      ...current,
      event: nextEvent,
      iteration: current.iteration + 1,
    }));
  }

  async function exportSnapshot() {
    if (!graphRef.current) return;

    setExporting(true);

    try {
      const { toPng } = await import("html-to-image");
      const png = await toPng(graphRef.current, {
        backgroundColor: "#030506",
        cacheBust: true,
        pixelRatio: 2,
      });

      downloadUrl(png, `coordination-fabric-${result.id}.png`);
      const json = JSON.stringify(result, null, 2);
      const blob = new Blob([json], { type: "application/json" });
      downloadUrl(URL.createObjectURL(blob), `coordination-fabric-${result.id}.json`, true);
    } finally {
      setExporting(false);
    }
  }

  return (
    <main className="min-h-screen overflow-hidden px-4 py-5 text-slate-100 sm:px-6 lg:px-8">
      <div className="mx-auto flex w-full max-w-[1760px] flex-col gap-4">
        <header className="grid gap-4 border-b border-white/10 pb-4 lg:grid-cols-[1fr_auto] lg:items-end">
          <div>
            <div className="mb-2 flex flex-wrap items-center gap-2 text-[10px] uppercase tracking-[0.26em] text-slate-500">
              <span>Coordination Fabric</span>
              <span className="h-px w-8 bg-slate-700" />
              <span>Local deterministic observatory</span>
            </div>
            <h1 className="max-w-4xl text-3xl font-semibold leading-tight text-white sm:text-4xl lg:text-5xl">
              What happens when autonomous systems compete for execution?
            </h1>
            <p className="mt-3 max-w-3xl text-sm leading-6 text-slate-400">
              Coordination Fabric explores adaptive routing, latency pressure, and
              infrastructure asymmetry in machine-native economies.
            </p>
          </div>
          <div
            className={`w-full border px-4 py-3 lg:w-[320px] ${stateTone[result.infrastructureState]}`}
          >
            <div className="text-[10px] uppercase tracking-[0.26em] opacity-80">
              Infrastructure State
            </div>
            <div className="mt-1 flex items-center justify-between gap-3">
              <strong className="text-2xl font-semibold">{result.infrastructureState}</strong>
              <RadioTower size={24} />
            </div>
          </div>
        </header>

        <section className="grid gap-4 xl:grid-cols-[320px_minmax(0,1fr)_340px]">
          <aside className="control-surface">
            <PanelHeading icon={SlidersHorizontal} label="Scenario Preset" />
            <div className="mt-3 grid gap-2">
              {SCENARIO_PRESETS.map((scenario) => (
                <button
                  key={scenario}
                  className={`selection-row ${
                    input.scenario === scenario ? "selection-row-active" : ""
                  }`}
                  onClick={() => updateInput({ scenario: scenario as ScenarioPreset })}
                  type="button"
                >
                  <span>{scenario}</span>
                  <ArrowRight size={14} />
                </button>
              ))}
            </div>

            <div className="control-divider" />

            <PanelHeading icon={Gauge} label="Coordination Pressure" />
            <div className="mt-3 grid grid-cols-2 gap-2">
              {COORDINATION_PRESSURES.map((pressure) => (
                <button
                  key={pressure}
                  className={`segment-button ${
                    input.pressure === pressure ? "segment-button-active" : ""
                  }`}
                  title={PRESSURE_DESCRIPTIONS[pressure]}
                  onClick={() =>
                    updateInput({ pressure: pressure as CoordinationPressure })
                  }
                  type="button"
                >
                  {pressure}
                </button>
              ))}
            </div>
            <p className="mt-3 text-sm leading-6 text-slate-400">
              {PRESSURE_DESCRIPTIONS[input.pressure]}
            </p>

            <div className="control-divider" />

            <PanelHeading icon={Zap} label="Intent Class" />
            <div className="mt-3 grid gap-2">
              {INTENT_CLASSES.map((intent) => (
                <button
                  key={intent}
                  className={`compact-row ${
                    input.intent === intent ? "compact-row-active" : ""
                  }`}
                  onClick={() => updateInput({ intent: intent as IntentClass })}
                  type="button"
                >
                  {intent}
                </button>
              ))}
            </div>

            <div className="control-divider" />

            <PanelHeading icon={Activity} label="Temporal Drift" />
            <div className="mt-3 grid grid-cols-2 gap-2">
              {TEMPORAL_DRIFTS.map((drift) => (
                <button
                  key={drift}
                  className={`segment-button ${
                    input.drift === drift ? "segment-button-active" : ""
                  }`}
                  onClick={() => updateInput({ drift: drift as TemporalDrift })}
                  type="button"
                >
                  {drift}
                </button>
              ))}
            </div>
          </aside>

          <div className="flex min-w-0 flex-col gap-4">
            <section className="grid gap-3 border border-white/10 bg-white/[0.035] p-4">
              <div>
                <div className="text-[10px] uppercase tracking-[0.28em] text-slate-500">
                  Coordination Thesis
                </div>
                <p className="mt-2 max-w-4xl text-sm leading-6 text-slate-300">
                  Machine-native economies increasingly compete on execution
                  coordination rather than raw intelligence. Under pressure,
                  infrastructure itself becomes market structure.
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                <ActionButton icon={Sparkles} label="Simulate Coordination" onClick={simulate} />
                <ActionButton icon={ShieldAlert} label="Trigger Coordination Event" onClick={triggerEvent} tone="amber" />
                <ActionButton
                  icon={Download}
                  label={exporting ? "Exporting" : "Export Snapshot"}
                  onClick={exportSnapshot}
                  tone="ghost"
                />
              </div>
            </section>

            <TopologyMap result={result} graphRef={graphRef} onInspect={setInspect} />

            <section className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
              {Object.values(result.sections).map((section) => (
                <motion.article
                  key={section.title}
                  className="analysis-panel"
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.24 }}
                >
                  <div className="text-[10px] uppercase tracking-[0.26em] text-slate-500">
                    {section.title}
                  </div>
                  <p className="mt-2 text-sm leading-6 text-slate-200">{section.summary}</p>
                  <p className="mt-3 border-t border-white/10 pt-3 text-xs leading-5 text-slate-500">
                    {section.signal}
                  </p>
                </motion.article>
              ))}
            </section>
          </div>

          <aside className="control-surface">
            <PanelHeading icon={Gauge} label="Operational Metrics" />
            <div className="mt-4 grid gap-4">
              {metricRows.map((metric) => (
                <MetricBar
                  key={metric.key}
                  label={metric.label}
                  value={result.metrics[metric.key]}
                  invert={metric.invert}
                />
              ))}
            </div>

            <div className="control-divider" />

            <PanelHeading icon={GitBranch} label="Active Coordination Event" />
            <div className="mt-3 border border-white/10 bg-black/30 p-3">
              <div className="text-base font-medium text-slate-100">
                {input.event ?? "No active event"}
              </div>
              <p className="mt-2 text-sm leading-6 text-slate-500">
                {input.event
                  ? "The topology is resolving a local infrastructure disturbance."
                  : "Current state is produced from selected pressure, intent, drift, constraints, and frictions."}
              </p>
            </div>

            <div className="control-divider" />

            <PanelHeading icon={ShieldAlert} label="Infrastructure Constraints" />
            <ToggleGrid
              values={INFRASTRUCTURE_CONSTRAINTS}
              selected={input.constraints}
              onToggle={(value) =>
                updateInput({
                  constraints: toggleValue(input.constraints, value),
                })
              }
            />

            <div className="control-divider" />

            <PanelHeading icon={Activity} label="Infrastructure Frictions" />
            <ToggleGrid
              values={INFRASTRUCTURE_FRICTIONS}
              selected={input.frictions}
              onToggle={(value) =>
                updateInput({
                  frictions: toggleValue(input.frictions, value),
                })
              }
            />

            <div className="control-divider" />

            <PanelHeading icon={Sparkles} label="Emergent Regimes" />
            <div className="mt-3 grid gap-2">
              {result.emergentRegimes.map((regime) => (
                <div key={regime.name} className="regime-row">
                  <div className="flex items-center justify-between gap-3">
                    <strong>{regime.name}</strong>
                    <span>{regime.intensity}</span>
                  </div>
                  <p>{regime.summary}</p>
                </div>
              ))}
            </div>

            <div className="control-divider" />

            <PanelHeading icon={Zap} label="Hover Inspector" />
            <div className="mt-3 border border-white/10 bg-black/30 p-3">
              <div className="text-sm uppercase tracking-[0.2em] text-slate-500">
                {inspect?.eyebrow ?? "Topology Surface"}
              </div>
              <div className="mt-2 text-lg font-medium text-white">
                {inspect?.title ?? result.trajectory}
              </div>
              <p className="mt-2 text-sm leading-6 text-slate-400">
                {inspect?.detail ??
                  "Hover nodes and corridors to inspect bottlenecks, hidden dependencies, routing pressure, and delayed coordination failures."}
              </p>
              <div className="mt-3 flex flex-wrap gap-2">
                {(inspect?.signals ?? [
                  result.infrastructureState,
                  result.trajectory,
                  `${result.emergentRegimes[0].name}`,
                ]).map((signal) => (
                  <span key={signal} className="signal-pill">
                    {signal}
                  </span>
                ))}
              </div>
            </div>
          </aside>
        </section>
      </div>
    </main>
  );
}

function PanelHeading({
  icon: Icon,
  label,
}: {
  icon: ComponentType<{ size?: number }>;
  label: string;
}) {
  return (
    <div className="flex items-center gap-2 text-[11px] uppercase tracking-[0.26em] text-slate-500">
      <Icon size={15} />
      <span>{label}</span>
    </div>
  );
}

function ActionButton({
  icon: Icon,
  label,
  onClick,
  tone = "cyan",
}: {
  icon: ComponentType<{ size?: number }>;
  label: string;
  onClick: () => void;
  tone?: "cyan" | "amber" | "ghost";
}) {
  return (
    <button className={`action-button action-button-${tone}`} onClick={onClick} type="button">
      <Icon size={16} />
      <span>{label}</span>
    </button>
  );
}

function ToggleGrid<T extends InfrastructureConstraint | InfrastructureFriction>({
  values,
  selected,
  onToggle,
}: {
  values: readonly T[];
  selected: T[];
  onToggle: (value: T) => void;
}) {
  return (
    <div className="mt-3 grid gap-2">
      {values.map((value) => (
        <label key={value} className="toggle-row">
          <input
            checked={selected.includes(value)}
            onChange={() => onToggle(value)}
            type="checkbox"
          />
          <span>{value}</span>
        </label>
      ))}
    </div>
  );
}

function MetricBar({
  label,
  value,
  invert,
}: {
  label: string;
  value: number;
  invert?: boolean;
}) {
  const hot = invert ? 100 - value : value;
  const tone = hot > 72 ? "hot" : hot > 45 ? "warm" : "cool";

  return (
    <div>
      <div className="mb-2 flex items-center justify-between gap-3 text-xs">
        <span className="text-slate-400">{label}</span>
        <strong className="font-medium text-slate-100">{value}</strong>
      </div>
      <div className="metric-track">
        <div className={`metric-fill metric-fill-${tone}`} style={{ width: `${value}%` }} />
      </div>
    </div>
  );
}

function toggleValue<T>(values: T[], value: T): T[] {
  if (values.includes(value)) {
    return values.filter((item) => item !== value);
  }

  return [...values, value];
}

function downloadUrl(url: string, filename: string, revoke = false) {
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = filename;
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();

  if (revoke) {
    window.setTimeout(() => URL.revokeObjectURL(url), 500);
  }
}
