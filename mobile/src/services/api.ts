import { Alert, Platform, Linking } from 'react-native';
import { File as ExpoFile, Paths } from 'expo-file-system';
import * as FileSystem from 'expo-file-system/legacy';
import { API_BASE } from '../constants/config';
import { FALLBACK_CATALOG } from '../data/catalog';
import type { Catalog, Extras, Output, PickedFile, RunResult } from '../types';

async function getJson<T>(path: string): Promise<T | null> {
  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 5000);
    const res = await fetch(`${API_BASE}${path}`, { signal: controller.signal });
    clearTimeout(timer);
    if (!res.ok) return null;
    return (await res.json()) as T;
  } catch {
    return null;
  }
}

export async function getCatalog(): Promise<Catalog> {
  const remote = await getJson<Catalog>('/api/tools');
  if (remote?.tools?.length) return remote;
  return {
    tools: FALLBACK_CATALOG.tools as unknown as Catalog['tools'],
    categories: FALLBACK_CATALOG.categories as unknown as Catalog['categories'],
    quickFilters: FALLBACK_CATALOG.quickFilters as unknown as Catalog['quickFilters'],
  };
}

export async function getExtras(): Promise<Extras> {
  const remote = await getJson<Extras>('/api/catalog/extras');
  if (remote) return remote;
  return {
    typingLessons: FALLBACK_CATALOG.typingLessons as unknown as Extras['typingLessons'],
    idCardTemplates: [...FALLBACK_CATALOG.idCardTemplates] as string[],
    bioDataTemplates: [...FALLBACK_CATALOG.bioDataTemplates] as string[],
    bannerIcons: [...FALLBACK_CATALOG.bannerIcons] as string[],
    resumeDesigns: FALLBACK_CATALOG.resumeDesigns as unknown as Extras['resumeDesigns'],
  };
}

/**
 * Expo SDK 56+ replaces global fetch with expo/fetch (WinterCG), whose FormData
 * encoder only accepts string | Blob | { bytes() }. The old React Native
 * `{ uri, name, type }` part throws "Unsupported FormDataPart implementation".
 * On native we copy the picked URI into cache and append an expo-file-system
 * File (which implements Blob) with the original filename; on web a browser
 * Blob is appended.
 */
async function appendFile(fd: FormData, key: string, file: PickedFile, tempFiles: ExpoFile[]) {
  if (Platform.OS === 'web') {
    const res = await fetch(file.uri);
    const blob = await res.blob();
    fd.append(key, blob, file.name);
    return;
  }
  const safe = `${Date.now()}-${Math.random().toString(36).slice(2)}-${file.name.replace(/[^a-zA-Z0-9._-]/g, '_')}`.slice(0, 120);
  const dest = new ExpoFile(Paths.cache, safe);
  await FileSystem.copyAsync({ from: file.uri, to: dest.uri });
  tempFiles.push(dest);
  fd.append(key, new ExpoFile(dest.uri), file.name);
}

export async function runTool(
  toolId: string,
  values: Record<string, string | boolean>,
  files: Record<string, PickedFile[]> = {},
): Promise<RunResult> {
  const fd = new FormData();
  for (const [k, v] of Object.entries(values)) if (v !== undefined && v !== null) fd.append(k, String(v));
  const tempFiles: ExpoFile[] = [];
  try {
    for (const [k, list] of Object.entries(files)) for (const f of list) await appendFile(fd, k, f, tempFiles);
    const res = await fetch(`${API_BASE}/api/tools/${toolId}`, { method: 'POST', body: fd });
    const json = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(json.error || `Request failed (${res.status})`);
    return json as RunResult;
  } finally {
    for (const f of tempFiles) { try { f.delete(); } catch { /* ignore cleanup errors */ } }
  }
}

/** Try to save a downloaded image directly to the device Gallery / Downloads.
 *  Expo Go builds vary in which native Media Library module they include, so
 *  both the legacy and new APIs are optional and wrapped in try/catch. */
async function saveImageToGallery(uri: string): Promise<boolean> {
  try {
    const Legacy = await import('expo-media-library/legacy');
    const perm = await Legacy.requestPermissionsAsync(false);
    if (perm.granted) {
      await Legacy.createAssetAsync(uri);
      return true;
    }
  } catch { /* legacy module unavailable in this Expo Go build */ }
  try {
    const ML = await import('expo-media-library');
    const perm = await ML.requestPermissionsAsync(false);
    if (perm.granted) {
      await ML.Asset.create(uri);
      return true;
    }
  } catch { /* next-gen module unavailable in this Expo Go build */ }
  return false;
}

/** Cloudinary serves every output with Content-Disposition: attachment when
 *  the fl_attachment flag is present, so Android's default download handler
 *  saves straight into the Downloads folder instead of opening a share sheet. */
function attachmentUrl(output: Output): string {
  if (output.url.includes('/image/upload/')) return output.url.replace('/image/upload/', '/image/upload/fl_attachment/');
  if (output.url.includes('/raw/upload/')) return output.url.replace('/raw/upload/', '/raw/upload/fl_attachment/');
  return output.url; // local /files/ URLs already send Content-Disposition: attachment
}

export async function downloadOutput(output: Output) {
  if (Platform.OS === 'web') {
    const a = document.createElement('a');
    a.href = attachmentUrl(output);
    a.download = output.name;
    a.target = '_blank';
    document.body.appendChild(a);
    a.click();
    a.remove();
    return;
  }
  try {
    const safeName = (output.name || 'output').replace(/[^a-zA-Z0-9._-]/g, '_');
    const isImage = /^image\//.test(output.mime) || /\.(png|jpe?g|webp|gif|avif|bmp|ico|tiff?|heic|heif)$/i.test(safeName);

    // In an EAS build, save images straight to the Gallery (no browser / share sheet).
    if (isImage) {
      try {
        const FileSystem = await import('expo-file-system/legacy');
        const dest = `${FileSystem.cacheDirectory}${Date.now()}-${safeName}`;
        const downloaded = await FileSystem.downloadAsync(output.url, dest);
        if (downloaded.status === 200 && await saveImageToGallery(downloaded.uri)) {
          Alert.alert('Saved', `${output.name} was saved to your gallery.`);
          return;
        }
      } catch { /* fall through to direct browser download */ }
    }

    // Direct download to Android Downloads via Content-Disposition: attachment.
    const url = attachmentUrl(output);
    try {
      await Linking.openURL(url);
      Alert.alert('Download started', `${output.name} is being saved to your Downloads folder.`);
      return;
    } catch {
      // Last resort only if no browser / download handler is available.
      const FileSystem = await import('expo-file-system/legacy');
      const Sharing = await import('expo-sharing');
      const dest = `${FileSystem.cacheDirectory}${Date.now()}-${safeName}`;
      const downloaded = await FileSystem.downloadAsync(url, dest);
      if (downloaded.status !== 200) throw new Error(`Could not download file (HTTP ${downloaded.status})`);
      if (await Sharing.isAvailableAsync()) {
        await Sharing.shareAsync(downloaded.uri, { mimeType: output.mime, dialogTitle: output.name });
      }
    }
  } catch (err: any) {
    Alert.alert('Download failed', err?.message || 'Could not save the file. Please try again.');
  }
}

export async function ping(): Promise<boolean> {
  return (await getJson<{ ok: boolean }>('/api/health'))?.ok === true;
}
