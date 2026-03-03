import { Metadata } from "next";
import Link from "next/link";
import { getCategoryBySlug, getCategories } from "@/lib/api/categories";
import { getProjects, searchProjects } from "@/lib/api/projects";
import { CategoryClient } from "../category-client";
import { Category, Project } from "@/types";

interface Props {
    params: Promise<{ slug: string; subslug: string }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
    const { slug, subslug } = await params;
    try {
        const category = await getCategoryBySlug(slug);
        const subcategoryName = subslug.replace(/-/g, ' ');
        const title = `${subcategoryName} - ${category.name}`;
        const description = `Luxury ${subcategoryName} designs within our ${category.name} collection.`;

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
        return { title: "Subcategory Projects" };
    }
}

export default async function SubcategoryPage({ params }: Props) {
    const { slug, subslug } = await params;

    let category: Category | undefined;
    let categoryProjects: Project[] = [];

    try {
        // Fetch targeted data in parallel
        const [cat, projects] = await Promise.all([
            getCategoryBySlug(slug),
            searchProjects({
                category: slug.replace(/-/g, ' '),
                subcategory: subslug.replace(/-/g, ' ')
            })
        ]);

        category = cat;
        categoryProjects = projects.items;

        // Fallback: If targeted search returned nothing, maybe try more flexible filter
        if (categoryProjects.length === 0) {
            const allResult = await getProjects();
            const all = allResult.items;
            const normalizedSlug = slug.replace(/-/g, ' ').toLowerCase().trim();
            const normalizedSubslug = subslug.replace(/-/g, ' ').toLowerCase().trim();
            const categoryName = category?.name.toLowerCase().trim();

            categoryProjects = all.filter((p: Project) => {
                const pCat = p.category.toLowerCase().trim();
                const pSub = p.subcategory?.toLowerCase().trim();
                const isCatMatch = pCat === categoryName || pCat === normalizedSlug;
                const isSubMatch = pSub === normalizedSubslug || pSub?.includes(normalizedSubslug);
                return isCatMatch && isSubMatch;
            });
        }
    } catch (error) {
        console.warn("API error in SubcategoryPage:", error);
    }

    const title = category ? `${subslug.replace(/-/g, ' ')} ${category.name}` : subslug.replace(/-/g, ' ');

    if (!category && categoryProjects.length === 0) {
        return (
            <div className="container mx-auto px-4 py-20 text-center">
                <h1 className="heading-2 mb-4">Design Type not found</h1>
                <p className="mb-8 text-muted-foreground">We couldn't find any projects for this specific search.</p>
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
            activeSub={subslug}
        />
    );
}
