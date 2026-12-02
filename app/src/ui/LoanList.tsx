import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { dueLabel } from '../domain/dates';
import type { LoanListEntry } from '../domain/loanList';
import { colors, common } from './theme';

const sections = [
  { key: 'lent', title: 'I lent', mode: 'lend', action: 'Lend a tool', empty: 'Nothing lent out right now.' },
  { key: 'borrowed', title: 'I borrowed', mode: 'borrow', action: 'Borrow a tool', empty: 'Nothing borrowed right now.' },
] as const;

export function OutstandingLoanSections({ lists, limit, onOpen, onRecord }: {
  lists: { lent: LoanListEntry[]; borrowed: LoanListEntry[] };
  limit?: number;
  onOpen: (loanId: string) => void;
  onRecord: (mode: 'lend' | 'borrow') => void;
}) {
  return sections.map(({ key, title, mode, action, empty }) => {
    const rows = lists[key];
    return (
      <View key={key} style={styles.section}>
        <View style={styles.sectionHeader}>
          <Text accessibilityRole="header" style={styles.sectionTitle}>{title} ({rows.length})</Text>
          <Pressable accessibilityRole="button" onPress={() => onRecord(mode)} style={styles.record}>
            <Text style={styles.action}>{action}</Text>
          </Pressable>
        </View>
        {rows.length === 0 ? <Text style={styles.empty}>{empty}</Text> : rows.slice(0, limit).map((row) => (
          <LoanRow key={row.loan.id} row={row} onOpen={onOpen} />
        ))}
      </View>
    );
  });
}

export function LoanRow({ row, onOpen }: { row: LoanListEntry; onOpen: (loanId: string) => void }) {
  const { loan, toolName, counterpartName, lent } = row;
  const { returnedOn, dueOn } = loan;
  const status = returnedOn ? `Returned ${returnedOn}` : dueLabel(dueOn);
  const relativeDate = !returnedOn && dueOn && status !== `Due ${dueOn}`;
  const counterpart = returnedOn ? (lent ? 'Lent to' : 'Borrowed from') : (lent ? 'With' : 'From');
  return (
    <Pressable accessibilityRole="button" onPress={() => onOpen(loan.id)} style={({ pressed }) => [styles.row, pressed && styles.pressed]}>
      <View style={styles.names}>
        <Text style={common.rowTitle}>{toolName}</Text>
        <Text style={common.rowSub}>{counterpart} {counterpartName}</Text>
      </View>
      <View style={styles.dates}>
        <Text style={[styles.status, status === 'Overdue' && styles.overdue, returnedOn && styles.returned]}>{status}</Text>
        {relativeDate ? <Text style={styles.day}>{dueOn}</Text> : null}
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  section: { marginBottom: 12 },
  sectionHeader: { alignItems: 'center', flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', columnGap: 10 },
  sectionTitle: { color: colors.ink, fontSize: 19, fontWeight: '800', paddingVertical: 4 },
  record: { justifyContent: 'center', minHeight: 44 },
  action: { color: colors.primary, fontSize: 14, fontWeight: '800' },
  empty: { color: colors.muted, fontSize: 14, paddingBottom: 8 },
  row: { alignItems: 'center', backgroundColor: colors.surface, borderColor: colors.line, borderWidth: 1, borderRadius: 12, flexDirection: 'row', flexWrap: 'wrap', columnGap: 12, rowGap: 4, marginBottom: 5, minHeight: 58, paddingHorizontal: 12, paddingVertical: 8 },
  names: { flexBasis: 140, flexGrow: 1 },
  dates: { flexShrink: 1 },
  status: { color: colors.muted, fontSize: 13, fontWeight: '700' },
  overdue: { color: colors.danger },
  returned: { color: colors.ink },
  day: { color: colors.muted, fontSize: 12, marginTop: 2 },
  pressed: { opacity: 0.78 },
});
