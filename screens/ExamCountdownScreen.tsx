import React, { useMemo } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useApp } from '../AppContext';

function daysUntil(dateValue: string) {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const target = new Date(dateValue);
  target.setHours(0, 0, 0, 0);
  return Math.ceil((target.getTime() - today.getTime()) / 86400000);
}

function urgencyColor(days: number) {
  if (days < 0) return '#64748B';
  if (days <= 2) return '#EF4444';
  if (days <= 7) return '#F59E0B';
  return '#10B981';
}

export default function ExamCountdownScreen() {
  const { theme, examSchedules } = useApp();

  const sortedExams = useMemo(
    () => [...examSchedules].sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime()),
    [examSchedules],
  );
  const upcoming = sortedExams.filter(exam => daysUntil(exam.date) >= 0);
  const nextExam = upcoming[0];

  return (
    <ScrollView style={[styles.container, { backgroundColor: theme.background }]} contentContainerStyle={styles.content}>
      <View style={[styles.hero, { backgroundColor: theme.surface }]}>
        <View style={[styles.heroIcon, { backgroundColor: '#EF444420' }]}>
          <Ionicons name="hourglass-outline" size={30} color="#EF4444" />
        </View>
        <View style={{ flex: 1 }}>
          <Text style={[styles.kicker, { color: '#EF4444' }]}>Exam Countdown</Text>
          <Text style={[styles.title, { color: theme.text }]}>
            {nextExam ? `${daysUntil(nextExam.date)} day${daysUntil(nextExam.date) === 1 ? '' : 's'}` : 'No exams'}
          </Text>
          <Text style={[styles.subtitle, { color: theme.textSecondary }]} numberOfLines={1}>
            {nextExam ? nextExam.title : 'Upcoming exams will appear here'}
          </Text>
        </View>
      </View>

      {sortedExams.length === 0 ? (
        <View style={[styles.emptyCard, { backgroundColor: theme.surface }]}>
          <Ionicons name="school-outline" size={44} color={theme.textSecondary} />
          <Text style={[styles.emptyTitle, { color: theme.text }]}>No exam schedule</Text>
          <Text style={[styles.emptyText, { color: theme.textSecondary }]}>Add exam dates to track countdowns here.</Text>
        </View>
      ) : (
        sortedExams.map(exam => {
          const days = daysUntil(exam.date);
          const color = urgencyColor(days);
          const label = days < 0 ? 'Done' : days === 0 ? 'Today' : `${days}d`;
          return (
            <View key={exam.id} style={[styles.examCard, { backgroundColor: theme.surface, borderLeftColor: color }]}>
              <View style={[styles.countBadge, { backgroundColor: `${color}18` }]}>
                <Text style={[styles.countText, { color }]}>{label}</Text>
              </View>
              <View style={{ flex: 1 }}>
                <Text style={[styles.examTitle, { color: theme.text }]} numberOfLines={2}>{exam.title}</Text>
                <Text style={[styles.examSubject, { color: theme.textSecondary }]} numberOfLines={1}>
                  {exam.subjectCode} - {exam.subjectName}
                </Text>
                <View style={styles.examMetaRow}>
                  <Ionicons name="calendar-outline" size={13} color={theme.textSecondary} />
                  <Text style={[styles.examMeta, { color: theme.textSecondary }]}>
                    {new Date(exam.date).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}
                  </Text>
                </View>
                {!!exam.room && (
                  <View style={styles.examMetaRow}>
                    <Ionicons name="location-outline" size={13} color={theme.textSecondary} />
                    <Text style={[styles.examMeta, { color: theme.textSecondary }]}>{exam.room}</Text>
                  </View>
                )}
                {!!exam.notes && <Text style={[styles.examNotes, { color: theme.textSecondary }]} numberOfLines={2}>{exam.notes}</Text>}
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
  hero: { borderRadius: 20, padding: 16, flexDirection: 'row', gap: 14, alignItems: 'center', elevation: 2 },
  heroIcon: { width: 58, height: 58, borderRadius: 18, alignItems: 'center', justifyContent: 'center' },
  kicker: { fontSize: 11, fontWeight: '900', textTransform: 'uppercase' },
  title: { fontSize: 26, fontWeight: '900', marginTop: 2 },
  subtitle: { fontSize: 12, fontWeight: '700', marginTop: 4 },
  emptyCard: { alignItems: 'center', padding: 34, gap: 9, borderRadius: 18, marginTop: 12 },
  emptyTitle: { fontSize: 17, fontWeight: '900' },
  emptyText: { fontSize: 12, fontWeight: '600', textAlign: 'center' },
  examCard: { flexDirection: 'row', gap: 12, borderRadius: 18, borderLeftWidth: 4, padding: 14, marginTop: 10, elevation: 1 },
  countBadge: { width: 58, height: 58, borderRadius: 18, alignItems: 'center', justifyContent: 'center' },
  countText: { fontSize: 17, fontWeight: '900' },
  examTitle: { fontSize: 16, fontWeight: '900', lineHeight: 21 },
  examSubject: { fontSize: 12, fontWeight: '700', marginTop: 4 },
  examMetaRow: { flexDirection: 'row', alignItems: 'center', gap: 5, marginTop: 7 },
  examMeta: { fontSize: 11, fontWeight: '700' },
  examNotes: { fontSize: 12, lineHeight: 17, marginTop: 8 },
});
