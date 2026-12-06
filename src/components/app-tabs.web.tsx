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
  const { width } = useWindowDimensions();
  return (
    <Tabs style={{ flex: 1 }}>
      {Platform.OS === 'web' && <title>beCertified</title>}
      <TabSlot style={{ flex: 1, marginTop: width <= 740 ? 78 : 0 }} />
      <TabList asChild>
        <View role="tablist" style={styles.nav}>
          <Text className="hidden min-[381px]:flex" style={styles.brand}>
            bC<Text style={{ color: '#EF9A65' }}>.</Text>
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
        style={[styles.label, { color: isFocused ? '#FFFCEB' : '#C1D4C8' }]}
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
    backgroundColor: '#173F3B',
    padding: 7,
    maxWidth: '95%',
    shadowColor: '#142D21',
    shadowOpacity: 0.1,
    shadowRadius: 15,
    shadowOffset: { width: 0, height: 5 },
  },
  brand: {
    fontWeight: '800',
    fontSize: 22,
    color: '#FFFCEB',
    paddingHorizontal: 7,
  },
  tab: {
    minHeight: 44,
    paddingHorizontal: 10,
    justifyContent: 'center',
    borderRadius: 11,
  },
  active: { backgroundColor: '#355B50' },
  inactive: { backgroundColor: 'transparent' },
  label: { fontSize: 11, fontWeight: '600' },
});
