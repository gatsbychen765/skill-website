export interface Skill {
  id: string;
  name: string;
  displayName: string;
  description: string;
  category: string;
  tags: string[];
  source: SkillSource;
  metadata: SkillMetadata;
  installCommand: string;
  readmeUrl: string | null;
  screenshot: string | null;
  featured: boolean;
}

export interface SkillSource {
  type: "github" | "local";
  repo?: string;
  path: string;
  branch?: string;
  originalPath?: string;
}

export interface SkillMetadata {
  author: string;
  license: string;
  version: string;
  created: string;
  updated: string;
}

export interface Category {
  id: string;
  name: string;
  description: string;
  icon: string;
}

export interface SkillsRegistry {
  version: number;
  lastUpdated: string;
  skills: Skill[];
  categories: Category[];
}
