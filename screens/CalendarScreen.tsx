import React, { useMemo, useState } from 'react';
import {
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useApp } from '../AppContext';
import {
  formatTimeLabel,
  isSameCalendarDay,
  parseClockTime,
  parseDateTimeMinutes,
} from '../utils/time';

type ViewMode = 'daily' | 'weekly';
type IconName = React.ComponentProps<typeof Ionicons>['name'];

const WEEK_LABELS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const DAY_FULL = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

function addDays(date: Date, days: number) {
  const next = new Date(date);
  next.setDate(next.getDate() + days);
  return next;
}

function isDateOnly(value?: string | null) {
  return !!value && /^\d{4}-\d{2}-\d{2}$/.test(value);
}

export default function CalendarScreen({ navigation }: any) {
  const { theme, tasks = [], schedule = [], examSchedules = [] } = useApp();
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [viewMode, setViewMode] = useState<ViewMode>('daily');

  const weekStart = useMemo(() => {
    const start = new Date(selectedDate);
    const day = start.getDay();
    start.setDate(start.getDate() - (day === 0 ? 6 : day - 1));
    return start;
  }, [selectedDate]);

  const weekDays = useMemo(
    () => Array.from({ length: 7 }, (_, index) => addDays(weekStart, index)),
    [weekStart],
  );

  const getItemsForDate = (date: Date) => {
    const dayName = DAY_FULL[date.getDay()];
    const items: {
      key: string;
      id: string;
      type: 'class' | 'task' | 'exam';
      title: string;
      subtitle: string;
      timeLabel: string;
      sortMinutes: number;
      color: string;
      icon: IconName;
      onPress?: () => void;
    }[] = [];

    schedule.forEach(cls => {
      if (!cls.days?.includes(dayName as any)) return;
      items.push({
        key: `class-${cls.id}`,
        id: cls.id,
        type: 'class',
        title: cls.subject,
        subtitle: `${cls.subjectCode} - ${cls.room}`,
        timeLabel: `${cls.startTime} - ${cls.endTime}`,
        sortMinutes: parseClockTime(cls.startTime),
        color: '#2563EB',
        icon: 'school-outline',
        onPress: () => navigation.navigate('Schedule'),
      });
    });

    tasks.forEach(task => {
      const dueDate = new Date(task.deadline);
      if (!isSameCalendarDay(dueDate, date)) return;
      const isOverdue = dueDate < new Date() && task.status !== 'completed';
      const hasUsefulTime = !isDateOnly(task.deadline) && (dueDate.getHours() !== 0 || dueDate.getMinutes() !== 0);
      items.push({
        key: `task-${task.id}`,
        id: task.id,
        type: 'task',
        title: task.title,
        subtitle: task.subject,
        timeLabel: hasUsefulTime ? formatTimeLabel(task.deadline) : 'Due today',
        sortMinutes: parseDateTimeMinutes(task.deadline),
        color: isOverdue ? '#EF4444' : task.status === 'completed' ? '#10B981' : '#F59E0B',
        icon: task.status === 'completed' ? 'checkmark-circle-outline' : 'document-text-outline',
        onPress: () => navigation.navigate('Tasks', { screen: 'TaskDetail', params: { taskId: task.id } }),
      });
    });

    examSchedules.forEach(exam => {
      const examDate = new Date(exam.date);
      if (!isSameCalendarDay(examDate, date)) return;
      const hasUsefulTime = !isDateOnly(exam.date) && (examDate.getHours() !== 0 || examDate.getMinutes() !== 0);
      items.push({
        key: `exam-${exam.id}`,
        id: exam.id,
        type: 'exam',
        title: exam.title,
        subtitle: `${exam.subjectCode}${exam.room ? ` - ${exam.room}` : ''}`,
        timeLabel: hasUsefulTime ? formatTimeLabel(exam.date) : 'Exam day',
        sortMinutes: parseDateTimeMinutes(exam.date),
        color: '#EC4899',
        icon: 'alert-circle-outline',
      });
    });

    const typeOrder = { class: 0, exam: 1, task: 2 };
    return items.sort((a, b) => {
      if (a.sortMinutes !== b.sortMinutes) return a.sortMinutes - b.sortMinutes;
      return typeOrder[a.type] - typeOrder[b.type];
    });
  };

  const dailyItems = getItemsForDate(selectedDate);
  const weekItemCount = weekDays.reduce((sum, day) => sum + getItemsForDate(day).length, 0);
  const selectedLabel = selectedDate.toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
  });

  const quickActions = [
    { label: 'Today', icon: 'today-outline' as IconName, color: '#2563EB', action: () => setSelectedDate(new Date()) },
    { label: 'Task', icon: 'add-circle-outline' as IconName, color: '#F59E0B', action: () => navigation.navigate('Tasks', { screen: 'AddTask' }) },
    { label: 'Class', icon: 'calendar-outline' as IconName, color: '#06B6D4', action: () => navigation.navigate('Schedule', { screen: 'AddClass' }) },
    { label: 'Tools', icon: 'grid-outline' as IconName, color: '#8B5CF6', action: () => navigation.navigate('MoreMenu') },
  ];

  return (
    <View style={[styles.container, { backgroundColor: theme.background }]}>
      <View style={[styles.header, { backgroundColor: theme.surface }]}>
        <View style={styles.headerTop}>
          <View style={{ flex: 1 }}>
            <Text style={[styles.eyebrow, { color: theme.primary }]}>Academic Calendar</Text>
            <Text style={[styles.title, { color: theme.text }]}>{selectedLabel}</Text>
            <Text style={[styles.subtitle, { color: theme.textSecondary }]}>
              {viewMode === 'daily' ? `${dailyItems.length} item${dailyItems.length === 1 ? '' : 's'} today` : `${weekItemCount} item${weekItemCount === 1 ? '' : 's'} this week`}
            </Text>
          </View>
          <View style={[styles.dateChip, { backgroundColor: `${theme.primary}14` }]}>
            <Text style={[styles.dateChipMonth, { color: theme.primary }]}>
              {selectedDate.toLocaleDateString('en-US', { month: 'short' })}
            </Text>
            <Text style={[styles.dateChipDay, { color: theme.primary }]}>{selectedDate.getDate()}</Text>
          </View>
        </View>

        <View style={styles.actionGrid}>
          {quickActions.map(item => (
            <TouchableOpacity
              key={item.label}
              style={[styles.actionButton, { backgroundColor: `${item.color}12`, borderColor: `${item.color}25` }]}
              onPress={item.action}
              activeOpacity={0.82}
            >
              <Ionicons name={item.icon} size={16} color={item.color} />
              <Text style={[styles.actionLabel, { color: item.color }]}>{item.label}</Text>
            </TouchableOpacity>
          ))}
        </View>

        <View style={[styles.modeToggle, { backgroundColor: theme.surfaceAlt, borderColor: theme.border }]}>
          {(['daily', 'weekly'] as ViewMode[]).map(mode => (
            <TouchableOpacity
              key={mode}
              style={[styles.modeButton, viewMode === mode && { backgroundColor: theme.primary }]}
              onPress={() => setViewMode(mode)}
              activeOpacity={0.82}
            >
              <Text style={[styles.modeText, { color: viewMode === mode ? '#fff' : theme.textSecondary }]}>
                {mode === 'daily' ? 'Daily' : 'Weekly'}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      <View style={[styles.weekStrip, { backgroundColor: theme.surface, borderColor: theme.border }]}>
        <TouchableOpacity onPress={() => setSelectedDate(addDays(selectedDate, -7))} style={styles.weekNav}>
          <Ionicons name="chevron-back" size={19} color={theme.textSecondary} />
        </TouchableOpacity>
        {weekDays.map(day => {
          const selected = isSameCalendarDay(day, selectedDate);
          const today = isSameCalendarDay(day, new Date());
          const count = getItemsForDate(day).length;
          return (
            <TouchableOpacity
              key={day.toISOString()}
              style={[styles.dayCell, selected && { backgroundColor: theme.primary }]}
              onPress={() => setSelectedDate(day)}
              activeOpacity={0.82}
            >
              <Text style={[styles.dayLabel, { color: selected ? 'rgba(255,255,255,0.78)' : theme.textSecondary }]}>
                {WEEK_LABELS[day.getDay()]}
              </Text>
              <Text style={[styles.dayNumber, { color: selected ? '#fff' : today ? theme.primary : theme.text }]}>
                {day.getDate()}
              </Text>
              <View style={styles.dayDotRow}>
                {count > 0 && (
                  <View style={[styles.dayDot, { backgroundColor: selected ? '#fff' : theme.primary }]} />
                )}
              </View>
            </TouchableOpacity>
          );
        })}
        <TouchableOpacity onPress={() => setSelectedDate(addDays(selectedDate, 7))} style={styles.weekNav}>
          <Ionicons name="chevron-forward" size={19} color={theme.textSecondary} />
        </TouchableOpacity>
      </View>

      {viewMode === 'daily' ? (
        <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
          {dailyItems.length === 0 ? (
            <View style={[styles.emptyCard, { backgroundColor: theme.surface }]}>
              <Ionicons name="calendar-clear-outline" size={46} color={theme.textSecondary} />
              <Text style={[styles.emptyTitle, { color: theme.text }]}>Nothing scheduled</Text>
              <Text style={[styles.emptyText, { color: theme.textSecondary }]}>This day has no classes, tasks, or exams.</Text>
            </View>
          ) : (
            dailyItems.map((item, index) => (
              <TouchableOpacity
                key={item.key}
                style={styles.timelineRow}
                onPress={item.onPress}
                activeOpacity={item.onPress ? 0.82 : 1}
              >
                <View style={styles.timeColumn}>
                  <Text style={[styles.timeText, { color: item.color }]}>{item.timeLabel}</Text>
                  {index < dailyItems.length - 1 && (
                    <View style={[styles.timelineLine, { backgroundColor: theme.border }]} />
                  )}
                </View>
                <View style={[styles.eventCard, { backgroundColor: theme.surface, borderLeftColor: item.color }]}>
                  <View style={[styles.eventIcon, { backgroundColor: `${item.color}18` }]}>
                    <Ionicons name={item.icon} size={19} color={item.color} />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={[styles.eventTitle, { color: theme.text }]} numberOfLines={2}>{item.title}</Text>
                    <Text style={[styles.eventSubtitle, { color: theme.textSecondary }]} numberOfLines={1}>{item.subtitle}</Text>
                  </View>
                  <View style={[styles.typePill, { backgroundColor: `${item.color}16` }]}>
                    <Text style={[styles.typePillText, { color: item.color }]}>{item.type}</Text>
                  </View>
                </View>
              </TouchableOpacity>
            ))
          )}
        </ScrollView>
      ) : (
        <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
          {weekDays.map(day => {
            const items = getItemsForDate(day);
            const today = isSameCalendarDay(day, new Date());
            return (
              <View key={day.toISOString()} style={[styles.weekBlock, { backgroundColor: theme.surface }]}>
                <View style={styles.weekBlockHeader}>
                  <View>
                    <Text style={[styles.weekTitle, { color: today ? theme.primary : theme.text }]}>
                      {DAY_FULL[day.getDay()]}
                    </Text>
                    <Text style={[styles.weekDate, { color: theme.textSecondary }]}>
                      {day.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                    </Text>
                  </View>
                  <View style={[styles.weekCount, { backgroundColor: `${theme.primary}14` }]}>
                    <Text style={[styles.weekCountText, { color: theme.primary }]}>{items.length}</Text>
                  </View>
                </View>

                {items.length === 0 ? (
                  <Text style={[styles.freeDayText, { color: theme.textSecondary }]}>Free day</Text>
                ) : (
                  items.map(item => (
                    <TouchableOpacity
                      key={item.key}
                      style={[styles.weekEventRow, { borderLeftColor: item.color }]}
                      onPress={item.onPress}
                      activeOpacity={item.onPress ? 0.82 : 1}
                    >
                      <Text style={[styles.weekEventTime, { color: item.color }]}>{item.timeLabel}</Text>
                      <View style={{ flex: 1 }}>
                        <Text style={[styles.weekEventTitle, { color: theme.text }]} numberOfLines={1}>{item.title}</Text>
                        <Text style={[styles.weekEventSubtitle, { color: theme.textSecondary }]} numberOfLines={1}>{item.subtitle}</Text>
                      </View>
                    </TouchableOpacity>
                  ))
                )}
              </View>
            );
          })}
        </ScrollView>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: {
    paddingTop: 54,
    paddingHorizontal: 16,
    paddingBottom: 14,
    borderBottomLeftRadius: 24,
    borderBottomRightRadius: 24,
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.08,
    shadowRadius: 10,
  },
  headerTop: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12 },
  eyebrow: { fontSize: 11, fontWeight: '900', textTransform: 'uppercase' },
  title: { fontSize: 24, fontWeight: '900', marginTop: 3 },
  subtitle: { fontSize: 12, fontWeight: '700', marginTop: 4 },
  dateChip: { width: 64, height: 64, borderRadius: 18, alignItems: 'center', justifyContent: 'center' },
  dateChipMonth: { fontSize: 11, fontWeight: '900', textTransform: 'uppercase' },
  dateChipDay: { fontSize: 24, fontWeight: '900', marginTop: 1 },
  actionGrid: { flexDirection: 'row', gap: 8, marginTop: 14 },
  actionButton: {
    flex: 1,
    minHeight: 38,
    borderRadius: 13,
    borderWidth: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 5,
  },
  actionLabel: { fontSize: 11, fontWeight: '900' },
  modeToggle: { flexDirection: 'row', borderRadius: 16, borderWidth: 1, padding: 3, marginTop: 14 },
  modeButton: { flex: 1, borderRadius: 13, paddingVertical: 9, alignItems: 'center' },
  modeText: { fontSize: 12, fontWeight: '900' },
  weekStrip: {
    flexDirection: 'row',
    alignItems: 'center',
    margin: 12,
    padding: 7,
    borderRadius: 18,
    borderWidth: 1,
  },
  weekNav: { width: 30, height: 44, alignItems: 'center', justifyContent: 'center' },
  dayCell: { flex: 1, minHeight: 52, borderRadius: 14, alignItems: 'center', justifyContent: 'center', gap: 2 },
  dayLabel: { fontSize: 10, fontWeight: '800' },
  dayNumber: { fontSize: 16, fontWeight: '900' },
  dayDotRow: { height: 5, justifyContent: 'center' },
  dayDot: { width: 5, height: 5, borderRadius: 3 },
  scrollContent: { paddingHorizontal: 14, paddingBottom: 34 },
  emptyCard: { borderRadius: 18, padding: 34, alignItems: 'center', gap: 10, marginTop: 6 },
  emptyTitle: { fontSize: 18, fontWeight: '900' },
  emptyText: { fontSize: 12, fontWeight: '600', textAlign: 'center', lineHeight: 18 },
  timelineRow: { flexDirection: 'row', gap: 10, alignItems: 'stretch' },
  timeColumn: { width: 76, alignItems: 'flex-end', paddingTop: 16 },
  timeText: { fontSize: 11, fontWeight: '900', textAlign: 'right' },
  timelineLine: { width: 2, flex: 1, marginTop: 10, marginRight: 8, borderRadius: 2, alignSelf: 'flex-end' },
  eventCard: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 11,
    borderLeftWidth: 4,
    borderRadius: 16,
    padding: 12,
    marginBottom: 10,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
  },
  eventIcon: { width: 40, height: 40, borderRadius: 13, justifyContent: 'center', alignItems: 'center' },
  eventTitle: { fontSize: 14, fontWeight: '900', lineHeight: 19 },
  eventSubtitle: { fontSize: 11, fontWeight: '600', marginTop: 3 },
  typePill: { borderRadius: 9, paddingHorizontal: 8, paddingVertical: 4 },
  typePillText: { fontSize: 9, fontWeight: '900', textTransform: 'uppercase' },
  weekBlock: { borderRadius: 18, padding: 14, marginBottom: 12, elevation: 1 },
  weekBlockHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 },
  weekTitle: { fontSize: 15, fontWeight: '900' },
  weekDate: { fontSize: 11, fontWeight: '700', marginTop: 2 },
  weekCount: { minWidth: 28, height: 28, borderRadius: 10, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 8 },
  weekCountText: { fontSize: 12, fontWeight: '900' },
  freeDayText: { fontSize: 12, fontWeight: '700', paddingVertical: 4 },
  weekEventRow: { flexDirection: 'row', gap: 10, borderLeftWidth: 3, paddingLeft: 10, paddingVertical: 8 },
  weekEventTime: { width: 72, fontSize: 11, fontWeight: '900' },
  weekEventTitle: { fontSize: 13, fontWeight: '900' },
  weekEventSubtitle: { fontSize: 11, fontWeight: '600', marginTop: 2 },
});
