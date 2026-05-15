import React, { useMemo, useState } from 'react';
import {
  Alert,
  Modal,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useApp } from '../AppContext';

export default function NotesScreen() {
  const { theme, notes, setNotes, schedule } = useApp();
  const [modalVisible, setModalVisible] = useState(false);
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [selectedSubjectId, setSelectedSubjectId] = useState<string | null>(schedule[0]?.id ?? null);

  const sortedNotes = useMemo(
    () => [...notes].sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime()),
    [notes],
  );

  const selectedSubject = schedule.find(item => item.id === selectedSubjectId) ?? schedule[0];

  const resetForm = () => {
    setTitle('');
    setContent('');
    setModalVisible(false);
  };

  const saveNote = () => {
    if (!title.trim() || !content.trim()) {
      Alert.alert('Missing note', 'Add a title and content before saving.');
      return;
    }

    const now = new Date().toISOString();
    const note = {
      id: `note-${Date.now()}`,
      subjectCode: selectedSubject?.subjectCode ?? 'GEN',
      subjectName: selectedSubject?.subject ?? 'General Notes',
      title: title.trim(),
      content: content.trim(),
      createdAt: now,
      updatedAt: now,
    };

    setNotes([note, ...notes]);
    resetForm();
  };

  return (
    <View style={[styles.container, { backgroundColor: theme.background }]}>
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <View style={[styles.hero, { backgroundColor: theme.surface }]}>
          <View>
            <Text style={[styles.kicker, { color: '#EC4899' }]}>Notes</Text>
            <Text style={[styles.title, { color: theme.text }]}>Study notebook</Text>
            <Text style={[styles.subtitle, { color: theme.textSecondary }]}>{notes.length} saved notes</Text>
          </View>
          <TouchableOpacity style={[styles.addButton, { backgroundColor: '#EC4899' }]} onPress={() => setModalVisible(true)} activeOpacity={0.82}>
            <Ionicons name="add" size={20} color="#fff" />
            <Text style={styles.addButtonText}>New</Text>
          </TouchableOpacity>
        </View>

        {sortedNotes.length === 0 ? (
          <View style={[styles.emptyCard, { backgroundColor: theme.surface }]}>
            <Ionicons name="document-text-outline" size={44} color={theme.textSecondary} />
            <Text style={[styles.emptyTitle, { color: theme.text }]}>No notes yet</Text>
            <Text style={[styles.emptyText, { color: theme.textSecondary }]}>Create notes for lessons, reviewers, and quick reminders.</Text>
          </View>
        ) : (
          sortedNotes.map(note => (
            <View key={note.id} style={[styles.noteCard, { backgroundColor: theme.surface }]}>
              <View style={styles.noteTop}>
                <View style={[styles.codeChip, { backgroundColor: '#EC489918' }]}>
                  <Text style={styles.codeText}>{note.subjectCode}</Text>
                </View>
                <Text style={[styles.noteDate, { color: theme.textSecondary }]}>
                  {new Date(note.updatedAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                </Text>
              </View>
              <Text style={[styles.noteTitle, { color: theme.text }]} numberOfLines={2}>{note.title}</Text>
              <Text style={[styles.noteContent, { color: theme.textSecondary }]} numberOfLines={4}>{note.content}</Text>
            </View>
          ))
        )}
      </ScrollView>

      <Modal visible={modalVisible} transparent animationType="slide" onRequestClose={resetForm}>
        <View style={styles.modalOverlay}>
          <View style={[styles.modalCard, { backgroundColor: theme.surface }]}>
            <View style={styles.modalHeader}>
              <Text style={[styles.modalTitle, { color: theme.text }]}>New Note</Text>
              <TouchableOpacity onPress={resetForm} hitSlop={{ top: 8, right: 8, bottom: 8, left: 8 }}>
                <Ionicons name="close" size={22} color={theme.textSecondary} />
              </TouchableOpacity>
            </View>

            {schedule.length > 0 && (
              <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.subjectChips}>
                {schedule.map(item => {
                  const selected = item.id === selectedSubjectId;
                  return (
                    <TouchableOpacity
                      key={item.id}
                      style={[
                        styles.subjectChip,
                        { backgroundColor: selected ? '#EC4899' : theme.surfaceAlt, borderColor: selected ? '#EC4899' : theme.border },
                      ]}
                      onPress={() => setSelectedSubjectId(item.id)}
                      activeOpacity={0.82}
                    >
                      <Text style={[styles.subjectChipText, { color: selected ? '#fff' : theme.text }]}>{item.subjectCode}</Text>
                    </TouchableOpacity>
                  );
                })}
              </ScrollView>
            )}

            <TextInput
              style={[styles.input, { color: theme.text, backgroundColor: theme.surfaceAlt, borderColor: theme.border }]}
              placeholder="Title"
              placeholderTextColor={theme.textSecondary}
              value={title}
              onChangeText={setTitle}
            />
            <TextInput
              style={[styles.contentInput, { color: theme.text, backgroundColor: theme.surfaceAlt, borderColor: theme.border }]}
              placeholder="Write your note..."
              placeholderTextColor={theme.textSecondary}
              value={content}
              onChangeText={setContent}
              multiline
              textAlignVertical="top"
            />

            <TouchableOpacity style={[styles.saveButton, { backgroundColor: '#EC4899' }]} onPress={saveNote} activeOpacity={0.82}>
              <Ionicons name="save-outline" size={18} color="#fff" />
              <Text style={styles.saveButtonText}>Save Note</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: { padding: 14, paddingTop: 18, paddingBottom: 34 },
  hero: { borderRadius: 20, padding: 16, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', elevation: 2 },
  kicker: { fontSize: 11, fontWeight: '900', textTransform: 'uppercase' },
  title: { fontSize: 24, fontWeight: '900', marginTop: 2 },
  subtitle: { fontSize: 12, fontWeight: '700', marginTop: 4 },
  addButton: { flexDirection: 'row', alignItems: 'center', gap: 5, borderRadius: 15, paddingHorizontal: 14, paddingVertical: 11 },
  addButtonText: { color: '#fff', fontSize: 13, fontWeight: '900' },
  emptyCard: { alignItems: 'center', padding: 34, gap: 9, borderRadius: 18, marginTop: 12 },
  emptyTitle: { fontSize: 17, fontWeight: '900' },
  emptyText: { fontSize: 12, fontWeight: '600', textAlign: 'center', lineHeight: 18 },
  noteCard: { borderRadius: 18, padding: 15, marginTop: 10, elevation: 1, borderLeftWidth: 4, borderLeftColor: '#EC4899' },
  noteTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  codeChip: { borderRadius: 9, paddingHorizontal: 9, paddingVertical: 4 },
  codeText: { color: '#EC4899', fontSize: 11, fontWeight: '900' },
  noteDate: { fontSize: 11, fontWeight: '700' },
  noteTitle: { fontSize: 16, fontWeight: '900', marginTop: 10, lineHeight: 21 },
  noteContent: { fontSize: 13, fontWeight: '600', lineHeight: 19, marginTop: 6 },
  modalOverlay: { flex: 1, backgroundColor: 'rgba(15,23,42,0.55)', justifyContent: 'flex-end' },
  modalCard: { borderTopLeftRadius: 24, borderTopRightRadius: 24, padding: 18, paddingBottom: 34 },
  modalHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 },
  modalTitle: { fontSize: 20, fontWeight: '900' },
  subjectChips: { gap: 8, paddingBottom: 12 },
  subjectChip: { borderWidth: 1, borderRadius: 14, paddingHorizontal: 12, paddingVertical: 8 },
  subjectChipText: { fontSize: 12, fontWeight: '900' },
  input: { borderWidth: 1, borderRadius: 14, minHeight: 48, paddingHorizontal: 13, fontSize: 15, fontWeight: '700', marginBottom: 10 },
  contentInput: { borderWidth: 1, borderRadius: 14, minHeight: 150, padding: 13, fontSize: 14, lineHeight: 20, marginBottom: 14 },
  saveButton: { height: 50, borderRadius: 15, flexDirection: 'row', gap: 7, alignItems: 'center', justifyContent: 'center' },
  saveButtonText: { color: '#fff', fontSize: 15, fontWeight: '900' },
});
