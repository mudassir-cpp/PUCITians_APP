import * as ImagePicker from 'expo-image-picker';
import { Platform } from 'react-native';

import { apiRequest } from '@/services/api/client';

const ALLOWED = new Set(['image/jpeg', 'image/jpg', 'image/png', 'image/webp']);

export type LocalImage = {
  uri: string;
  mimeType: string;
  byteSize: number;
};

function normalizeMime(mimeType: string | undefined): string {
  const value = (mimeType ?? 'image/jpeg').toLowerCase();
  if (value === 'image/jpg') return 'image/jpeg';
  return value;
}

const MAX_BYTES = 5_000_000;

async function assetToImage(asset: ImagePicker.ImagePickerAsset): Promise<LocalImage> {
  const blob = await (await fetch(asset.uri)).blob();
  const mimeType = normalizeMime(asset.mimeType || blob.type || 'image/jpeg');
  if (!ALLOWED.has(mimeType)) {
    throw new Error('Upload a JPEG, PNG, or WebP image.');
  }
  const byteSize = asset.fileSize || blob.size;
  if (byteSize <= 0 || byteSize > MAX_BYTES) {
    throw new Error('Each photo must be under 5 MB.');
  }
  return { uri: asset.uri, mimeType, byteSize };
}

export async function pickImages(limit = 4): Promise<LocalImage[]> {
  if (limit <= 0) return [];
  if (Platform.OS !== 'web') {
    const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permission.granted) {
      throw new Error('Photo access is required to attach images.');
    }
  }

  const result = await ImagePicker.launchImageLibraryAsync({
    mediaTypes: ['images'],
    allowsMultipleSelection: limit > 1,
    selectionLimit: limit,
    quality: 0.8,
  });
  if (result.canceled) return [];

  const images: LocalImage[] = [];
  for (const asset of result.assets.slice(0, limit)) {
    images.push(await assetToImage(asset));
  }
  return images;
}

export async function takePhoto(): Promise<LocalImage | null> {
  if (Platform.OS !== 'web') {
    const permission = await ImagePicker.requestCameraPermissionsAsync();
    if (!permission.granted) {
      throw new Error('Camera access is required to take a photo.');
    }
  }

  const result = await ImagePicker.launchCameraAsync({
    mediaTypes: ['images'],
    quality: 0.8,
  });
  if (result.canceled || !result.assets[0]) return null;
  return assetToImage(result.assets[0]);
}

export async function uploadImage(image: LocalImage, purpose = 'post'): Promise<string> {
  const authorized = await apiRequest<{ id: string; upload_url: string }>('/api/v1/uploads/authorize', {
    method: 'POST',
    body: JSON.stringify({
      content_type: image.mimeType,
      byte_size: image.byteSize,
      purpose,
    }),
  });

  const form = new FormData();
  if (Platform.OS === 'web') {
    const blob = await (await fetch(image.uri)).blob();
    form.append('file', blob, 'photo.jpg');
  } else {
    form.append('file', {
      uri: image.uri,
      name: 'photo.jpg',
      type: image.mimeType,
    } as unknown as Blob);
  }

  const stored = await apiRequest<{ url: string }>(authorized.upload_url, {
    method: 'POST',
    body: form,
  });
  return stored.url;
}
