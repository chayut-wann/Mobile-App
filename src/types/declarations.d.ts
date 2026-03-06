declare module '@expo/vector-icons' {
  import { ComponentType } from 'react';

  interface IconProps {
    name: string;
    size?: number;
    color?: string;
    style?: any;
  }

  type IconComponent = ComponentType<IconProps> & {
    glyphMap: Record<string, number>;
  };

  export const Ionicons: IconComponent;
  export const MaterialIcons: IconComponent;
  export const MaterialCommunityIcons: IconComponent;
  export const FontAwesome: IconComponent;
  export const FontAwesome5: IconComponent;
  export const FontAwesome6: IconComponent;
  export const Feather: IconComponent;
  export const AntDesign: IconComponent;
  export const Entypo: IconComponent;
  export const EvilIcons: IconComponent;
  export const Fontisto: IconComponent;
  export const Foundation: IconComponent;
  export const Octicons: IconComponent;
  export const SimpleLineIcons: IconComponent;
  export const Zocial: IconComponent;
}

declare module 'react-native-pell-rich-editor' {
  import React from 'react';
  import { ViewStyle } from 'react-native';

  interface RichEditorProps {
    ref?: any;
    style?: ViewStyle;
    editorStyle?: {
      backgroundColor?: string;
      color?: string;
      placeholderColor?: string;
      contentCSSText?: string;
      cssText?: string;
    };
    initialContentHTML?: string;
    onChange?: (html: string) => void;
    placeholder?: string;
    initialFocus?: boolean;
    disabled?: boolean;
    useContainer?: boolean;
  }

  export class RichEditor extends React.Component<RichEditorProps> {
    sendAction(action: string, data?: string): void;
    setContentHTML(html: string): void;
    getContentHtml(): Promise<string>;
    insertHTML(html: string): void;
    insertImage(url: string): void;
    insertVideo(url: string): void;
    focusContentEditor(): void;
    blurContentEditor(): void;
  }

  interface RichToolbarProps {
    editor?: React.RefObject<RichEditor>;
    actions?: string[];
    iconMap?: Record<string, any>;
    style?: ViewStyle;
    selectedIconTint?: string;
    disabledIconTint?: string;
    iconTint?: string;
    iconSize?: number;
  }

  export class RichToolbar extends React.Component<RichToolbarProps> {}

  export const actions: {
    setBold: string;
    setItalic: string;
    setUnderline: string;
    setStrikethrough: string;
    heading1: string;
    heading2: string;
    heading3: string;
    heading4: string;
    heading5: string;
    heading6: string;
    insertBulletsList: string;
    insertOrderedList: string;
    insertLink: string;
    insertImage: string;
    insertVideo: string;
    setSubscript: string;
    setSuperscript: string;
    alignLeft: string;
    alignCenter: string;
    alignRight: string;
    alignFull: string;
    code: string;
    line: string;
    undo: string;
    redo: string;
    checkboxList: string;
    fontSize: string;
    foreColor: string;
    hiliteColor: string;
    indent: string;
    outdent: string;
    removeFormat: string;
  };
}

declare module 'expo-av' {
  import { ComponentType } from 'react';
  import { ViewStyle } from 'react-native';

  export enum ResizeMode {
    CONTAIN = 'contain',
    COVER = 'cover',
    STRETCH = 'stretch',
  }

  interface VideoProps {
    source?: { uri: string } | number;
    style?: ViewStyle;
    resizeMode?: ResizeMode;
    shouldPlay?: boolean;
    isLooping?: boolean;
    useNativeControls?: boolean;
  }

  export class Video extends ComponentType<VideoProps> {}
}
