import React from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Image,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../context/ThemeContext';
import { Note, Category } from '../types';
import { formatRelativeTime } from '../utils/dateUtils';
import { spacing, fontSize, borderRadius } from '../constants/theme';

interface NoteCardProps {
  note: Note;
  category?: Category | null;
  onPress: () => void;
  onLongPress?: () => void;
}

const NoteCard: React.FC<NoteCardProps> = ({ note, category, onPress, onLongPress }) => {
  const { theme } = useTheme();

  const stripHtml = (html: string): string => {
    return html.replace(/<[^>]*>/g, '').trim();
  };

  const previewText = stripHtml(note.content).substring(0, 100);
  const hasAttachments = note.attachments && note.attachments.length > 0;
  const firstImage = note.attachments?.find((a) => a.type === 'image');

  return (
    <TouchableOpacity
      style={[
        styles.card,
        {
          backgroundColor: theme.surface,
          borderLeftColor: category?.color || theme.primary,
          ...theme.cardShadow,
        },
      ]}
      onPress={onPress}
      onLongPress={onLongPress}
      activeOpacity={0.7}
    >
      <View style={styles.cardContent}>
        <View style={styles.headerRow}>
          <Text
            style={[styles.title, { color: theme.text }]}
            numberOfLines={1}
          >
            {note.title || 'ไม่มีชื่อ'}
          </Text>
          {note.isPinned && (
            <Ionicons name="pin" size={16} color={theme.secondary} />
          )}
        </View>

        {previewText ? (
          <Text
            style={[styles.preview, { color: theme.textSecondary }]}
            numberOfLines={2}
          >
            {previewText}
          </Text>
        ) : null}

        {firstImage && (
          <Image
            source={{ uri: firstImage.uri }}
            style={styles.thumbnail}
            resizeMode="cover"
          />
        )}

        <View style={styles.footer}>
          <View style={styles.metaRow}>
            {category && (
              <View
                style={[
                  styles.categoryBadge,
                  { backgroundColor: category.color + '20' },
                ]}
              >
                <View
                  style={[styles.categoryDot, { backgroundColor: category.color }]}
                />
                <Text
                  style={[styles.categoryText, { color: category.color }]}
                  numberOfLines={1}
                >
                  {category.name}
                </Text>
              </View>
            )}
            {hasAttachments && (
              <View style={styles.attachmentIndicator}>
                <Ionicons
                  name="attach"
                  size={14}
                  color={theme.textTertiary}
                />
                <Text style={[styles.attachmentCount, { color: theme.textTertiary }]}>
                  {note.attachments.length}
                </Text>
              </View>
            )}
          </View>
          <Text style={[styles.date, { color: theme.textTertiary }]}>
            {formatRelativeTime(note.updatedAt)}
          </Text>
        </View>
      </View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  card: {
    borderRadius: borderRadius.md,
    marginHorizontal: spacing.md,
    marginVertical: spacing.xs,
    borderLeftWidth: 4,
    overflow: 'hidden',
  },
  cardContent: {
    padding: spacing.md,
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.xs,
  },
  title: {
    fontSize: fontSize.lg,
    fontWeight: '700',
    flex: 1,
    marginRight: spacing.sm,
  },
  preview: {
    fontSize: fontSize.sm,
    lineHeight: 20,
    marginBottom: spacing.sm,
  },
  thumbnail: {
    width: '100%',
    height: 120,
    borderRadius: borderRadius.sm,
    marginBottom: spacing.sm,
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  categoryBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.sm,
    paddingVertical: 3,
    borderRadius: borderRadius.full,
  },
  categoryDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    marginRight: 4,
  },
  categoryText: {
    fontSize: fontSize.xs,
    fontWeight: '600',
  },
  attachmentIndicator: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
  },
  attachmentCount: {
    fontSize: fontSize.xs,
  },
  date: {
    fontSize: fontSize.xs,
  },
});

export default NoteCard;
