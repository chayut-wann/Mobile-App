import React from 'react';
import {
  View,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../context/ThemeContext';
import { spacing, borderRadius } from '../constants/theme';

interface RichTextToolbarProps {
  onBold: () => void;
  onItalic: () => void;
  onUnderline: () => void;
  onHeading: () => void;
  onBulletList: () => void;
  onOrderedList: () => void;
  onAddImage: () => void;
  onAddVideo: () => void;
}

const RichTextToolbar: React.FC<RichTextToolbarProps> = ({
  onBold,
  onItalic,
  onUnderline,
  onHeading,
  onBulletList,
  onOrderedList,
  onAddImage,
  onAddVideo,
}) => {
  const { theme } = useTheme();

  const ToolButton = ({
    icon,
    onPress,
  }: {
    icon: keyof typeof Ionicons.glyphMap;
    onPress: () => void;
  }) => (
    <TouchableOpacity
      style={[styles.toolButton, { backgroundColor: theme.surfaceVariant }]}
      onPress={onPress}
      activeOpacity={0.6}
    >
      <Ionicons name={icon} size={20} color={theme.text} />
    </TouchableOpacity>
  );

  return (
    <View style={[styles.container, { backgroundColor: theme.surface, borderTopColor: theme.border }]}>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        <ToolButton icon="text" onPress={onHeading} />
        <ToolButton icon="bold" onPress={onBold} />
        <ToolButton icon="italic" onPress={onItalic} />
        <ToolButton icon="underline" onPress={onUnderline} />
        <View style={[styles.divider, { backgroundColor: theme.border }]} />
        <ToolButton icon="list" onPress={onBulletList} />
        <ToolButton icon="reorder-four" onPress={onOrderedList} />
        <View style={[styles.divider, { backgroundColor: theme.border }]} />
        <ToolButton icon="image" onPress={onAddImage} />
        <ToolButton icon="videocam" onPress={onAddVideo} />
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    borderTopWidth: 1,
    paddingVertical: spacing.sm,
  },
  scrollContent: {
    paddingHorizontal: spacing.md,
    gap: spacing.sm,
    alignItems: 'center',
  },
  toolButton: {
    width: 40,
    height: 40,
    borderRadius: borderRadius.sm,
    justifyContent: 'center',
    alignItems: 'center',
  },
  divider: {
    width: 1,
    height: 24,
    marginHorizontal: spacing.xs,
  },
});

export default RichTextToolbar;
