import type { Adapter, File, GeneratedAdapter } from '@payloadcms/plugin-cloud-storage/types';
import { v2 as cloudinary } from 'cloudinary';

type CloudinaryAdapterArgs = {
  apiKey: string;
  apiSecret: string;
  cloudName: string;
  folder?: string;
};

function getFilenameStem(filename: string): string {
  return filename.replace(/\.[^.]+$/, '');
}

function getPublicId(filename: string, folder?: string): string {
  const stem = getFilenameStem(filename);
  return folder ? `${folder}/${stem}` : stem;
}

function getResourceType(mimeType: string): 'image' | 'video' | 'raw' {
  if (mimeType.startsWith('image/')) return 'image';
  if (mimeType.startsWith('video/')) return 'video';
  return 'raw';
}

function uploadToCloudinary(file: File, folder?: string): Promise<{ url: string }> {
  return new Promise((resolve, reject) => {
    const publicId = getPublicId(file.filename, folder);
    const resourceType = getResourceType(file.mimeType);

    const stream = cloudinary.uploader.upload_stream(
      {
        overwrite: true,
        public_id: publicId,
        resource_type: resourceType,
      },
      (error, result) => {
        if (error ?? !result) {
          reject(error ?? new Error('Cloudinary upload failed'));
          return;
        }
        resolve({ url: result.secure_url });
      },
    );

    stream.end(file.buffer);
  });
}

export function cloudinaryAdapter(args: CloudinaryAdapterArgs): Adapter {
  cloudinary.config({
    api_key: args.apiKey,
    api_secret: args.apiSecret,
    cloud_name: args.cloudName,
    secure: true,
  });

  return ({ prefix }): GeneratedAdapter => {
    const folder = args.folder ?? prefix;

    return {
      name: 'cloudinary',

      async handleUpload({ file }) {
        return uploadToCloudinary(file, folder);
      },

      async handleDelete({ doc, filename }) {
        const publicId = getPublicId(filename, folder);
        const resourceType = getResourceType(doc.mimeType ?? 'image/png');
        await cloudinary.uploader.destroy(publicId, { resource_type: resourceType });
      },

      generateURL({ filename }) {
        const publicId = getPublicId(filename, folder);
        return `https://res.cloudinary.com/${args.cloudName}/image/upload/${publicId}`;
      },

      staticHandler: () => new Response('Not found', { status: 404 }),
    };
  };
}
