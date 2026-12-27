import Dexie, { type EntityTable } from "dexie";
import type { BlueprintProject } from "@/lib/agent/schema";
import { DEMO_BLUEPRINTS } from "@/data/demoBlueprints";

class SpecForgeDatabase extends Dexie {
  projects!: EntityTable<BlueprintProject, "id">;

  constructor() {
    super("SpecForgeStudioDB");
    this.version(1).stores({
      projects: "id, projectName, industry, updatedAt, isDemo",
    });
  }
}

export const db = typeof window !== "undefined" ? new SpecForgeDatabase() : null;

export async function ensureSeededProjects(): Promise<BlueprintProject[]> {
  if (!db) return DEMO_BLUEPRINTS;
  const count = await db.projects.count();
  if (count === 0) {
    await db.projects.bulkPut(DEMO_BLUEPRINTS);
  }
  const all = await db.projects.orderBy("updatedAt").reverse().toArray();
  return all;
}

export async function getAllProjects(): Promise<BlueprintProject[]> {
  if (!db) return DEMO_BLUEPRINTS;
  return ensureSeededProjects();
}

export async function getProjectById(id: string): Promise<BlueprintProject | undefined> {
  if (!db) {
    return DEMO_BLUEPRINTS.find((p) => p.id === id);
  }
  const found = await db.projects.get(id);
  if (found) return found;
  const demoMatch = DEMO_BLUEPRINTS.find((p) => p.id === id);
  if (demoMatch) {
    await db.projects.put(demoMatch);
    return demoMatch;
  }
  return undefined;
}

export async function saveProject(project: BlueprintProject): Promise<BlueprintProject> {
  const stamped: BlueprintProject = {
    ...project,
    updatedAt: new Date().toISOString(),
  };
  if (db) {
    await db.projects.put(stamped);
  }
  return stamped;
}

export async function deleteProject(id: string): Promise<void> {
  if (db) {
    await db.projects.delete(id);
  }
}

export async function duplicateProject(source: BlueprintProject): Promise<BlueprintProject> {
  const now = new Date().toISOString();
  const clone: BlueprintProject = {
    ...structuredClone(source),
    id: `bp-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`,
    projectName: `${source.projectName} (Copy)`,
    isDemo: false,
    createdAt: now,
    updatedAt: now,
  };
  return saveProject(clone);
}
