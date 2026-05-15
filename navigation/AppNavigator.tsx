import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView } from 'react-native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Ionicons } from '@expo/vector-icons';
import { useApp } from '../AppContext';

// ── Existing Screens ──────────────────────────────────────────────────────────
import SplashScreen     from '../screens/SplashScreen';
import LoginScreen      from '../screens/LoginScreen';
import SignUpScreen     from '../screens/SignUpScreen';
import DashboardScreen  from '../screens/DashboardScreen';
import TasksScreen      from '../screens/TasksScreen';
import TaskDetailScreen from '../screens/TaskDetailScreen';
import AddTaskScreen    from '../screens/AddTaskScreen';
import ScheduleScreen   from '../screens/ScheduleScreen';
import AddClassScreen   from '../screens/AddClassScreen';
import GradesScreen     from '../screens/GradesScreen';
import ProfileScreen    from '../screens/ProfileScreen';

// ── New Screens ───────────────────────────────────────────────────────────────
import SubjectScreen        from '../screens/SubjectScreen';
import SessionLogScreen     from '../screens/SessionLogScreen';
import CalendarScreen       from '../screens/CalendarScreen';
import StudyTimerScreen     from '../screens/StudyTimerScreen';
import NotesScreen          from '../screens/NotesScreen';
import ExamCountdownScreen  from '../screens/ExamCountdownScreen';
import ReviewerScreen       from '../screens/ReviewerScreen';
import AIAssistantScreen    from '../screens/AIAssistantScreen';

const Stack = createNativeStackNavigator();
const Tab   = createBottomTabNavigator();

// ─── More Menu Screen ─────────────────────────────────────────────────────────
function MoreMenuScreen({ navigation }: any) {
  const {
    theme,
    currentUser,
    subjects,
    sessionLogs,
    studySessions,
    notes,
    examSchedules,
    reviewers,
    tasks,
    schedule,
  } = useApp();

  const menuItems = [
    { label: 'Profile',         detail: currentUser?.course || 'Student profile', icon: 'person-circle-outline', screen: 'Profile',       color: '#4F46E5' },
    { label: 'Subjects',        detail: `${subjects.length || schedule.length} subjects`, icon: 'book-outline',          screen: 'Subjects',      color: '#7C3AED' },
    { label: 'Session Log',     detail: `${sessionLogs.length} entries`, icon: 'journal-outline',       screen: 'SessionLog',    color: '#06B6D4' },
    { label: 'Calendar',        detail: `${tasks.length + examSchedules.length} dated items`, icon: 'calendar-outline',      screen: 'Calendar',      color: '#10B981' },
    { label: 'Study Timer',     detail: `${Math.round(studySessions.reduce((sum, item) => sum + (item.durationMinutes || 0), 0) / 60)}h recorded`, icon: 'timer-outline',         screen: 'StudyTimer',    color: '#F59E0B' },
    { label: 'Notes',           detail: `${notes.length} notes`, icon: 'document-text-outline', screen: 'Notes',         color: '#EC4899' },
    { label: 'Exam Countdown',  detail: `${examSchedules.length} exams`, icon: 'hourglass-outline',     screen: 'ExamCountdown', color: '#EF4444' },
    { label: 'Reviewer & Quiz', detail: `${reviewers.reduce((sum, item) => sum + (item.questions?.length || 0), 0)} questions`, icon: 'library-outline',       screen: 'Reviewer',      color: '#8B5CF6' },
    { label: 'AI Assistant',    detail: 'Google-ready setup', icon: 'sparkles-outline',      screen: 'AIAssistant',   color: '#14B8A6' },
  ];

  const initials = currentUser?.name
    ? currentUser.name
        .split(' ')
        .filter((_: any, i: number, a: any[]) => i === 0 || i === a.length - 1)
        .map((w: string) => w[0])
        .join('')
        .toUpperCase()
    : '?';

  return (
    <ScrollView
      style={[styles.moreContainer, { backgroundColor: theme.background }]}
      showsVerticalScrollIndicator={false}
    >
      <View style={[styles.moreHero, { backgroundColor: theme.surface }]}>
        <View style={styles.moreHeroText}>
          <Text style={[styles.moreKicker, { color: theme.primary }]}>Study Toolkit</Text>
          <Text style={[styles.moreTitle, { color: theme.text }]}>More</Text>
          <Text style={[styles.moreSub, { color: theme.textSecondary }]}>
            {menuItems.length} academic tools in one place
          </Text>
        </View>
        <TouchableOpacity
          onPress={() => navigation.navigate('Profile')}
          style={[styles.miniAvatar, { backgroundColor: theme.primary }]}
          activeOpacity={0.82}
        >
          <Text style={styles.miniAvatarText}>{initials}</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.menuGrid}>
        {menuItems.map((item) => (
          <TouchableOpacity
            key={item.screen}
            style={[styles.menuCard, { backgroundColor: theme.surface, borderColor: `${item.color}24` }]}
            onPress={() => navigation.navigate(item.screen)}
            activeOpacity={0.82}
          >
            <View style={[styles.menuIcon, { backgroundColor: item.color + '18' }]}>
              <Ionicons name={item.icon as any} size={26} color={item.color} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={[styles.menuLabel, { color: theme.text }]} numberOfLines={1}>{item.label}</Text>
              <Text style={[styles.menuDetail, { color: theme.textSecondary }]} numberOfLines={1}>{item.detail}</Text>
            </View>
            <Ionicons name="chevron-forward" size={16} color={item.color} />
          </TouchableOpacity>
        ))}
      </View>
    </ScrollView>
  );
}

