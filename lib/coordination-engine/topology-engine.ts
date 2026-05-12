import type {
  CoordinationInput,
  HeatState,
  HeatmapZone,
  NodeCategory,
  TopologyNode,
} from "@/types/coordination";
import { SCENARIO_SIGNALS } from "./catalog";
import type { PressureProfile } from "./pressure-engine";
import { boundedJitter, clamp, deterministicSeed } from "./random";

const categoryRole: Record<NodeCategory, string> = {
  agent: "Autonomous demand surface",
  "routing-hub": "Intent routing exchange",
  validator: "Execution confirmation layer",
  "compute-provider": "Compute supply surface",
  "coordination-layer": "Coordination clearing layer",
  "trust-layer": "Verification and trust boundary",
  "execution-corridor": "Priority execution lane",
  "congestion-zone": "Pressure accumulation zone",
};

export function buildTopology(
  input: CoordinationInput,
  profile: PressureProfile,
): { nodes: TopologyNode[]; heatmap: HeatmapZone[] } {
  const scenario = SCENARIO_SIGNALS[input.scenario];
  const seed = deterministicSeed([
    input.scenario,
    input.pressure,
    input.intent,
    input.drift,
    input.iteration,
    input.event,
  ]);
  const agentCount = 5 + Math.min(3, profile.pressureIndex + profile.driftIndex);
  const agents = scenario.agents.slice(0, agentCount);
  const expandedAgents = [...agents];

  while (expandedAgents.length < agentCount) {
    expandedAgents.push(`Agent ${expandedAgents.length + 1}`);
  }

  const nodes: TopologyNode[] = [
    node("coordination-core", "Coordination Core", "coordination-layer", 490, 300, 74),
    node("trust-plane", "Trust Plane", "trust-layer", 490, 92, profile.metrics.trustDegradation),
    node("execution-ledger", "Execution Plane", "validator", 490, 512, profile.metrics.congestionLoad),
    node("routing-west", "Route Hub W", "routing-hub", 214, 230, profile.metrics.routingConcentration),
    node("routing-east", "Route Hub E", "routing-hub", 766, 230, profile.metrics.routingConcentration),
    node("routing-south", "Route Hub S", "routing-hub", 664, 438, profile.metrics.congestionLoad),
    node("compute-west", "Compute Pool W", "compute-provider", 112, 86, profile.metrics.infrastructureStress),
    node("compute-east", "Compute Pool E", "compute-provider", 868, 92, profile.metrics.infrastructureStress),
    node("validator-west", "Validator Lane W", "validator", 112, 452, profile.metrics.congestionLoad),
    node("validator-east", "Validator Lane E", "validator", 868, 452, profile.metrics.congestionLoad),
    node("corridor-alpha", "Corridor Alpha", "execution-corridor", 350, 172, profile.corridorPrivilege),
    node("corridor-beta", "Corridor Beta", "execution-corridor", 636, 176, profile.corridorPrivilege),
  ];

  if (
    profile.pressureIndex > 0 ||
    input.constraints.includes("Execution bottlenecks") ||
    input.event
  ) {
    nodes.push(
      node(
        "congestion-north",
        "Congestion Shelf",
        "congestion-zone",
        488,
        190,
        profile.metrics.congestionLoad,
      ),
    );
  }

  if (
    profile.pressureIndex > 1 ||
    input.constraints.includes("Network fragmentation") ||
    input.event === "Coordination partition"
  ) {
    nodes.push(
      node(
        "fragmentation-zone",
        "Fragmentation Boundary",
        "congestion-zone",
        318,
        482,
        profile.metrics.executionFragmentation,
      ),
    );
  }

  expandedAgents.forEach((agent, index) => {
    const angle = (Math.PI * 2 * index) / expandedAgents.length - Math.PI / 2;
    const radiusX = 390 + profile.pressureIndex * 16;
    const radiusY = 245 + profile.driftIndex * 8;
    const x =
      490 +
      Math.cos(angle) * radiusX +
      boundedJitter(seed + index * 41, 34 + profile.instability / 4);
    const y =
      305 +
      Math.sin(angle) * radiusY +
      boundedJitter(seed + index * 67, 28 + profile.instability / 5);
    const load = clamp(
      24 +
        profile.pressureIndex * 12 +
        profile.intentIndex * 8 +
        index * 4 +
        profile.driftIndex * 5,
    );

    nodes.push(node(`agent-${index}`, agent, "agent", x, y, load));
  });

  return {
    nodes,
    heatmap: buildHeatmap(input, profile),
  };
}

function node(
  id: string,
  label: string,
  category: NodeCategory,
  x: number,
  y: number,
  load: number,
): TopologyNode {
  const heat = heatFromLoad(load);

  return {
    id,
    type: "fabricNode",
    position: { x, y },
    data: {
      label,
      category,
      role: categoryRole[category],
      load: clamp(load),
      heat,
      detail: detailFor(category, heat),
      hover: hoverFor(category, heat),
    },
  };
}

function buildHeatmap(
  input: CoordinationInput,
  profile: PressureProfile,
): HeatmapZone[] {
  const zones: HeatmapZone[] = [
    {
      id: "corridor-heat-west",
      label: "western corridor pressure",
      x: 16,
      y: 20,
      width: 32,
      height: 35,
      intensity: profile.metrics.routingConcentration,
      state: heatFromLoad(profile.metrics.routingConcentration),
    },
    {
      id: "execution-heat",
      label: "execution plane saturation",
      x: 37,
      y: 56,
      width: 31,
      height: 30,
      intensity: profile.metrics.congestionLoad,
      state: heatFromLoad(profile.metrics.congestionLoad),
    },
    {
      id: "compute-heat",
      label: "compute concentration",
      x: 60,
      y: 16,
      width: 30,
      height: 32,
      intensity: profile.metrics.infrastructureStress,
      state: heatFromLoad(profile.metrics.infrastructureStress),
    },
  ];

  if (
    input.constraints.includes("Network fragmentation") ||
    input.event === "Coordination partition" ||
    profile.metrics.executionFragmentation > 62
  ) {
    zones.push({
      id: "fragmentation-heat",
      label: "fragmented coordination boundary",
      x: 20,
      y: 58,
      width: 31,
      height: 27,
      intensity: profile.metrics.executionFragmentation,
      state: heatFromLoad(profile.metrics.executionFragmentation),
    });
  }

  return zones;
}

export function heatFromLoad(load: number): HeatState {
  if (load > 70) return "congested";
  if (load > 43) return "contested";
  return "stable";
}

function detailFor(category: NodeCategory, heat: HeatState) {
  const pressure =
    heat === "stable"
      ? "absorbing local pressure"
      : heat === "contested"
        ? "contesting corridor priority"
        : "propagating pressure into adjacent lanes";

  return `${categoryRole[category]} ${pressure}.`;
}

function hoverFor(category: NodeCategory, heat: HeatState) {
  const shared = [
    "routing pressure",
    "execution asymmetry",
    "hidden dependency exposure",
  ];

  if (category === "congestion-zone") {
    return ["coordination bottleneck", "delayed coordination failure", ...shared];
  }

  if (category === "execution-corridor") {
    return ["corridor privilege", "priority displacement", ...shared];
  }

  if (heat === "congested") {
    return ["emergent centralization", "second-order congestion", ...shared];
  }

  return ["adaptive routing", "local contention", ...shared];
}
