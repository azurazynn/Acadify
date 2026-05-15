// screens/SubjectScreen.tsx
import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  TextInput,
  Modal,
  Alert,
  ScrollView,
  KeyboardTypeOptions,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useApp } from '../AppContext';
import { Subject } from '../types/navigation';
import { SUBJECT_COLORS } from '../constants/Colors';

/* ✅ MOVED OUTSIDE COMPONENT (IMPORTANT FIX) */
const Field = ({
  label,
  value,
  onChange,
  keyboard = 'default',
  caps = 'sentences',
  theme,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  keyboard?: KeyboardTypeOptions;
  caps?: 'none' | 'sentences' | 'words' | 'characters';
  theme: any;
}) => (
  <View style={{ marginBottom: 14 }}>
    <Text
      style={{
        color: theme.textSecondary,
        marginBottom: 6,
        fontWeight: '700',
        fontSize: 11,
      }}
    >
      {label}
    </Text>

    <TextInput
      style={{
        color: theme.text,
        borderColor: theme.border,
        backgroundColor: theme.surfaceAlt,
        borderWidth: 1.5,
        borderRadius: 10,
        paddingHorizontal: 14,
        height: 48,
        fontSize: 14,
      }}
      value={value}
      onChangeText={onChange}
      keyboardType={keyboard}
      autoCapitalize={caps}
      placeholderTextColor={theme.textSecondary + '60'}
    />
  </View>
);

const EMPTY: Omit<Subject, 'id'> = {
  code: '',
  name: '',
  professor: '',
  units: 3,
  color: SUBJECT_COLORS[0],
};