// ── Tasks Stack ───────────────────────────────────────────────────────────────
function TasksStack() {
  const { theme } = useApp();
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="TasksList"  component={TasksScreen} />
      <Stack.Screen
        name="TaskDetail"
        component={TaskDetailScreen}
        options={{
          headerShown: true,
          title: 'Task Details',
          headerStyle: { backgroundColor: theme.surface },
          headerTintColor: theme.text,
          headerTitleStyle: { fontWeight: '800' },
        }}
      />
      <Stack.Screen
        name="AddTask"
        component={AddTaskScreen}
        options={{
          headerShown: true,
          title: 'Add Task',
          headerStyle: { backgroundColor: theme.surface },
          headerTintColor: theme.text,
          headerTitleStyle: { fontWeight: '800' },
        }}
      />
    </Stack.Navigator>
  );
}

// ── Schedule Stack ────────────────────────────────────────────────────────────
function ScheduleStack() {
  const { theme } = useApp();
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="ScheduleList" component={ScheduleScreen} />
      <Stack.Screen
        name="AddClass"
        component={AddClassScreen}
        options={{
          headerShown: true,
          title: 'Add Class',
          headerStyle: { backgroundColor: theme.surface },
          headerTintColor: theme.text,
          headerTitleStyle: { fontWeight: '800' },
        }}
      />
    </Stack.Navigator>
  );
}

// ── More Stack ────────────────────────────────────────────────────────────────
function MoreStack() {
  const { theme } = useApp();

  const screenOptions = {
    headerShown: true,
    headerStyle: { backgroundColor: theme.surface },
    headerTintColor: theme.text,
    headerTitleStyle: { fontWeight: '800' as const },
  };

  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="MoreMenu"      component={MoreMenuScreen}      />
      {/* ✅ Profile registered here — was missing before, causing the crash */}
      <Stack.Screen name="Profile"       component={ProfileScreen}       options={{ ...screenOptions, title: 'My Profile'      }} />
      <Stack.Screen name="Subjects"      component={SubjectScreen}       options={{ ...screenOptions, title: 'Subjects'        }} />
      <Stack.Screen name="SessionLog"    component={SessionLogScreen}    options={{ ...screenOptions, title: 'Session Logbook' }} />
      <Stack.Screen name="Calendar"      component={CalendarScreen}      options={{ ...screenOptions, title: 'Calendar'        }} />
      <Stack.Screen name="StudyTimer"    component={StudyTimerScreen}    options={{ ...screenOptions, title: 'Study Timer'     }} />
      <Stack.Screen name="Notes"         component={NotesScreen}         options={{ ...screenOptions, title: 'Notes'           }} />
      <Stack.Screen name="ExamCountdown" component={ExamCountdownScreen} options={{ ...screenOptions, title: 'Exam Countdown'  }} />
      <Stack.Screen name="Reviewer"      component={ReviewerScreen}      options={{ ...screenOptions, title: 'Reviewer & Quiz' }} />
      <Stack.Screen name="AIAssistant"   component={AIAssistantScreen}   options={{ ...screenOptions, title: 'AI Assistant'    }} />
    </Stack.Navigator>
  );
}

