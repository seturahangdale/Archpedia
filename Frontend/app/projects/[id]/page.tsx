import { Metadata } from "next";
import { notFound } from "next/navigation";
import { ProjectDetailClient } from "./project-detail-client";
import { getProjectById, getProjects } from "@/lib/api/projects";
import { getImageUrl } from "@/lib/api/config";

/**
 * Project Detail Page (Server Component)
 */

export const dynamic = 'force-dynamic';
export const revalidate = 3600; // Revalidate every hour

type Props = {
  params: Promise<{ id: string }>;
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  const project = await getProjectById(id);

  if (!project) return {};

  const title = `${project.title} - ${project.category} Design`;
  const description = project.description || `Explore this premium ${project.category} architectural design with ${project.floors} floors.`;
  const imageUrl = getImageUrl(project.images?.main);

  return {
    title,
    description,
    openGraph: {
      title,
      description,
      images: [imageUrl],
      type: 'article',
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      images: [imageUrl],
    }
  };
}

export async function generateStaticParams() {
  try {
    const projects = await getProjects();
    if (!Array.isArray(projects)) return [];
    return projects.map((project) => ({
      id: project.id,
    }));
  } catch (error) {
    console.warn("Skipping static param generation: API unreachable during build.");
    return [];
  }
}

import { ProjectSchema } from "@/components/json-ld";

export default async function ProjectDetailPage({ params }: Props) {
  const { id } = await params;
  const project = await getProjectById(id);

  if (!project) {
    notFound();
  }

  return (
    <>
      <ProjectSchema project={project} />
      <ProjectDetailClient project={project} />
    </>
  );
}
