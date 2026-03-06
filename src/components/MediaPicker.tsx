import React from 'react';
import {
  View,
  TouchableOpacity,
  Image,
  StyleSheet,
  FlatList,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../context/ThemeContext';
import { Attachment } from '../types';
import { spacing, borderRadius } from '../constants/theme';

interface MediaPickerProps {
  attachments: Attachment[];
  onRemove: (id: string) => void;
}

const MediaPicker: React.FC<MediaPickerProps> = ({ attachments, onRemove }) => {
  const { theme } = useTheme();

  if (attachments.length === 0) return null;

  const renderAttachment = ({ item }: { item: Attachment }) => (
    <View style={styles.mediaItem}>
      {item.type === 'image' ? (
        <Image source={{ uri: item.uri }} style={styles.media} resizeMode="cover" />
      ) : (
        <View style={[styles.media, styles.videoContainer, { backgroundColor: theme.surfaceVariant }]}>
          <Ionicons name="videocam" size={32} color={theme.textTertiary} />
        </View>
      )}
      <TouchableOpacity
        style={[styles.removeButton, { backgroundColor: theme.error }]}
        onPress={() => onRemove(item.id)}
      >
        <Ionicons name="close" size={14} color="#FFF" />
      </TouchableOpacity>
    </View>
  );

  return (
    <FlatList
      data={attachments}
      renderItem={renderAttachment}
      keyExtractor={(item) => item.id}
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={styles.list}
    />
  );
};

const styles = StyleSheet.create({
  list: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    gap: spacing.sm,
  },
  mediaItem: {
    position: 'relative',
    marginRight: spacing.sm,
  },
  media: {
    width: 100,
    height: 100,
    borderRadius: borderRadius.sm,
  },
  videoContainer: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  removeButton: {
    position: 'absolute',
    top: -6,
    right: -6,
    width: 22,
    height: 22,
    borderRadius: 11,
    justifyContent: 'center',
    alignItems: 'center',
  },
});

export default MediaPicker;
