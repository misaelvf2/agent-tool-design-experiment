import type { ExperimentTask } from "../types.js";

export const atlasManagerTask: ExperimentTask = {
  id: "atlas-manager",
  title: "Find the manager of Project Atlas",
  prompt: "Who manages Project Atlas? Reply with only the person's full name.",
  expectedAnswer: "Priya Nair",
  documents: [
    {
      id: "team-directory",
      title: "Team Directory",
      body: [
        "Engineering Team Directory",
        "",
        "Ava Thompson - Staff Engineer",
        "Miguel Santos - Product Analyst",
        "Priya Nair - Senior Program Manager",
        "Jonas Weber - Engineering Manager"
      ].join("\n")
    },
    {
      id: "project-registry",
      title: "Project Registry",
      body: [
        "Active Projects",
        "",
        "Project Atlas",
        "Manager: Priya Nair",
        "Status: Execution",
        "",
        "Project Beacon",
        "Manager: Jonas Weber",
        "Status: Discovery"
      ].join("\n")
    },
    {
      id: "meeting-notes",
      title: "Operations Meeting Notes",
      body: [
        "Weekly Ops Notes",
        "",
        "Atlas rollout dependencies are on track.",
        "Beacon staffing discussion moved to next week.",
        "Budget review scheduled for Friday."
      ].join("\n")
    }
  ]
};
