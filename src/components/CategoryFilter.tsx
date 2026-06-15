'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Category } from '@/types/skill';

export function CategoryFilter({ categories }: { categories: Category[] }) {
  const pathname = usePathname();

  return (
    <div className="space-y-1">
      <Link
        href="/skills/"
        className={`block px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
          pathname === '/skills/'
            ? 'bg-blue-50 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300'
            : 'text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800'
        }`}
      >
        All Skills
      </Link>
      {categories.map((cat) => (
        <Link
          key={cat.id}
          href={`/categories/${cat.id}/`}
          className={`block px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
            pathname === `/categories/${cat.id}/`
              ? 'bg-blue-50 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300'
              : 'text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800'
          }`}
        >
          <span className="mr-2">{cat.icon}</span>
          {cat.name}
        </Link>
      ))}
    </div>
  );
}
