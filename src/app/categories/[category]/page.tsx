import { notFound } from "next/navigation";
import Link from "next/link";
import { getAllSkills, getAllCategories, getSkillsByCategory } from "@/lib/skills";
import { SkillCard } from "@/components/SkillCard";

export function generateStaticParams() {
  const categories = getAllCategories();
  return categories.map((cat) => ({ category: cat.id }));
}

export async function generateMetadata({ params }: { params: Promise<{ category: string }> }) {
  const { category } = await params;
  const categories = getAllCategories();
  const cat = categories.find((c) => c.id === category);
  if (!cat) return { title: "Not Found" };
  return {
    title: `${cat.name} Skills - Skill Hub`,
    description: cat.description,
  };
}

export default async function CategoryPage({ params }: { params: Promise<{ category: string }> }) {
  const { category } = await params;
  const categories = getAllCategories();
  const cat = categories.find((c) => c.id === category);
  if (!cat) notFound();

  const skills = getSkillsByCategory(category);

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Breadcrumb */}
      <nav className="mb-6 text-sm text-gray-500 dark:text-gray-400">
        <Link href="/" className="hover:text-gray-700 dark:hover:text-gray-300">
          Home
        </Link>
        <span className="mx-2">/</span>
        <Link href="/skills/" className="hover:text-gray-700 dark:hover:text-gray-300">
          Skills
        </Link>
        <span className="mx-2">/</span>
        <span className="text-gray-900 dark:text-gray-100">{cat.name}</span>
      </nav>

      {/* Header */}
      <div className="mb-8">
        <div className="flex items-center gap-3 mb-2">
          <span className="text-4xl">{cat.icon}</span>
          <h1 className="text-3xl font-bold">{cat.name}</h1>
        </div>
        <p className="text-gray-600 dark:text-gray-400 text-lg">{cat.description}</p>
        <p className="text-sm text-gray-500 dark:text-gray-400 mt-2">
          {skills.length} {skills.length === 1 ? "skill" : "skills"} in this category
        </p>
      </div>

      {/* Skills */}
      {skills.length === 0 ? (
        <div className="text-center py-12 text-gray-500 dark:text-gray-400">
          No skills in this category yet.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {skills.map((skill) => (
            <SkillCard key={skill.id} skill={skill} />
          ))}
        </div>
      )}
    </div>
  );
}
