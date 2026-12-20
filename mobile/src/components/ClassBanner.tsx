import { StyleSheet, View } from 'react-native';

import { Radius, Spacing } from '@/theme';
import { classTone } from '@/utils/classroom';

import { AppText } from './AppText';

export function ClassBanner({
  id,
  title,
  code,
  meta,
  flat,
}: {
  id: string;
  title: string;
  code?: string;
  meta?: string;
  flat?: boolean;
}) {
  return (
    <View style={[styles.banner, flat ? styles.flat : null, { backgroundColor: classTone(id) }]}>
      <AppText variant="heading2" style={styles.onBanner}>
        {title}
      </AppText>
      {code ? (
        <AppText variant="caption" style={styles.onBanner}>
          Class code {code}
        </AppText>
      ) : null}
      {meta ? (
        <AppText variant="bodySmall" style={styles.onBanner}>
          {meta}
        </AppText>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  banner: {
    minHeight: 112,
    borderRadius: Radius.lg,
    padding: Spacing.md,
    justifyContent: 'flex-end',
    gap: 4,
  },
  flat: { borderRadius: 0 },
  onBanner: { color: '#FFFFFF' },
});
