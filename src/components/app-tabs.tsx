import { useContext } from 'react';
import { ReaderNavigation } from './learning/reader-navigation';
import { useLanguage } from '@/i18n/language';
import { NativeTabs } from 'expo-router/native-tabs';

export default function AppTabs() {
  const { t } = useLanguage();
  const { hidden } = useContext(ReaderNavigation);
  return (
    <NativeTabs
      hidden={hidden}
      backgroundColor="#F7F9FC"
      indicatorColor="#E3EBFF"
      labelStyle={{ selected: { color: '#2459D3' } }}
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
