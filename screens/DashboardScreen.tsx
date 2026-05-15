import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Animated,
  Dimensions,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import Svg, { Circle, G } from 'react-native-svg';
import { Ionicons } from '@expo/vector-icons';
import { useApp } from '../AppContext';
import TaskCard from '../components/TaskCard';
import ClassCard from '../components/ClassCard';
import { parseClockTime } from '../utils/time';

const { width: SCREEN_W } = Dimensions.get('window');

type IconName = React.ComponentProps<typeof Ionicons>['name'];

interface DonutSlice {
  value: number;
  color: string;
  label: string;
}

function DonutChart({
  slices,
  size = 138,
  strokeWidth = 18,
  textColor = '#0F172A',
}: {
  slices: DonutSlice[];
  size?: number;
  strokeWidth?: number;
  textColor?: string;
}) {
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const center = size / 2;
  const total = slices.reduce((sum, item) => sum + item.value, 0);
  const done = slices.find(item => item.label === 'Done')?.value ?? 0;
  const percent = total > 0 ? Math.round((done / total) * 100) : 0;

  let offset = 0;
  const segments = slices
    .filter(item => item.value > 0)
    .map(item => {
      const dash = (item.value / total) * circumference;
      const segment = { ...item, dash, gap: circumference - dash, offset };
      offset += dash;
      return segment;
    });

  return (
    <View style={{ width: size, height: size }}>
      <Svg width={size} height={size}>
        <Circle cx={center} cy={center} r={radius} stroke="#E2E8F0" strokeWidth={strokeWidth} fill="none" />
        <G rotation="-90" origin={`${center}, ${center}`}>
          {segments.map((segment, index) => (
            <Circle
              key={`${segment.label}-${index}`}
              cx={center}
              cy={center}
              r={radius}
              fill="none"
              stroke={segment.color}
              strokeWidth={strokeWidth}
              strokeDasharray={`${segment.dash} ${segment.gap}`}
              strokeDashoffset={-segment.offset}
              strokeLinecap="round"
            />
          ))}
        </G>
      </Svg>
      <View style={styles.donutCenter}>
        <Text style={[styles.donutPercent, { color: textColor }]}>{percent}%</Text>
        <Text style={styles.donutLabel}>Done</Text>
      </View>
    </View>
  );
}

function MetricPill({
  label,
  value,
  icon,
  color,
  onPress,
}: {
  label: string;
  value: string | number;
  icon: IconName;
  color: string;
  onPress?: () => void;
}) {
  return (
    <TouchableOpacity
      style={[styles.metricPill, { backgroundColor: `${color}14`, borderColor: `${color}28` }]}
      onPress={onPress}
      activeOpacity={0.82}
      disabled={!onPress}
    >
      <View style={[styles.metricIcon, { backgroundColor: `${color}20` }]}>
        <Ionicons name={icon} size={17} color={color} />
      </View>
      <View>
        <Text style={[styles.metricValue, { color }]}>{value}</Text>
        <Text style={styles.metricLabel}>{label}</Text>
      </View>
    </TouchableOpacity>
  );
}

function FeatureTile({
  label,
  detail,
  icon,
  color,
  textColor,
  onPress,
}: {
  label: string;
  detail: string;
  icon: IconName;
  color: string;
  textColor: string;
  onPress: () => void;
}) {
  return (
    <TouchableOpacity
      style={[styles.featureTile, { backgroundColor: `${color}10`, borderColor: `${color}25` }]}
      onPress={onPress}
      activeOpacity={0.82}
    >
      <View style={[styles.featureIcon, { backgroundColor: `${color}1F` }]}>
        <Ionicons name={icon} size={22} color={color} />
      </View>
      <View style={{ flex: 1 }}>
        <Text style={[styles.featureLabel, { color: textColor }]} numberOfLines={1}>{label}</Text>
        <Text style={[styles.featureDetail, { color }]} numberOfLines={1}>{detail}</Text>
      </View>
      <Ionicons name="chevron-forward" size={16} color={color} />
    </TouchableOpacity>
  );
}

