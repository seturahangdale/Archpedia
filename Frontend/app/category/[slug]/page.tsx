import { Metadata } from "next";
import Link from "next/link";
import { getCategoryBySlug, getCategories } from "@/lib/api/categories";
import { getProjects, getProjectsByCategory } from "@/lib/api/projects";
import { CategoryClient } from "./category-client";
import { Category, Project } from "@/types";

export const dynamic = 'force-dynamic';
export const revalidate = 0;


interface Props {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  try {
    const category = await getCategoryBySlug(slug);
    const title = `${category.name} Architectural Designs`;
    const description = category.description || `Browse our premium collection of ${category.name} architectural plans and designs.`;

    return {
      title,
      description,
      openGraph: {
        title,
        description,
        images: [category.imagePath || '/og-category.jpg'],
      }
    };
  } catch (error) {
    return { title: "Category Projects" };
  }
}



export default async function CategoryPage({ params }: Props) {
  const { slug } = await params;

  let category: Category | undefined;
  let categoryProjects: Project[] = [];

  try {
    // Fetch targeted data in parallel
    const [cat, allProjectsResult] = await Promise.all([
      getCategoryBySlug(slug),
      getProjects()
    ]);

    category = cat;

    // Attempt targeted fetch if category exists
    if (category) {
      try {
        const result = await getProjectsByCategory(category.name);
        categoryProjects = result.items;
      } catch (e) {
        console.warn("Failed targeted fetch, falling back to manual filter");
        categoryProjects = allProjectsResult.items; // fallback
      }
    } else {
      categoryProjects = allProjectsResult.items;
    }
  } catch (error) {
    console.warn("API error in CategoryPage:", error);
  }

  // Refined filtering only if targeted fetch failed or for fallback
  const normalizedSlug = slug.replace(/-/g, ' ').toLowerCase().trim();
  const categoryName = category?.name.toLowerCase().trim();
  const title = category ? category.name : slug.replace(/-/g, ' ');

  // Only filter manually if we haven't gotten results
  if (categoryProjects.length === 0) {
    const allProjects = (await getProjects()).items;
    categoryProjects = allProjects.filter(p => {
      const pCat = p.category.toLowerCase().trim();
      const pSub = p.subcategory?.toLowerCase().trim();

      return pCat === categoryName ||
        pCat === normalizedSlug ||
        pSub === normalizedSlug ||
        pCat.includes(normalizedSlug) ||
        normalizedSlug.includes(pCat);
    });
  }

  if (!category && categoryProjects.length === 0) {
    return (
      <div className="container mx-auto px-4 py-20 text-center">
        <h1 className="heading-2 mb-4">Category not found</h1>
        <p className="mb-8 text-muted-foreground">We couldn't find any projects in this category.</p>
        <Link href="/" className="btn-primary">
          Go Home
        </Link>
      </div>
    );
  }

  return (
    <CategoryClient
      category={category}
      initialProjects={categoryProjects}
      title={title}
    />
  );
}
