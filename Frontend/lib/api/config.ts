/**
 * API Configuration
 */

export const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5084/api';
export const BASE_URL = process.env.NEXT_PUBLIC_BASE_URL || 'http://localhost:5084';

const S3_BUCKET_URL = 'https://indas-analytics-prod.s3.ap-south-1.amazonaws.com';

/**
 * Resolves an image URL from the backend or S3.
 * Handles:
 * 1. Full URLs (legacy/external/Google Drive)
 * 2. S3 paths (start with 'IndianArchpedia/')
 * 3. Relative paths from the local backend
 */
export function getImageUrl(path: string | null | undefined): string {
    if (!path) return 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?w=400&h=300&fit=crop';

    // Support Google Drive Links
    if (path.includes('drive.google.com')) {
        const fileId = path.match(/\/d\/([^\/]+)/)?.[1] || path.match(/id=([^\&]+)/)?.[1];
        if (fileId) {
            return `https://drive.google.com/uc?export=view&id=${fileId}`;
        }
    }

    // Support Full URLs (already complete)
    if (path.startsWith('http') || path.startsWith('data:') || path.startsWith('/_next')) {
        return path;
    }

    // Support S3 Paths (e.g. "IndianArchpedia/projects/...")
    if (path.startsWith('IndianArchpedia/')) {
        return `${S3_BUCKET_URL}/${path}`;
    }

    // Support Legacy Relative paths starting with /
    const cleanPath = path.startsWith('/') ? path : `/${path}`;
    return `${BASE_URL}${cleanPath}`;
}