export default function SubjectScreen() {
  const { theme, subjects = [], setSubjects } = useApp() as any;

  const [modalVisible, setModalVisible] = useState(false);
  const [editing, setEditing] = useState<Subject | null>(null);
  const [form, setForm] = useState<Omit<Subject, 'id'>>(EMPTY);

  const openAdd = () => {
    setForm(EMPTY);
    setEditing(null);
    setModalVisible(true);
  };

  const openEdit = (s: Subject) => {
    setForm({
      code: s.code,
      name: s.name,
      professor: s.professor,
      units: s.units,
      color: s.color,
    });
    setEditing(s);
    setModalVisible(true);
  };

  const handleSave = useCallback(() => {
    if (!form.code.trim() || !form.name.trim()) {
      Alert.alert('Required', 'Subject code and name are required.');
      return;
    }

    if (editing) {
      setSubjects(
        subjects.map((s: Subject) =>
          s.id === editing.id ? { ...editing, ...form } : s
        )
      );
    } else {
      const colorIdx = subjects.length % SUBJECT_COLORS.length;

      setSubjects([
        ...subjects,
        {
          id: Date.now().toString(),
          ...form,
          color: SUBJECT_COLORS[colorIdx],
        },
      ]);
    }

    setModalVisible(false);
  }, [form, editing, subjects]);

  const handleDelete = (id: string) => {
    Alert.alert('Delete Subject', 'Remove this subject?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: () =>
          setSubjects(subjects.filter((s: Subject) => s.id !== id)),
      },
    ]);
  };

  return (
    <View style={[styles.container, { backgroundColor: theme.background }]}>
      {/* HEADER */}
      <View
        style={[
          styles.header,
          { backgroundColor: theme.surface, borderBottomColor: theme.border },
        ]}
      >
        <Text style={[styles.title, { color: theme.text }]}>Subjects</Text>

        <TouchableOpacity
          style={[styles.addBtn, { backgroundColor: theme.primary }]}
          onPress={openAdd}
        >
          <Ionicons name="add" size={20} color="#fff" />
          <Text style={styles.addBtnText}>Add Subject</Text>
        </TouchableOpacity>
      </View>

      {/* LIST */}
      <FlatList
        data={subjects}
        keyExtractor={(item: Subject) => item.id}
        contentContainerStyle={{ padding: 16 }}
        renderItem={({ item, index }) => {
          const accent =
            item.color || SUBJECT_COLORS[index % SUBJECT_COLORS.length];

          return (
            <View
              style={[
                styles.card,
                {
                  backgroundColor: theme.surface,
                  borderLeftColor: accent,
                },
              ]}
            >
              <View style={styles.cardMain}>
                <Text style={[styles.subjectName, { color: theme.text }]}>
                  {item.name}
                </Text>
              </View>

              <View style={styles.actions}>
                <TouchableOpacity
                  onPress={() => openEdit(item)}
                  style={styles.iconBtn}
                >
                  <Ionicons
                    name="pencil-outline"
                    size={18}
                    color={theme.primary}
                  />
                </TouchableOpacity>

                <TouchableOpacity
                  onPress={() => handleDelete(item.id)}
                  style={styles.iconBtn}
                >
                  <Ionicons
                    name="trash-outline"
                    size={18}
                    color="#EF4444"
                  />
                </TouchableOpacity>
              </View>
            </View>
          );
        }}
      />

      {/* MODAL */}
      <Modal visible={modalVisible} transparent animationType="slide">
        <View style={styles.overlay}>
          <KeyboardAvoidingView
            behavior={Platform.OS === 'ios' ? 'padding' : undefined}
            style={{ flex: 1, justifyContent: 'flex-end' }}
          >
            <View
              style={[
                styles.sheet,
                { backgroundColor: theme.surface },
              ]}
            >
              <View style={styles.sheetHeader}>
                <Text
                  style={[
                    styles.sheetTitle,
                    { color: theme.text },
                  ]}
                >
                  {editing ? 'Edit Subject' : 'New Subject'}
                </Text>

                <TouchableOpacity
                  onPress={() => setModalVisible(false)}
                >
                  <Ionicons
                    name="close"
                    size={24}
                    color={theme.textSecondary}
                  />
                </TouchableOpacity>
              </View>

              <ScrollView keyboardShouldPersistTaps="handled">
                <Field
                  label="Subject Code *"
                  value={form.code}
                  onChange={(v) =>
                    setForm({ ...form, code: v })
                  }
                  caps="characters"
                  theme={theme}
                />

                <Field
                  label="Subject Name *"
                  value={form.name}
                  onChange={(v) =>
                    setForm({ ...form, name: v })
                  }
                  caps="words"
                  theme={theme}
                />

                <Field
                  label="Professor"
                  value={form.professor}
                  onChange={(v) =>
                    setForm({ ...form, professor: v })
                  }
                  caps="words"
                  theme={theme}
                />

                <Field
                  label="Units"
                  value={String(form.units)}
                  onChange={(v) =>
                    setForm({
                      ...form,
                      units: parseInt(v) || 0,
                    })
                  }
                  keyboard="numeric"
                  theme={theme}
                />
              </ScrollView>

              <TouchableOpacity
                style={[
                  styles.saveBtn,
                  { backgroundColor: theme.primary },
                ]}
                onPress={handleSave}
              >
                <Text style={styles.saveBtnText}>
                  {editing ? 'Save Changes' : 'Add Subject'}
                </Text>
              </TouchableOpacity>
            </View>
          </KeyboardAvoidingView>
        </View>
      </Modal>
    </View>
  );
}

/* STYLES */
const styles = StyleSheet.create({
  container: { flex: 1 },

  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingTop: 20,
    paddingBottom: 18,
    borderBottomWidth: 1,
  },

  title: {
    fontSize: 24,
    fontWeight: '800',
  },

  addBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 18,
    paddingVertical: 10,
    borderRadius: 22,
    gap: 6,
  },

  addBtnText: {
    color: '#fff',
    fontWeight: '700',
    fontSize: 14,
  },

  card: {
    flexDirection: 'row',
    borderRadius: 14,
    marginBottom: 12,
    borderLeftWidth: 4,
    overflow: 'hidden',
    elevation: 2,
  },

  cardMain: {
    flex: 1,
    padding: 14,
  },

  subjectName: {
    fontSize: 15,
    fontWeight: '700',
  },

  actions: {
    justifyContent: 'center',
    paddingHorizontal: 12,
    gap: 12,
  },

  iconBtn: {
    padding: 4,
  },

  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'flex-end',
  },

  sheet: {
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 24,
    paddingBottom: 40,
    maxHeight: '85%',
  },

  sheetHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 20,
  },

  sheetTitle: {
    fontSize: 20,
    fontWeight: '800',
  },

  saveBtn: {
    height: 52,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 8,
  },

  saveBtnText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '800',
  },
});