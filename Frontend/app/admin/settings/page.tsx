'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { useSettingsStore } from '@/store/settings-store'
import { Save, Globe, Palette, Mail, Image as ImageIcon, Plus, Lock, CheckCircle2, AlertCircle, ShieldCheck } from 'lucide-react'
import { SiteSettings } from '@/lib/api/settings'
import { API_BASE_URL } from '@/lib/api/config'

export default function AdminSettingsPage() {
    const { settings, loading: settingsLoading, fetchSettings, updateSettings } = useSettingsStore()
    const [mounted, setMounted] = useState(false)
    const [activeTab, setActiveTab] = useState<'site' | 'account'>('site')
    const [loading, setLoading] = useState(false)
    const [logoUploading, setLogoUploading] = useState(false)
    const [formData, setFormData] = useState<SiteSettings>({
        siteName: '',
        siteLogo: '',
        contactEmail: '',
        contactPhone: '',
        address: '',
        facebookUrl: '',
        instagramUrl: '',
        twitterUrl: '',
        linkedinUrl: '',
        metaTitle: '',
        metaDescription: '',
        footerText: '',
        featuredProjectsLimit: 4,
        homeCategoriesLimit: 4
    })

    // Account Settings Form
    const [accountData, setAccountData] = useState({
        newUsername: '',
        email: '',
        currentPassword: '',
        newPassword: '',
        confirmPassword: ''
    })

    const [isSaved, setIsSaved] = useState(false)
    const [error, setError] = useState('')

    useEffect(() => {
        setMounted(true)
        fetchSettings()

        // Pre-fill account username from localStorage
        const savedUsername = typeof window !== 'undefined' ? localStorage.getItem('username') : ''
        setAccountData(prev => ({ ...prev, newUsername: savedUsername || '' }))
    }, [fetchSettings])

    useEffect(() => {
        if (settings) {
            setFormData(settings)
            const currentUsername = localStorage.getItem('username') || ''
            setAccountData(prev => ({
                ...prev,
                email: settings.contactEmail || '',
                newUsername: currentUsername
            }))
        }
    }, [settings])

    const handleSiteSubmit = async (e: React.FormEvent) => {
        e.preventDefault()
        setLoading(true)
        setError('')
        try {
            await updateSettings(formData)
            setIsSaved(true)
            setTimeout(() => setIsSaved(false), 3000)
        } catch (err: any) {
            setError(err.message || 'Failed to update settings')
        } finally {
            setLoading(false)
        }
    }

    // Logo upload handler
    const handleLogoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0]
        if (!file) return
        setLogoUploading(true)
        setError('')
        try {
            const token = localStorage.getItem('token')
            const fd = new FormData()
            fd.append('file', file)
            const res = await fetch(`${API_BASE_URL}/upload/project`, {
                method: 'POST',
                headers: { 'Authorization': `Bearer ${token}` },
                body: fd
            })
            if (!res.ok) throw new Error('Upload failed')
            const result = await res.json()
            const path: string = result.data
            const fullUrl = path.startsWith('http') ? path : `http://localhost:5084${path}`
            setFormData(prev => ({ ...prev, siteLogo: fullUrl }))
        } catch {
            setError('Logo upload failed. Please try again.')
        } finally {
            setLogoUploading(false)
        }
    }

    const handleAccountSubmit = async (e: React.FormEvent) => {
        e.preventDefault()
        setLoading(true)
        setError('')

        if (accountData.newPassword && accountData.newPassword !== accountData.confirmPassword) {
            setError('New passwords do not match')
            setLoading(false)
            return
        }

        try {
            const currentUsername = localStorage.getItem('username')
            const token = localStorage.getItem('token')

            const res = await fetch(`${API_BASE_URL}/auth/update-account`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify({
                    currentUsername,
                    newUsername: accountData.newUsername,
                    email: accountData.email,
                    currentPassword: accountData.currentPassword,
                    newPassword: accountData.newPassword
                })
            })

            const data = await res.json()

            if (!res.ok) {
                throw new Error(data?.message || 'Update failed')
            }

            setIsSaved(true)

            // If anything changed, force logout to be safe
            setTimeout(() => {
                localStorage.clear()
                window.location.href = '/admin/login'
            }, 2000)
        } catch (err: any) {
            setError(err.message || 'Failed to update account')
        } finally {
            setLoading(false)
        }
    }

    if (!mounted) return null

    return (
        <div className="max-w-4xl mx-auto space-y-8 pb-20">
            {/* Header */}
            <div className="flex flex-col gap-6">
                <div>
                    <h1 className="text-3xl font-bold text-slate-900 tracking-tight">Settings & Security</h1>
                    <p className="text-slate-500 text-sm mt-1">
                        Manage your website branding, contact details, and admin account security.
                    </p>
                </div>

                {/* Tabs */}
                <div className="flex bg-slate-100 p-1.5 rounded-2xl w-full sm:w-fit shadow-inner">
                    <button
                        onClick={() => setActiveTab('site')}
                        className={`
                            flex items-center gap-2 px-8 py-3 rounded-xl text-sm font-bold transition-all
                            ${activeTab === 'site'
                                ? 'bg-white text-blue-600 shadow-md ring-1 ring-slate-200'
                                : 'text-slate-500 hover:text-slate-800 hover:bg-slate-200/50'
                            }
                        `}
                    >
                        <Globe size={18} />
                        Site Branding
                    </button>
                    <button
                        onClick={() => setActiveTab('account')}
                        className={`
                            flex items-center gap-2 px-8 py-3 rounded-xl text-sm font-bold transition-all
                            ${activeTab === 'account'
                                ? 'bg-white text-indigo-600 shadow-md ring-1 ring-slate-200'
                                : 'text-slate-500 hover:text-slate-800 hover:bg-slate-200/50'
                            }
                        `}
                    >
                        <ShieldCheck size={18} />
                        Account Security
                    </button>
                </div>

                {isSaved && (
                    <div className="flex items-center gap-3 bg-emerald-50 text-emerald-700 px-5 py-4 rounded-2xl border border-emerald-200 animate-in fade-in slide-in-from-top-4">
                        <CheckCircle2 size={24} className="text-emerald-500" />
                        <div>
                            <p className="font-bold">Success!</p>
                            <p className="text-sm opacity-90">
                                {activeTab === 'account'
                                    ? 'Account updated. You will be logged out in 2 seconds...'
                                    : 'Website settings updated successfully.'}
                            </p>
                        </div>
                    </div>
                )}

                {error && (
                    <div className="flex items-center gap-3 bg-red-50 text-red-700 px-5 py-4 rounded-2xl border border-red-200 animate-in shake">
                        <AlertCircle size={24} className="text-red-500" />
                        <div>
                            <p className="font-bold">Error Occurred</p>
                            <p className="text-sm opacity-90">{error}</p>
                        </div>
                    </div>
                )}
            </div>

            {activeTab === 'site' ? (
                <form onSubmit={handleSiteSubmit} className="space-y-8 animate-in fade-in slide-in-from-bottom-2 duration-500">
                    <div className="bg-white rounded-3xl shadow-sm border border-slate-200 overflow-hidden">
                        <div className="px-8 py-6 border-b border-slate-100 bg-slate-50/50 flex items-center gap-4">
                            <div className="p-3 bg-blue-100 text-blue-600 rounded-2xl">
                                <Globe size={20} />
                            </div>
                            <div>
                                <h2 className="font-bold text-slate-900">General Information</h2>
                                <p className="text-xs text-slate-500">Core identity and contact information</p>
                            </div>
                        </div>

                        <div className="p-8 grid grid-cols-1 md:grid-cols-2 gap-8">
                            <div className="space-y-2">
                                <label className="text-sm font-bold text-slate-700 ml-1">Website Name</label>
                                <input
                                    type="text"
                                    value={formData.siteName}
                                    onChange={e => setFormData({ ...formData, siteName: e.target.value })}
                                    className="w-full px-4 py-3 border border-slate-200 rounded-xl focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 transition-all outline-none"
                                    placeholder="e.g. ArkPedia"
                                />
                            </div>

                            <div className="space-y-2">
                                <label className="text-sm font-bold text-slate-700 ml-1">Contact Email</label>
                                <div className="relative">
                                    <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                                    <input
                                        type="email"
                                        value={formData.contactEmail}
                                        onChange={e => setFormData({ ...formData, contactEmail: e.target.value })}
                                        className="w-full pl-12 pr-4 py-3 border border-slate-200 rounded-xl focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 transition-all outline-none"
                                    />
                                </div>
                            </div>

                            <div className="space-y-2">
                                <label className="text-sm font-bold text-slate-700 ml-1">Contact Phone</label>
                                <input
                                    type="text"
                                    value={formData.contactPhone}
                                    onChange={e => setFormData({ ...formData, contactPhone: e.target.value })}
                                    className="w-full px-4 py-3 border border-slate-200 rounded-xl focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 transition-all outline-none"
                                />
                            </div>

                            <div className="space-y-2">
                                <label className="text-sm font-bold text-slate-700 ml-1">Office Address</label>
                                <input
                                    type="text"
                                    value={formData.address}
                                    onChange={e => setFormData({ ...formData, address: e.target.value })}
                                    className="w-full px-4 py-3 border border-slate-200 rounded-xl focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 transition-all outline-none"
                                />
                            </div>
                        </div>
                    </div>

                    {/* Branding Section */}
                    <div className="bg-white rounded-3xl shadow-sm border border-slate-200 overflow-hidden">
                        <div className="px-8 py-6 border-b border-slate-100 bg-slate-50/50 flex items-center gap-4">
                            <div className="p-3 bg-purple-100 text-purple-600 rounded-2xl">
                                <Palette size={20} />
                            </div>
                            <div>
                                <h2 className="font-bold text-slate-900">Branding & Logo</h2>
                                <p className="text-xs text-slate-500">Visual identity elements</p>
                            </div>
                            <Link href="/admin/settings/hero" className="ml-auto flex items-center gap-2 px-4 py-2 bg-blue-50 text-blue-600 rounded-xl text-sm font-bold hover:bg-blue-100 transition-colors">
                                <ImageIcon size={16} />
                                Manage Hero Slides
                            </Link>
                        </div>

                        <div className="p-8 space-y-6">
                            {/* Logo Upload */}
                            <div className="space-y-3">
                                <label className="text-sm font-bold text-slate-700 ml-1">Logo Image</label>

                                {/* Current Logo Preview */}
                                <div className="flex items-center gap-4">
                                    <div className="h-16 w-32 rounded-2xl border-2 border-dashed border-slate-200 flex items-center justify-center p-2 shrink-0 overflow-hidden">
                                        {formData.siteLogo ? (
                                            <img src={formData.siteLogo} alt="Logo" className="max-h-full max-w-full object-contain" style={{ mixBlendMode: 'multiply' }} />
                                        ) : (
                                            <span className="text-[10px] uppercase font-bold text-slate-400 tracking-tighter">No Logo</span>
                                        )}
                                    </div>
                                    <div className="flex flex-col gap-2">
                                        <label className={`flex items-center gap-2 px-4 py-2.5 rounded-xl font-bold text-sm cursor-pointer transition-all ${logoUploading
                                            ? 'bg-slate-100 text-slate-400 cursor-not-allowed'
                                            : 'bg-blue-600 text-white hover:bg-blue-700 shadow-lg shadow-blue-200'
                                            }`}>
                                            {logoUploading ? (
                                                <><span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> Uploading...</>
                                            ) : (
                                                <><ImageIcon size={16} /> Upload Logo Image</>
                                            )}
                                            <input
                                                type="file"
                                                accept="image/jpeg,image/png,image/webp,image/svg+xml"
                                                className="hidden"
                                                disabled={logoUploading}
                                                onChange={handleLogoUpload}
                                            />
                                        </label>
                                        <p className="text-xs text-slate-400 pl-1">JPG, PNG, SVG, WEBP supported</p>
                                    </div>
                                </div>

                                {/* Manual URL input */}
                                <div className="space-y-1">
                                    <label className="text-xs text-slate-400 font-semibold pl-1">Or paste a Logo URL directly</label>
                                    <div className="relative">
                                        <ImageIcon className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
                                        <input
                                            type="text"
                                            value={formData.siteLogo}
                                            onChange={e => setFormData({ ...formData, siteLogo: e.target.value })}
                                            className="w-full pl-11 pr-4 py-2.5 border border-slate-200 rounded-xl focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 transition-all outline-none text-sm"
                                            placeholder="https://example.com/logo.png"
                                        />
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>

                    <div className="flex items-center justify-end">
                        <button
                            type="submit"
                            disabled={loading}
                            className="bg-slate-900 text-white px-10 py-4 rounded-2xl font-bold shadow-2xl shadow-slate-200 hover:bg-slate-800 transition-all flex items-center gap-3 disabled:opacity-50 hover:-translate-y-1 active:translate-y-0"
                        >
                            {loading ? 'Saving Changes...' : <><Save size={20} /> Save All Settings</>}
                        </button>
                    </div>
                </form>
            ) : (
                <form onSubmit={handleAccountSubmit} className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
                    <div className="bg-white rounded-3xl shadow-sm border border-slate-200 overflow-hidden">
                        <div className="px-8 py-6 border-b border-slate-100 bg-slate-50/50 flex items-center gap-4">
                            <div className="p-3 bg-indigo-100 text-indigo-600 rounded-2xl">
                                <Lock size={20} />
                            </div>
                            <div>
                                <h2 className="font-bold text-slate-900">Account Credentials</h2>
                                <p className="text-xs text-slate-500">Secure access management</p>
                            </div>
                        </div>

                        <div className="p-8 space-y-8">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                                <div className="space-y-2">
                                    <label className="text-sm font-bold text-slate-700 ml-1">Username</label>
                                    <input
                                        type="text"
                                        value={accountData.newUsername}
                                        onChange={e => setAccountData({ ...accountData, newUsername: e.target.value })}
                                        className="w-full px-4 py-3 border border-slate-200 rounded-xl focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-500 transition-all outline-none"
                                        required
                                    />
                                </div>
                                <div className="space-y-2">
                                    <label className="text-sm font-bold text-slate-700 ml-1">Login Email</label>
                                    <input
                                        type="email"
                                        value={accountData.email}
                                        onChange={e => setAccountData({ ...accountData, email: e.target.value })}
                                        className="w-full px-4 py-3 border border-slate-200 rounded-xl focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-500 transition-all outline-none"
                                        required
                                    />
                                </div>
                            </div>

                            <div className="p-5 bg-amber-50 rounded-2xl border border-amber-100 flex gap-4">
                                <AlertCircle size={24} className="text-amber-600 shrink-0 mt-0.5" />
                                <div className="space-y-1">
                                    <p className="font-bold text-amber-900 text-sm">Security Checkpoint</p>
                                    <p className="text-sm text-amber-800 leading-relaxed">
                                        Updating your **Username** or **Password** will automatically terminate your current session for security reasons. You must log in again.
                                    </p>
                                </div>
                            </div>

                            <div className="space-y-2">
                                <label className="text-sm font-bold text-slate-700 ml-1">Confirm Current Password <span className="text-red-500">*</span></label>
                                <input
                                    type="password"
                                    value={accountData.currentPassword}
                                    onChange={e => setAccountData({ ...accountData, currentPassword: e.target.value })}
                                    className="w-full px-4 py-3 border border-slate-200 rounded-xl focus:ring-4 focus:ring-red-500/10 focus:border-red-400 transition-all outline-none border-red-50"
                                    required
                                    placeholder="Verify identity to save changes"
                                />
                            </div>

                            <hr className="border-slate-100" />

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                                <div className="space-y-2">
                                    <label className="text-sm font-bold text-slate-700 ml-1">New Password (Optional)</label>
                                    <input
                                        type="password"
                                        value={accountData.newPassword}
                                        onChange={e => setAccountData({ ...accountData, newPassword: e.target.value })}
                                        className="w-full px-4 py-3 border border-slate-200 rounded-xl focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-500 transition-all outline-none"
                                        placeholder="Min 6 characters"
                                    />
                                </div>
                                <div className="space-y-2">
                                    <label className="text-sm font-bold text-slate-700 ml-1">Confirm New Password</label>
                                    <input
                                        type="password"
                                        value={accountData.confirmPassword}
                                        onChange={e => setAccountData({ ...accountData, confirmPassword: e.target.value })}
                                        className="w-full px-4 py-3 border border-slate-200 rounded-xl focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-500 transition-all outline-none"
                                        placeholder="Repeat new password"
                                    />
                                </div>
                            </div>
                        </div>
                    </div>

                    <div className="flex items-center justify-end">
                        <button
                            type="submit"
                            disabled={loading || !accountData.currentPassword}
                            className="bg-indigo-600 text-white px-10 py-4 rounded-2xl font-bold shadow-2xl shadow-indigo-200 hover:bg-indigo-700 transition-all flex items-center gap-3 disabled:opacity-50 hover:-translate-y-1 active:translate-y-0"
                        >
                            {loading ? 'Processing...' : <><ShieldCheck size={20} /> Update Account Security</>}
                        </button>
                    </div>
                </form>
            )}
        </div>
    )
}