// ── Bottom Tab Navigator ──────────────────────────────────────────────────────
function MainTabs() {
  const { theme } = useApp();

  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarStyle: {
          backgroundColor: theme.surface,
          borderTopColor: theme.border || '#E2E8F0',
          paddingBottom: 6,
          paddingTop: 6,
          height: 62,
        },
        tabBarActiveTintColor:   theme.primary,
        tabBarInactiveTintColor: theme.textSecondary,
        tabBarLabelStyle: { fontSize: 11, fontWeight: '700' },
        tabBarIcon: ({ color, size, focused }) => {
          const icons: Record<string, { active: any; inactive: any }> = {
            Dashboard: { active: 'home',      inactive: 'home-outline'      },
            Tasks:     { active: 'checkbox',  inactive: 'checkbox-outline'  },
            Schedule:  { active: 'calendar',  inactive: 'calendar-outline'  },
            Grades:    { active: 'bar-chart', inactive: 'bar-chart-outline' },
            More:      { active: 'grid',      inactive: 'grid-outline'      },
          };
          const icon = icons[route.name];
          return (
            <Ionicons
              name={focused ? icon?.active : icon?.inactive}
              size={size}
              color={color}
            />
          );
        },
      })}
    >
      <Tab.Screen name="Dashboard" component={DashboardScreen} />
      <Tab.Screen name="Tasks"     component={TasksStack}      />
      <Tab.Screen name="Schedule"  component={ScheduleStack}   />
      <Tab.Screen name="Grades"    component={GradesScreen}    />
      <Tab.Screen name="More"      component={MoreStack}       options={{ title: 'More' }} />
    </Tab.Navigator>
  );
}

// ── Root Stack ────────────────────────────────────────────────────────────────
export default function AppNavigator() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="Splash"  component={SplashScreen} />
      <Stack.Screen name="Login"   component={LoginScreen}  />
      <Stack.Screen name="SignUp"  component={SignUpScreen} />
      <Stack.Screen name="Main"    component={MainTabs}     />
    </Stack.Navigator>
  );
}

// ── Styles ────────────────────────────────────────────────────────────────────
const styles = StyleSheet.create({
  moreContainer:  { flex: 1 },
  moreHero:       {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: 56,
    paddingBottom: 20,
    margin: 12,
    borderRadius: 22,
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 12,
  },
  moreHeroText:   { flex: 1 },
  moreKicker:     { fontSize: 11, fontWeight: '900', textTransform: 'uppercase', marginBottom: 2 },
  moreTitle:      { fontSize: 30, fontWeight: '900' },
  moreSub:        { fontSize: 13, marginTop: 4, fontWeight: '600' },
  miniAvatar:     {
    width: 50, height: 50, borderRadius: 17,
    justifyContent: 'center', alignItems: 'center',
  },
  miniAvatarText: { fontSize: 16, fontWeight: '800', color: '#fff' },
  menuGrid:       {
    paddingHorizontal: 12,
    paddingBottom: 28,
    gap: 10,
  },
  menuCard:       {
    borderRadius: 18,
    padding: 14,
    borderWidth: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    elevation: 2, shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06, shadowRadius: 8,
  },
  menuIcon:       {
    width: 50, height: 50, borderRadius: 15,
    justifyContent: 'center', alignItems: 'center',
  },
  menuLabel:      { fontSize: 15, fontWeight: '900' },
  menuDetail:     { fontSize: 12, fontWeight: '600', marginTop: 3 },
});
