'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { useCategoryStore } from '@/store/category-store'
import { useProjectStore } from '@/store/project-store'
import { getImageUrl } from '@/lib/api/config'
import {
  FolderOpen,
  Layers,
  Plus,
  Settings,
  ArrowUpRight,
  Users,
  Clock,
  TrendingUp,
  MoreHorizontal
} from 'lucide-react'

export default function AdminDashboard() {
  const { projects, fetchProjects, loading: projectsLoading } = useProjectStore()
  const { categories, fetchCategories, loading: categoriesLoading } = useCategoryStore()
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    setMounted(true)
    fetchProjects()
    fetchCategories()
  }, [fetchProjects, fetchCategories])

  if (!mounted || projectsLoading || categoriesLoading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="flex flex-col items-center gap-4">
          <div className="w-12 h-12 border-4 border-blue-600 border-t-transparent rounded-full animate-spin" />
          <p className="text-slate-500 font-medium">Loading dashboard stats...</p>
        </div>
      </div>
    )
  }

  // Stats
  const totalProjects = projects.length
  const totalCategories = categories.length
  const recentProjects = [...projects]
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
    .slice(0, 4)
  const recentCategories = categories.slice(0, 5)

  return (
    <div className="max-w-7xl mx-auto space-y-8">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6 pb-2">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Dashboard Overview</h1>
          <p className="text-slate-500 text-sm mt-1">
            Overview of your architecture portfolio performance.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <Link
            href="/admin/projects"
            className="flex-1 sm:flex-none flex items-center justify-center gap-2 px-4 py-2.5 bg-white border border-slate-200 text-slate-700 font-medium rounded-lg hover:bg-slate-50 transition shadow-sm text-sm"
          >
            <Layers size={18} />
            <span>Manage Projects</span>
          </Link>
          <Link
            href="/admin/projects/new"
            className="flex-1 sm:flex-none flex items-center justify-center gap-2 px-4 py-2.5 bg-slate-900 text-white font-medium rounded-lg hover:bg-slate-800 transition shadow-sm ring-1 ring-slate-900 ring-offset-2 text-sm"
          >
            <Plus size={18} />
            <span>Add Project</span>
          </Link>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard
          title="Total Projects"
          value={totalProjects}
          icon={Layers}
          trend="+2 this week"
          trendUp={true}
          color="blue"
        />
        <StatCard
          title="Total Categories"
          value={totalCategories}
          icon={FolderOpen}
          trend="No recent changes"
          trendUp={null}
          color="indigo"
        />
        <StatCard
          title="Total Views"
          value="24.8k"
          icon={Users}
          trend="+12% vs last month"
          trendUp={true}
          color="emerald"
        />
        <StatCard
          title="Engagement"
          value="4m 12s"
          icon={Clock}
          trend="-1.5% vs last week"
          trendUp={false}
          color="orange"
        />
      </div>

      {/* Main Content Area */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">

        {/* Recent Projects Column */}
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
            <div className="p-6 border-b border-slate-100 flex items-center justify-between">
              <h2 className="font-bold text-slate-900">Recent Projects</h2>
              <Link href="/admin/projects" className="text-sm font-medium text-blue-600 hover:text-blue-700 hover:underline">
                View All
              </Link>
            </div>

            <div className="divide-y divide-slate-100">
              {recentProjects.map((project) => (
                <div key={project.id} className="p-4 flex flex-col sm:flex-row sm:items-center gap-4 hover:bg-slate-50/80 transition group">
                  <div className="h-20 sm:h-16 w-full sm:w-20 bg-slate-100 rounded-lg overflow-hidden border border-slate-200 relative shrink-0">
                    <img
                      src={getImageUrl(project.imagePath || project.images?.main)}
                      alt=""
                      className="h-full w-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                  </div>

                  <div className="flex-1 min-w-0">
                    <h3 className="font-semibold text-slate-900 truncate pr-4">{project.title}</h3>
                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1 mt-1 text-xs text-slate-500">
                      <span className="bg-slate-100 px-2 py-0.5 rounded text-slate-600 font-medium whitespace-nowrap">
                        {project.category}
                      </span>
                      {project.plotSize && <span className="whitespace-nowrap">{project.plotSize}</span>}
                      <span className="hidden sm:inline text-slate-300">•</span>
                      <span className="whitespace-nowrap italic text-slate-400">
                        {new Date(project.createdAt).toLocaleDateString()}
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center justify-between sm:justify-end gap-4 w-full sm:w-auto">
                    <span className="px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider bg-emerald-50 text-emerald-700 border border-emerald-100">
                      Published
                    </span>
                    <button className="p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-lg transition">
                      <MoreHorizontal size={18} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Sidebar / Categories Column */}
        <div className="space-y-6">
          {/* Categories Widget */}
          <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
            <div className="p-6 border-b border-slate-100 flex items-center justify-between">
              <h2 className="font-bold text-slate-900">Categories</h2>
              <Link href="/admin/categories" className="text-sm font-medium text-blue-600 hover:text-blue-700">
                <Settings size={16} />
              </Link>
            </div>

            <div className="p-4 space-y-3">
              {recentCategories.map((cat) => (
                <div key={cat.id} className="flex items-center justify-between p-3 rounded-lg border border-slate-100 bg-slate-50/50 hover:bg-white hover:border-blue-200 hover:shadow-sm transition cursor-pointer group">
                  <div className="flex items-center gap-3">
                    <div className="flex items-center justify-center h-8 w-8 rounded bg-white border border-slate-200 text-slate-600 text-xs font-bold group-hover:text-blue-600 group-hover:border-blue-200 transition">
                      {cat.name.slice(0, 2).toUpperCase()}
                    </div>
                    <div>
                      <h4 className="text-sm font-medium text-slate-900">{cat.name}</h4>
                      <p className="text-xs text-slate-500">{cat.subcategories?.length || 0} items</p>
                    </div>
                  </div>
                  <ArrowUpRight size={16} className="text-slate-300 group-hover:text-blue-600 transition" />
                </div>
              ))}

              <Link
                href="/admin/categories"
                className="block w-full py-2.5 text-center text-sm font-medium text-slate-600 bg-slate-50 hover:bg-slate-100 rounded-lg dashed border border-slate-200 hover:border-slate-300 transition"
              >
                + Add New Category
              </Link>
            </div>
          </div>
        </div>

      </div>
    </div>
  )
}

interface StatCardProps {
  title: string;
  value: string | number;
  icon: React.ElementType;
  color: 'blue' | 'indigo' | 'emerald' | 'orange';
  trend?: string;
  trendUp?: boolean | null;
}

function StatCard({ title, value, icon: Icon, color, trend, trendUp }: StatCardProps) {
  const styles: Record<string, { bg: string; text: string; ring: string }> = {
    blue: { bg: 'bg-blue-50', text: 'text-blue-600', ring: 'ring-blue-100' },
    indigo: { bg: 'bg-indigo-50', text: 'text-indigo-600', ring: 'ring-indigo-100' },
    emerald: { bg: 'bg-emerald-50', text: 'text-emerald-600', ring: 'ring-emerald-100' },
    orange: { bg: 'bg-orange-50', text: 'text-orange-600', ring: 'ring-orange-100' },
  }

  const activeStyle = styles[color] || styles.blue

  return (
    <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200 hover:shadow-md transition duration-300">
      <div className="flex justify-between items-start">
        <div className={`p-2.5 rounded-lg ${activeStyle.bg} ${activeStyle.text} ring-1 ${activeStyle.ring}`}>
          <Icon size={20} />
        </div>
        {trend && (
          <div className={`flex items-center gap-1 text-xs font-medium px-2 py-1 rounded-full ${trendUp === true ? 'bg-green-50 text-green-700' :
            trendUp === false ? 'bg-red-50 text-red-700' :
              'bg-slate-50 text-slate-600'
            }`}>
            {trendUp === true && <TrendingUp size={12} />}
            <span>{trend}</span>
          </div>
        )}
      </div>

      <div className="mt-4">
        <h3 className="text-slate-500 text-sm font-medium">{title}</h3>
        <p className="text-2xl font-bold text-slate-900 mt-1 tracking-tight">{value}</p>
      </div>
    </div>
  )
}
