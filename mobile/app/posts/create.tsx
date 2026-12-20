import { useEffect, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';

import { AppButton } from '@/components/AppButton';
import { AppHeader } from '@/components/AppHeader';
import { AppInput } from '@/components/AppInput';
import { AppSegment } from '@/components/AppSegment';
import { AppText } from '@/components/AppText';
import { EmojiBar } from '@/components/EmojiBar';
import { PhotoTray } from '@/components/PhotoTray';
import { Screen } from '@/components/Screen';
import { createPost } from '@/services/api/campus';
import { ApiError } from '@/services/api/client';
import { pickImages, takePhoto, uploadImage, type LocalImage } from '@/services/uploads';
import { useAuthStore } from '@/store/auth';
import { Spacing } from '@/theme';

import { AppAvatar } from '@/components/AppAvatar';

const types = [
  { id: 'text', label: 'Post' },
  { id: 'question', label: 'Question' },
  { id: 'poll', label: 'Poll' },
  { id: 'resource', label: 'Resource' },
] as const;

export default function CreatePostScreen() {
  const params = useLocalSearchParams<{ type?: string }>();
  const name = useAuthStore((state) => state.user?.full_name ?? 'You');
  const [body, setBody] = useState('');
  const [postType, setPostType] = useState<(typeof types)[number]['id']>(
    params.type === 'question' || params.type === 'poll' || params.type === 'resource' ? params.type : 'text',
  );
  const [options, setOptions] = useState('Yes\nNo');
  const [images, setImages] = useState<LocalImage[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [progress, setProgress] = useState<string | null>(null);

  useEffect(() => {
    if (params.type === 'photo') {
      addPhotos().catch(() => undefined);
    }
  }, [params.type]);

  async function addPhotos() {
    setError(null);
    try {
      const next = await pickImages(4 - images.length);
      setImages((current) => [...current, ...next].slice(0, 4));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not open photos.');
    }
  }

  async function capturePhoto() {
    setError(null);
    try {
      const next = await takePhoto();
      if (next) setImages((current) => [...current, next].slice(0, 4));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not open the camera.');
    }
  }

  async function submit() {
    if (!body.trim() && images.length === 0) {
      setError('Write something or attach a photo before posting.');
      return;
    }
    setSaving(true);
    setError(null);
    try {
      const mediaUrls: string[] = [];
      for (const [index, image] of images.entries()) {
        setProgress(`Uploading photo ${index + 1} of ${images.length}`);
        mediaUrls.push(await uploadImage(image));
      }
      setProgress(null);
      const post = await createPost({
        body: body.trim(),
        post_type: images.length > 0 && postType === 'text' ? 'image' : postType,
        media_urls: mediaUrls,
        poll_question: postType === 'poll' ? body.trim() : undefined,
        poll_options: postType === 'poll' ? options.split('\n').map((item) => item.trim()).filter(Boolean) : [],
      });
      router.replace(`/posts/${post.id}`);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : err instanceof Error ? err.message : 'The post was not published.');
    } finally {
      setSaving(false);
      setProgress(null);
    }
  }

  return (
    <>
      <AppHeader title="Create post" onBack={() => router.back()} />
      <Screen scroll>
        <View style={styles.form}>
          <View style={styles.author}>
            <AppAvatar name={name} size={42} />
            <View>
              <AppText weight="semibold">{name}</AppText>
              <AppText variant="caption" tone="muted">
                Campus
              </AppText>
            </View>
          </View>
          <AppSegment options={types} value={postType} onChange={setPostType} />
          <AppInput
            label={postType === 'poll' ? 'Poll question' : "What's happening on campus?"}
            value={body}
            onChangeText={setBody}
            multiline
          />
          <EmojiBar onPick={(emoji) => setBody((current) => `${current}${emoji}`)} />
          {postType === 'poll' ? <AppInput label="Poll options, one per line" value={options} onChangeText={setOptions} multiline /> : null}
          <PhotoTray images={images} onLibrary={addPhotos} onCamera={capturePhoto} onRemove={(uri) => setImages((current) => current.filter((item) => item.uri !== uri))} />
          {progress ? <AppText tone="secondary">{progress}</AppText> : null}
          {error ? (
            <View style={styles.retry}>
              <AppText tone="danger">{error}</AppText>
              <AppButton label="Retry" variant="secondary" onPress={submit} />
            </View>
          ) : null}
          <AppButton label="Publish" loading={saving} onPress={submit} />
          <AppText variant="caption" tone="muted">
            A post appears in the feed only after the server confirms it.
          </AppText>
        </View>
      </Screen>
    </>
  );
}

const styles = StyleSheet.create({
  form: { gap: Spacing.md },
  author: { flexDirection: 'row', alignItems: 'center', gap: Spacing.sm },
  retry: { gap: Spacing.sm },
});
