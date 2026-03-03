import { NextRequest, NextResponse } from 'next/server';
import { getProjectFolder, uploadToDrive } from '@/lib/drive-service';

export async function POST(req: NextRequest) {
    try {
        const formData = await req.formData();

        const category = formData.get('category') as string;
        const projectName = formData.get('projectName') as string;

        if (!category || !projectName) {
            return NextResponse.json({ error: 'Category and Project Name are required' }, { status: 400 });
        }

        const mainFolderId = process.env.GOOGLE_DRIVE_PARENT_FOLDER_ID;
        if (!mainFolderId) {
            return NextResponse.json({ error: 'GOOGLE_DRIVE_PARENT_FOLDER_ID not configured' }, { status: 500 });
        }

        // 1. Get/Create Folder Structure
        const folderId = await getProjectFolder(mainFolderId, category, projectName);

        const uploads: Record<string, any> = {};

        // 2. Iterate through all files in form data
        const entries = Array.from(formData.entries());

        for (const [key, value] of entries) {
            if (value instanceof File) {
                // For viewImages, it might be multiple files with the same key or different keys
                // We'll handle both single and array of files
                if (key === 'viewImages') {
                    if (!uploads.viewImages) uploads.viewImages = [];
                    const result = await uploadToDrive(value, folderId);
                    uploads.viewImages.push(result.webViewLink);
                } else {
                    const result = await uploadToDrive(value, folderId);
                    uploads[key] = result.webViewLink; // we'll return webViewLink as requested
                }
            }
        }

        return NextResponse.json({ success: true, data: uploads });

    } catch (error: any) {
        console.error('Upload API Error:', error);
        return NextResponse.json({ error: error.message || 'Internal Server Error' }, { status: 500 });
    }
}
