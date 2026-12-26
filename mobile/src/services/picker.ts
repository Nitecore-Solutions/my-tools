import * as ImagePicker from 'expo-image-picker';
import * as DocumentPicker from 'expo-document-picker';
import type { PickedFile } from '../types';

const ALL_IMAGE_TYPES = [
  'image/*',
  '.jpg', '.jpeg', '.png', '.webp', '.gif', '.avif', '.heic', '.heif',
  '.tif', '.tiff', '.bmp', '.ico', '.svg', '.jxl',
];

export async function pickImages(multiple = false): Promise<PickedFile[]> {
  const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
  if (!permission.granted) return [];
  const result = await ImagePicker.launchImageLibraryAsync({
    mediaTypes: ['images'],
    allowsMultipleSelection: multiple,
    quality: 0.9,
    selectionLimit: multiple ? 10 : 1,
  });
  if (result.canceled) return [];
  return result.assets.map((a) => ({
    uri: a.uri,
    name: a.fileName || `image-${Date.now()}.jpg`,
    type: a.mimeType || 'image/jpeg',
  }));
}

/** Fallback picker for formats the gallery may hide (BMP, ICO, TIFF, SVG, AVIF, HEIC…). */
export async function pickImageFiles(multiple = false): Promise<PickedFile[]> {
  const result = await DocumentPicker.getDocumentAsync({
    type: ALL_IMAGE_TYPES,
    multiple,
    copyToCacheDirectory: true,
  });
  if (result.canceled || !result.assets?.length) return [];
  return result.assets.map((a) => ({
    uri: a.uri,
    name: a.name || `image-${Date.now()}.png`,
    type: a.mimeType || 'application/octet-stream',
  }));
}

export async function pickAnyImage(multiple = false): Promise<PickedFile[]> {
  const gallery = await pickImages(multiple);
  if (gallery.length) return gallery;
  return pickImageFiles(multiple);
}

export async function pickPdf(): Promise<PickedFile | null> {
  const result = await DocumentPicker.getDocumentAsync({ type: ['application/pdf'], multiple: false, copyToCacheDirectory: true });
  if (result.canceled || !result.assets?.length) return null;
  const a = result.assets[0];
  return { uri: a.uri, name: a.name || 'document.pdf', type: a.mimeType || 'application/pdf' };
}
