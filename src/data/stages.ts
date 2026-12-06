export const connectionStages = [
  {
    id: "foundation",
    label: "Foundation",
    note: "The SDK and the interfaces every other product builds against.",
  },
  {
    id: "intelligence",
    label: "Intelligence",
    note: "Reaching models, controlling the route, and keeping what matters.",
  },
  {
    id: "application",
    label: "Application",
    note: "Runtimes, agents, automation, and storage.",
  },
] as const;

export type StageId = (typeof connectionStages)[number]["id"];

export const stageIds = connectionStages.map((stage) => stage.id) as readonly StageId[];

export const stageById = new Map(connectionStages.map((stage) => [stage.id, stage]));
