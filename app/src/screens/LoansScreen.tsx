import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useFocusEffect } from '@react-navigation/native';
import { listLoans } from '../domain/loanList';
import type { RootStackParamList } from '../types/nav';
import { useApp } from '../ui/AppContext';
import { EmptyState, Header, Screen } from '../ui/components';
import { LoanRow, OutstandingLoanSections } from '../ui/LoanList';
import { colors } from '../ui/theme';

type Props = NativeStackScreenProps<RootStackParamList, 'Loans'>;

export function LoansScreen({ route, navigation }: Props) {
  const { state, refresh } = useApp();
  const tab = route.params?.initialTab ?? 'active';

  useFocusEffect(
    React.useCallback(() => {
      void refresh().catch(() => undefined);
    }, [refresh]),
  );

  if (!state) return null;
  const lists = listLoans(state);
  const openLoan = (loanId: string) => navigation.navigate('LoanDetail', { loanId });

  return (
    <Screen>
      <Header title="Loans" onBack={() => navigation.goBack()} action={<Pressable accessibilityRole="button" onPress={() => navigation.navigate('ScanLoan')} style={styles.scanButton}><Text style={styles.scanText}>Scan QR</Text></Pressable>} />
      <View style={styles.tabs}>
        <Pressable accessibilityRole="tab" accessibilityState={{ selected: tab === 'active' }} onPress={() => navigation.setParams({ initialTab: 'active' })} style={[styles.tab, tab === 'active' && styles.tabActive]}>
          <Text style={[styles.tabText, tab === 'active' && styles.tabTextActive]}>Outstanding ({lists.lent.length + lists.borrowed.length})</Text>
        </Pressable>
        <Pressable accessibilityRole="tab" accessibilityState={{ selected: tab === 'history' }} onPress={() => navigation.setParams({ initialTab: 'history' })} style={[styles.tab, tab === 'history' && styles.tabActive]}>
          <Text style={[styles.tabText, tab === 'history' && styles.tabTextActive]}>History ({lists.history.length})</Text>
        </Pressable>
      </View>
      {tab === 'active' ? (
        <OutstandingLoanSections lists={lists} onOpen={openLoan} onRecord={(mode) => navigation.navigate('StartLoan', { mode })} />
      ) : lists.history.length ? (
        lists.history.map((row) => <LoanRow key={row.loan.id} row={row} onOpen={openLoan} />)
      ) : (
        <EmptyState title="No completed loans yet" body="Returned loans will appear here." />
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  scanButton: { backgroundColor: colors.surface, borderColor: colors.line, borderRadius: 11, borderWidth: 1, justifyContent: 'center', minHeight: 44, paddingHorizontal: 11 },
  scanText: { color: colors.primary, fontSize: 14, fontWeight: '800' },
  tabs: { backgroundColor: colors.surface, borderRadius: 12, flexDirection: 'row', marginBottom: 14, padding: 3 },
  tab: { alignItems: 'center', justifyContent: 'center', borderRadius: 10, flex: 1, minHeight: 44, paddingHorizontal: 6, paddingVertical: 8 },
  tabActive: { backgroundColor: colors.surfaceRaised },
  tabText: { color: colors.muted, fontSize: 13, fontWeight: '700' },
  tabTextActive: { color: colors.ink },
});
