import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  TextInput,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Alert,
  KeyboardAvoidingView,
  Platform,
  Share,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import { useTheme } from '../context/ThemeContext';
import { Note, Category, Attachment } from '../types';
import {
  getNotes,
  getCategories,
  createNote,
  updateNote,
} from '../services/StorageService';
import { formatDateTime, generateId } from '../utils/dateUtils';
import RichTextToolbar from '../components/RichTextToolbar';
import MediaPicker from '../components/MediaPicker';
import CategoryBadge from '../components/CategoryBadge';
import { spacing, fontSize, borderRadius } from '../constants/theme';
import { RichEditor, RichToolbar, actions } from 'react-native-pell-rich-editor';

const NoteEditorScreen = ({ route, navigation }: any) => {
  const { theme, themeMode } = useTheme();
  const noteId = route.params?.noteId;
  const richEditorRef = useRef<RichEditor>(null);

  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [attachments, setAttachments] = useState<Attachment[]>([]);
  const [selectedCategoryId, setSelectedCategoryId] = useState<string | null>(null);
  const [categories, setCategories] = useState<Category[]>([]);
  const [createdAt, setCreatedAt] = useState('');
  const [updatedAt, setUpdatedAt] = useState('');
  const [showCategories, setShowCategories] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    const loadedCategories = await getCategories();
    setCategories(loadedCategories);

    if (noteId) {
      const notes = await getNotes();
      const note = notes.find((n) => n.id === noteId);
      if (note) {
        setTitle(note.title);
        setContent(note.content);
        setAttachments(note.attachments || []);
        setSelectedCategoryId(note.categoryId);
        setCreatedAt(note.createdAt);
        setUpdatedAt(note.updatedAt);
      }
    }
    setIsLoading(false);
  };

  const handleSave = async () => {
    if (!title.trim() && !content.trim()) {
      Alert.alert('ไม่สามารถบันทึกได้', 'กรุณาเพิ่มชื่อหรือเนื้อหาโน๊ต');
      return;
    }

    if (noteId) {
      await updateNote(noteId, {
        title,
        content,
        attachments,
        categoryId: selectedCategoryId,
      });
    } else {
      await createNote({
        title,
        content,
        attachments,
        categoryId: selectedCategoryId,
      });
    }
    navigation.goBack();
  };

  const handleShare = async () => {
    try {
      const plainText = content.replace(/<[^>]*>/g, '');
      await Share.share({
        title: title || 'โน๊ต',
        message: `${title}\n\n${plainText}`,
      });
    } catch (error) {
      console.error('Error sharing:', error);
    }
  };

  const pickImage = async () => {
    const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permission.granted) {
      Alert.alert('ต้องการสิทธิ์', 'กรุณาอนุญาตการเข้าถึงรูปภาพ');
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      quality: 0.8,
      allowsMultipleSelection: true,
    });

    if (!result.canceled) {
      const newAttachments: Attachment[] = result.assets.map((asset) => ({
        id: generateId(),
        type: 'image',
        uri: asset.uri,
        fileName: asset.fileName || 'image.jpg',
      }));
      setAttachments((prev) => [...prev, ...newAttachments]);
    }
  };

  const pickVideo = async () => {
    const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permission.granted) {
      Alert.alert('ต้องการสิทธิ์', 'กรุณาอนุญาตการเข้าถึงวิดีโอ');
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['videos'],
      quality: 0.8,
    });

    if (!result.canceled) {
      const asset = result.assets[0];
      const newAttachment: Attachment = {
        id: generateId(),
        type: 'video',
        uri: asset.uri,
        fileName: asset.fileName || 'video.mp4',
      };
      setAttachments((prev) => [...prev, newAttachment]);
    }
  };

  const removeAttachment = (id: string) => {
    setAttachments((prev) => prev.filter((a) => a.id !== id));
  };

  if (isLoading) {
    return (
      <View style={[styles.container, { backgroundColor: theme.background }]} />
    );
  }

  return (
    <KeyboardAvoidingView
      style={[styles.container, { backgroundColor: theme.background }]}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      {/* Header */}
      <View style={[styles.header, { backgroundColor: theme.background, borderBottomColor: theme.border }]}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.headerButton}>
          <Ionicons name="arrow-back" size={24} color={theme.text} />
        </TouchableOpacity>
        <View style={styles.headerActions}>
          <TouchableOpacity onPress={handleShare} style={styles.headerButton}>
            <Ionicons name="share-outline" size={22} color={theme.text} />
          </TouchableOpacity>
          <TouchableOpacity
            onPress={() => setShowCategories(!showCategories)}
            style={styles.headerButton}
          >
            <Ionicons name="folder-outline" size={22} color={theme.text} />
          </TouchableOpacity>
          <TouchableOpacity
            onPress={handleSave}
            style={[styles.saveButton, { backgroundColor: theme.primary }]}
          >
            <Ionicons name="checkmark" size={20} color="#FFF" />
            <Text style={styles.saveButtonText}>บันทึก</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Category Selector */}
      {showCategories && (
        <View style={[styles.categorySelector, { backgroundColor: theme.surface, borderBottomColor: theme.border }]}>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.categorySelectorContent}>
            <TouchableOpacity
              style={[
                styles.noCategoryButton,
                {
                  backgroundColor: !selectedCategoryId ? theme.primary + '20' : theme.surfaceVariant,
                },
              ]}
              onPress={() => setSelectedCategoryId(null)}
            >
              <Text style={[styles.noCategoryText, { color: !selectedCategoryId ? theme.primary : theme.textSecondary }]}>
                ไม่มีหมวด
              </Text>
            </TouchableOpacity>
            {categories.map((cat) => (
              <CategoryBadge
                key={cat.id}
                category={cat}
                isSelected={selectedCategoryId === cat.id}
                onPress={() => setSelectedCategoryId(cat.id)}
                size="medium"
              />
            ))}
          </ScrollView>
        </View>
      )}

      {/* Date info */}
      {createdAt && (
        <View style={[styles.dateInfo, { borderBottomColor: theme.border }]}>
          <Text style={[styles.dateText, { color: theme.textTertiary }]}>
            สร้าง: {formatDateTime(createdAt)}
          </Text>
          {updatedAt !== createdAt && (
            <Text style={[styles.dateText, { color: theme.textTertiary }]}>
              แก้ไข: {formatDateTime(updatedAt)}
            </Text>
          )}
        </View>
      )}

      {/* Title Input */}
      <TextInput
        style={[styles.titleInput, { color: theme.text }]}
        value={title}
        onChangeText={setTitle}
        placeholder="ชื่อโน๊ต"
        placeholderTextColor={theme.textTertiary}
        multiline={false}
      />

      {/* Attachments */}
      <MediaPicker attachments={attachments} onRemove={removeAttachment} />

      {/* Rich Text Editor */}
      <ScrollView style={styles.editorContainer} keyboardDismissMode="none">
        <RichEditor
          ref={richEditorRef}
          style={styles.richEditor}
          editorStyle={{
            backgroundColor: theme.background,
            color: theme.text,
            placeholderColor: theme.textTertiary,
            contentCSSText: `
              font-size: 16px;
              line-height: 24px;
              padding: 0 ${spacing.lg}px;
              min-height: 300px;
            `,
          }}
          initialContentHTML={content}
          onChange={(html) => setContent(html)}
          placeholder="เขียนโน๊ตของคุณที่นี่..."
        />
      </ScrollView>

      {/* Toolbar */}
      <RichTextToolbar
        onBold={() => richEditorRef.current?.sendAction(actions.setBold, 'result')}
        onItalic={() => richEditorRef.current?.sendAction(actions.setItalic, 'result')}
        onUnderline={() => richEditorRef.current?.sendAction(actions.setUnderline, 'result')}
        onHeading={() => richEditorRef.current?.sendAction(actions.heading2, 'result')}
        onBulletList={() => richEditorRef.current?.sendAction(actions.insertBulletsList, 'result')}
        onOrderedList={() => richEditorRef.current?.sendAction(actions.insertOrderedList, 'result')}
        onAddImage={pickImage}
        onAddVideo={pickVideo}
      />
    </KeyboardAvoidingView>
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
    paddingHorizontal: spacing.md,
    paddingTop: spacing.xxl + spacing.sm,
    paddingBottom: spacing.sm,
    borderBottomWidth: 1,
  },
  headerButton: {
    padding: spacing.sm,
  },
  headerActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
  },
  saveButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: borderRadius.full,
    gap: spacing.xs,
  },
  saveButtonText: {
    color: '#FFF',
    fontSize: fontSize.sm,
    fontWeight: '600',
  },
  categorySelector: {
    borderBottomWidth: 1,
    paddingVertical: spacing.sm,
  },
  categorySelectorContent: {
    paddingHorizontal: spacing.md,
    gap: spacing.sm,
  },
  noCategoryButton: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs + 2,
    borderRadius: borderRadius.full,
  },
  noCategoryText: {
    fontSize: fontSize.sm,
    fontWeight: '600',
  },
  dateInfo: {
    flexDirection: 'row',
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm,
    gap: spacing.lg,
    borderBottomWidth: 0.5,
  },
  dateText: {
    fontSize: fontSize.xs,
  },
  titleInput: {
    fontSize: fontSize.xl,
    fontWeight: '700',
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
  },
  editorContainer: {
    flex: 1,
  },
  richEditor: {
    minHeight: 300,
  },
});

export default NoteEditorScreen;
