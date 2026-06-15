import { getAllSkills, getAllCategories } from "@/lib/skills";
import { SkillCard } from "@/components/SkillCard";
import { CategoryFilter } from "@/components/CategoryFilter";
import { SearchBar } from "@/components/SearchBar";

export const metadata = {
  title: "All Skills - Skill Hub",
};

export default function SkillsPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  const categories = getAllCategories();

  return (
    <SkillsPageContent categories={categories} />
  );
}

function SkillsPageContent({ categories }: { categories: ReturnType<typeof getAllCategories> }) {
  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold mb-4">All Skills</h1>
        <SearchBar />
      </div>

      <div className="flex flex-col lg:flex-row gap-8">
        {/* Sidebar */}
        <aside className="w-full lg:w-56 shrink-0">
          <h2 className="text-sm font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-3">
            Categories
          </h2>
          <CategoryFilter categories={categories} />
        </aside>

        {/* Content */}
        <div className="flex-1">
          <SkillsList />
        </div>
      </div>
    </div>
  );
}

function SkillsList() {
  const skills = getAllSkills();

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
      {skills.map((skill) => (
        <SkillCard key={skill.id} skill={skill} />
      ))}
    </div>
  );
}
