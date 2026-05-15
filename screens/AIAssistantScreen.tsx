import React, { useMemo, useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useApp } from '../AppContext';
import { parseClockTime } from '../utils/time';

type Message = {
  id: string;
  role: 'assistant' | 'user';
  text: string;
};

export default function AIAssistantScreen() {
  const { theme, tasks, schedule, notes, examSchedules } = useApp();
  const [input, setInput] = useState('');
  const [messages, setMessages] = useState<Message[]>([
    {
      id: 'welcome',
      role: 'assistant',
      text: 'Ask me about your tasks, classes, notes, exams, or how to connect Google Gemini.',
    },
  ]);

  const todayName = new Date().toLocaleDateString('en-US', { weekday: 'long' });
  const todayClasses = useMemo(
    () => schedule
      .filter(item => item.days.includes(todayName as any))
      .sort((a, b) => parseClockTime(a.startTime) - parseClockTime(b.startTime)),
    [schedule, todayName],
  );

  const nextTasks = useMemo(
    () => [...tasks]
      .filter(task => task.status !== 'completed')
      .sort((a, b) => new Date(a.deadline).getTime() - new Date(b.deadline).getTime())
      .slice(0, 3),
    [tasks],
  );

  const buildReply = (question: string) => {
    const q = question.toLowerCase();

    if (q.includes('google') || q.includes('gemini')) {
      return 'Yes. The safest way is to connect Google Gemini through a backend endpoint, then let this screen call your endpoint. Do not store a Google API key directly inside the mobile app.';
    }

    if (q.includes('task') || q.includes('todo') || q.includes('deadline')) {
      if (nextTasks.length === 0) return 'You have no pending tasks right now.';
      return `Next tasks: ${nextTasks.map(task => `${task.title} (${new Date(task.deadline).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })})`).join('; ')}.`;
    }

    if (q.includes('class') || q.includes('schedule')) {
      if (todayClasses.length === 0) return 'You have no classes scheduled today.';
      return `Today: ${todayClasses.map(item => `${item.startTime} ${item.subjectCode}`).join('; ')}.`;
    }

    if (q.includes('exam')) {
      const upcoming = [...examSchedules]
        .filter(exam => new Date(exam.date).getTime() >= new Date().setHours(0, 0, 0, 0))
        .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())
        .slice(0, 3);
      if (upcoming.length === 0) return 'No upcoming exams are saved yet.';
      return `Upcoming exams: ${upcoming.map(exam => `${exam.title} on ${new Date(exam.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}`).join('; ')}.`;
    }

    if (q.includes('note') || q.includes('review')) {
      if (notes.length === 0) return 'You have no notes saved yet.';
      return `You have ${notes.length} notes. Latest: ${notes.slice(0, 3).map(note => note.title).join('; ')}.`;
    }

    return `Here is your snapshot: ${nextTasks.length} pending tasks, ${todayClasses.length} classes today, ${notes.length} notes, and ${examSchedules.length} saved exams.`;
  };

  const sendMessage = () => {
    const text = input.trim();
    if (!text) return;

    const userMessage: Message = { id: `user-${Date.now()}`, role: 'user', text };
    const assistantMessage: Message = {
      id: `assistant-${Date.now()}`,
      role: 'assistant',
      text: buildReply(text),
    };

    setMessages(current => [...current, userMessage, assistantMessage]);
    setInput('');
  };

  const quickPrompts = [
    'What should I do next?',
    'Show my schedule today',
    'Any upcoming exams?',
    'Can I use Google Gemini?',
  ];

  return (
    <KeyboardAvoidingView
      style={[styles.container, { backgroundColor: theme.background }]}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <View style={[styles.hero, { backgroundColor: theme.surface }]}>
        <View style={[styles.heroIcon, { backgroundColor: '#14B8A620' }]}>
          <Ionicons name="sparkles-outline" size={28} color="#14B8A6" />
        </View>
        <View style={{ flex: 1 }}>
          <Text style={[styles.kicker, { color: '#14B8A6' }]}>AI Assistant</Text>
          <Text style={[styles.title, { color: theme.text }]}>Study copilot</Text>
          <Text style={[styles.subtitle, { color: theme.textSecondary }]}>Local planner context now, Google Gemini-ready later</Text>
        </View>
      </View>

      <View style={styles.promptRow}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.promptContent}>
          {quickPrompts.map(prompt => (
            <TouchableOpacity
              key={prompt}
              style={[styles.promptChip, { backgroundColor: theme.surface, borderColor: theme.border }]}
              onPress={() => setInput(prompt)}
              activeOpacity={0.82}
            >
              <Text style={[styles.promptText, { color: theme.text }]}>{prompt}</Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>

      <ScrollView style={styles.messages} contentContainerStyle={styles.messageContent} showsVerticalScrollIndicator={false}>
        <View style={[styles.googleCard, { backgroundColor: '#2563EB12', borderColor: '#2563EB25' }]}>
          <Ionicons name="logo-google" size={22} color="#2563EB" />
          <View style={{ flex: 1 }}>
            <Text style={[styles.googleTitle, { color: theme.text }]}>Google option</Text>
            <Text style={[styles.googleText, { color: theme.textSecondary }]}>
              Use Gemini through a secure backend endpoint before enabling live AI replies.
            </Text>
          </View>
        </View>

        {messages.map(message => {
          const isUser = message.role === 'user';
          return (
            <View
              key={message.id}
              style={[
                styles.messageBubble,
                {
                  alignSelf: isUser ? 'flex-end' : 'flex-start',
                  backgroundColor: isUser ? theme.primary : theme.surface,
                },
              ]}
            >
              <Text style={[styles.messageText, { color: isUser ? '#fff' : theme.text }]}>{message.text}</Text>
            </View>
          );
        })}
      </ScrollView>

      <View style={[styles.inputBar, { backgroundColor: theme.surface, borderTopColor: theme.border }]}>
        <TextInput
          style={[styles.input, { color: theme.text, backgroundColor: theme.surfaceAlt }]}
          placeholder="Ask about your study plan..."
          placeholderTextColor={theme.textSecondary}
          value={input}
          onChangeText={setInput}
          multiline
        />
        <TouchableOpacity style={[styles.sendButton, { backgroundColor: theme.primary }]} onPress={sendMessage} activeOpacity={0.82}>
          <Ionicons name="send" size={18} color="#fff" />
        </TouchableOpacity>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  hero: { margin: 14, marginBottom: 8, borderRadius: 20, padding: 16, flexDirection: 'row', gap: 14, alignItems: 'center', elevation: 2 },
  heroIcon: { width: 58, height: 58, borderRadius: 18, alignItems: 'center', justifyContent: 'center' },
  kicker: { fontSize: 11, fontWeight: '900', textTransform: 'uppercase' },
  title: { fontSize: 24, fontWeight: '900', marginTop: 2 },
  subtitle: { fontSize: 12, fontWeight: '700', marginTop: 4 },
  promptRow: { minHeight: 46 },
  promptContent: { paddingHorizontal: 14, gap: 8, paddingBottom: 8 },
  promptChip: { borderWidth: 1, borderRadius: 14, paddingHorizontal: 12, paddingVertical: 9 },
  promptText: { fontSize: 12, fontWeight: '800' },
  messages: { flex: 1 },
  messageContent: { paddingHorizontal: 14, paddingBottom: 18, gap: 10 },
  googleCard: { borderWidth: 1, borderRadius: 18, padding: 13, flexDirection: 'row', gap: 11, alignItems: 'center', marginBottom: 2 },
  googleTitle: { fontSize: 14, fontWeight: '900' },
  googleText: { fontSize: 12, fontWeight: '600', lineHeight: 17, marginTop: 3 },
  messageBubble: { maxWidth: '86%', borderRadius: 18, paddingHorizontal: 14, paddingVertical: 11, elevation: 1 },
  messageText: { fontSize: 13, fontWeight: '600', lineHeight: 19 },
  inputBar: { flexDirection: 'row', gap: 10, alignItems: 'flex-end', borderTopWidth: 1, padding: 12, paddingBottom: 16 },
  input: { flex: 1, minHeight: 44, maxHeight: 110, borderRadius: 15, paddingHorizontal: 13, paddingVertical: 11, fontSize: 14 },
  sendButton: { width: 44, height: 44, borderRadius: 15, alignItems: 'center', justifyContent: 'center' },
});
