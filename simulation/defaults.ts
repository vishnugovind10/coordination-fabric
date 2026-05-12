import type { CoordinationInput } from "@/types/coordination";

export const DEFAULT_COORDINATION_INPUT: CoordinationInput = {
  scenario: "AI inference swarm",
  pressure: "Competitive",
  intent: "Priority",
  drift: "Escalating",
  constraints: ["Compute scarcity", "Coordination latency"],
  frictions: ["Propagation delay", "Routing asymmetry", "Execution contention"],
  event: null,
  iteration: 0,
};
