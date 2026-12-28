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
    <Tabs style={{ flex: 1, backgroundColor: 'var(--color-background)' }}>
      {Platform.OS === 'web' && <title>beCertified</title>}
      <TabSlot
        style={{ flex: 1, marginTop: !hidden && width <= 740 ? 78 : 0 }}
      />
      <TabList asChild>
        <View
          role="tablist"
          style={{
            ...styles.nav,
            backgroundColor: 'var(--color-card)',
            ...(hidden ? { display: 'none' } : {}),
          }}
        >
          <Text
            className="hidden min-[381px]:flex"
            style={[styles.brand, { color: 'var(--color-foreground)' }]}
          >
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
      style={[
        styles.tab,
        { backgroundColor: isFocused ? 'var(--color-primary)' : 'transparent' },
      ]}
    >
      <Text
        style={[
          styles.label,
          {
            color: isFocused
              ? 'var(--color-primary-foreground)'
              : 'var(--color-muted-foreground)',
          },
        ]}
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
    gap: 2,
    borderRadius: 999,
    padding: 5,
    maxWidth: '95%',
    shadowColor: '#17243D',
    shadowOpacity: 0.1,
    shadowRadius: 15,
    shadowOffset: { width: 0, height: 5 },
  },
  brand: {
    fontWeight: '800',
    fontSize: 22,
    paddingHorizontal: 10,
  },
  tab: {
    minHeight: 44,
    paddingHorizontal: 11,
    justifyContent: 'center',
    borderRadius: 999,
  },
  label: { fontSize: 12, fontWeight: '600' },
});
