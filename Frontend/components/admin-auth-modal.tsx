"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { Lock, User, AlertCircle, Loader2, ArrowLeft, CheckCircle2, ShieldCheck, Mail } from "lucide-react";
import { API_BASE_URL } from "@/lib/api/config";

interface AdminAuthModalProps {
    isOpen: boolean;
    onClose: () => void;
}

export function AdminAuthModal({ isOpen, onClose }: AdminAuthModalProps) {
    const router = useRouter();
    const [view, setView] = useState<"login" | "reset">("login");
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    // Login State
    const [usernameOrEmail, setUsernameOrEmail] = useState("");
    const [password, setPassword] = useState("");

    // Reset State
    const [resetInput, setResetInput] = useState("");
    const [oldPassword, setOldPassword] = useState("");
    const [newPassword, setNewPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");

    const handleLogin = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setError("");

        try {
            const res = await fetch(`${API_BASE_URL}/auth/login`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ usernameOrEmail, password }),
            });

            const data = await res.json();

            if (!res.ok) {
                throw new Error(data?.message || "Invalid credentials");
            }

            // Store auth data
            localStorage.setItem("token", data.data.token);
            localStorage.setItem("username", data.data.username);
            localStorage.setItem("role", data.data.role);
            localStorage.setItem("expiresAt", data.data.expiresAt);

            setSuccess("Login successful! Redirecting...");
            setTimeout(() => {
                router.push("/admin/contacts");
                onClose();
            }, 1000);
        } catch (err: any) {
            setError(err.message || "Failed to connect to server");
        } finally {
            setLoading(false);
        }
    };

    const handleReset = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setError("");
        setSuccess("");

        if (newPassword !== confirmPassword) {
            setError("New passwords do not match");
            setLoading(false);
            return;
        }

        try {
            const res = await fetch(`${API_BASE_URL}/auth/reset-password`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({
                    usernameOrEmail: resetInput,
                    oldPassword,
                    newPassword
                }),
            });

            const data = await res.json();

            if (!res.ok) {
                throw new Error(data?.message || "Reset failed. Please check your credentials.");
            }

            setSuccess("Password updated successfully!");
            setTimeout(() => {
                setView("login");
                setSuccess("");
                setOldPassword("");
                setNewPassword("");
                setConfirmPassword("");
            }, 2000);
        } catch (err: any) {
            setError(err.message || "Failed to update password");
        } finally {
            setLoading(false);
        }
    };

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
            {/* Backdrop */}
            <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={onClose}
                className="absolute inset-0 bg-black/60 backdrop-blur-sm"
            />

            {/* Modal Container */}
            <motion.div
                initial={{ scale: 0.9, opacity: 0, y: 20 }}
                animate={{ scale: 1, opacity: 1, y: 0 }}
                className="relative w-full max-w-md bg-white rounded-3xl shadow-2xl overflow-hidden"
            >
                <div className="p-8">
                    <AnimatePresence mode="wait">
                        {view === "login" ? (
                            <motion.div
                                key="login"
                                initial={{ x: -20, opacity: 0 }}
                                animate={{ x: 0, opacity: 1 }}
                                exit={{ x: 20, opacity: 0 }}
                                className="space-y-6"
                            >
                                <div className="text-center">
                                    <div className="inline-flex items-center justify-center w-16 h-16 bg-primary/10 text-primary rounded-2xl mb-4">
                                        <Lock size={32} />
                                    </div>
                                    <h2 className="heading-3">Admin Login</h2>
                                    <p className="body-small text-neutral-500">Access your dashboard with username or email</p>
                                </div>

                                <form onSubmit={handleLogin} className="space-y-4">
                                    <div>
                                        <label className="text-sm font-semibold mb-1 block">Username or Email</label>
                                        <div className="relative">
                                            <Mail className="absolute left-3 top-1/2 -translate-y-1/2 text-neutral-400" size={18} />
                                            <input
                                                type="text"
                                                value={usernameOrEmail}
                                                onChange={(e) => setUsernameOrEmail(e.target.value)}
                                                className="w-full pl-10 pr-4 py-3 bg-neutral-50 border border-neutral-200 rounded-xl focus:ring-2 focus:ring-primary/20 outline-none transition-all"
                                                placeholder="admin@example.com"
                                                required
                                            />
                                        </div>
                                    </div>

                                    <div>
                                        <div className="flex justify-between items-center mb-1">
                                            <label className="text-sm font-semibold">Password</label>
                                            <button
                                                type="button"
                                                onClick={() => setView("reset")}
                                                className="text-xs text-primary hover:underline font-medium"
                                            >
                                                Forgot Password?
                                            </button>
                                        </div>
                                        <div className="relative">
                                            <Lock className="absolute left-3 top-1/2 -translate-y-1/2 text-neutral-400" size={18} />
                                            <input
                                                type="password"
                                                value={password}
                                                onChange={(e) => setPassword(e.target.value)}
                                                className="w-full pl-10 pr-4 py-3 bg-neutral-50 border border-neutral-200 rounded-xl focus:ring-2 focus:ring-primary/20 outline-none transition-all"
                                                placeholder="••••••••"
                                                required
                                            />
                                        </div>
                                    </div>

                                    {error && (
                                        <div className="flex items-center gap-2 p-3 bg-red-50 text-red-600 rounded-lg text-sm">
                                            <AlertCircle size={16} />
                                            <span>{error}</span>
                                        </div>
                                    )}

                                    {success && (
                                        <div className="flex items-center gap-2 p-3 bg-green-50 text-green-600 rounded-lg text-sm">
                                            <CheckCircle2 size={16} />
                                            <span>{success}</span>
                                        </div>
                                    )}

                                    <button
                                        type="submit"
                                        disabled={loading}
                                        className="w-full bg-primary text-white py-4 rounded-xl heading-4 shadow-lg shadow-primary/20 hover:scale-[1.02] active:scale-95 transition-all disabled:opacity-50 flex items-center justify-center gap-2"
                                    >
                                        {loading ? <Loader2 className="animate-spin" /> : "Sign In"}
                                    </button>
                                </form>
                            </motion.div>
                        ) : (
                            <motion.div
                                key="reset"
                                initial={{ x: 20, opacity: 0 }}
                                animate={{ x: 0, opacity: 1 }}
                                exit={{ x: -20, opacity: 0 }}
                                className="space-y-6"
                            >
                                <button
                                    onClick={() => setView("login")}
                                    className="flex items-center gap-2 text-neutral-500 hover:text-primary transition-colors body-small font-medium"
                                >
                                    <ArrowLeft size={16} />
                                    Back to Login
                                </button>

                                <div className="text-center">
                                    <div className="inline-flex items-center justify-center w-16 h-16 bg-blue-100 text-blue-600 rounded-2xl mb-4">
                                        <ShieldCheck size={32} />
                                    </div>
                                    <h2 className="heading-3">Security Update</h2>
                                    <p className="body-small text-neutral-500">Verify identity with old password to update</p>
                                </div>

                                <form onSubmit={handleReset} className="space-y-4">
                                    <div>
                                        <label className="text-sm font-semibold mb-1 block">Username or Email</label>
                                        <input
                                            type="text"
                                            value={resetInput}
                                            onChange={(e) => setResetInput(e.target.value)}
                                            className="w-full px-4 py-3 bg-neutral-50 border border-neutral-200 rounded-xl focus:ring-2 focus:ring-primary/20 outline-none"
                                            placeholder="Enter your username or email"
                                            required
                                        />
                                    </div>

                                    <div>
                                        <label className="text-sm font-semibold mb-1 block">Old Password</label>
                                        <input
                                            type="password"
                                            value={oldPassword}
                                            onChange={(e) => setOldPassword(e.target.value)}
                                            className="w-full px-4 py-3 bg-neutral-50 border border-neutral-200 rounded-xl focus:ring-2 focus:ring-primary/20 outline-none"
                                            placeholder="Enter current password"
                                            required
                                        />
                                    </div>

                                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                        <div>
                                            <label className="text-sm font-semibold mb-1 block">New Password</label>
                                            <input
                                                type="password"
                                                value={newPassword}
                                                onChange={(e) => setNewPassword(e.target.value)}
                                                className="w-full px-4 py-3 bg-neutral-50 border border-neutral-200 rounded-xl focus:ring-2 focus:ring-primary/20 outline-none"
                                                placeholder="New"
                                                required
                                            />
                                        </div>
                                        <div>
                                            <label className="text-sm font-semibold mb-1 block">Confirm</label>
                                            <input
                                                type="password"
                                                value={confirmPassword}
                                                onChange={(e) => setConfirmPassword(e.target.value)}
                                                className="w-full px-4 py-3 bg-neutral-50 border border-neutral-200 rounded-xl focus:ring-2 focus:ring-primary/20 outline-none"
                                                placeholder="Confirm"
                                                required
                                            />
                                        </div>
                                    </div>

                                    {error && (
                                        <div className="flex items-center gap-2 p-3 bg-red-50 text-red-600 rounded-lg text-sm">
                                            <AlertCircle size={16} />
                                            <span>{error}</span>
                                        </div>
                                    )}

                                    {success && (
                                        <div className="flex items-center gap-2 p-3 bg-green-50 text-green-600 rounded-lg text-sm">
                                            <CheckCircle2 size={16} />
                                            <span>{success}</span>
                                        </div>
                                    )}

                                    <button
                                        type="submit"
                                        disabled={loading}
                                        className="w-full bg-blue-600 text-white py-4 rounded-xl heading-4 shadow-lg shadow-blue-600/20 hover:scale-[1.02] active:scale-95 transition-all disabled:opacity-50 flex items-center justify-center gap-2"
                                    >
                                        {loading ? <Loader2 className="animate-spin" /> : "Update Password"}
                                    </button>
                                </form>
                            </motion.div>
                        )}
                    </AnimatePresence>
                </div>
            </motion.div>
        </div>
    );
}
