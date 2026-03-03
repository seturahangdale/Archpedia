'use client'

import { useState, useEffect, useMemo } from 'react'
import Link from 'next/link'
import { useProjectStore } from '@/store/project-store'
import { useCategoryStore } from '@/store/category-store'
import { ArrowLeft, Edit, Trash2, Building, Plus, Filter } from 'lucide-react'
import { useRouter } from 'next/navigation'
import { getImageUrl, BASE_URL } from '@/lib/api/config'
import toast from 'react-hot-toast'

export default function CategoryProjectsPage({ params }: { params: Promise<{ category: string }> }) {
  const router = useRouter()

  // ALL HOOKS MUST BE CALLED UNCONDITIONALLY (before any early returns)
  const { projects, deleteProject } = useProjectStore()
  const { categories, fetchCategories } = useCategoryStore()
  const [mounted, setMounted] = useState(false)
  const [categorySlug, setCategorySlug] = useState<string>('')
  const [selectedSubcategory, setSelectedSubcategory] = useState<string>('All')

  // Handle params resolution
  useEffect(() => {
    Promise.resolve(params).then(p => setCategorySlug(p.category))
  }, [params])

  useEffect(() => {
    setMounted(true)
    fetchCategories()
  }, [fetchCategories])

  // Compute category and projects (hooks must be called before early returns)
  const category = useMemo(() => {
    if (!categorySlug) return null
    return categories.find(c => c.slug === categorySlug || c.name.toLowerCase() === categorySlug.toLowerCase())
  }, [categories, categorySlug])

  const categoryName = category ? category.name : categorySlug

  const categoryProjects = useMemo(() => {
    if (!categorySlug) return []
    return projects.filter(p =>
      p.category.toLowerCase() === categoryName.toLowerCase() ||
      p.category.toLowerCase() === categorySlug.toLowerCase()
    )
  }, [projects, categoryName, categorySlug])

  const subcategories = useMemo(() => {
    const subs = new Set(categoryProjects.map(p => p.subcategory).filter(Boolean))
    return ['All', ...Array.from(subs)]
  }, [categoryProjects])

  const filteredProjects = useMemo(() => {
    return selectedSubcategory === 'All'
      ? categoryProjects
      : categoryProjects.filter(p => p.subcategory === selectedSubcategory)
  }, [categoryProjects, selectedSubcategory])

  // NOW safe to do early returns (all hooks have been called)
  if (!mounted || !categorySlug) {
    return <div className="p-8 text-slate-500">Loading...</div>
  }

  return (
    <div className="max-w-7xl mx-auto space-y-8 pb-20">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <Link href="/admin/categories" className="text-slate-400 hover:text-slate-700 transition">
            <ArrowLeft size={24} />
          </Link>
          <div>
            <h1 className="text-2xl font-bold text-slate-900 tracking-tight">{categoryName} Projects</h1>
            <p className="text-slate-500 text-sm mt-1">
              Manage all projects within the {categoryName} category.
            </p>
          </div>
        </div>
        <Link href="/admin/projects/new" className="flex items-center gap-2 bg-slate-900 text-white px-4 py-2 rounded-lg hover:bg-slate-800 transition font-medium shadow-sm ring-1 ring-slate-900 ring-offset-2">
          <Plus size={18} /> Add Project
        </Link>
      </div>

      {/* Filters & Subcategory Management */}
      <div className="flex flex-col lg:grid lg:grid-cols-4 gap-6 md:gap-8">
        {/* Subcategories Sidebar / Horizontal Menu */}
        <div className="lg:col-span-1">
          <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-4 md:p-5">
            <h3 className="hidden lg:block text-xs font-bold text-slate-900 uppercase tracking-wider mb-4 border-b pb-2">Subcategories</h3>

            {/* Mobile horizontal scroll / Desktop vertical list */}
            <div className="flex lg:flex-col gap-2 overflow-x-auto lg:overflow-x-visible pb-2 lg:pb-0 scrollbar-hide">
              <button
                onClick={() => setSelectedSubcategory('All')}
                className={`whitespace-nowrap lg:whitespace-normal px-4 py-2 rounded-lg text-xs md:text-sm transition font-bold shrink-0 ${selectedSubcategory === 'All' ? 'bg-slate-900 text-white shadow-md shadow-slate-200' : 'text-slate-600 bg-slate-50 lg:bg-transparent hover:bg-slate-100'}`}
              >
                All Projects
              </button>

              {category?.subcategories.map(sub => (
                <div key={sub.id} className="group flex items-center gap-1 shrink-0 lg:shrink">
                  <button
                    onClick={() => setSelectedSubcategory(sub.name)}
                    className={`whitespace-nowrap lg:whitespace-normal px-4 py-2 rounded-lg text-xs md:text-sm transition font-bold ${selectedSubcategory === sub.name ? 'bg-blue-600 text-white shadow-md shadow-blue-200' : 'text-slate-600 bg-slate-50 lg:bg-transparent hover:bg-slate-100'}`}
                  >
                    {sub.name}
                  </button>
                  <button
                    onClick={() => {
                      if (confirm(`Delete subcategory "${sub.name}"?`)) {
                        const { deleteSubcategory } = useCategoryStore.getState();
                        deleteSubcategory(sub.id);
                      }
                    }}
                    className="hidden lg:flex p-1.5 text-slate-400 hover:text-red-600 md:opacity-0 md:group-hover:opacity-100 transition"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              ))}
            </div>

            <div className="mt-4 lg:mt-6 pt-4 border-t border-slate-100 hidden lg:block">
              <form onSubmit={async (e) => {
                e.preventDefault();
                const form = e.currentTarget;
                const input = form.elements.namedItem('newSub') as HTMLInputElement;
                const name = input.value.trim();

                if (name && category) {
                  try {
                    const { addSubcategory } = useCategoryStore.getState();
                    await addSubcategory(name, category.id);
                    input.value = '';
                  } catch (err) {
                    toast.error('Failed to add subcategory. Please try again.');
                    console.error(err);
                  }
                }
              }} className="flex gap-2">
                <input
                  name="newSub"
                  type="text"
                  placeholder="New sub..."
                  className="flex-1 text-xs px-2 py-1.5 border border-slate-200 rounded-md focus:outline-none focus:ring-1 focus:ring-blue-500"
                />
                <button type="submit" className="p-1.5 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition">
                  <Plus size={14} />
                </button>
              </form>
            </div>
          </div>
        </div>

        {/* Projects Table */}
        <div className="lg:col-span-3">
          <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
            {filteredProjects.length > 0 ? (
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-slate-50 border-b border-slate-100">
                      <th className="py-3 md:py-4 px-4 md:px-6 text-[10px] md:text-xs font-bold uppercase tracking-wider text-slate-500 w-[60%] lg:w-[45%]">Project</th>
                      <th className="hidden sm:table-cell py-3 md:py-4 px-4 md:px-6 text-[10px] md:text-xs font-bold uppercase tracking-wider text-slate-500">Subcategory</th>
                      <th className="hidden md:table-cell py-3 md:py-4 px-4 md:px-6 text-[10px] md:text-xs font-bold uppercase tracking-wider text-slate-500">Status</th>
                      <th className="py-3 md:py-4 px-4 md:px-6 text-[10px] md:text-xs font-bold uppercase tracking-wider text-slate-500 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {filteredProjects.map((project) => (
                      <tr key={project.id} className="hover:bg-slate-50/50 transition group">
                        <td className="py-3 md:py-4 px-4 md:px-6">
                          <div className="flex items-center gap-3 md:gap-4">
                            <div className="h-10 w-14 md:h-12 md:w-16 bg-slate-100 rounded-lg overflow-hidden border border-slate-200 shrink-0">
                              {project.imagePath || project.images?.main ? (
                                <img src={getImageUrl(project.imagePath || project.images?.main)} alt="" className="h-full w-full object-cover" />
                              ) : (
                                <div className="h-full w-full flex items-center justify-center text-slate-300">
                                  <Building size={20} />
                                </div>
                              )}
                            </div>
                            <div className="min-w-0">
                              <h3 className="font-bold text-slate-900 truncate text-xs md:text-sm">{project.title}</h3>
                              <p className="hidden sm:block text-[10px] text-slate-500 truncate mt-0.5">ID: {project.id}</p>
                            </div>
                          </div>
                        </td>
                        <td className="hidden sm:table-cell py-3 md:py-4 px-4 md:px-6">
                          <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold ${project.subcategory ? 'bg-blue-50 text-blue-700' : 'bg-slate-100 text-slate-500'}`}>
                            {project.subcategory || 'None'}
                          </span>
                        </td>
                        <td className="hidden md:table-cell py-3 md:py-4 px-4 md:px-6">
                          <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold ${project.isVisibleToUser ? 'bg-emerald-100 text-emerald-800' : 'bg-slate-100 text-slate-600'}`}>
                            {project.isVisibleToUser ? 'Visible' : 'Hidden'}
                          </span>
                        </td>
                        <td className="py-3 md:py-4 px-4 md:px-6 text-right whitespace-nowrap">
                          <div className="flex items-center justify-end gap-1 md:gap-2">
                            <Link href={`/admin/projects/${project.id}`} className="p-2 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition" title="Edit">
                              <Edit size={16} />
                            </Link>
                            <button
                              onClick={() => deleteProject(project.id)}
                              className="p-2 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition"
                              title="Delete"
                            >
                              <Trash2 size={16} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="p-12 text-center">
                <div className="mx-auto h-12 w-12 text-slate-300 mb-4 bg-slate-50 rounded-full flex items-center justify-center">
                  <Building size={24} />
                </div>
                <h3 className="text-lg font-medium text-slate-900">No {selectedSubcategory !== 'All' ? selectedSubcategory : ''} projects found</h3>
                <p className="text-slate-500 mt-1">There are no projects in this category.</p>
                <div className="mt-6">
                  <Link href="/admin/projects/new" className="inline-flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition">
                    <Plus size={18} /> Add First Project
                  </Link>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
