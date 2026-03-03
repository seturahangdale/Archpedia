'use client'

import { useEffect } from 'react'

export default function Error({
    error,
    reset,
}: {
    error: Error & { digest?: string }
    reset: () => void
}) {
    useEffect(() => {
        // Log the error to an error reporting service
        console.error(error)
    }, [error])

    return (
        <div className="flex flex-col items-center justify-center min-h-screen p-4 bg-slate-50 text-slate-900">
            <h2 className="text-2xl font-bold mb-4">Something went wrong in the Admin Panel!</h2>
            <p className="mb-4 text-slate-600 font-mono text-sm bg-slate-200 p-2 rounded max-w-lg overflow-auto">
                {error.message || 'Unknown Error'}
            </p>
            <button
                onClick={
                    // Attempt to recover by trying to re-render the segment
                    () => reset()
                }
                className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 transition"
            >
                Try again
            </button>
        </div>
    )
}
