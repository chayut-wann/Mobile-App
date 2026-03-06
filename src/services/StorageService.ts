import AsyncStorage from '@react-native-async-storage/async-storage';
import { Note, Category } from '../types';
import { generateId } from '../utils/dateUtils';

const NOTES_KEY = '@notes';
const CATEGORIES_KEY = '@categories';

// ==================== NOTES ====================

export const getNotes = async (): Promise<Note[]> => {
  try {
    const data = await AsyncStorage.getItem(NOTES_KEY);
    return data ? JSON.parse(data) : [];
  } catch (error) {
    console.error('Error getting notes:', error);
    return [];
  }
};

export const saveNotes = async (notes: Note[]): Promise<void> => {
  try {
    await AsyncStorage.setItem(NOTES_KEY, JSON.stringify(notes));
  } catch (error) {
    console.error('Error saving notes:', error);
  }
};

export const createNote = async (note: Partial<Note>): Promise<Note> => {
  const notes = await getNotes();
  const now = new Date().toISOString();
  const newNote: Note = {
    id: generateId(),
    title: note.title || '',
    content: note.content || '',
    categoryId: note.categoryId || null,
    isPinned: false,
    isDeleted: false,
    deletedAt: null,
    attachments: note.attachments || [],
    createdAt: now,
    updatedAt: now,
  };
  notes.unshift(newNote);
  await saveNotes(notes);
  return newNote;
};

export const updateNote = async (id: string, updates: Partial<Note>): Promise<Note | null> => {
  const notes = await getNotes();
  const index = notes.findIndex((n) => n.id === id);
  if (index === -1) return null;

  notes[index] = {
    ...notes[index],
    ...updates,
    updatedAt: new Date().toISOString(),
  };
  await saveNotes(notes);
  return notes[index];
};

export const deleteNote = async (id: string): Promise<void> => {
  const notes = await getNotes();
  const index = notes.findIndex((n) => n.id === id);
  if (index === -1) return;

  notes[index].isDeleted = true;
  notes[index].deletedAt = new Date().toISOString();
  notes[index].updatedAt = new Date().toISOString();
  await saveNotes(notes);
};

export const restoreNote = async (id: string): Promise<void> => {
  const notes = await getNotes();
  const index = notes.findIndex((n) => n.id === id);
  if (index === -1) return;

  notes[index].isDeleted = false;
  notes[index].deletedAt = null;
  notes[index].updatedAt = new Date().toISOString();
  await saveNotes(notes);
};

export const permanentDeleteNote = async (id: string): Promise<void> => {
  const notes = await getNotes();
  const filtered = notes.filter((n) => n.id !== id);
  await saveNotes(filtered);
};

export const togglePinNote = async (id: string): Promise<void> => {
  const notes = await getNotes();
  const index = notes.findIndex((n) => n.id === id);
  if (index === -1) return;

  notes[index].isPinned = !notes[index].isPinned;
  notes[index].updatedAt = new Date().toISOString();
  await saveNotes(notes);
};

export const cleanupTrash = async (): Promise<void> => {
  const notes = await getNotes();
  const thirtyDaysAgo = new Date();
  thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

  const filtered = notes.filter((n) => {
    if (!n.isDeleted || !n.deletedAt) return true;
    return new Date(n.deletedAt) > thirtyDaysAgo;
  });
  await saveNotes(filtered);
};

// ==================== CATEGORIES ====================

export const getCategories = async (): Promise<Category[]> => {
  try {
    const data = await AsyncStorage.getItem(CATEGORIES_KEY);
    if (!data) {
      const defaults = getDefaultCategories();
      await saveCategories(defaults);
      return defaults;
    }
    return JSON.parse(data);
  } catch (error) {
    console.error('Error getting categories:', error);
    return [];
  }
};

const getDefaultCategories = (): Category[] => [
  { id: 'cat-1', name: 'ทั่วไป', color: '#6C5CE7', createdAt: new Date().toISOString() },
  { id: 'cat-2', name: 'งาน', color: '#00B894', createdAt: new Date().toISOString() },
  { id: 'cat-3', name: 'ส่วนตัว', color: '#FDCB6E', createdAt: new Date().toISOString() },
  { id: 'cat-4', name: 'ไอเดีย', color: '#FF7675', createdAt: new Date().toISOString() },
];

export const saveCategories = async (categories: Category[]): Promise<void> => {
  try {
    await AsyncStorage.setItem(CATEGORIES_KEY, JSON.stringify(categories));
  } catch (error) {
    console.error('Error saving categories:', error);
  }
};

export const createCategory = async (name: string, color: string): Promise<Category> => {
  const categories = await getCategories();
  const newCategory: Category = {
    id: generateId(),
    name,
    color,
    createdAt: new Date().toISOString(),
  };
  categories.push(newCategory);
  await saveCategories(categories);
  return newCategory;
};

export const updateCategory = async (id: string, name: string, color: string): Promise<void> => {
  const categories = await getCategories();
  const index = categories.findIndex((c) => c.id === id);
  if (index === -1) return;
  categories[index] = { ...categories[index], name, color };
  await saveCategories(categories);
};

export const deleteCategory = async (id: string): Promise<void> => {
  const categories = await getCategories();
  const filtered = categories.filter((c) => c.id !== id);
  await saveCategories(filtered);

  // Remove category from notes
  const notes = await getNotes();
  const updatedNotes = notes.map((n) =>
    n.categoryId === id ? { ...n, categoryId: null } : n
  );
  await saveNotes(updatedNotes);
};
