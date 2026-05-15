import React, { useMemo } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useApp } from '../AppContext';
import { parseClockTime } from '../utils/time';

const TYPE_META = {
  f2f: { label: 'Face to face', color: '#2563EB', icon: 'people-outline' as const },
  synchronous: { label: 'Synchronous', color: '#06B6D4', icon: 'videocam-outline' as const },
  asynchronous: { label: 'Asynchronous', color: '#F59E0B', icon: 'cloud-done-outline' as const },
};

export default function SessionLogScreen() {
  const { theme, sessionLogs } = useApp();

  const sortedLogs = useMemo(
    () => [...sessionLogs].sort((a, b) => {
      const dateDiff = new Date(b.date).getTime() - new Date(a.date).getTime();
      if (dateDiff !== 0) return dateDiff;
      return parseClockTime(a.startTime) - parseClockTime(b.startTime);
    }),
    [sessionLogs],
  );

  const totalHours = sortedLogs.reduce((sum, log) => {
    const start = parseClockTime(log.startTime);
    const end = parseClockTime(log.endTime);
    return end > start ? sum + (end - start) / 60 : sum;
  }, 0);

  return (
    <ScrollView style={[styles.container, { backgroundColor: theme.background }]} contentContainerStyle={styles.content}>
      <View style={[styles.hero, { backgroundColor: theme.surface }]}>
        <View style={[styles.heroIcon, { backgroundColor: '#06B6D420' }]}>
          <Ionicons name="journal-outline" size={28} color="#06B6D4" />
        </View>
        <View style={{ flex: 1 }}>
          <Text style={[styles.kicker, { color: '#06B6D4' }]}>Session Logbook</Text>
          <Text style={[styles.title, { color: theme.text }]}>Class history</Text>
          <Text style={[styles.subtitle, { color: theme.textSecondary }]}>
            {sortedLogs.length} entries - {totalHours.toFixed(1)} tracked hours
          </Text>
        </View>
      </View>

      <View style={styles.statRow}>
        {[
          { label: 'F2F', value: sortedLogs.filter(log => log.type === 'f2f').length, color: '#2563EB' },
          { label: 'Sync', value: sortedLogs.filter(log => log.type === 'synchronous').length, color: '#06B6D4' },
          { label: 'Async', value: sortedLogs.filter(log => log.type === 'asynchronous').length, color: '#F59E0B' },
        ].map(item => (
          <View key={item.label} style={[styles.statCard, { backgroundColor: `${item.color}12`, borderColor: `${item.color}25` }]}>
            <Text style={[styles.statValue, { color: item.color }]}>{item.value}</Text>
            <Text style={[styles.statLabel, { color: theme.textSecondary }]}>{item.label}</Text>
          </View>
        ))}
      </View>

      {sortedLogs.length === 0 ? (
        <View style={[styles.emptyCard, { backgroundColor: theme.surface }]}>
          <Ionicons name="clipboard-outline" size={42} color={theme.textSecondary} />
          <Text style={[styles.emptyTitle, { color: theme.text }]}>No sessions logged</Text>
          <Text style={[styles.emptyText, { color: theme.textSecondary }]}>Saved class sessions will appear here.</Text>
        </View>
      ) : (
        sortedLogs.map(log => {
          const meta = TYPE_META[log.type] ?? TYPE_META.f2f;
          return (
            <View key={log.id} style={[styles.logCard, { backgroundColor: theme.surface, borderLeftColor: meta.color }]}>
              <View style={[styles.logIcon, { backgroundColor: `${meta.color}18` }]}>
                <Ionicons name={meta.icon} size={20} color={meta.color} />
              </View>
              <View style={{ flex: 1 }}>
                <View style={styles.logTop}>
                  <Text style={[styles.subjectCode, { color: meta.color }]}>{log.subjectCode}</Text>
                  <Text style={[styles.logDate, { color: theme.textSecondary }]}>
                    {new Date(log.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                  </Text>
                </View>
                <Text style={[styles.logTitle, { color: theme.text }]} numberOfLines={1}>{log.topic || log.subjectName}</Text>
                <Text style={[styles.logMeta, { color: theme.textSecondary }]}>{log.startTime} - {log.endTime} - {meta.label}</Text>
                {!!log.remarks && (
                  <Text style={[styles.remarks, { color: theme.textSecondary }]} numberOfLines={2}>{log.remarks}</Text>
                )}
              </View>
            </View>
          );
        })
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: { padding: 14, paddingTop: 18, paddingBottom: 34 },
  hero: {
    borderRadius: 20,
    padding: 16,
    flexDirection: 'row',
    gap: 14,
    alignItems: 'center',
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
  },
  heroIcon: { width: 58, height: 58, borderRadius: 18, alignItems: 'center', justifyContent: 'center' },
  kicker: { fontSize: 11, fontWeight: '900', textTransform: 'uppercase' },
  title: { fontSize: 24, fontWeight: '900', marginTop: 2 },
  subtitle: { fontSize: 12, fontWeight: '700', marginTop: 4 },
  statRow: { flexDirection: 'row', gap: 9, marginTop: 12 },
  statCard: { flex: 1, borderWidth: 1, borderRadius: 16, padding: 13, alignItems: 'center' },
  statValue: { fontSize: 22, fontWeight: '900' },
  statLabel: { fontSize: 11, fontWeight: '800', marginTop: 2 },
  emptyCard: { alignItems: 'center', padding: 34, gap: 9, borderRadius: 18, marginTop: 14 },
  emptyTitle: { fontSize: 17, fontWeight: '900' },
  emptyText: { fontSize: 12, fontWeight: '600', textAlign: 'center' },
  logCard: {
    flexDirection: 'row',
    gap: 12,
    borderLeftWidth: 4,
    borderRadius: 16,
    padding: 13,
    marginTop: 10,
    elevation: 1,
  },
  logIcon: { width: 42, height: 42, borderRadius: 13, alignItems: 'center', justifyContent: 'center' },
  logTop: { flexDirection: 'row', justifyContent: 'space-between', gap: 10 },
  subjectCode: { fontSize: 11, fontWeight: '900' },
  logDate: { fontSize: 11, fontWeight: '700' },
  logTitle: { fontSize: 15, fontWeight: '900', marginTop: 4 },
  logMeta: { fontSize: 11, fontWeight: '700', marginTop: 3 },
  remarks: { fontSize: 12, lineHeight: 17, marginTop: 7 },
});
