import type {
  CoordinationInput,
  EmergentRegime,
  InfrastructureState,
  OperationalMetrics,
  TrajectoryMode,
} from "@/types/coordination";
import { clamp } from "./random";

export interface PressureProfile {
  pressureIndex: number;
  intentIndex: number;
  driftIndex: number;
  density: number;
  instability: number;
  corridorPrivilege: number;
  metrics: OperationalMetrics;
  infrastructureState: InfrastructureState;
  trajectory: TrajectoryMode;
  regimes: EmergentRegime[];
}

const pressureIndex = {
  Stable: 0,
  Competitive: 1,
  Adversarial: 2,
  "Autonomous Optimization": 3,
};

const intentIndex = {
  Background: 0,
  Standard: 1,
  Priority: 2,
  Critical: 3,
  "Latency Arbitrage": 4,
};

const driftIndex = {
  Initial: 0,
  Escalating: 1,
  Cascading: 2,
  Stabilized: 3,
};

export function buildPressureProfile(input: CoordinationInput): PressureProfile {
  const pressure = pressureIndex[input.pressure];
  const intent = intentIndex[input.intent];
  const drift = driftIndex[input.drift];
  const constraintLoad = input.constraints.length;
  const frictionLoad = input.frictions.length;
  const eventLoad = input.event ? 1 : 0;

  const has = (value: string) =>
    input.constraints.includes(value as never) ||
    input.frictions.includes(value as never) ||
    input.event === value;

  const coordinationStability = clamp(
    92 -
      pressure * 17 -
      intent * 4 -
      drift * 5 -
      constraintLoad * 3 -
      frictionLoad * 2 -
      eventLoad * 10 +
      (input.drift === "Stabilized" ? 20 : 0),
    7,
    96,
  );

  const routingConcentration = clamp(
    18 +
      pressure * 16 +
      intent * 5 +
      constraintLoad * 3 +
      (has("Routing monopolization") ? 18 : 0) +
      (has("Routing asymmetry") ? 10 : 0) +
      (input.event === "Routing cartelization" ? 20 : 0),
    10,
    98,
  );

  const congestionLoad = clamp(
    14 +
      pressure * 17 +
      drift * 8 +
      intent * 4 +
      (has("Validator congestion") ? 15 : 0) +
      (has("Execution bottlenecks") ? 12 : 0) +
      (input.event === "Validator outage" ? 17 : 0) +
      (input.event === "Latency surge" ? 12 : 0),
    5,
    99,
  );

  const executionFragmentation = clamp(
    12 +
      pressure * 10 +
      drift * 9 +
      (has("Network fragmentation") ? 21 : 0) +
      (has("Synchronization lag") ? 9 : 0) +
      (input.event === "Coordination partition" ? 25 : 0),
    3,
    98,
  );

  const infrastructureStress = clamp(
    20 +
      pressure * 15 +
      intent * 5 +
      drift * 8 +
      constraintLoad * 3 +
      frictionLoad * 2 +
      (has("Compute scarcity") ? 12 : 0) +
      (has("Compute concentration") ? 8 : 0) +
      (input.event === "Compute scarcity spike" ? 17 : 0),
    8,
    99,
  );

  const trustDegradation = clamp(
    10 +
      pressure * 9 +
      drift * 6 +
      (has("Trust degradation") ? 27 : 0) +
      (has("Trust latency") ? 15 : 0) +
      (input.event === "Trust collapse" ? 32 : 0),
    0,
    98,
  );

  const metrics = {
    coordinationStability,
    routingConcentration,
    congestionLoad,
    executionFragmentation,
    infrastructureStress,
    trustDegradation,
  };

  const infrastructureState = resolveInfrastructureState(metrics, input);
  const trajectory = resolveTrajectory(metrics, input, infrastructureState);
  const regimes = resolveRegimes(metrics, input);

  return {
    pressureIndex: pressure,
    intentIndex: intent,
    driftIndex: drift,
    density: clamp(36 + pressure * 15 + constraintLoad * 3 + drift * 4, 20, 92),
    instability: clamp(18 + pressure * 18 + drift * 9 + eventLoad * 16, 10, 95),
    corridorPrivilege: clamp(22 + intent * 13 + pressure * 7, 15, 94),
    metrics,
    infrastructureState,
    trajectory,
    regimes,
  };
}

