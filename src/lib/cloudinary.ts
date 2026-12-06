import { v2 as cloudinary } from 'cloudinary';

export interface GalleryPhoto {
  id: string;
  publicId: string;
  album: string;
  albumSlug: string;
  folderPath: string;
  thumbUrl: string;
  fullUrl: string;
  downloadUrl: string;
  width: number;
  height: number;
  alt: string;
  caption?: string;
  createdAt: string;
}

export interface GalleryAlbum {
  slug: string;
  title: string;
  categoryLabel: string;
  meta: string;
  description: string;
  folderPath: string;
  coverUrl: string;
  coverAlt: string;
  photoCount: number;
  photos: GalleryPhoto[];
}

export interface GalleryData {
  configured: boolean;
  cloudName: string;
  rootFolder: string;
  uploadPreset: string;
  albums: string[];
  albumCards: GalleryAlbum[];
  photos: GalleryPhoto[];
  error?: string;
}

interface CloudinarySearchResource {
  asset_id?: string;
  public_id: string;
  asset_folder?: string;
  folder?: string;
  width?: number;
  height?: number;
  created_at?: string;
  context?: {
    alt?: string;
    caption?: string;
    custom?: {
      alt?: string;
      caption?: string;
    };
  };
}

function getEnv(key: string): string {
  const metaEnv = (import.meta.env ?? {}) as Record<string, string | undefined>;
  const procEnv = typeof process !== 'undefined' ? process.env : {};
  return (metaEnv[key] ?? procEnv[key] ?? '').trim();
}

const EVENT_LABELS: Record<string, string> = {
  pascuaj: 'Pascua Joven',
};

function formatSegment(segment: string): string {
  const key = segment.toLowerCase();
  if (EVENT_LABELS[key]) return EVENT_LABELS[key];
  return segment;
}

function extractAlbumName(resource: CloudinarySearchResource, rootFolder: string): string {
  const normalizedRoot = rootFolder.replace(/^\/+|\/+$/g, '');
  const folderPath = (resource.asset_folder || resource.folder || '').replace(/^\/+|\/+$/g, '');

  let relativeParts: string[] = [];
  if (folderPath.startsWith(`${normalizedRoot}/`)) {
    relativeParts = folderPath.slice(normalizedRoot.length + 1).split('/').filter(Boolean);
  } else if (resource.public_id.startsWith(`${normalizedRoot}/`)) {
    const parts = resource.public_id.slice(normalizedRoot.length + 1).split('/').filter(Boolean);
    relativeParts = parts.slice(0, -1);
  }

  if (relativeParts.length === 0) return 'General';
  if (relativeParts.length === 1) return formatSegment(relativeParts[0]);
  return `${formatSegment(relativeParts[0])} · ${formatSegment(relativeParts[1])}`;
}

