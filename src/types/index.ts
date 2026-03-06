export interface Attachment {
  id: string;
  type: 'image' | 'video';
  uri: string;
  fileName: string;
}

export interface Note {
  id: string;
  title: string;
  content: string;
  categoryId: string | null;
  isPinned: boolean;
  isDeleted: boolean;
  deletedAt: string | null;
  attachments: Attachment[];
  createdAt: string;
  updatedAt: string;
}

export interface Category {
  id: string;
  name: string;
  color: string;
  createdAt: string;
}

export type SortOption = 'date-desc' | 'date-asc' | 'title-asc' | 'title-desc';

export type ThemeMode = 'light' | 'dark';
