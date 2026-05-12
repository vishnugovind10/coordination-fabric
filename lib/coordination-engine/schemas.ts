import { z } from "zod";
import {
  COORDINATION_EVENTS,
  COORDINATION_PRESSURES,
  INFRASTRUCTURE_CONSTRAINTS,
  INFRASTRUCTURE_FRICTIONS,
  INTENT_CLASSES,
  SCENARIO_PRESETS,
  TEMPORAL_DRIFTS,
} from "./catalog";

export const scenarioPresetSchema = z.enum(SCENARIO_PRESETS);
export const coordinationPressureSchema = z.enum(COORDINATION_PRESSURES);
export const intentClassSchema = z.enum(INTENT_CLASSES);
export const temporalDriftSchema = z.enum(TEMPORAL_DRIFTS);
export const infrastructureConstraintSchema = z.enum(INFRASTRUCTURE_CONSTRAINTS);
export const infrastructureFrictionSchema = z.enum(INFRASTRUCTURE_FRICTIONS);
export const coordinationEventSchema = z.enum(COORDINATION_EVENTS);

export const coordinationInputSchema = z.object({
  scenario: scenarioPresetSchema,
  pressure: coordinationPressureSchema,
  intent: intentClassSchema,
  drift: temporalDriftSchema,
  constraints: z.array(infrastructureConstraintSchema),
  frictions: z.array(infrastructureFrictionSchema),
  event: coordinationEventSchema.nullable(),
  iteration: z.number().int().min(0).max(999),
});
