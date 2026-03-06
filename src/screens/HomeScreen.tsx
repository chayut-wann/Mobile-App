import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  StyleSheet,
  Alert,
  ScrollView,
  StatusBar,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect } from '@react-navigation/native';
import { useTheme } from '../context/ThemeContext';
import { Note, Category, SortOption } from '../types';
import { getNotes, getCategories, deleteNote, togglePinNote } from '../services/StorageService';
import NoteCard from '../components/NoteCard';
import SearchBar from '../components/SearchBar';
import EmptyState from '../components/EmptyState';
import CategoryBadge from '../components/CategoryBadge';
import { spacing, fontSize, borderRadius } from '../constants/theme';

const HomeScreen = ({ navigation }: any) => {
  const { theme, themeMode } = useTheme();
  const [notes, setNotes] = useState<Note[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [sortOption, setSortOption] = useState<SortOption>('date-desc');
  const [showSortMenu, setShowSortMenu] = useState(false);

  useFocusEffect(
    useCallback(() => {
      loadData();
    }, [])
  );

  const loadData = async () => {
    const [loadedNotes, loadedCategories] = await Promise.all([
      getNotes(),
      getCategories(),
    ]);
    setNotes(loadedNotes.filter((n) => !n.isDeleted));
    setCategories(loadedCategories);
  };

  const filteredNotes = notes
    .filter((note) => {
      const matchesSearch =
        note.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        note.content.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesCategory = !selectedCategory || note.categoryId === selectedCategory;
      return matchesSearch && matchesCategory;
    })
    .sort((a, b) => {
      // Pinned notes always first
      if (a.isPinned && !b.isPinned) return -1;
      if (!a.isPinned && b.isPinned) return 1;

      switch (sortOption) {
        case 'date-desc':
          return new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime();
        case 'date-asc':
          return new Date(a.updatedAt).getTime() - new Date(b.updatedAt).getTime();
        case 'title-asc':
          return a.title.localeCompare(b.title);
        case 'title-desc':
          return b.title.localeCompare(a.title);
        default:
          return 0;
      }
    });

  const handleNotePress = (note: Note) => {
    navigation.navigate('NoteEditor', { noteId: note.id });
  };

  const handleNoteLongPress = (note: Note) => {
    Alert.alert(
      note.title || 'ไม่มีชื่อ',
      'เลือกสิ่งที่ต้องการทำ',
      [
        {
          text: note.isPinned ? 'เลิกปักหมุด' : 'ปักหมุด',
          onPress: async () => {
            await togglePinNote(note.id);
            loadData();
          },
        },
        {
          text: 'ลบ',
          style: 'destructive',
          onPress: () => {
            Alert.alert('ยืนยันการลบ', 'ต้องการลบโน๊ตนี้หรือไม่?', [
              { text: 'ยกเลิก', style: 'cancel' },
              {
                text: 'ลบ',
                style: 'destructive',
                onPress: async () => {
                  await deleteNote(note.id);
                  loadData();
                },
              },
            ]);
          },
        },
        { text: 'ยกเลิก', style: 'cancel' },
      ]
    );
  };

  const getCategoryForNote = (note: Note): Category | null => {
    return categories.find((c) => c.id === note.categoryId) || null;
  };

  const sortLabels: Record<SortOption, string> = {
    'date-desc': 'ใหม่สุด',
    'date-asc': 'เก่าสุด',
    'title-asc': 'ชื่อ A-Z',
    'title-desc': 'ชื่อ Z-A',
  };

  return (
    <View style={[styles.container, { backgroundColor: theme.background }]}>
      <StatusBar
        barStyle={themeMode === 'dark' ? 'light-content' : 'dark-content'}
        backgroundColor={theme.background}
      />

      {/* Header */}
      <View style={[styles.header, { backgroundColor: theme.background }]}>
        <View>
          <Text style={[styles.headerTitle, { color: theme.text }]}>โน๊ตของฉัน</Text>
          <Text style={[styles.headerSubtitle, { color: theme.textTertiary }]}>
            {filteredNotes.length} โน๊ต
          </Text>
        </View>
        <TouchableOpacity
          style={[styles.sortButton, { backgroundColor: theme.surfaceVariant }]}
          onPress={() => setShowSortMenu(!showSortMenu)}
        >
          <Ionicons name="swap-vertical" size={18} color={theme.text} />
          <Text style={[styles.sortText, { color: theme.text }]}>
            {sortLabels[sortOption]}
          </Text>
        </TouchableOpacity>
      </View>

      {/* Sort Menu */}
      {showSortMenu && (
        <View style={[styles.sortMenu, { backgroundColor: theme.surface, ...theme.cardShadow }]}>
          {(Object.keys(sortLabels) as SortOption[]).map((option) => (
            <TouchableOpacity
              key={option}
              style={[
                styles.sortMenuItem,
                sortOption === option && { backgroundColor: theme.primary + '15' },
              ]}
              onPress={() => {
                setSortOption(option);
                setShowSortMenu(false);
              }}
            >
              <Text
                style={[
                  styles.sortMenuText,
                  { color: sortOption === option ? theme.primary : theme.text },
                ]}
              >
                {sortLabels[option]}
              </Text>
              {sortOption === option && (
                <Ionicons name="checkmark" size={18} color={theme.primary} />
              )}
            </TouchableOpacity>
          ))}
        </View>
      )}

      {/* Search */}
      <SearchBar value={searchQuery} onChangeText={setSearchQuery} />

      {/* Category Filter */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.categoryFilter}
      >
        <TouchableOpacity
          style={[
            styles.allCategoryButton,
            {
              backgroundColor: !selectedCategory ? theme.primary : theme.surfaceVariant,
            },
          ]}
          onPress={() => setSelectedCategory(null)}
        >
          <Text
            style={[
              styles.allCategoryText,
              { color: !selectedCategory ? '#FFF' : theme.textSecondary },
            ]}
          >
            ทั้งหมด
          </Text>
        </TouchableOpacity>
        {categories.map((cat) => (
          <CategoryBadge
            key={cat.id}
            category={cat}
            isSelected={selectedCategory === cat.id}
            onPress={() =>
              setSelectedCategory(selectedCategory === cat.id ? null : cat.id)
            }
            size="medium"
          />
        ))}
      </ScrollView>

      {/* Notes List */}
      {filteredNotes.length === 0 ? (
        <EmptyState
          icon="document-text-outline"
          title="ยังไม่มีโน๊ต"
          subtitle='กดปุ่ม "+" เพื่อสร้างโน๊ตใหม่'
        />
      ) : (
        <FlatList
          data={filteredNotes}
          renderItem={({ item }) => (
            <NoteCard
              note={item}
              category={getCategoryForNote(item)}
              onPress={() => handleNotePress(item)}
              onLongPress={() => handleNoteLongPress(item)}
            />
          )}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.notesList}
          showsVerticalScrollIndicator={false}
        />
      )}

      {/* FAB */}
      <TouchableOpacity
        style={[styles.fab, { backgroundColor: theme.primary }]}
        onPress={() => navigation.navigate('NoteEditor', {})}
        activeOpacity={0.8}
      >
        <Ionicons name="add" size={28} color="#FFF" />
      </TouchableOpacity>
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
    paddingBottom: spacing.sm,
  },
  headerTitle: {
    fontSize: fontSize.title,
    fontWeight: '800',
  },
  headerSubtitle: {
    fontSize: fontSize.sm,
    marginTop: 2,
  },
  sortButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: borderRadius.full,
    gap: spacing.xs,
  },
  sortText: {
    fontSize: fontSize.sm,
    fontWeight: '500',
  },
  sortMenu: {
    position: 'absolute',
    top: 100,
    right: spacing.lg,
    borderRadius: borderRadius.md,
    zIndex: 100,
    minWidth: 150,
    overflow: 'hidden',
  },
  sortMenuItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm + 2,
  },
  sortMenuText: {
    fontSize: fontSize.md,
  },
  categoryFilter: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    gap: spacing.sm,
  },
  allCategoryButton: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs + 2,
    borderRadius: borderRadius.full,
  },
  allCategoryText: {
    fontSize: fontSize.sm,
    fontWeight: '600',
  },
  notesList: {
    paddingBottom: 100,
    paddingTop: spacing.xs,
  },
  fab: {
    position: 'absolute',
    bottom: spacing.lg,
    right: spacing.lg,
    width: 60,
    height: 60,
    borderRadius: 30,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#6C5CE7',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
});

export default HomeScreen;
