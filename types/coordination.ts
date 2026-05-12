import type { Edge, Node } from "@xyflow/react";

export type ScenarioPreset =
  | "AI inference swarm"
  | "Autonomous arbitrage network"
  | "Machine-native logistics grid"
  | "Synthetic research collective"
  | "Distributed compute exchange"
  | "Autonomous liquidity coordinators"
  | "High-frequency agent marketplace";

export type CoordinationPressure =
  | "Stable"
  | "Competitive"
  | "Adversarial"
  | "Autonomous Optimization";

export type IntentClass =
  | "Background"
  | "Standard"
  | "Priority"
  | "Critical"
  | "Latency Arbitrage";

export type TemporalDrift = "Initial" | "Escalating" | "Cascading" | "Stabilized";

export type InfrastructureConstraint =
  | "Compute scarcity"
  | "Validator congestion"
  | "Trust degradation"
  | "Routing monopolization"
  | "Network fragmentation"
  | "Coordination latency"
  | "Execution bottlenecks";

export type InfrastructureFriction =
  | "Propagation delay"
  | "Trust latency"
  | "Routing asymmetry"
  | "Compute concentration"
  | "Synchronization lag"
  | "Execution contention";

export type CoordinationEvent =
  | "Validator outage"
  | "Compute scarcity spike"
  | "Routing cartelization"
  | "Trust collapse"
  | "Latency surge"
  | "Coordination partition";

export type InfrastructureState =
  | "Stable"
  | "Contested"
  | "Saturated"
  | "Fragmented"
  | "Captured";

export type TrajectoryMode =
  | "Adaptive Stabilization"
  | "Congestion Spiral"
  | "Routing Centralization"
  | "Fragmented Coordination"
  | "Synthetic Equilibrium"
  | "Infrastructure Capture";

export type NodeCategory =
  | "agent"
  | "routing-hub"
  | "validator"
  | "compute-provider"
  | "coordination-layer"
  | "trust-layer"
  | "execution-corridor"
  | "congestion-zone";

export type EdgeState = "stable" | "contested" | "congested" | "captured";

export type HeatState = "stable" | "contested" | "congested";

export interface CoordinationInput {
  scenario: ScenarioPreset;
  pressure: CoordinationPressure;
  intent: IntentClass;
  drift: TemporalDrift;
  constraints: InfrastructureConstraint[];
  frictions: InfrastructureFriction[];
  event: CoordinationEvent | null;
  iteration: number;
}

export interface OperationalMetrics {
  coordinationStability: number;
  routingConcentration: number;
  congestionLoad: number;
  executionFragmentation: number;
  infrastructureStress: number;
  trustDegradation: number;
}

export interface EmergentRegime {
  name: string;
  summary: string;
  intensity: number;
}

export interface AnalysisSection {
  title: string;
  summary: string;
  signal: string;
}

export interface AnalysisSections {
  topology: AnalysisSection;
  routing: AnalysisSection;
  congestion: AnalysisSection;
  coordination: AnalysisSection;
  regimes: AnalysisSection;
  trajectory: AnalysisSection;
}

export interface HeatmapZone {
  id: string;
  label: string;
  x: number;
  y: number;
  width: number;
  height: number;
  intensity: number;
  state: HeatState;
}

export type TopologyNodeData = {
  label: string;
  category: NodeCategory;
  role: string;
  load: number;
  heat: HeatState;
  detail: string;
  hover: string[];
} & Record<string, unknown>;

export type TopologyEdgeData = {
  label: string;
  load: number;
  state: EdgeState;
  corridor: boolean;
  speed: number;
  detail: string;
} & Record<string, unknown>;

export type TopologyNode = Node<TopologyNodeData, "fabricNode">;
export type TopologyEdge = Edge<TopologyEdgeData>;

export interface CoordinationResult {
  id: string;
  input: CoordinationInput;
  nodes: TopologyNode[];
  edges: TopologyEdge[];
  heatmap: HeatmapZone[];
  metrics: OperationalMetrics;
  infrastructureState: InfrastructureState;
  emergentRegimes: EmergentRegime[];
  trajectory: TrajectoryMode;
  sections: AnalysisSections;
}
