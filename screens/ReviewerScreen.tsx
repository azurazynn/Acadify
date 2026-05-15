import React, { useMemo, useState } from 'react';
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useApp } from '../AppContext';

export default function ReviewerScreen() {
  const { theme, reviewers } = useApp();
  const [expandedId, setExpandedId] = useState<string | null>(reviewers[0]?.id ?? null);

  const sortedReviewers = useMemo(
    () => [...reviewers].sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()),
    [reviewers],
  );
  const flashcardCount = reviewers.reduce((sum, reviewer) => sum + (reviewer.flashcards?.length || 0), 0);
  const questionCount = reviewers.reduce((sum, reviewer) => sum + (reviewer.questions?.length || 0), 0);

  return (
    <ScrollView style={[styles.container, { backgroundColor: theme.background }]} contentContainerStyle={styles.content}>
      <View style={[styles.hero, { backgroundColor: theme.surface }]}>
        <View>
          <Text style={[styles.kicker, { color: '#8B5CF6' }]}>Reviewer & Quiz</Text>
          <Text style={[styles.title, { color: theme.text }]}>Study bank</Text>
          <Text style={[styles.subtitle, { color: theme.textSecondary }]}>
            {flashcardCount} flashcards - {questionCount} quiz questions
          </Text>
        </View>
        <View style={[styles.heroIcon, { backgroundColor: '#8B5CF620' }]}>
          <Ionicons name="library-outline" size={28} color="#8B5CF6" />
        </View>
      </View>

      {sortedReviewers.length === 0 ? (
        <View style={[styles.emptyCard, { backgroundColor: theme.surface }]}>
          <Ionicons name="albums-outline" size={44} color={theme.textSecondary} />
          <Text style={[styles.emptyTitle, { color: theme.text }]}>No reviewers yet</Text>
          <Text style={[styles.emptyText, { color: theme.textSecondary }]}>Flashcards and quizzes will appear here once saved.</Text>
        </View>
      ) : (
        sortedReviewers.map(reviewer => {
          const expanded = reviewer.id === expandedId;
          const firstCard = reviewer.flashcards?.[0];
          const firstQuestion = reviewer.questions?.[0];
          return (
            <View key={reviewer.id} style={[styles.reviewerCard, { backgroundColor: theme.surface }]}>
              <TouchableOpacity style={styles.reviewerHeader} onPress={() => setExpandedId(expanded ? null : reviewer.id)} activeOpacity={0.82}>
                <View style={[styles.subjectBadge, { backgroundColor: '#8B5CF618' }]}>
                  <Text style={styles.subjectCode}>{reviewer.subjectCode}</Text>
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={[styles.reviewerTitle, { color: theme.text }]} numberOfLines={1}>{reviewer.title}</Text>
                  <Text style={[styles.reviewerMeta, { color: theme.textSecondary }]} numberOfLines={1}>{reviewer.subjectName}</Text>
                </View>
                <Ionicons name={expanded ? 'chevron-up' : 'chevron-down'} size={18} color={theme.textSecondary} />
              </TouchableOpacity>

              <View style={styles.countRow}>
                <View style={[styles.countChip, { backgroundColor: '#14B8A618' }]}>
                  <Ionicons name="copy-outline" size={13} color="#14B8A6" />
                  <Text style={[styles.countText, { color: '#14B8A6' }]}>{reviewer.flashcards?.length || 0} cards</Text>
                </View>
                <View style={[styles.countChip, { backgroundColor: '#F59E0B18' }]}>
                  <Ionicons name="help-circle-outline" size={13} color="#F59E0B" />
                  <Text style={[styles.countText, { color: '#F59E0B' }]}>{reviewer.questions?.length || 0} quiz</Text>
                </View>
              </View>

              {expanded && (
                <View style={[styles.previewBox, { borderTopColor: theme.border }]}>
                  {firstCard && (
                    <View style={styles.previewItem}>
                      <Text style={[styles.previewLabel, { color: '#14B8A6' }]}>Flashcard</Text>
                      <Text style={[styles.previewQuestion, { color: theme.text }]} numberOfLines={2}>{firstCard.question}</Text>
                      <Text style={[styles.previewAnswer, { color: theme.textSecondary }]} numberOfLines={2}>{firstCard.answer}</Text>
                    </View>
                  )}
                  {firstQuestion && (
                    <View style={styles.previewItem}>
                      <Text style={[styles.previewLabel, { color: '#F59E0B' }]}>Quiz</Text>
                      <Text style={[styles.previewQuestion, { color: theme.text }]} numberOfLines={2}>{firstQuestion.question}</Text>
                      <Text style={[styles.previewAnswer, { color: theme.textSecondary }]} numberOfLines={1}>
                        Answer: {firstQuestion.correctAnswer}
                      </Text>
                    </View>
                  )}
                </View>
              )}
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
  hero: { borderRadius: 20, padding: 16, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', elevation: 2 },
  kicker: { fontSize: 11, fontWeight: '900', textTransform: 'uppercase' },
  title: { fontSize: 24, fontWeight: '900', marginTop: 2 },
  subtitle: { fontSize: 12, fontWeight: '700', marginTop: 4 },
  heroIcon: { width: 56, height: 56, borderRadius: 18, alignItems: 'center', justifyContent: 'center' },
  emptyCard: { alignItems: 'center', padding: 34, gap: 9, borderRadius: 18, marginTop: 12 },
  emptyTitle: { fontSize: 17, fontWeight: '900' },
  emptyText: { fontSize: 12, fontWeight: '600', textAlign: 'center' },
  reviewerCard: { borderRadius: 18, padding: 14, marginTop: 10, elevation: 1 },
  reviewerHeader: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  subjectBadge: { minWidth: 54, height: 44, borderRadius: 14, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 8 },
  subjectCode: { color: '#8B5CF6', fontSize: 11, fontWeight: '900' },
  reviewerTitle: { fontSize: 15, fontWeight: '900' },
  reviewerMeta: { fontSize: 11, fontWeight: '700', marginTop: 3 },
  countRow: { flexDirection: 'row', gap: 8, marginTop: 12 },
  countChip: { flexDirection: 'row', alignItems: 'center', gap: 5, borderRadius: 11, paddingHorizontal: 10, paddingVertical: 6 },
  countText: { fontSize: 11, fontWeight: '900' },
  previewBox: { borderTopWidth: 1, marginTop: 12, paddingTop: 12, gap: 12 },
  previewItem: { gap: 4 },
  previewLabel: { fontSize: 11, fontWeight: '900', textTransform: 'uppercase' },
  previewQuestion: { fontSize: 13, fontWeight: '900', lineHeight: 18 },
  previewAnswer: { fontSize: 12, fontWeight: '600', lineHeight: 17 },
});
