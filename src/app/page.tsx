import Link from "next/link";
import { getAllSkills, getFeaturedSkills, getAllCategories } from "@/lib/skills";
import { SearchBar } from "@/components/SearchBar";
import { SkillCard } from "@/components/SkillCard";

export default function HomePage() {
  const featured = getFeaturedSkills();
  const categories = getAllCategories();
  const allSkills = getAllSkills();

  return (
    <div>
      {/* Hero */}
      <section className="py-16 sm:py-24">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h1 className="text-4xl sm:text-5xl font-bold mb-4">
            ⚡ Skill Hub
          </h1>
          <p className="text-lg text-gray-600 dark:text-gray-400 mb-8 max-w-2xl mx-auto">
            A curated collection of AI coding skills — from GitHub repos and local folders.
            Browse, search, and install with one command.
          </p>
          <SearchBar />
        </div>
      </section>

      {/* Stats */}
      <section className="py-8 border-y border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-center gap-12 text-center">
            <div>
              <div className="text-3xl font-bold text-blue-600 dark:text-blue-400">
                {allSkills.length}
              </div>
              <div className="text-sm text-gray-500 dark:text-gray-400">Total Skills</div>
            </div>
            <div>
              <div className="text-3xl font-bold text-green-600 dark:text-green-400">
                {allSkills.filter((s) => s.source.type === "github").length}
              </div>
              <div className="text-sm text-gray-500 dark:text-gray-400">From GitHub</div>
            </div>
            <div>
              <div className="text-3xl font-bold text-purple-600 dark:text-purple-400">
                {allSkills.filter((s) => s.source.type === "local").length}
              </div>
              <div className="text-sm text-gray-500 dark:text-gray-400">Local Skills</div>
            </div>
          </div>
        </div>
      </section>

      {/* Featured */}
      {featured.length > 0 && (
        <section className="py-12">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
            <h2 className="text-2xl font-bold mb-6">⭐ Featured Skills</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {featured.map((skill) => (
                <SkillCard key={skill.id} skill={skill} />
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Categories */}
      <section className="py-12 bg-white dark:bg-gray-900">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-2xl font-bold mb-6">Browse by Category</h2>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
            {categories.map((cat) => {
              const count = allSkills.filter((s) => s.category === cat.id).length;
              return (
                <Link
                  key={cat.id}
                  href={`/categories/${cat.id}/`}
                  className="group p-5 rounded-xl border border-gray-200 dark:border-gray-700 hover:border-blue-300 dark:hover:border-blue-600 hover:shadow-lg transition-all duration-200 text-center"
                >
                  <div className="text-4xl mb-3">{cat.icon}</div>
                  <div className="font-semibold text-gray-900 dark:text-gray-100 group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">
                    {cat.name}
                  </div>
                  <div className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                    {count} {count === 1 ? "skill" : "skills"}
                  </div>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      {/* Recent */}
      <section className="py-12">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-2xl font-bold mb-6">All Skills</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {allSkills.map((skill) => (
              <SkillCard key={skill.id} skill={skill} />
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