function SectionTitle({
  title,
  color,
  textColor,
  actionLabel,
  onAction,
}: {
  title: string;
  color: string;
  textColor: string;
  actionLabel?: string;
  onAction?: () => void;
}) {
  return (
    <View style={styles.sectionHeader}>
      <View style={styles.sectionTitleRow}>
        <View style={[styles.sectionAccent, { backgroundColor: color }]} />
        <Text style={[styles.sectionTitle, { color: textColor }]}>{title}</Text>
      </View>
      {actionLabel && onAction && (
        <TouchableOpacity style={[styles.smallAction, { backgroundColor: `${color}14` }]} onPress={onAction} activeOpacity={0.8}>
          <Text style={[styles.smallActionText, { color }]}>{actionLabel}</Text>
          <Ionicons name="chevron-forward" size={13} color={color} />
        </TouchableOpacity>
      )}
    </View>
  );
}

export default function DashboardScreen({ navigation }: any) {
  const {
    theme,
    tasks,
    schedule,
    grades,
    currentUser,
    sessionLogs,
    studySessions,
    notes,
    examSchedules,
    reviewers,
  } = useApp();

  const [now, setNow] = useState(new Date());
  const [refreshing, setRefreshing] = useState(false);
  const fadeAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.timing(fadeAnim, { toValue: 1, duration: 500, useNativeDriver: true }).start();
    const timer = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(timer);
  }, [fadeAnim]);

  const onRefresh = () => {
    setRefreshing(true);
    setTimeout(() => setRefreshing(false), 700);
  };

  const activeTasks = useMemo(
    () => tasks.filter(task => task.status !== 'completed'),
    [tasks],
  );
  const done = tasks.filter(task => task.status === 'completed').length;
  const inProgress = tasks.filter(task => task.status === 'in-progress').length;
  const overdue = tasks.filter(task => new Date(task.deadline) < now && task.status !== 'completed').length;
  const pending = tasks.filter(task => task.status === 'pending' && new Date(task.deadline) >= now).length;

  const todayName = now.toLocaleDateString('en-US', { weekday: 'long' }) as any;
  const nowMinutes = now.getHours() * 60 + now.getMinutes();
  const todayClasses = schedule
    .filter(item => item.days.includes(todayName))
    .sort((a, b) => parseClockTime(a.startTime) - parseClockTime(b.startTime));

  const nextClass = todayClasses.find(item => parseClockTime(item.endTime) > nowMinutes);
  const nextTask = [...activeTasks].sort(
    (a, b) => new Date(a.deadline).getTime() - new Date(b.deadline).getTime(),
  )[0];

  const completedGrades = grades.filter(grade => grade.gwa !== null);
  const avgGWA = completedGrades.length
    ? (completedGrades.reduce((sum, grade) => sum + (grade.gwa || 0), 0) / completedGrades.length).toFixed(2)
    : '--';

  const totalStudyMinutes = studySessions.reduce((sum, session) => sum + (session.durationMinutes || 0), 0);
  const upcomingExams = examSchedules.filter(exam => new Date(exam.date).getTime() >= new Date().setHours(0, 0, 0, 0));
  const quizQuestionCount = reviewers.reduce((sum, reviewer) => sum + (reviewer.questions?.length || 0), 0);
  const displayName = currentUser?.name?.split(' ')[0] || 'Student';
  const greeting = now.getHours() < 12 ? 'Good morning' : now.getHours() < 17 ? 'Good afternoon' : 'Good evening';

  const donutSlices: DonutSlice[] = [
    { value: done, color: '#10B981', label: 'Done' },
    { value: inProgress, color: '#2563EB', label: 'In progress' },
    { value: pending, color: '#F59E0B', label: 'Pending' },
    { value: overdue, color: '#EF4444', label: 'Overdue' },
  ];

  const openMoreScreen = (screen: string) => navigation.navigate('More', { screen });
  const handleTaskPress = (taskId: string) => {
    navigation.navigate('Tasks', { screen: 'TaskDetail', params: { taskId } });
  };

  const toolTiles = [
    { label: 'Session Log', detail: `${sessionLogs.length} logs`, icon: 'journal-outline' as IconName, color: '#06B6D4', screen: 'SessionLog' },
    { label: 'Calendar', detail: `${tasks.length + examSchedules.length} dated`, icon: 'calendar-outline' as IconName, color: '#10B981', screen: 'Calendar' },
    { label: 'Study Timer', detail: `${Math.round(totalStudyMinutes / 60)}h saved`, icon: 'timer-outline' as IconName, color: '#F59E0B', screen: 'StudyTimer' },
    { label: 'Notes', detail: `${notes.length} notes`, icon: 'document-text-outline' as IconName, color: '#EC4899', screen: 'Notes' },
    { label: 'Exam Countdown', detail: `${upcomingExams.length} upcoming`, icon: 'hourglass-outline' as IconName, color: '#EF4444', screen: 'ExamCountdown' },
    { label: 'Reviewer & Quiz', detail: `${quizQuestionCount} questions`, icon: 'library-outline' as IconName, color: '#8B5CF6', screen: 'Reviewer' },
    { label: 'AI Assistant', detail: 'Google-ready', icon: 'sparkles-outline' as IconName, color: '#14B8A6', screen: 'AIAssistant' },
  ];

  return (
    <Animated.ScrollView
      style={[styles.container, { backgroundColor: theme.background, opacity: fadeAnim }]}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={theme.primary} />}
      showsVerticalScrollIndicator={false}
    >
      <View style={[styles.hero, { backgroundColor: theme.surface }]}>
        <View style={[styles.heroTopBand, { backgroundColor: theme.primary }]} />
        <View style={styles.heroContent}>
          <View style={styles.heroTextBlock}>
            <View style={[styles.heroIconBadge, { backgroundColor: `${theme.primary}1F` }]}>
              <Ionicons name="school-outline" size={18} color={theme.primary} />
            </View>
            <Text style={[styles.greetingText, { color: theme.textSecondary }]}>{greeting},</Text>
            <Text style={[styles.heroName, { color: theme.text }]} numberOfLines={1}>{displayName}</Text>
            <Text style={[styles.heroSub, { color: theme.textSecondary }]}>
              {overdue > 0 ? `${overdue} overdue task${overdue === 1 ? '' : 's'} need attention` : 'Your study board is on track'}
            </Text>
          </View>

          <View style={[styles.clockPanel, { backgroundColor: theme.primary }]}>
            <Text style={styles.clockTime}>
              {now.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })}
            </Text>
            <Text style={styles.clockDate}>
              {now.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })}
            </Text>
          </View>
        </View>

        <View style={styles.metricGrid}>
          <MetricPill label="Active" value={activeTasks.length} icon="flash-outline" color="#2563EB" onPress={() => navigation.navigate('Tasks')} />
          <MetricPill label="Done" value={done} icon="checkmark-circle-outline" color="#10B981" onPress={() => navigation.navigate('Tasks')} />
          <MetricPill label="GWA" value={avgGWA} icon="trending-up-outline" color="#F97316" onPress={() => navigation.navigate('Grades')} />
          <MetricPill label="Classes" value={schedule.length} icon="albums-outline" color="#06B6D4" onPress={() => navigation.navigate('Schedule')} />
        </View>
      </View>

      <View style={styles.body}>
        <View style={[styles.priorityCard, { backgroundColor: theme.surface }]}>
          <View style={styles.priorityLeft}>
            <Text style={[styles.priorityLabel, { color: theme.textSecondary }]}>Next up</Text>
            <Text style={[styles.priorityTitle, { color: theme.text }]} numberOfLines={2}>
              {nextClass ? nextClass.subject : nextTask ? nextTask.title : 'No urgent work today'}
            </Text>
            <Text style={[styles.priorityMeta, { color: theme.textSecondary }]} numberOfLines={1}>
              {nextClass
                ? `${nextClass.startTime} - ${nextClass.endTime} in ${nextClass.room}`
                : nextTask
                  ? new Date(nextTask.deadline).toLocaleDateString('en-US', { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' })
                  : 'Nice, clean slate'}
            </Text>
          </View>
          <View style={[styles.priorityIcon, { backgroundColor: nextClass ? '#06B6D420' : '#10B98120' }]}>
            <Ionicons name={nextClass ? 'calendar-clear-outline' : 'checkmark-done-outline'} size={24} color={nextClass ? '#06B6D4' : '#10B981'} />
          </View>
        </View>

        <View style={[styles.card, { backgroundColor: theme.surface }]}>
          <SectionTitle title="Task Progress" color="#2563EB" textColor={theme.text} actionLabel="All Tasks" onAction={() => navigation.navigate('Tasks')} />
          <View style={styles.progressRow}>
            <DonutChart slices={donutSlices} textColor={theme.text} />
            <View style={styles.progressLegend}>
              {[
                { label: 'Completed', value: done, color: '#10B981' },
                { label: 'In progress', value: inProgress, color: '#2563EB' },
                { label: 'Pending', value: pending, color: '#F59E0B' },
                { label: 'Overdue', value: overdue, color: '#EF4444' },
              ].map(item => (
                <View key={item.label} style={styles.legendRow}>
                  <View style={[styles.legendDot, { backgroundColor: item.color }]} />
                  <Text style={[styles.legendLabel, { color: theme.textSecondary }]}>{item.label}</Text>
                  <Text style={[styles.legendValue, { color: theme.text }]}>{item.value}</Text>
                </View>
              ))}
            </View>
          </View>
        </View>

        <View style={styles.section}>
          <SectionTitle title="Study Tools" color="#14B8A6" textColor={theme.text} actionLabel="More" onAction={() => navigation.navigate('More')} />
          <View style={styles.featureGrid}>
            {toolTiles.map(item => (
              <FeatureTile
                key={item.label}
                label={item.label}
                detail={item.detail}
                icon={item.icon}
                color={item.color}
                textColor={theme.text}
                onPress={() => openMoreScreen(item.screen)}
              />
            ))}
          </View>
        </View>

        <View style={styles.section}>
          <SectionTitle title="Today's Classes" color="#06B6D4" textColor={theme.text} actionLabel="Schedule" onAction={() => navigation.navigate('Schedule')} />
          {todayClasses.length === 0 ? (
            <View style={[styles.emptyCard, { backgroundColor: theme.surface }]}>
              <Ionicons name="cafe-outline" size={34} color="#06B6D4" />
              <Text style={[styles.emptyTitle, { color: theme.text }]}>Free day</Text>
              <Text style={[styles.emptyText, { color: theme.textSecondary }]}>No classes scheduled for today.</Text>
            </View>
          ) : (
            <View style={styles.timeline}>
              {todayClasses.slice(0, 4).map((item, index) => (
                <View key={item.id} style={styles.timelineItem}>
                  <View style={styles.timelineLeft}>
                    <View style={[styles.timelineBadge, { backgroundColor: theme.primary }]}>
                      <Text style={styles.timelineNumber}>{index + 1}</Text>
                    </View>
                    {index < Math.min(todayClasses.length, 4) - 1 && (
                      <View style={[styles.timelineLine, { backgroundColor: theme.border }]} />
                    )}
                  </View>
                  <View style={styles.timelineCard}>
                    <ClassCard
                      classItem={item}
                      theme={theme}
                      isNow={nowMinutes >= parseClockTime(item.startTime) && nowMinutes < parseClockTime(item.endTime)}
                      colorIndex={index}
                    />
                  </View>
                </View>
              ))}
            </View>
          )}
        </View>

        <View style={styles.section}>
          <SectionTitle title="Upcoming Tasks" color="#8B5CF6" textColor={theme.text} actionLabel="All Tasks" onAction={() => navigation.navigate('Tasks')} />
          {activeTasks.length === 0 ? (
            <View style={[styles.emptyCard, { backgroundColor: theme.surface }]}>
              <Ionicons name="checkmark-done-outline" size={34} color="#10B981" />
              <Text style={[styles.emptyTitle, { color: theme.text }]}>All clear</Text>
              <Text style={[styles.emptyText, { color: theme.textSecondary }]}>No pending tasks right now.</Text>
            </View>
          ) : (
            [...activeTasks]
              .sort((a, b) => new Date(a.deadline).getTime() - new Date(b.deadline).getTime())
              .slice(0, 3)
              .map(task => (
                <TaskCard
                  key={task.id}
                  task={task}
                  theme={theme}
                  onPress={() => handleTaskPress(task.id)}
                />
              ))
          )}
        </View>

        <View style={[styles.quickActionsCard, { backgroundColor: theme.surface }]}>
          <SectionTitle title="Quick Actions" color="#F97316" textColor={theme.text} />
          <View style={styles.quickGrid}>
            {[
              { label: 'Add Task', icon: 'add-circle-outline' as IconName, color: '#2563EB', action: () => navigation.navigate('Tasks', { screen: 'AddTask' }) },
              { label: 'Add Class', icon: 'calendar-outline' as IconName, color: '#06B6D4', action: () => navigation.navigate('Schedule', { screen: 'AddClass' }) },
              { label: 'Grades', icon: 'bar-chart-outline' as IconName, color: '#10B981', action: () => navigation.navigate('Grades') },
              { label: 'Profile', icon: 'person-circle-outline' as IconName, color: '#8B5CF6', action: () => openMoreScreen('Profile') },
            ].map(item => (
              <TouchableOpacity
                key={item.label}
                style={[styles.quickButton, { borderColor: `${item.color}25`, backgroundColor: `${item.color}10` }]}
                onPress={item.action}
                activeOpacity={0.82}
              >
                <Ionicons name={item.icon} size={20} color={item.color} />
                <Text style={[styles.quickLabel, { color: item.color }]}>{item.label}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>
      </View>
    </Animated.ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  hero: {
    margin: 14,
    marginTop: 54,
    borderRadius: 22,
    overflow: 'hidden',
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 5 },
    shadowOpacity: 0.09,
    shadowRadius: 14,
  },
  heroTopBand: { height: 7 },
  heroContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 14,
    padding: 16,
    paddingBottom: 12,
  },
  heroTextBlock: { flex: 1, minWidth: 0 },
  heroIconBadge: { width: 36, height: 36, borderRadius: 12, justifyContent: 'center', alignItems: 'center', marginBottom: 8 },
  greetingText: { fontSize: 13, fontWeight: '700' },
  heroName: { fontSize: 29, fontWeight: '900', lineHeight: 34 },
  heroSub: { fontSize: 12, fontWeight: '600', lineHeight: 17, marginTop: 4 },
  clockPanel: { minWidth: 104, borderRadius: 18, paddingHorizontal: 14, paddingVertical: 14, alignItems: 'center' },
  clockTime: { color: '#fff', fontSize: 22, fontWeight: '900' },
  clockDate: { color: 'rgba(255,255,255,0.78)', fontSize: 11, fontWeight: '700', marginTop: 4 },
  metricGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 9, padding: 16, paddingTop: 4 },
  metricPill: {
    width: (SCREEN_W - 28 - 32 - 9) / 2,
    borderRadius: 16,
    borderWidth: 1,
    padding: 11,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  metricIcon: { width: 36, height: 36, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  metricValue: { fontSize: 18, fontWeight: '900' },
  metricLabel: { color: '#64748B', fontSize: 10, fontWeight: '800', textTransform: 'uppercase' },
  body: { paddingHorizontal: 14, paddingBottom: 34, gap: 15 },
  priorityCard: {
    borderRadius: 18,
    padding: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
  },
  priorityLeft: { flex: 1 },
  priorityLabel: { fontSize: 11, fontWeight: '800', textTransform: 'uppercase' },
  priorityTitle: { fontSize: 17, fontWeight: '900', lineHeight: 23, marginTop: 4 },
  priorityMeta: { fontSize: 12, fontWeight: '600', marginTop: 5 },
  priorityIcon: { width: 48, height: 48, borderRadius: 16, justifyContent: 'center', alignItems: 'center' },
  card: {
    borderRadius: 18,
    padding: 16,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
  },
  section: { gap: 10 },
  sectionHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 10 },
  sectionTitleRow: { flexDirection: 'row', alignItems: 'center', gap: 9 },
  sectionAccent: { width: 4, height: 20, borderRadius: 3 },
  sectionTitle: { color: '#0F172A', fontSize: 17, fontWeight: '900' },
  smallAction: { flexDirection: 'row', alignItems: 'center', gap: 3, borderRadius: 14, paddingHorizontal: 10, paddingVertical: 6 },
  smallActionText: { fontSize: 12, fontWeight: '800' },
  progressRow: { flexDirection: 'row', alignItems: 'center', gap: 16 },
  donutCenter: { ...StyleSheet.absoluteFillObject, alignItems: 'center', justifyContent: 'center' },
  donutPercent: { fontSize: 24, fontWeight: '900' },
  donutLabel: { color: '#64748B', fontSize: 10, fontWeight: '800', textTransform: 'uppercase' },
  progressLegend: { flex: 1, gap: 10 },
  legendRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  legendDot: { width: 10, height: 10, borderRadius: 5 },
  legendLabel: { flex: 1, fontSize: 12, fontWeight: '700' },
  legendValue: { fontSize: 14, fontWeight: '900' },
  featureGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  featureTile: {
    width: (SCREEN_W - 28 - 10) / 2,
    minHeight: 86,
    borderRadius: 16,
    borderWidth: 1,
    padding: 12,
    gap: 9,
  },
  featureIcon: { width: 38, height: 38, borderRadius: 12, justifyContent: 'center', alignItems: 'center' },
  featureLabel: { color: '#0F172A', fontSize: 13, fontWeight: '900' },
  featureDetail: { fontSize: 11, fontWeight: '800', marginTop: 2 },
  timeline: { gap: 0 },
  timelineItem: { flexDirection: 'row', gap: 10 },
  timelineLeft: { alignItems: 'center', width: 28, paddingTop: 16 },
  timelineBadge: { width: 25, height: 25, borderRadius: 13, alignItems: 'center', justifyContent: 'center' },
  timelineNumber: { color: '#fff', fontSize: 11, fontWeight: '900' },
  timelineLine: { width: 2, flex: 1, minHeight: 14, marginTop: 4, borderRadius: 2 },
  timelineCard: { flex: 1 },
  emptyCard: { borderRadius: 18, padding: 26, alignItems: 'center', gap: 8 },
  emptyTitle: { fontSize: 16, fontWeight: '900' },
  emptyText: { fontSize: 12, fontWeight: '600', textAlign: 'center' },
  quickActionsCard: {
    borderRadius: 18,
    padding: 16,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
  },
  quickGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 9 },
  quickButton: {
    width: (SCREEN_W - 28 - 32 - 9) / 2,
    borderRadius: 15,
    borderWidth: 1,
    paddingHorizontal: 13,
    paddingVertical: 14,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 9,
  },
  quickLabel: { fontSize: 13, fontWeight: '900' },
});
