import { SkillsRegistry, Skill } from "@/types/skill";
import registryData from "../../data/skills.json";

export function getSkillsRegistry(): SkillsRegistry {
  return registryData as unknown as SkillsRegistry;
}

export function getAllSkills(): Skill[] {
  return getSkillsRegistry().skills;
}

export function getSkillBySlug(slug: string): Skill | undefined {
  return getAllSkills().find((s) => s.id === slug);
}

export function getSkillsByCategory(category: string): Skill[] {
  return getAllSkills().filter((s) => s.category === category);
}

export function getFeaturedSkills(): Skill[] {
  return getAllSkills().filter((s) => s.featured);
}

export function searchSkills(query: string): Skill[] {
  const q = query.toLowerCase();
  return getAllSkills().filter(
    (s) =>
      s.name.toLowerCase().includes(q) ||
      s.displayName.toLowerCase().includes(q) ||
      s.description.toLowerCase().includes(q) ||
      s.tags.some((t) => t.toLowerCase().includes(q))
  );
}

export function getAllCategories() {
  return getSkillsRegistry().categories;
}

export function getSkillsBySource(type: "github" | "local"): Skill[] {
  return getAllSkills().filter((s) => s.source.type === type);
}
