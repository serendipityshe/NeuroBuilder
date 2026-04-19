export interface GetProfileToolDefinition {
  name: "neuro_get_profile";
  description: string;
}

export const getProfileTool: GetProfileToolDefinition = {
  name: "neuro_get_profile",
  description: "Return the current NeuroBuilder profile snapshot."
};
