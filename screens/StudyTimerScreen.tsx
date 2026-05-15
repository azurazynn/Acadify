import React, { useEffect, useMemo, useState } from 'react';
import { Alert, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useApp } from '../AppContext';

function formatSeconds(seconds: number) {
  const hrs = Math.floor(seconds / 3600);
  const mins = Math.floor((seconds % 3600) / 60);
  const secs = seconds % 60;
  return [hrs, mins, secs].map(part => String(part).padStart(2, '0')).join(':');
}

function formatMinutes(minutes: number) {
  if (minutes < 60) return `${minutes}m`;
  const hrs = Math.floor(minutes / 60);
  const mins = minutes % 60;
  return mins ? `${hrs}h ${mins}m` : `${hrs}h`;
}

export default function StudyTimerScreen() {
  const { theme, schedule, studySessions, setStudySessions } = useApp();
  const [seconds, setSeconds] = useState(0);
  const [running, setRunning] = useState(false);
  const [selectedSubjectId, setSelectedSubjectId] = useState<string | null>(schedule[0]?.id ?? null);
  const [startedAt, setStartedAt] = useState<string | null>(null);

  useEffect(() => {
    if (!running) return undefined;
    const timer = setInterval(() => setSeconds(value => value + 1), 1000);
    return () => clearInterval(timer);
  }, [running]);

  useEffect(() => {
    if (!selectedSubjectId && schedule[0]?.id) setSelectedSubjectId(schedule[0].id);
  }, [schedule, selectedSubjectId]);

  const selectedSubject = useMemo(
    () => schedule.find(item => item.id === selectedSubjectId) ?? schedule[0],
    [schedule, selectedSubjectId],
  );

  const totalMinutes = studySessions.reduce((sum, session) => sum + (session.durationMinutes || 0), 0);
  const recentSessions = [...studySessions].sort(
    (a, b) => new Date(b.startTime).getTime() - new Date(a.startTime).getTime(),
  );

  const startPause = () => {
    if (!running && !startedAt) setStartedAt(new Date().toISOString());
    setRunning(value => !value);
  };

  const reset = () => {
    setRunning(false);
    setSeconds(0);
    setStartedAt(null);
  };

  const saveSession = () => {
    if (seconds <= 0) {
      Alert.alert('No time yet', 'Start the timer before saving a study session.');
      return;
    }

    const durationMinutes = Math.max(1, Math.round(seconds / 60));
    const now = new Date().toISOString();
    const session = {
      id: `study-${Date.now()}`,
      subjectCode: selectedSubject?.subjectCode ?? 'GEN',
      subjectName: selectedSubject?.subject ?? 'General Study',
      startTime: startedAt ?? now,
      endTime: now,
      durationMinutes,
    };

    setStudySessions([session, ...studySessions]);
    reset();
  };

  return (
    <ScrollView style={[styles.container, { backgroundColor: theme.background }]} contentContainerStyle={styles.content}>
      <View style={[styles.hero, { backgroundColor: theme.surface }]}>
        <View>
          <Text style={[styles.kicker, { color: '#F59E0B' }]}>Study Timer</Text>
          <Text style={[styles.title, { color: theme.text }]}>Focus session</Text>
          <Text style={[styles.subtitle, { color: theme.textSecondary }]}>
            {formatMinutes(totalMinutes)} recorded across {studySessions.length} sessions
          </Text>
        </View>
        <View style={[styles.heroIcon, { backgroundColor: '#F59E0B20' }]}>
          <Ionicons name="timer-outline" size={28} color="#F59E0B" />
        </View>
      </View>

      <View style={[styles.timerCard, { backgroundColor: theme.surface }]}>
        <View style={[styles.timerRing, { borderColor: running ? '#10B981' : '#F59E0B' }]}>
          <Text style={[styles.timerText, { color: theme.text }]}>{formatSeconds(seconds)}</Text>
          <Text style={[styles.timerSub, { color: theme.textSecondary }]}>
            {selectedSubject?.subjectCode ?? 'General'}
          </Text>
        </View>

        <View style={styles.buttonRow}>
          <TouchableOpacity style={[styles.primaryButton, { backgroundColor: running ? '#EF4444' : '#10B981' }]} onPress={startPause} activeOpacity={0.82}>
            <Ionicons name={running ? 'pause-outline' : 'play-outline'} size={19} color="#fff" />
            <Text style={styles.primaryButtonText}>{running ? 'Pause' : 'Start'}</Text>
          </TouchableOpacity>
          <TouchableOpacity style={[styles.secondaryButton, { borderColor: theme.border }]} onPress={reset} activeOpacity={0.82}>
            <Ionicons name="refresh-outline" size={18} color={theme.textSecondary} />
            <Text style={[styles.secondaryButtonText, { color: theme.textSecondary }]}>Reset</Text>
          </TouchableOpacity>
          <TouchableOpacity style={[styles.secondaryButton, { borderColor: '#2563EB40' }]} onPress={saveSession} activeOpacity={0.82}>
            <Ionicons name="save-outline" size={18} color="#2563EB" />
            <Text style={[styles.secondaryButtonText, { color: '#2563EB' }]}>Save</Text>
          </TouchableOpacity>
        </View>
      </View>

      {schedule.length > 0 && (
        <View style={styles.subjectBlock}>
          <Text style={[styles.sectionLabel, { color: theme.textSecondary }]}>Subject</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.subjectChips}>
            {schedule.map(item => {
              const selected = item.id === selectedSubjectId;
              return (
                <TouchableOpacity
                  key={item.id}
                  style={[
                    styles.subjectChip,
                    { backgroundColor: selected ? '#F59E0B' : theme.surface, borderColor: selected ? '#F59E0B' : theme.border },
                  ]}
                  onPress={() => setSelectedSubjectId(item.id)}
                  activeOpacity={0.82}
                >
                  <Text style={[styles.subjectChipText, { color: selected ? '#fff' : theme.text }]}>{item.subjectCode}</Text>
                </TouchableOpacity>
              );
            })}
          </ScrollView>
        </View>
      )}

      <Text style={[styles.sectionLabel, { color: theme.textSecondary }]}>Recent sessions</Text>
      {recentSessions.length === 0 ? (
        <View style={[styles.emptyCard, { backgroundColor: theme.surface }]}>
          <Ionicons name="hourglass-outline" size={40} color={theme.textSecondary} />
          <Text style={[styles.emptyTitle, { color: theme.text }]}>No saved sessions</Text>
          <Text style={[styles.emptyText, { color: theme.textSecondary }]}>Saved focus sessions will appear here.</Text>
        </View>
      ) : (
        recentSessions.slice(0, 8).map(session => (
          <View key={session.id} style={[styles.sessionCard, { backgroundColor: theme.surface }]}>
            <View style={[styles.sessionIcon, { backgroundColor: '#F59E0B18' }]}>
              <Ionicons name="timer-outline" size={19} color="#F59E0B" />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={[styles.sessionTitle, { color: theme.text }]} numberOfLines={1}>{session.subjectName}</Text>
              <Text style={[styles.sessionMeta, { color: theme.textSecondary }]}>
                {new Date(session.startTime).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
              </Text>
            </View>
            <Text style={[styles.sessionDuration, { color: '#F59E0B' }]}>{formatMinutes(session.durationMinutes || 0)}</Text>
          </View>
        ))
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
    justifyContent: 'space-between',
    alignItems: 'center',
    elevation: 2,
  },
  kicker: { fontSize: 11, fontWeight: '900', textTransform: 'uppercase' },
  title: { fontSize: 24, fontWeight: '900', marginTop: 2 },
  subtitle: { fontSize: 12, fontWeight: '700', marginTop: 4 },
  heroIcon: { width: 56, height: 56, borderRadius: 18, alignItems: 'center', justifyContent: 'center' },
  timerCard: { borderRadius: 20, padding: 18, alignItems: 'center', marginTop: 12, elevation: 2 },
  timerRing: { width: 214, height: 214, borderRadius: 107, borderWidth: 10, alignItems: 'center', justifyContent: 'center' },
  timerText: { fontSize: 38, fontWeight: '900' },
  timerSub: { fontSize: 12, fontWeight: '800', marginTop: 5 },
  buttonRow: { flexDirection: 'row', gap: 9, marginTop: 18 },
  primaryButton: { flexDirection: 'row', alignItems: 'center', gap: 6, borderRadius: 15, paddingHorizontal: 18, paddingVertical: 12 },
  primaryButtonText: { color: '#fff', fontSize: 14, fontWeight: '900' },
  secondaryButton: { flexDirection: 'row', alignItems: 'center', gap: 6, borderWidth: 1, borderRadius: 15, paddingHorizontal: 14, paddingVertical: 12 },
  secondaryButtonText: { fontSize: 13, fontWeight: '900' },
  subjectBlock: { marginTop: 16 },
  sectionLabel: { fontSize: 11, fontWeight: '900', textTransform: 'uppercase', marginTop: 16, marginBottom: 9 },
  subjectChips: { gap: 8, paddingRight: 14 },
  subjectChip: { borderWidth: 1, borderRadius: 14, paddingHorizontal: 13, paddingVertical: 9 },
  subjectChipText: { fontSize: 12, fontWeight: '900' },
  emptyCard: { alignItems: 'center', padding: 34, gap: 9, borderRadius: 18 },
  emptyTitle: { fontSize: 17, fontWeight: '900' },
  emptyText: { fontSize: 12, fontWeight: '600', textAlign: 'center' },
  sessionCard: { flexDirection: 'row', alignItems: 'center', gap: 12, borderRadius: 16, padding: 13, marginBottom: 9, elevation: 1 },
  sessionIcon: { width: 42, height: 42, borderRadius: 13, alignItems: 'center', justifyContent: 'center' },
  sessionTitle: { fontSize: 14, fontWeight: '900' },
  sessionMeta: { fontSize: 11, fontWeight: '700', marginTop: 3 },
  sessionDuration: { fontSize: 14, fontWeight: '900' },
});
