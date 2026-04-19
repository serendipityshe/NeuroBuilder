import type { NeuroProfile } from "./types.js";

export function recommendChallengeIds(profile: NeuroProfile): string[] {
  const challengeMap: Record<string, string[]> = {
    detail: ["observe_001"],
    global: ["relation_001"],
    memory: ["memory_001"],
    abstraction: ["pattern_001"],
    stability: ["stability_001"],
    exploration: ["explore_001"]
  };

  return challengeMap[profile.weakness] || ["observe_001"];
}

export function recommendModuleIds(profile: NeuroProfile): string[] {
  const moduleMap: Record<string, string[]> = {
    detail: ["hawk_eye"],
    global: ["global_sense"],
    memory: ["memory_loop"],
    abstraction: ["induction_core"],
    stability: ["stability_anchor"],
    exploration: ["exploration_pulse"]
  };

  return moduleMap[profile.weakness] || ["hawk_eye"];
}
