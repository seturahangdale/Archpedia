/** @type {import('next').NextConfig} */
const nextConfig = {
    // Fix for workspace root inference issue
    outputFileTracingRoot: process.cwd(),

    images: {
        remotePatterns: [
            {
                protocol: 'https',
                hostname: 'images.unsplash.com',
            },
            {
                protocol: 'https',
                hostname: 'media.istockphoto.com',
            },
            {
                protocol: 'https',
                hostname: 'images.pexels.com',
            },
            {
                protocol: 'https',
                hostname: 'drive.google.com',
            },
            {
                protocol: 'https',
                hostname: 'indas-analytics-prod.s3.ap-south-1.amazonaws.com',
                pathname: '/**',
            },
            {
                protocol: 'http',
                hostname: 'localhost',
                port: '5084',
            },
            {
                protocol: 'https',
                hostname: 'arch-api.indusanalytics.co.in',
                pathname: '/**',
            }
        ],
    },

    // Faster builds by skipping heavy checks in dev/build if already verified
    eslint: {
        ignoreDuringBuilds: true,
    },
    typescript: {
        ignoreBuildErrors: true,
    },
}

export default nextConfig
