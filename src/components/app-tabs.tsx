import { useCSSVariable } from 'uniwind';
import { useContext } from 'react';
import { ReaderNavigation } from './learning/reader-navigation';
import { useLanguage } from '@/i18n/language';
import { NativeTabs } from 'expo-router/native-tabs';

export default function AppTabs() {
  const background = String(useCSSVariable('--color-background'));
  const secondary = String(useCSSVariable('--color-secondary'));
  const primary = String(useCSSVariable('--color-primary'));
  const muted_foreground = String(useCSSVariable('--color-muted-foreground'));

  const { t } = useLanguage();
  const { hidden } = useContext(ReaderNavigation);
  return (
    <NativeTabs
      hidden={hidden}
      backgroundColor={background}
      indicatorColor={secondary}
      tintColor={primary}
      iconColor={{ default: muted_foreground, selected: primary }}
      labelStyle={{
        default: { color: muted_foreground },
        selected: { color: primary },
      }}
    >
      <NativeTabs.Trigger name="index">
        <NativeTabs.Trigger.Label>{t.lessons}</NativeTabs.Trigger.Label>
        <NativeTabs.Trigger.Icon
          src={require('@/assets/images/tabIcons/home.png')}
          renderingMode="template"
        />
      </NativeTabs.Trigger>
      <NativeTabs.Trigger name="explore">
        <NativeTabs.Trigger.Label>{t.downloads}</NativeTabs.Trigger.Label>
        <NativeTabs.Trigger.Icon
          src={require('@/assets/images/tabIcons/explore.png')}
          renderingMode="template"
        />
      </NativeTabs.Trigger>
      <NativeTabs.Trigger name="account">
        <NativeTabs.Trigger.Label>{t.account}</NativeTabs.Trigger.Label>
        <NativeTabs.Trigger.Icon sf="person.crop.circle" md="account_circle" />
      </NativeTabs.Trigger>
    </NativeTabs>
  );
}
