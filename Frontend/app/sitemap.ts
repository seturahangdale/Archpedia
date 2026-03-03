import { MetadataRoute } from 'next'
import { getProjects } from '@/lib/api/projects'
import { getCategories } from '@/lib/api/categories'
import { Project, Category } from '@/types'

export const dynamic = 'force-dynamic';
export const revalidate = 0;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
    const baseUrl = 'https://archpedia.in'

    // Fetch all projects and categories for dynamic routes
    let projects: Project[] = []
    let categories: Category[] = []

    try {
        const projectsResult = await getProjects()
        projects = projectsResult.items
        categories = await getCategories()
    } catch (error) {
        console.error('Error fetching data for sitemap:', error)
    }

    const projectUrls = projects.map((project) => ({
        url: `${baseUrl}/projects/${project.id}`,
        lastModified: new Date(project.createdAt),
        changeFrequency: 'weekly' as const,
        priority: 0.6,
    }))

    const categoryUrls = categories.map((category) => ({
        url: `${baseUrl}/category/${category.slug}`,
        lastModified: new Date(),
        changeFrequency: 'monthly' as const,
        priority: 0.8,
    }))

    return [
        {
            url: baseUrl,
            lastModified: new Date(),
            changeFrequency: 'daily',
            priority: 1,
        },
        {
            url: `${baseUrl}/explore`,
            lastModified: new Date(),
            changeFrequency: 'daily',
            priority: 0.9,
        },
        {
            url: `${baseUrl}/trending`,
            lastModified: new Date(),
            changeFrequency: 'daily',
            priority: 0.8,
        },
        ...categoryUrls,
        ...projectUrls,
    ]
}
