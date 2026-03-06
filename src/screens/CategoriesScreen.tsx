import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  StyleSheet,
  Alert,
  TextInput,
  Modal,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect } from '@react-navigation/native';
import { useTheme } from '../context/ThemeContext';
import { Category } from '../types';
import {
  getCategories,
  createCategory,
  updateCategory,
  deleteCategory,
  getNotes,
} from '../services/StorageService';
import { spacing, fontSize, borderRadius } from '../constants/theme';

const COLORS = [
  '#6C5CE7', '#A29BFE', '#00B894', '#00CEC9', '#FDCB6E',
  '#FF7675', '#E17055', '#D63031', '#0984E3', '#74B9FF',
  '#55EFC4', '#FFEAA7', '#DFE6E9', '#636E72', '#2D3436',
];

const CategoriesScreen = () => {
  const { theme } = useTheme();
  const [categories, setCategories] = useState<Category[]>([]);
  const [noteCounts, setNoteCounts] = useState<Record<string, number>>({});
  const [showModal, setShowModal] = useState(false);
  const [editingCategory, setEditingCategory] = useState<Category | null>(null);
  const [categoryName, setCategoryName] = useState('');
  const [categoryColor, setCategoryColor] = useState(COLORS[0]);

  useFocusEffect(
    useCallback(() => {
      loadData();
    }, [])
  );

  const loadData = async () => {
    const [cats, notes] = await Promise.all([getCategories(), getNotes()]);
    setCategories(cats);

    const counts: Record<string, number> = {};
    notes
      .filter((n) => !n.isDeleted)
      .forEach((n) => {
        if (n.categoryId) {
          counts[n.categoryId] = (counts[n.categoryId] || 0) + 1;
        }
      });
    setNoteCounts(counts);
  };

  const openAddModal = () => {
    setEditingCategory(null);
    setCategoryName('');
    setCategoryColor(COLORS[0]);
    setShowModal(true);
  };

  const openEditModal = (category: Category) => {
    setEditingCategory(category);
    setCategoryName(category.name);
    setCategoryColor(category.color);
    setShowModal(true);
  };

  const handleSave = async () => {
    if (!categoryName.trim()) {
      Alert.alert('กรุณาใส่ชื่อหมวดหมู่');
      return;
    }

    if (editingCategory) {
      await updateCategory(editingCategory.id, categoryName.trim(), categoryColor);
    } else {
      await createCategory(categoryName.trim(), categoryColor);
    }
    setShowModal(false);
    loadData();
  };

  const handleDelete = (category: Category) => {
    Alert.alert(
      'ลบหมวดหมู่',
      `ต้องการลบ "${category.name}" หรือไม่?\nโน๊ตในหมวดหมู่นี้จะไม่ถูกลบ`,
      [
        { text: 'ยกเลิก', style: 'cancel' },
        {
          text: 'ลบ',
          style: 'destructive',
          onPress: async () => {
            await deleteCategory(category.id);
            loadData();
          },
        },
      ]
    );
  };

  const renderCategory = ({ item }: { item: Category }) => (
    <TouchableOpacity
      style={[styles.categoryItem, { backgroundColor: theme.surface, ...theme.cardShadow }]}
      onPress={() => openEditModal(item)}
      onLongPress={() => handleDelete(item)}
    >
      <View style={styles.categoryLeft}>
        <View style={[styles.colorCircle, { backgroundColor: item.color }]} />
        <View>
          <Text style={[styles.categoryName, { color: theme.text }]}>{item.name}</Text>
          <Text style={[styles.noteCount, { color: theme.textTertiary }]}>
            {noteCounts[item.id] || 0} โน๊ต
          </Text>
        </View>
      </View>
      <Ionicons name="chevron-forward" size={20} color={theme.textTertiary} />
    </TouchableOpacity>
  );

  return (
    <View style={[styles.container, { backgroundColor: theme.background }]}>
      {/* Header */}
      <View style={[styles.header, { backgroundColor: theme.background }]}>
        <Text style={[styles.headerTitle, { color: theme.text }]}>หมวดหมู่</Text>
        <TouchableOpacity
          style={[styles.addButton, { backgroundColor: theme.primary }]}
          onPress={openAddModal}
        >
          <Ionicons name="add" size={22} color="#FFF" />
        </TouchableOpacity>
      </View>

      <FlatList
        data={categories}
        renderItem={renderCategory}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
      />

      {/* Add/Edit Modal */}
      <Modal visible={showModal} transparent animationType="fade">
        <View style={styles.modalOverlay}>
          <View style={[styles.modalContent, { backgroundColor: theme.surface }]}>
            <Text style={[styles.modalTitle, { color: theme.text }]}>
              {editingCategory ? 'แก้ไขหมวดหมู่' : 'เพิ่มหมวดหมู่ใหม่'}
            </Text>

            <TextInput
              style={[
                styles.modalInput,
                { color: theme.text, borderColor: theme.border, backgroundColor: theme.surfaceVariant },
              ]}
              value={categoryName}
              onChangeText={setCategoryName}
              placeholder="ชื่อหมวดหมู่"
              placeholderTextColor={theme.textTertiary}
            />

            <Text style={[styles.colorLabel, { color: theme.textSecondary }]}>เลือกสี</Text>
            <View style={styles.colorGrid}>
              {COLORS.map((color) => (
                <TouchableOpacity
                  key={color}
                  style={[
                    styles.colorOption,
                    { backgroundColor: color },
                    categoryColor === color && styles.colorOptionSelected,
                  ]}
                  onPress={() => setCategoryColor(color)}
                >
                  {categoryColor === color && (
                    <Ionicons name="checkmark" size={16} color="#FFF" />
                  )}
                </TouchableOpacity>
              ))}
            </View>

            <View style={styles.modalActions}>
              <TouchableOpacity
                style={[styles.modalButton, { backgroundColor: theme.surfaceVariant }]}
                onPress={() => setShowModal(false)}
              >
                <Text style={[styles.modalButtonText, { color: theme.text }]}>ยกเลิก</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.modalButton, { backgroundColor: theme.primary }]}
                onPress={handleSave}
              >
                <Text style={[styles.modalButtonText, { color: '#FFF' }]}>บันทึก</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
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
  addButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
  },
  listContent: {
    paddingHorizontal: spacing.md,
    paddingBottom: spacing.xxl,
  },
  categoryItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: spacing.md,
    marginVertical: spacing.xs,
    borderRadius: borderRadius.md,
  },
  categoryLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  colorCircle: {
    width: 36,
    height: 36,
    borderRadius: 18,
  },
  categoryName: {
    fontSize: fontSize.md,
    fontWeight: '600',
  },
  noteCount: {
    fontSize: fontSize.xs,
    marginTop: 2,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    paddingHorizontal: spacing.lg,
  },
  modalContent: {
    borderRadius: borderRadius.lg,
    padding: spacing.lg,
  },
  modalTitle: {
    fontSize: fontSize.xl,
    fontWeight: '700',
    marginBottom: spacing.lg,
  },
  modalInput: {
    fontSize: fontSize.md,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm + 2,
    borderRadius: borderRadius.sm,
    borderWidth: 1,
    marginBottom: spacing.md,
  },
  colorLabel: {
    fontSize: fontSize.sm,
    fontWeight: '600',
    marginBottom: spacing.sm,
  },
  colorGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
    marginBottom: spacing.lg,
  },
  colorOption: {
    width: 36,
    height: 36,
    borderRadius: 18,
    justifyContent: 'center',
    alignItems: 'center',
  },
  colorOptionSelected: {
    borderWidth: 3,
    borderColor: '#FFF',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 4,
  },
  modalActions: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  modalButton: {
    flex: 1,
    paddingVertical: spacing.sm + 2,
    borderRadius: borderRadius.sm,
    alignItems: 'center',
  },
  modalButtonText: {
    fontSize: fontSize.md,
    fontWeight: '600',
  },
});

export default CategoriesScreen;
