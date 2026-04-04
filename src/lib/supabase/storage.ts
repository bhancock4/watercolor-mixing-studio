import { supabase } from './client';

const BUCKET = 'paintings';

export async function uploadPaintingImage(userId: string, file: File): Promise<string | null> {
  if (!supabase) return null;
  const ext = file.name.split('.').pop() ?? 'jpg';
  const path = `${userId}/${Date.now()}.${ext}`;
  const { error } = await supabase.storage.from(BUCKET).upload(path, file, {
    contentType: file.type,
    upsert: false,
  });
  if (error) {
    console.error('Upload failed:', error.message);
    return null;
  }
  return path;
}

export async function getPaintingImageUrl(path: string): Promise<string | null> {
  if (!supabase) return null;
  const { data, error } = await supabase.storage.from(BUCKET).createSignedUrl(path, 3600);
  if (error || !data?.signedUrl) return null;
  return data.signedUrl;
}

export async function deletePaintingImage(path: string) {
  if (!supabase) return;
  await supabase.storage.from(BUCKET).remove([path]);
}
