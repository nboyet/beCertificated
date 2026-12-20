import { useContext } from 'react';
import { ReaderNavigation } from './learning/reader-navigation';
import { useLanguage } from '@/i18n/language';
import {
  Tabs,
  TabList,
  TabTrigger,
  TabSlot,
  type TabTriggerSlotProps,
} from 'expo-router/ui';
import {
  Pressable,
  Platform,
  StyleSheet,
  Text,
  View,
  useWindowDimensions,
} from 'react-native';

export default function AppTabs() {
  const { t } = useLanguage();
  const { hidden } = useContext(ReaderNavigation);
  const { width } = useWindowDimensions();
  return (
    <Tabs style={{ flex: 1 }}>
      {Platform.OS === 'web' && <title>beCertified</title>}
      <TabSlot
        style={{ flex: 1, marginTop: !hidden && width <= 740 ? 78 : 0 }}
      />
      <TabList asChild>
        <View
          role="tablist"
          style={hidden ? { ...styles.nav, display: 'none' } : styles.nav}
        >
          <Text className="hidden min-[381px]:flex" style={styles.brand}>
            bC<Text style={{ color: '#B46D4E' }}>.</Text>
          </Text>
          <TabTrigger name="lessons" href="/" asChild>
            <TabButton>{t.lessons}</TabButton>
          </TabTrigger>
          <TabTrigger name="downloads" href="/explore" asChild>
            <TabButton>{t.downloads}</TabButton>
          </TabTrigger>
          <TabTrigger name="account" href="/account" asChild>
            <TabButton>{t.account}</TabButton>
          </TabTrigger>
        </View>
      </TabList>
    </Tabs>
  );
}

function TabButton({
  children,
  isFocused,
  ref: _ref,
  ...props
}: TabTriggerSlotProps) {
  return (
    <Pressable
      {...props}
      accessibilityRole="tab"
      accessibilityState={{ selected: isFocused }}
      style={[styles.tab, isFocused ? styles.active : styles.inactive]}
    >
      <Text
        style={[styles.label, { color: isFocused ? '#FFFFFF' : '#52627B' }]}
      >
        {children}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  nav: {
    position: 'absolute',
    top: 14,
    alignSelf: 'center',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    borderRadius: 17,
    backgroundColor: '#FFFFFF',
    padding: 7,
    maxWidth: '95%',
    shadowColor: '#17243D',
    shadowOpacity: 0.1,
    shadowRadius: 15,
    shadowOffset: { width: 0, height: 5 },
  },
  brand: {
    fontWeight: '800',
    fontSize: 22,
    color: '#17243D',
    paddingHorizontal: 7,
  },
  tab: {
    minHeight: 44,
    paddingHorizontal: 10,
    justifyContent: 'center',
    borderRadius: 11,
  },
  active: { backgroundColor: '#2459D3' },
  inactive: { backgroundColor: 'transparent' },
  label: { fontSize: 11, fontWeight: '600' },
});
