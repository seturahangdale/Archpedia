'use client'

import ProjectCard from './ProjectCard'

type Project = {
  id: number
  title: string
  image: string
}

export default function ProjectGrid({
  projects,
}: {
  projects: Project[]
}) {
  return (
    <div
      style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
        gap: 30,
      }}
    >
      {projects.map(project => (
        <ProjectCard key={project.id} project={project} />
      ))}
    </div>
  )
}
