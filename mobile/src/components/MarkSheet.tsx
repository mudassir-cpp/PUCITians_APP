import { ScrollView, StyleSheet, View } from 'react-native';

import { Radius, Spacing } from '@/theme';
import { useTheme } from '@/theme/ThemeProvider';
import type { ClassroomMarks } from '@/types/classroom';

import { AppEmptyState } from './AppEmptyState';
import { AppText } from './AppText';

function formatScore(value: number | null | undefined) {
  if (value == null) return '—';
  return Number.isInteger(value) ? String(value) : value.toFixed(1);
}

export function MarkSheet({ marks }: { marks: ClassroomMarks }) {
  const { colors } = useTheme();
  if (marks.columns.length === 0) {
    return <AppEmptyState title="No marks yet" body="Marks for this class have not been added." />;
  }

  if (marks.scope === 'own') {
    const scores = marks.rows[0]?.scores ?? {};
    const recorded = marks.columns.filter((column) => scores[column.id] != null);
    const earned = recorded.reduce((sum, column) => sum + Number(scores[column.id]), 0);
    const possible = recorded.reduce((sum, column) => sum + column.max_score, 0);
    return (
      <View style={styles.wrap}>
        <AppText tone="secondary">Only your marks are shown.</AppText>
        {marks.rows.length === 0 ? (
          <AppEmptyState title="No marks for your roll" body="Your roll number is not on this mark sheet." />
        ) : (
          <>
            <View style={[styles.total, { backgroundColor: colors.primarySoft }]}>
              <AppText variant="caption" tone="primary">
                Recorded total
              </AppText>
              <AppText variant="heading2" tone="primary">
                {formatScore(earned)} / {formatScore(possible)}
              </AppText>
            </View>
            {marks.columns.map((column) => (
              <View key={column.id} style={[styles.row, { backgroundColor: colors.surface, borderColor: colors.border }]}>
                <View style={styles.copy}>
                  <AppText weight="semibold">{column.name}</AppText>
                  <AppText variant="caption" tone="muted">
                    Out of {formatScore(column.max_score)}
                  </AppText>
                </View>
                <AppText variant="heading3">{formatScore(scores[column.id])}</AppText>
              </View>
            ))}
          </>
        )}
      </View>
    );
  }

  return (
    <ScrollView horizontal>
      <View>
        <View style={[styles.tableRow, { borderBottomColor: colors.border }]}>
          <AppText variant="caption" weight="semibold" style={styles.roll}>
            Roll
          </AppText>
          <AppText variant="caption" weight="semibold" style={styles.name}>
            Name
          </AppText>
          {marks.columns.map((column) => (
            <AppText key={column.id} variant="caption" weight="semibold" style={styles.cell}>
              {column.name}
            </AppText>
          ))}
        </View>
        {marks.rows.map((row) => (
          <View key={row.roll_number} style={[styles.tableRow, { borderBottomColor: colors.border }]}>
            <AppText variant="caption" style={styles.roll}>
              {row.roll_number}
            </AppText>
            <AppText variant="caption" style={styles.name}>
              {row.student_name}
            </AppText>
            {marks.columns.map((column) => (
              <AppText key={column.id} variant="caption" style={styles.cell}>
                {formatScore(row.scores?.[column.id])}
              </AppText>
            ))}
          </View>
        ))}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  wrap: { gap: Spacing.sm },
  total: { borderRadius: Radius.lg, padding: Spacing.md, gap: 2 },
  row: {
    borderWidth: StyleSheet.hairlineWidth,
    borderRadius: Radius.lg,
    padding: Spacing.md,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: Spacing.sm,
  },
  copy: { flex: 1, gap: 2 },
  tableRow: { flexDirection: 'row', alignItems: 'center', borderBottomWidth: StyleSheet.hairlineWidth, paddingVertical: Spacing.xs },
  roll: { width: 108 },
  name: { width: 160 },
  cell: { width: 72 },
});
