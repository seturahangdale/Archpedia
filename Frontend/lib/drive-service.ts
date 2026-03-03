import { google } from 'googleapis';
import { Readable } from 'stream';

// You will need to place your service account credentials in a file named credentials.json in the project root
// Or better yet, use environment variables for security in production.
const KEY_PATH = './credentials.json';
const SCOPES = ['https://www.googleapis.com/auth/drive.file'];

const auth = new google.auth.GoogleAuth({
    keyFile: KEY_PATH,
    scopes: SCOPES,
});

const drive = google.drive({ version: 'v3', auth });

/**
 * Find or Create a folder by name under a parent folder
 */
async function findOrCreateFolder(name: string, parentId?: string): Promise<string> {
    const query = `name = '${name}' and mimeType = 'application/vnd.google-apps.folder' ${parentId ? `and '${parentId}' in parents` : ''
        } and trashed = false`;

    const response = await drive.files.list({
        q: query,
        fields: 'files(id, name)',
        spaces: 'drive',
    });

    if (response.data.files && response.data.files.length > 0) {
        return response.data.files[0].id!;
    }

    // Create if not found
    const fileMetadata = {
        name: name,
        mimeType: 'application/vnd.google-apps.folder',
        parents: parentId ? [parentId] : [],
    };

    const folder = await drive.files.create({
        requestBody: fileMetadata,
        fields: 'id',
    });

    return folder.data.id!;
}

/**
 * Upload a file to a specific folder
 */
export async function uploadToDrive(
    file: File,
    folderId: string
): Promise<{ id: string; webViewLink: string; webContentLink: string }> {
    // Convert File to Buffer then to Readable Stream for googleapis
    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);
    const stream = new Readable();
    stream.push(buffer);
    stream.push(null);

    const fileMetadata = {
        name: file.name,
        parents: [folderId],
    };

    const media = {
        mimeType: file.type,
        body: stream,
    };

    const response = await drive.files.create({
        requestBody: fileMetadata,
        media: media,
        fields: 'id, webViewLink, webContentLink',
    });

    const fileId = response.data.id!;

    // Set permissions to anyone with link can view
    await drive.permissions.create({
        fileId: fileId,
        requestBody: {
            role: 'reader',
            type: 'anyone',
        },
    });

    return {
        id: fileId,
        webViewLink: response.data.webViewLink!,
        webContentLink: response.data.webContentLink!,
    };
}

/**
 * Full logic: [Main-App-Folder-ID] -> [Category-Name] -> [Project-Name]
 */
export async function getProjectFolder(
    mainFolderId: string,
    category: string,
    projectName: string
): Promise<string> {
    const categoryFolderId = await findOrCreateFolder(category, mainFolderId);
    const projectFolderId = await findOrCreateFolder(projectName, categoryFolderId);
    return projectFolderId;
}
