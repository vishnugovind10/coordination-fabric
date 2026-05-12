import type {
  AnalysisSections,
  CoordinationInput,
  CoordinationResult,
} from "@/types/coordination";
import { SCENARIO_SIGNALS } from "./catalog";
import { buildPressureProfile } from "./pressure-engine";
import { buildRoutes } from "./routing-engine";
import { coordinationInputSchema } from "./schemas";
import { buildTopology } from "./topology-engine";
import { deterministicSeed } from "./random";

export function runCoordinationEngine(input: CoordinationInput): CoordinationResult {
  const parsed = coordinationInputSchema.parse(input);
  const profile = buildPressureProfile(parsed);
  const topology = buildTopology(parsed, profile);
  const edges = buildRoutes(parsed, profile, topology.nodes);
  const id = deterministicSeed([
    parsed.scenario,
    parsed.pressure,
    parsed.intent,
    parsed.drift,
    parsed.constraints,
    parsed.frictions,
    parsed.event,
    parsed.iteration,
  ]).toString(16);

  return {
    id,
    input: parsed,
    nodes: topology.nodes,
    edges,
    heatmap: topology.heatmap,
    metrics: profile.metrics,
    infrastructureState: profile.infrastructureState,
    emergentRegimes: profile.regimes,
    trajectory: profile.trajectory,
    sections: buildSections(parsed, profile, topology.nodes.length, edges.length),
  };
}

function buildSections(
  input: CoordinationInput,
  profile: ReturnType<typeof buildPressureProfile>,
  nodeCount: number,
  edgeCount: number,
): AnalysisSections {
  const scenario = SCENARIO_SIGNALS[input.scenario];
  const eventPhrase = input.event
    ? ` The active coordination event is ${input.event.toLowerCase()}.`
    : "";
  const regimeLead = profile.regimes[0];

  return {
    topology: {
      title: "Topology",
      summary: `${nodeCount} infrastructure surfaces form around ${scenario.terrain}. The graph stays conceptual while preserving visible routing terrain.`,
      signal: `${input.scenario}: ${scenario.anchor}.`,
    },
    routing: {
      title: "Routing",
      summary: `${edgeCount} local routes allocate intent priority through execution corridors and fallback lanes.${eventPhrase}`,
      signal: `Routing concentration reads ${profile.metrics.routingConcentration}/100 under ${input.intent.toLowerCase()} intent.`,
    },
    congestion: {
      title: "Congestion",
      summary:
        profile.metrics.congestionLoad > 68
          ? "Congestion propagates from validators into corridor selection and fallback routing."
          : "Congestion remains bounded to local lanes with limited spillover.",
      signal: `Congestion load reads ${profile.metrics.congestionLoad}/100.`,
    },
    coordination: {
      title: "Coordination",
      summary:
        profile.metrics.coordinationStability > 58
          ? "Coordination remains legible despite pressure gradients across the topology."
          : "Coordination stability erodes as local optimization displaces shared routing context.",
      signal: `Infrastructure state: ${profile.infrastructureState}.`,
    },
    regimes: {
      title: "Emergent Regimes",
      summary: `${regimeLead.name} is the dominant regime. ${regimeLead.summary}`,
      signal: `Regime intensity reads ${regimeLead.intensity}/100.`,
    },
    trajectory: {
      title: "Trajectory",
      summary: `${profile.trajectory} is projected from current pressure, drift, and infrastructure frictions.`,
      signal: `Temporal drift is ${input.drift.toLowerCase()} with ${input.frictions.length} active frictions.`,
    },
  };
}
