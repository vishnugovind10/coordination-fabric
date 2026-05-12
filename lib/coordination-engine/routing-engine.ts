import { MarkerType } from "@xyflow/react";
import type {
  CoordinationInput,
  EdgeState,
  TopologyEdge,
  TopologyNode,
} from "@/types/coordination";
import type { PressureProfile } from "./pressure-engine";
import { clamp, deterministicSeed, seededRandom } from "./random";

export function buildRoutes(
  input: CoordinationInput,
  profile: PressureProfile,
  nodes: TopologyNode[],
): TopologyEdge[] {
  const random = seededRandom(
    deterministicSeed([
      input.scenario,
      input.pressure,
      input.intent,
      input.drift,
      input.event,
      input.iteration,
      input.constraints,
      input.frictions,
    ]),
  );
  const edges: TopologyEdge[] = [];
  const agents = nodes.filter((node) => node.data.category === "agent");
  const routingTargets = ["routing-west", "routing-east", "routing-south"];

  agents.forEach((agent, index) => {
    const target =
      routingTargets[
        (index + profile.pressureIndex + Math.floor(random() * routingTargets.length)) %
          routingTargets.length
      ];
    edges.push(
      edge(
        agent.id,
        target,
        clamp(agent.data.load + profile.intentIndex * 4 + random() * 14),
        false,
        "intent ingress",
      ),
    );
  });

  edges.push(
    edge("routing-west", "corridor-alpha", profile.metrics.routingConcentration, true, "western execution corridor"),
    edge("routing-east", "corridor-beta", profile.metrics.routingConcentration + 6, true, "eastern execution corridor"),
    edge("corridor-alpha", "coordination-core", profile.corridorPrivilege + 4, true, "priority clearing lane"),
    edge("corridor-beta", "coordination-core", profile.corridorPrivilege + 8, true, "priority clearing lane"),
    edge("coordination-core", "execution-ledger", profile.metrics.congestionLoad, true, "execution settlement corridor"),
    edge("coordination-core", "routing-south", profile.metrics.executionFragmentation, false, "rerouting spillover"),
    edge("trust-plane", "coordination-core", profile.metrics.trustDegradation, false, "verification boundary"),
    edge("compute-west", "routing-west", profile.metrics.infrastructureStress, false, "compute supply lane"),
    edge("compute-east", "routing-east", profile.metrics.infrastructureStress + 5, false, "compute supply lane"),
    edge("routing-south", "validator-west", profile.metrics.congestionLoad - 5, false, "validator fallback"),
    edge("routing-south", "validator-east", profile.metrics.congestionLoad + 3, false, "validator fallback"),
    edge("execution-ledger", "validator-west", profile.metrics.congestionLoad, false, "confirmation pressure"),
    edge("execution-ledger", "validator-east", profile.metrics.congestionLoad + 4, false, "confirmation pressure"),
  );

  if (profile.pressureIndex > 0) {
    edges.push(
      edge("routing-west", "routing-east", profile.metrics.routingConcentration + 8, true, "cross-corridor arbitration"),
      edge("routing-east", "routing-south", profile.metrics.congestionLoad + 5, false, "spillover route"),
    );
  }

  if (profile.pressureIndex > 1 || input.event) {
    edges.push(
      edge("congestion-north", "coordination-core", profile.metrics.congestionLoad + 12, false, "congestion propagation"),
      edge("congestion-north", "corridor-beta", profile.metrics.routingConcentration + 4, true, "corridor displacement"),
    );
  }

  if (nodes.some((node) => node.id === "fragmentation-zone")) {
    edges.push(
      edge("fragmentation-zone", "routing-south", profile.metrics.executionFragmentation + 10, false, "partition boundary"),
      edge("fragmentation-zone", "validator-west", profile.metrics.executionFragmentation + 5, false, "delayed settlement"),
    );
  }

  return edges;
}

function edge(
  source: string,
  target: string,
  rawLoad: number,
  corridor: boolean,
  label: string,
): TopologyEdge {
  const load = clamp(rawLoad);
  const state = stateFromLoad(load);
  const color = colorForState(state, corridor);
  const width = corridor ? 2.4 + load / 22 : 1.2 + load / 34;

  return {
    id: `${source}-${target}`,
    source,
    target,
    type: "smoothstep",
    animated: load > 38,
    className: `fabric-edge ${state}${corridor ? " corridor" : ""}`,
    markerEnd: {
      type: MarkerType.ArrowClosed,
      color,
      width: 16,
      height: 16,
    },
    style: {
      stroke: color,
      strokeWidth: width,
      opacity: corridor ? 0.94 : 0.72,
    },
    data: {
      label,
      load,
      state,
      corridor,
      speed: clamp(100 - load + (corridor ? 16 : 0), 8, 94),
      detail:
        state === "stable"
          ? "Flow remains legible and locally absorbed."
          : state === "contested"
            ? "Flow is rerouted through contested infrastructure lanes."
            : state === "congested"
              ? "Flow is amplifying congestion across dependent paths."
              : "Flow is structurally biased toward captured corridors.",
    },
  };
}

function stateFromLoad(load: number): EdgeState {
  if (load > 86) return "captured";
  if (load > 68) return "congested";
  if (load > 42) return "contested";
  return "stable";
}

function colorForState(state: EdgeState, corridor: boolean) {
  if (state === "captured") return "#fb7185";
  if (state === "congested") return "#f97316";
  if (state === "contested") return corridor ? "#f6c453" : "#eab308";
  return corridor ? "#7dd3fc" : "#86efac";
}
