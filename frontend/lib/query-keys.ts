export const queryKeys = {
  homeScreen: ["home-screen"] as const,
  revisions: ["home-screen", "revisions"] as const,
  revision: (id: string) => ["home-screen", "revisions", id] as const,
  publishedConfig: ["home-screen", "published"] as const,
};
