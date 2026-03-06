import React from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Switch,
  ScrollView,
  Linking,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../context/ThemeContext';
import { spacing, fontSize, borderRadius } from '../constants/theme';

const SettingsScreen = () => {
  const { theme, themeMode, toggleTheme } = useTheme();

  const SettingItem = ({
    icon,
    title,
    subtitle,
    rightElement,
    onPress,
  }: {
    icon: keyof typeof Ionicons.glyphMap;
    title: string;
    subtitle?: string;
    rightElement?: React.ReactNode;
    onPress?: () => void;
  }) => (
    <TouchableOpacity
      style={[styles.settingItem, { backgroundColor: theme.surface }]}
      onPress={onPress}
      activeOpacity={onPress ? 0.7 : 1}
    >
      <View style={[styles.settingIcon, { backgroundColor: theme.primary + '15' }]}>
        <Ionicons name={icon} size={20} color={theme.primary} />
      </View>
      <View style={styles.settingContent}>
        <Text style={[styles.settingTitle, { color: theme.text }]}>{title}</Text>
        {subtitle && (
          <Text style={[styles.settingSubtitle, { color: theme.textTertiary }]}>
            {subtitle}
          </Text>
        )}
      </View>
      {rightElement || (
        <Ionicons name="chevron-forward" size={20} color={theme.textTertiary} />
      )}
    </TouchableOpacity>
  );

  return (
    <ScrollView style={[styles.container, { backgroundColor: theme.background }]}>
      {/* Header */}
      <View style={[styles.header, { backgroundColor: theme.background }]}>
        <Text style={[styles.headerTitle, { color: theme.text }]}>ตั้งค่า</Text>
      </View>

      {/* Appearance */}
      <Text style={[styles.sectionTitle, { color: theme.textSecondary }]}>การแสดงผล</Text>
      <View style={styles.section}>
        <SettingItem
          icon="moon"
          title="โหมดมืด"
          subtitle={themeMode === 'dark' ? 'เปิดอยู่' : 'ปิดอยู่'}
          rightElement={
            <Switch
              value={themeMode === 'dark'}
              onValueChange={toggleTheme}
              trackColor={{ false: theme.border, true: theme.primary + '60' }}
              thumbColor={themeMode === 'dark' ? theme.primary : '#f4f3f4'}
            />
          }
        />
      </View>

      {/* About */}
      <Text style={[styles.sectionTitle, { color: theme.textSecondary }]}>เกี่ยวกับ</Text>
      <View style={styles.section}>
        <SettingItem
          icon="information-circle"
          title="เวอร์ชั่น"
          subtitle="1.0.0"
          rightElement={<View />}
        />
        <View style={[styles.divider, { backgroundColor: theme.border }]} />
        <SettingItem
          icon="code-slash"
          title="สร้างด้วย"
          subtitle="React Native + Expo"
          rightElement={<View />}
        />
      </View>

      {/* App Info */}
      <View style={styles.appInfo}>
        <View style={[styles.appIcon, { backgroundColor: theme.primary }]}>
          <Ionicons name="document-text" size={32} color="#FFF" />
        </View>
        <Text style={[styles.appName, { color: theme.text }]}>Note App</Text>
        <Text style={[styles.appDesc, { color: theme.textTertiary }]}>
          แอพจดโน๊ตสำหรับ Android & iOS
        </Text>
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.xxl + spacing.md,
    paddingBottom: spacing.md,
  },
  headerTitle: {
    fontSize: fontSize.title,
    fontWeight: '800',
  },
  sectionTitle: {
    fontSize: fontSize.sm,
    fontWeight: '600',
    textTransform: 'uppercase',
    letterSpacing: 1,
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.lg,
    paddingBottom: spacing.sm,
  },
  section: {
    marginHorizontal: spacing.md,
    borderRadius: borderRadius.md,
    overflow: 'hidden',
  },
  settingItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: spacing.md,
  },
  settingIcon: {
    width: 36,
    height: 36,
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: spacing.md,
  },
  settingContent: {
    flex: 1,
  },
  settingTitle: {
    fontSize: fontSize.md,
    fontWeight: '500',
  },
  settingSubtitle: {
    fontSize: fontSize.xs,
    marginTop: 2,
  },
  divider: {
    height: 0.5,
    marginLeft: spacing.xxl + spacing.lg,
  },
  appInfo: {
    alignItems: 'center',
    paddingVertical: spacing.xxl,
  },
  appIcon: {
    width: 64,
    height: 64,
    borderRadius: borderRadius.lg,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: spacing.md,
  },
  appName: {
    fontSize: fontSize.xl,
    fontWeight: '700',
  },
  appDesc: {
    fontSize: fontSize.sm,
    marginTop: spacing.xs,
  },
});

export default SettingsScreen;
