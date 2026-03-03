'use client'

import { useState, useEffect } from 'react'
import { useCategoryStore, Category } from '@/store/category-store'
import { Plus, Trash2, Edit, X, Save, MoreHorizontal, Image as ImageIcon, Upload, Loader2 } from 'lucide-react'
import Link from 'next/link'
import { getImageUrl, API_BASE_URL } from '@/lib/api/config'
import toast from 'react-hot-toast'

export default function AdminCategoriesPage() {
  const { categories, fetchCategories, addCategory, updateCategory, deleteCategory } = useCategoryStore()

  const [isAdding, setIsAdding] = useState(false)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [uploading, setUploading] = useState(false)
  const [imageFile, setImageFile] = useState<File | null>(null)
  const [imagePreview, setImagePreview] = useState<string>('')

  useEffect(() => {
    fetchCategories()
  }, [fetchCategories])

  // Form State
  const [formData, setFormData] = useState({
    name: '',
    slug: '',
    description: '',
    imagePath: '',
    isVisibleHome: true,
  })

  const resetForm = () => {
    setFormData({ name: '', slug: '', description: '', imagePath: '', isVisibleHome: true })
    setImageFile(null)
    setImagePreview('')
    setIsAdding(false)
    setEditingId(null)
  }

  const handleEdit = (category: Category) => {
    setFormData({
      name: category.name,
      slug: category.slug,
      description: category.description || '',
      imagePath: category.imagePath || '',
      isVisibleHome: category.isVisibleHome ?? true,
    })
    setEditingId(category.id)
    setImagePreview(category.imagePath ? getImageUrl(category.imagePath) : '')
    setIsAdding(true)
  }

  const handleImageSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    const allowedTypes = ['image/jpeg', 'image/png', 'image/webp']
    if (!allowedTypes.includes(file.type)) {
      toast.error('Invalid file type. Only JPG, PNG, and WEBP are allowed.')
      return
    }

    setImageFile(file)
    const previewUrl = URL.createObjectURL(file)
    setImagePreview(previewUrl)
  }

  const uploadImage = async (): Promise<string | null> => {
    if (!imageFile) return formData.imagePath || null

    setUploading(true)
    try {
      const token = localStorage.getItem('token')
      const uploadFormData = new FormData()
      uploadFormData.append('file', imageFile)

      const res = await fetch(`${API_BASE_URL}/upload/category`, {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${token}` },
        body: uploadFormData
      })

      if (!res.ok) throw new Error('Upload failed')
      const result = await res.json()
      return result.data
    } catch (err) {
      console.error('Upload error:', err)
      toast.error('Failed to upload image')
      return null
    } finally {
      setUploading(false)
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    const uploadedImagePath = await uploadImage()

    // Simple slug generation if empty
    const slug = formData.slug || formData.name.toLowerCase().replace(/ /g, '-')

    if (editingId) {
      await updateCategory(editingId, { ...formData, imagePath: uploadedImagePath || '', slug })
    } else {
      await addCategory({
        ...formData,
        imagePath: uploadedImagePath || '',
        slug,
        subcategories: [], // Initialize empty
      })
    }
    resetForm()
  }

  return (
    <div className="max-w-7xl mx-auto space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Categories</h1>
          <p className="text-slate-500 text-sm mt-1">
            Manage your project categories and organization structure.
          </p>
        </div>
        <button
          onClick={() => setIsAdding(true)}
          className="flex items-center gap-2 bg-slate-900 text-white px-4 py-2 rounded-lg hover:bg-slate-800 transition font-medium shadow-sm ring-1 ring-slate-900 ring-offset-2"
        >
          <Plus size={18} /> Add Category
        </button>
      </div>

      {/* Form Modal */}
      {isAdding && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-2xl w-full max-w-lg border border-slate-100 overflow-hidden animate-in fade-in zoom-in-95 duration-200">
            <div className="flex justify-between items-center p-6 border-b border-slate-100 bg-slate-50/50">
              <h2 className="text-lg font-bold text-slate-900">{editingId ? 'Edit Category' : 'New Category'}</h2>
              <button onClick={resetForm} className="text-slate-400 hover:text-slate-600 transition">
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-5 space-y-4 max-h-[85vh] overflow-y-auto scrollbar-thin scrollbar-thumb-slate-200">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1.5 pl-1">Name</label>
                  <input
                    type="text"
                    value={formData.name}
                    onChange={e => setFormData({ ...formData, name: e.target.value })}
                    className="w-full px-4 py-2 bg-slate-50 border border-slate-100 rounded-xl focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 focus:bg-white transition text-slate-900 placeholder:text-slate-300 text-sm font-medium"
                    placeholder="e.g. Residential"
                    required
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1.5 pl-1">Slug (Optional)</label>
                  <input
                    type="text"
                    value={formData.slug}
                    onChange={e => setFormData({ ...formData, slug: e.target.value })}
                    className="w-full px-4 py-2 bg-slate-50 border border-slate-100 rounded-xl focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 focus:bg-white transition text-slate-900 placeholder:text-slate-300 text-sm font-medium"
                    placeholder="residential"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1.5 pl-1">Banner Image</label>
                <div className="flex flex-col items-center sm:items-start gap-4">
                  {imagePreview && (
                    <div className="relative w-full h-32 rounded-xl border border-slate-200 overflow-hidden bg-slate-50">
                      <img src={imagePreview} alt="Preview" className="w-full h-full object-cover" />
                      <button
                        type="button"
                        onClick={() => { setImageFile(null); setImagePreview(''); setFormData(p => ({ ...p, imagePath: '' })) }}
                        className="absolute top-2 right-2 p-1 bg-white/80 backdrop-blur-md rounded-full shadow-sm hover:bg-white text-red-500"
                      >
                        <X size={14} />
                      </button>
                    </div>
                  )}
                  <label className="w-full sm:w-auto flex items-center justify-center gap-2 px-4 py-2 bg-white border border-slate-200 text-slate-600 rounded-xl hover:bg-slate-50 cursor-pointer transition shadow-sm font-medium text-sm">
                    <Upload size={16} />
                    <span>{imagePreview ? 'Change Image' : 'Select From Device'}</span>
                    <input type="file" accept="image/*" className="hidden" onChange={handleImageSelect} />
                  </label>
                </div>
              </div>

              <div>
                <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1.5 pl-1">Description</label>
                <textarea
                  value={formData.description}
                  onChange={e => setFormData({ ...formData, description: e.target.value })}
                  className="w-full px-4 py-2 border border-slate-200 rounded-xl focus:outline-none focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 transition text-slate-900 placeholder:text-slate-400 text-sm min-h-[80px] resize-y"
                  placeholder="Brief description of this category..."
                />
              </div>

              <div className="flex items-center gap-3 bg-slate-50 p-4 rounded-xl border border-slate-100">
                <input
                  type="checkbox"
                  id="isVisibleHome"
                  checked={formData.isVisibleHome}
                  onChange={e => setFormData({ ...formData, isVisibleHome: e.target.checked })}
                  className="w-4 h-4 text-blue-600 border-slate-300 rounded-lg focus:ring-blue-500 transition cursor-pointer"
                />
                <label htmlFor="isVisibleHome" className="text-sm font-bold text-slate-700 cursor-pointer">
                  Show on Home Page
                </label>
              </div>

              <div className="flex flex-col-reverse sm:flex-row justify-end gap-3 mt-8 pt-4 border-t border-slate-50">
                <button
                  type="button"
                  onClick={resetForm}
                  className="w-full sm:w-auto px-6 py-2.5 text-slate-600 hover:bg-slate-100 rounded-xl font-bold transition text-sm"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={uploading}
                  className="w-full sm:w-auto px-8 py-2.5 bg-blue-600 text-white rounded-xl hover:bg-blue-700 font-bold shadow-lg shadow-blue-200 transition disabled:opacity-70 flex items-center justify-center gap-2 text-sm"
                >
                  {uploading ? (
                    <>
                      <Loader2 size={16} className="animate-spin" />
                      <span>Uploading...</span>
                    </>
                  ) : (
                    <span>{editingId ? 'Save Changes' : 'Create Category'}</span>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Categories Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        {categories.map((cat) => (
          <div
            key={cat.id}
            className="group bg-white rounded-xl shadow-sm border border-slate-200 hover:shadow-md hover:border-blue-200 transition duration-200 flex flex-col overflow-hidden"
          >
            {/* Card Header / Image Area */}
            <div className="h-32 bg-slate-100 relative overflow-hidden">
              {cat.imagePath ? (
                <img src={getImageUrl(cat.imagePath)} alt={cat.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-slate-300">
                  <ImageIcon size={32} />
                </div>
              )}

              {/* Actions overlay */}
              <div className="absolute top-2 right-2 flex gap-1 bg-white/90 backdrop-blur-sm p-1 rounded-lg border border-white/20 md:opacity-0 md:group-hover:opacity-100 transition-opacity shadow-sm z-10">
                <button
                  onClick={() => handleEdit(cat)}
                  className="p-1.5 text-slate-500 hover:text-blue-600 hover:bg-blue-50 rounded transition"
                  title="Edit"
                >
                  <Edit size={14} />
                </button>
                <button
                  onClick={() => {
                    if (confirm('Are you sure you want to delete this category?')) deleteCategory(cat.id)
                  }}
                  className="p-1.5 text-slate-500 hover:text-red-600 hover:bg-red-50 rounded transition"
                  title="Delete"
                >
                  <Trash2 size={14} />
                </button>
              </div>
            </div>

            <div className="p-5 flex-1 flex flex-col">
              <div className="flex items-center gap-3 mb-2">
                <div className="h-8 w-8 bg-blue-50 text-blue-600 rounded-lg flex items-center justify-center font-bold text-xs ring-1 ring-blue-100">
                  {cat.name[0]}
                </div>
                <h3 className="font-semibold text-slate-900 truncate" title={cat.name}>{cat.name}</h3>
                {!cat.isVisibleHome && (
                  <span className="ml-auto text-[10px] bg-slate-100 text-slate-500 px-1.5 py-0.5 rounded border border-slate-200">Hidden</span>
                )}
              </div>

              <p className="text-slate-500 text-sm mb-4 line-clamp-2 min-h-[40px] flex-1">
                {cat.description || <span className="italic opacity-50">No description provided</span>}
              </p>

              <div className="pt-4 border-t border-slate-100 mt-2">
                <Link
                  href={`/admin/categories/${cat.slug}`}
                  className="flex items-center justify-center w-full py-2 bg-slate-50 hover:bg-slate-100 text-slate-600 font-medium rounded-lg transition text-xs border border-slate-200 hover:border-slate-300"
                >
                  Manage Subcategories
                </Link>
              </div>
            </div>
          </div>
        ))}

        {/* Add New Placeholder Card */}
        <button
          onClick={() => setIsAdding(true)}
          className="flex flex-col items-center justify-center gap-3 h-full min-h-[280px] rounded-xl border-2 border-dashed border-slate-200 bg-slate-50/50 hover:bg-slate-50 hover:border-slate-300 hover:shadow-sm transition text-slate-400 hover:text-slate-600"
        >
          <div className="h-12 w-12 bg-white rounded-full flex items-center justify-center shadow-sm border border-slate-100">
            <Plus size={24} />
          </div>
          <span className="font-medium text-sm">Add New Category</span>
        </button>
      </div>
    </div>
  )
}
