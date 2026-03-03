'use client'

import React, { useState, useEffect } from 'react'
import Link from 'next/link'
import { useProjectStore } from '@/store/project-store'
import { getImageUrl } from '@/lib/api/config'
import {
  Plus,
  Search,
  Eye,
  EyeOff,
  Edit,
  Trash2,
  Building,
  Star,
  TrendingUp,
  Heart,
  Loader2
} from 'lucide-react'

export default function AdminProjectsPage() {
  const { projects, loading, fetchProjects, deleteProject, toggleVisibility } = useProjectStore()
  const [searchTerm, setSearchTerm] = useState('')
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    setMounted(true)
    fetchProjects()
  }, [fetchProjects])

  if (!mounted) return null

  const filteredProjects = projects.filter(p =>
    p.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
    p.category.toLowerCase().includes(searchTerm.toLowerCase())
  )

  const handleDelete = async (id: string, title: string) => {
    if (window.confirm(`Are you sure you want to delete "${title}"?`)) {
      await deleteProject(id)
    }
  }

  return (
    <div className="max-w-7xl mx-auto space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6 pb-2">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Projects</h1>
          <p className="text-slate-500 text-sm mt-1">
            Manage your single source of truth for all projects.
          </p>
        </div>
        <Link
          href="/admin/projects/new"
          className="w-full sm:w-auto flex items-center justify-center gap-2 bg-slate-900 text-white px-4 py-2.5 rounded-lg hover:bg-slate-800 transition font-medium shadow-sm ring-1 ring-slate-900 ring-offset-2 text-sm"
        >
          <Plus size={18} /> Add Project
        </Link>
      </div>

      {/* Filters & Search */}
      <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm flex flex-col md:flex-row gap-4 items-center justify-between">
        <div className="relative flex-1 w-full md:max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
          <input
            type="text"
            placeholder="Search projects by title or category..."
            className="w-full pl-10 pr-4 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 text-sm"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        {loading && <Loader2 className="animate-spin text-blue-500" size={20} />}
      </div>

      {/* Projects Table */}
      <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-100">
                <th className="py-4 px-6 text-xs font-semibold uppercase tracking-wider text-slate-500 w-[35%]">Project</th>
                <th className="py-4 px-6 text-xs font-semibold uppercase tracking-wider text-slate-500">Category</th>
                <th className="py-4 px-6 text-xs font-semibold uppercase tracking-wider text-slate-500">Flags</th>
                <th className="py-4 px-6 text-xs font-semibold uppercase tracking-wider text-slate-500">Visibility</th>
                <th className="py-4 px-6 text-xs font-semibold uppercase tracking-wider text-slate-500 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredProjects.length === 0 && !loading ? (
                <tr>
                  <td colSpan={5} className="py-12 text-center text-slate-500 italic">
                    No projects found.
                  </td>
                </tr>
              ) : (
                filteredProjects.map((project) => (
                  <tr key={project.id} className="hover:bg-slate-50/50 transition group">
                    <td className="py-4 px-6">
                      <div className="flex items-center gap-4">
                        <div className="h-12 w-16 bg-slate-100 rounded overflow-hidden border border-slate-200 shrink-0">
                          <img
                            src={getImageUrl(project.imagePath || project.images.main)}
                            alt=""
                            className="h-full w-full object-cover"
                          />
                        </div>
                        <div className="min-w-0 flex-1">
                          <h3 className="font-semibold text-slate-900 truncate text-sm">{project.title}</h3>
                          <p className="text-[10px] text-slate-500 truncate uppercase font-bold tracking-wider">{project.code}</p>
                        </div>
                      </div>
                    </td>
                    <td className="py-4 px-6">
                      <div className="flex flex-col">
                        <span className="text-sm font-medium text-slate-900">{project.category}</span>
                        <span className="text-xs text-slate-500">{project.subcategory}</span>
                      </div>
                    </td>
                    <td className="py-4 px-6">
                      <div className="flex gap-1">
                        {project.isFeatured && <Star size={14} className="text-amber-500 fill-amber-500" />}
                        {project.isTrending && <TrendingUp size={14} className="text-blue-500" />}
                        {project.isLoved && <Heart size={14} className="text-red-500 fill-red-500" />}
                      </div>
                    </td>
                    <td className="py-4 px-6">
                      <button
                        onClick={() => toggleVisibility(project.id)}
                        className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium border transition-colors ${project.isVisibleToUser
                          ? 'bg-emerald-50 text-emerald-700 border-emerald-100 hover:bg-emerald-100'
                          : 'bg-slate-100 text-slate-600 border-slate-200 hover:bg-slate-200'
                          }`}
                      >
                        {project.isVisibleToUser ? (
                          <>
                            <Eye size={12} /> Visible
                          </>
                        ) : (
                          <>
                            <EyeOff size={12} /> Hidden
                          </>
                        )}
                      </button>
                    </td>
                    <td className="py-4 px-6 text-right whitespace-nowrap">
                      <div className="flex items-center justify-end gap-2 md:opacity-0 md:group-hover:opacity-100 transition-opacity">
                        <Link href={`/admin/projects/${project.id}`} className="p-2 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition" title="Edit">
                          <Edit size={16} />
                        </Link>
                        <button
                          onClick={() => handleDelete(project.id, project.title)}
                          className="p-2 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition"
                          title="Delete"
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
