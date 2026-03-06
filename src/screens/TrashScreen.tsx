import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  StyleSheet,
  Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect } from '@react-navigation/native';
import { useTheme } from '../context/ThemeContext';
import { Note } from '../types';
import {
  getNotes,
  restoreNote,
  permanentDeleteNote,
} from '../services/StorageService';
import { formatDateTime } from '../utils/dateUtils';
import EmptyState from '../components/EmptyState';
import { spacing, fontSize, borderRadius } from '../constants/theme';

const TrashScreen = () => {
  const { theme } = useTheme();
  const [deletedNotes, setDeletedNotes] = useState<Note[]>([]);

  useFocusEffect(
    useCallback(() => {
      loadData();
    }, [])
  );

  const loadData = async () => {
    const notes = await getNotes();
    setDeletedNotes(
      notes
        .filter((n) => n.isDeleted)
        .sort(
          (a, b) =>
            new Date(b.deletedAt || 0).getTime() -
            new Date(a.deletedAt || 0).getTime()
        )
    );
  };

  const handleRestore = (note: Note) => {
    Alert.alert('กู้คืนโน๊ต', `ต้องการกู้คืน "${note.title || 'ไม่มีชื่อ'}" หรือไม่?`, [
      { text: 'ยกเลิก', style: 'cancel' },
      {
        text: 'กู้คืน',
        onPress: async () => {
          await restoreNote(note.id);
          loadData();
        },
      },
    ]);
  };

  const handlePermanentDelete = (note: Note) => {
    Alert.alert(
      'ลบถาวร',
      `ต้องการลบ "${note.title || 'ไม่มีชื่อ'}" อย่างถาวรหรือไม่?\nจะไม่สามารถกู้คืนได้`,
      [
        { text: 'ยกเลิก', style: 'cancel' },
        {
          text: 'ลบถาวร',
          style: 'destructive',
          onPress: async () => {
            await permanentDeleteNote(note.id);
            loadData();
          },
        },
      ]
    );
  };

  const handleEmptyTrash = () => {
    if (deletedNotes.length === 0) return;
    Alert.alert(
      'ล้างถังขยะ',
      'ต้องการลบโน๊ตทั้งหมดในถังขยะอย่างถาวรหรือไม่?',
      [
        { text: 'ยกเลิก', style: 'cancel' },
        {
          text: 'ลบทั้งหมด',
          style: 'destructive',
          onPress: async () => {
            for (const note of deletedNotes) {
              await permanentDeleteNote(note.id);
            }
            loadData();
          },
        },
      ]
    );
  };

  const getDaysRemaining = (deletedAt: string | null): number => {
    if (!deletedAt) return 30;
    const deleted = new Date(deletedAt);
    const expiry = new Date(deleted);
    expiry.setDate(expiry.getDate() + 30);
    const now = new Date();
    return Math.max(0, Math.ceil((expiry.getTime() - now.getTime()) / (1000 * 60 * 60 * 24)));
  };

  const renderItem = ({ item }: { item: Note }) => {
    const daysLeft = getDaysRemaining(item.deletedAt);
    return (
      <View style={[styles.noteItem, { backgroundColor: theme.surface, ...theme.cardShadow }]}>
        <View style={styles.noteContent}>
          <Text style={[styles.noteTitle, { color: theme.text }]} numberOfLines={1}>
            {item.title || 'ไม่มีชื่อ'}
          </Text>
          <Text style={[styles.noteDate, { color: theme.textTertiary }]}>
            ลบเมื่อ: {formatDateTime(item.deletedAt || item.updatedAt)}
          </Text>
          <Text
            style={[
              styles.daysLeft,
              { color: daysLeft <= 7 ? theme.error : theme.textTertiary },
            ]}
          >
            เหลือ {daysLeft} วัน
          </Text>
        </View>
        <View style={styles.noteActions}>
          <TouchableOpacity
            style={[styles.actionButton, { backgroundColor: theme.success + '20' }]}
            onPress={() => handleRestore(item)}
          >
            <Ionicons name="refresh" size={18} color={theme.success} />
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.actionButton, { backgroundColor: theme.error + '20' }]}
            onPress={() => handlePermanentDelete(item)}
          >
            <Ionicons name="trash" size={18} color={theme.error} />
          </TouchableOpacity>
        </View>
      </View>
    );
  };

  return (
    <View style={[styles.container, { backgroundColor: theme.background }]}>
      {/* Header */}
      <View style={[styles.header, { backgroundColor: theme.background }]}>
        <View>
          <Text style={[styles.headerTitle, { color: theme.text }]}>ถังขยะ</Text>
          <Text style={[styles.headerSubtitle, { color: theme.textTertiary }]}>
            โน๊ตจะถูกลบถาวรหลัง 30 วัน
          </Text>
        </View>
        {deletedNotes.length > 0 && (
          <TouchableOpacity
            style={[styles.emptyButton, { backgroundColor: theme.error + '15' }]}
            onPress={handleEmptyTrash}
          >
            <Ionicons name="trash-outline" size={16} color={theme.error} />
            <Text style={[styles.emptyButtonText, { color: theme.error }]}>ล้างทั้งหมด</Text>
          </TouchableOpacity>
        )}
      </View>

      {deletedNotes.length === 0 ? (
        <EmptyState
          icon="trash-outline"
          title="ถังขยะว่างเปล่า"
          subtitle="โน๊ตที่ถูกลบจะปรากฏที่นี่"
        />
      ) : (
        <FlatList
          data={deletedNotes}
          renderItem={renderItem}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
        />
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.xxl + spacing.md,
    paddingBottom: spacing.md,
  },
  headerTitle: {
    fontSize: fontSize.title,
    fontWeight: '800',
  },
  headerSubtitle: {
    fontSize: fontSize.xs,
    marginTop: 2,
  },
  emptyButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: borderRadius.full,
    gap: spacing.xs,
  },
  emptyButtonText: {
    fontSize: fontSize.sm,
    fontWeight: '600',
  },
  listContent: {
    paddingHorizontal: spacing.md,
    paddingBottom: spacing.xxl,
  },
  noteItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: spacing.md,
    marginVertical: spacing.xs,
    borderRadius: borderRadius.md,
  },
  noteContent: {
    flex: 1,
    marginRight: spacing.md,
  },
  noteTitle: {
    fontSize: fontSize.md,
    fontWeight: '600',
    marginBottom: 4,
  },
  noteDate: {
    fontSize: fontSize.xs,
  },
  daysLeft: {
    fontSize: fontSize.xs,
    marginTop: 2,
    fontWeight: '500',
  },
  noteActions: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  actionButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    justifyContent: 'center',
    alignItems: 'center',
  },
});

export default TrashScreen;