function slugifyAlbum(name: string): string {
  return name
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

function getAlbumMeta(albumTitle: string, rootFolder: string, sampleFolderPath: string) {
  const parts = albumTitle.split(' · ').map((s) => s.trim());
  const categoryLabel = parts.length > 1 ? parts[0] : 'Eventos PJP';
  const meta = parts.length > 1 ? parts.slice(1).join(' · ') : 'Archivo PJP';
  const description =
    parts.length > 1
      ? `Postales y recuerdos de ${parts[0]} (${parts.slice(1).join(' · ')}) en la Parroquia San José Obrero.`
      : `Recuerdos y momentos compartidos en ${albumTitle} de la PJP San José Obrero.`;

  return {
    categoryLabel,
    meta,
    description,
    folderPath: sampleFolderPath || rootFolder,
  };
}

function formatFallbackAlt(publicId: string, album: string): string {
  const filename = publicId.split('/').pop() || 'Foto';
  const cleanName = filename.replace(/[_-]+/g, ' ').trim();
  return album !== 'General'
    ? `Pascua Joven ${album} — ${cleanName}`
    : `Galería PJP — ${cleanName}`;
}

/**
 * Obtiene las fotos de la galería desde Cloudinary filtradas por la carpeta configurada.
 * Se ejecuta en build/servidor para mantener API_KEY y API_SECRET fuera del navegador.
 */
export async function getGalleryData(): Promise<GalleryData> {
  const cloudName = getEnv('CLOUDINARY_CLOUD_NAME') || 'dun9vcccn';
  const apiKey = getEnv('CLOUDINARY_API_KEY');
  const apiSecret = getEnv('CLOUDINARY_API_SECRET');
  const rootFolder = (getEnv('CLOUDINARY_FOLDER') || 'PJP').replace(/^\/+|\/+$/g, '');
  const uploadPreset = getEnv('PUBLIC_CLOUDINARY_UPLOAD_PRESET') || getEnv('CLOUDINARY_UPLOAD_PRESET');

  if (!apiKey || !apiSecret) {
    return {
      configured: false,
      cloudName,
      rootFolder,
      uploadPreset,
      albums: [],
      albumCards: [],
      photos: [],
    };
  }

  cloudinary.config({
    cloud_name: cloudName,
    api_key: apiKey,
    api_secret: apiSecret,
    secure: true,
  });

  try {
    const expression = `resource_type:image AND (asset_folder:"${rootFolder}/*" OR asset_folder:"${rootFolder}" OR folder:"${rootFolder}/*" OR folder:"${rootFolder}")`;

    const resources: CloudinarySearchResource[] = [];
    let nextCursor: string | undefined;

    do {
      const searchQuery = cloudinary.search
        .expression(expression)
        .with_field('context')
        .sort_by('created_at', 'desc')
        .max_results(500);

      if (nextCursor) {
        searchQuery.next_cursor(nextCursor);
      }

      const result = await searchQuery.execute();
      if (Array.isArray(result?.resources)) {
        resources.push(...(result.resources as CloudinarySearchResource[]));
      }
      nextCursor = result?.next_cursor;
    } while (nextCursor);

    const photos: GalleryPhoto[] = resources.map((item) => {
      const album = extractAlbumName(item, rootFolder);
      const albumSlug = slugifyAlbum(album) || 'general';
      const folderPath = (item.asset_folder || item.folder || rootFolder).replace(/^\/+|\/+$/g, '');
      const customContext = item.context?.custom ?? item.context;

      const thumbUrl = cloudinary.url(item.public_id, {
        secure: true,
        fetch_format: 'auto',
        quality: 'auto',
        width: 800,
        crop: 'limit',
      });

      const fullUrl = cloudinary.url(item.public_id, {
        secure: true,
        fetch_format: 'auto',
        quality: 'auto',
        width: 1600,
        crop: 'limit',
      });

      const downloadUrl = cloudinary.url(item.public_id, {
        secure: true,
        flags: 'attachment',
      });

      return {
        id: item.asset_id || item.public_id,
        publicId: item.public_id,
        album,
        albumSlug,
        folderPath,
        thumbUrl,
        fullUrl,
        downloadUrl,
        width: item.width || 1200,
        height: item.height || 800,
        alt: customContext?.alt || formatFallbackAlt(item.public_id, album),
        caption: customContext?.caption,
        createdAt: item.created_at || '',
      };
    });

    const albumOrder = [
      'Pascua Joven · Jueves',
      'Pascua Joven · Viernes',
      'Pascua Joven · Sábado',
      'Pascua Joven · Domingo',
      'Jueves',
      'Viernes',
      'Sábado',
      'Domingo',
    ];
    const albums = Array.from(new Set(photos.map((p) => p.album))).sort((a, b) => {
      const idxA = albumOrder.indexOf(a);
      const idxB = albumOrder.indexOf(b);
      if (idxA !== -1 && idxB !== -1) return idxA - idxB;
      if (idxA !== -1) return -1;
      if (idxB !== -1) return 1;
      return a.localeCompare(b, 'es');
    });

    const albumCards: GalleryAlbum[] = albums.map((albumTitle) => {
      const albumPhotos = photos.filter((p) => p.album === albumTitle);
      const firstPhoto = albumPhotos[0];
      const { categoryLabel, meta, description, folderPath } = getAlbumMeta(
        albumTitle,
        rootFolder,
        firstPhoto?.folderPath || rootFolder
      );

      return {
        slug: firstPhoto?.albumSlug || slugifyAlbum(albumTitle),
        title: albumTitle,
        categoryLabel,
        meta,
        description,
        folderPath,
        coverUrl: firstPhoto?.thumbUrl || '',
        coverAlt: firstPhoto?.alt || albumTitle,
        photoCount: albumPhotos.length,
        photos: albumPhotos,
      };
    });

    return {
      configured: true,
      cloudName,
      rootFolder,
      uploadPreset,
      albums,
      albumCards,
      photos,
    };
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Error consultando Cloudinary';
    return {
      configured: true,
      cloudName,
      rootFolder,
      uploadPreset,
      albums: [],
      albumCards: [],
      photos: [],
      error: message,
    };
  }
}
