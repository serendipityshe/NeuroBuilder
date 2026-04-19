export interface InitProfileToolDefinition {
  name: "neuro_init_profile";
  description: string;
}

export const initProfileTool: InitProfileToolDefinition = {
  name: "neuro_init_profile",
  description: "Initialize a NeuroBuilder profile from explicit questionnaire input."
};
