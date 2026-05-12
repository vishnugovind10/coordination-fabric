import type {
  CoordinationEvent,
  CoordinationPressure,
  InfrastructureConstraint,
  InfrastructureFriction,
  IntentClass,
  ScenarioPreset,
  TemporalDrift,
} from "@/types/coordination";

export const SCENARIO_PRESETS = [
  "AI inference swarm",
  "Autonomous arbitrage network",
  "Machine-native logistics grid",
  "Synthetic research collective",
  "Distributed compute exchange",
  "Autonomous liquidity coordinators",
  "High-frequency agent marketplace",
] as const satisfies readonly ScenarioPreset[];

export const COORDINATION_PRESSURES = [
  "Stable",
  "Competitive",
  "Adversarial",
  "Autonomous Optimization",
] as const satisfies readonly CoordinationPressure[];

export const INTENT_CLASSES = [
  "Background",
  "Standard",
  "Priority",
  "Critical",
  "Latency Arbitrage",
] as const satisfies readonly IntentClass[];

export const TEMPORAL_DRIFTS = [
  "Initial",
  "Escalating",
  "Cascading",
  "Stabilized",
] as const satisfies readonly TemporalDrift[];

export const INFRASTRUCTURE_CONSTRAINTS = [
  "Compute scarcity",
  "Validator congestion",
  "Trust degradation",
  "Routing monopolization",
  "Network fragmentation",
  "Coordination latency",
  "Execution bottlenecks",
] as const satisfies readonly InfrastructureConstraint[];

export const INFRASTRUCTURE_FRICTIONS = [
  "Propagation delay",
  "Trust latency",
  "Routing asymmetry",
  "Compute concentration",
  "Synchronization lag",
  "Execution contention",
] as const satisfies readonly InfrastructureFriction[];

export const COORDINATION_EVENTS = [
  "Validator outage",
  "Compute scarcity spike",
  "Routing cartelization",
  "Trust collapse",
  "Latency surge",
  "Coordination partition",
] as const satisfies readonly CoordinationEvent[];

export const PRESSURE_DESCRIPTIONS: Record<CoordinationPressure, string> = {
  Stable: "Sparse routing, low congestion, predictable execution.",
  Competitive: "Resource contention emerges and denser dependencies form.",
  Adversarial:
    "Routing monopolization pressure rises while congestion propagates aggressively.",
  "Autonomous Optimization":
    "Coordination adapts faster than governance or human interpretability.",
};

export const SCENARIO_SIGNALS: Record<
  ScenarioPreset,
  { anchor: string; agents: string[]; terrain: string }
> = {
  "AI inference swarm": {
    anchor: "inference batches competing for low-latency compute",
    terrain: "GPU corridors and routing queues",
    agents: ["Inference A", "Inference B", "Prompt Mesh", "Batch Router", "Cache Agent"],
  },
  "Autonomous arbitrage network": {
    anchor: "execution intents racing through asymmetric infrastructure",
    terrain: "latency corridors and validator pressure",
    agents: ["Arb Relay", "Intent Scout", "Path Seeker", "Spread Agent", "Risk Gate"],
  },
  "Machine-native logistics grid": {
    anchor: "fleet decisions resolving against fragmented routing capacity",
    terrain: "dispatch hubs and coordination lags",
    agents: ["Fleet Node", "Port Agent", "Routing Cell", "Demand Signal", "Depot Mesh"],
  },
  "Synthetic research collective": {
    anchor: "research agents sharing scarce coordination and compute lanes",
    terrain: "knowledge corridors and trust checks",
    agents: ["Model Lab", "Verifier", "Synthesis Node", "Archive Agent", "Probe Cell"],
  },
  "Distributed compute exchange": {
    anchor: "compute requests negotiating supply concentration and latency",
    terrain: "provider clusters and execution lanes",
    agents: ["Demand Node", "GPU Broker", "Queue Agent", "SLA Mesh", "Load Cell"],
  },
  "Autonomous liquidity coordinators": {
    anchor: "liquidity intents coordinating under routing and trust pressure",
    terrain: "settlement corridors and validator chokepoints",
    agents: ["Liquidity Agent", "Route Quoter", "Risk Relay", "Depth Cell", "Intent Guard"],
  },
  "High-frequency agent marketplace": {
    anchor: "agent bids competing for privileged execution corridors",
    terrain: "market lanes and congestion gradients",
    agents: ["Bid Agent", "Offer Agent", "Latency Desk", "Queue Scout", "Execution Cell"],
  },
};