function resolveInfrastructureState(
  metrics: OperationalMetrics,
  input: CoordinationInput,
): InfrastructureState {
  if (
    input.event === "Routing cartelization" ||
    (metrics.routingConcentration > 76 &&
      input.constraints.includes("Routing monopolization"))
  ) {
    return "Captured";
  }

  if (
    input.event === "Coordination partition" ||
    metrics.executionFragmentation > 75
  ) {
    return "Fragmented";
  }

  if (metrics.congestionLoad > 78 || metrics.infrastructureStress > 82) {
    return "Saturated";
  }

  if (metrics.infrastructureStress > 48 || metrics.routingConcentration > 50) {
    return "Contested";
  }

  return "Stable";
}

function resolveTrajectory(
  metrics: OperationalMetrics,
  input: CoordinationInput,
  state: InfrastructureState,
): TrajectoryMode {
  if (state === "Captured") return "Infrastructure Capture";
  if (state === "Fragmented") return "Fragmented Coordination";
  if (metrics.routingConcentration > 72) return "Routing Centralization";
  if (metrics.congestionLoad > 76) return "Congestion Spiral";
  if (input.drift === "Stabilized" && metrics.coordinationStability > 45) {
    return "Synthetic Equilibrium";
  }
  return "Adaptive Stabilization";
}

function resolveRegimes(
  metrics: OperationalMetrics,
  input: CoordinationInput,
): EmergentRegime[] {
  const regimes: EmergentRegime[] = [];

  if (
    metrics.routingConcentration > 70 ||
    input.event === "Routing cartelization"
  ) {
    regimes.push({
      name: "Cartelized Routing Regime",
      summary: "Privileged corridors begin absorbing execution priority.",
      intensity: metrics.routingConcentration,
    });
  }

  if (metrics.congestionLoad > 68) {
    regimes.push({
      name: "Congestion Dominance Regime",
      summary: "Routing decisions are shaped more by saturation than intent value.",
      intensity: metrics.congestionLoad,
    });
  }

  if (metrics.executionFragmentation > 66) {
    regimes.push({
      name: "Fragmented Coordination Regime",
      summary: "Coordination domains split into partially synchronized clusters.",
      intensity: metrics.executionFragmentation,
    });
  }

  if (
    input.intent === "Latency Arbitrage" ||
    input.event === "Latency surge" ||
    input.constraints.includes("Coordination latency")
  ) {
    regimes.push({
      name: "Latency Capture Regime",
      summary: "Low-latency paths gain structural advantage over neutral routing.",
      intensity: clamp(metrics.routingConcentration + 8, 0, 99),
    });
  }

  if (
    input.constraints.includes("Compute scarcity") ||
    input.event === "Compute scarcity spike"
  ) {
    regimes.push({
      name: "Execution Gravity Regime",
      summary: "Execution demand collapses toward a small number of compute lanes.",
      intensity: metrics.infrastructureStress,
    });
  }

  if (metrics.trustDegradation > 60) {
    regimes.push({
      name: "Trust Hollowing Regime",
      summary: "Coordination continues while verification confidence erodes.",
      intensity: metrics.trustDegradation,
    });
  }

  if (metrics.infrastructureStress > 74 && metrics.routingConcentration > 58) {
    regimes.push({
      name: "Infrastructure Stratification Regime",
      summary: "Agents separate into privileged and residual execution classes.",
      intensity: clamp((metrics.infrastructureStress + metrics.routingConcentration) / 2),
    });
  }

  if (regimes.length === 0) {
    regimes.push({
      name: "Adaptive Stabilization Regime",
      summary: "Routing remains legible while local contention is absorbed.",
      intensity: clamp(100 - metrics.coordinationStability, 8, 42),
    });
  }

  return regimes
    .sort((left, right) => right.intensity - left.intensity)
    .slice(0, 3);
}
