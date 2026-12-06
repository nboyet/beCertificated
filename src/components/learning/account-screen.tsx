import { useIsFocused } from 'expo-router';
import {
  ScrollView,
  View,
  Pressable,
  useWindowDimensions,
  Platform,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Text } from '@/components/ui/text';
import { LanguageSelector, useLanguage } from '@/i18n/language';
import { lessonProgressStore } from '@/infrastructure/learning/lesson-progress-store';
import { useCourseProgress } from './use-course-progress';
import { CourseMastery } from './course-mastery';
import { ProfileColors } from './profile-colors';
import { StudyGoals } from './study-goals';

export function AccountScreen() {
  const { t, locale } = useLanguage();
  const { width } = useWindowDimensions();
  const active = useIsFocused();
  const progress = useCourseProgress(true, false, lessonProgressStore);
  const en = locale === 'en';
  const accent =
    progress.profile?.selected === 'blue'
      ? '#175CD3'
      : progress.profile?.selected === 'gold'
        ? '#856000'
        : '#08766F';
  return (
    <SafeAreaView
      style={{ flex: 1, backgroundColor: '#F7F7F2' }}
      edges={['top', 'left', 'right']}
    >
      <ScrollView
        contentContainerStyle={{ alignItems: 'center', paddingBottom: 100 }}
      >
        <View
          style={{
            paddingTop: Platform.OS === 'web' && width > 740 ? 100 : 28,
          }}
          role="main"
          className="w-full max-w-[1120px] px-[20px] gap-[28px]"
        >
          <View className="gap-[8px]">
            <Text
              accessibilityRole="header"
              aria-level={1}
              className="text-[36px] leading-[44px] font-extrabold tracking-[-1px] text-[#183332]"
            >
              {t.account}
            </Text>
          </View>
          <View
            style={{ flexDirection: width > 800 ? 'row' : 'column', gap: 28 }}
          >
            <View
              style={width > 800 ? { flex: 1, minWidth: 0 } : undefined}
              className="gap-[20px]"
            >
              {progress.error ? (
                <View className="gap-[12px]">
                  <Text accessibilityRole="alert">{t.progressReadError}</Text>
                  <Pressable
                    accessibilityRole="button"
                    onPress={() => void progress.refresh()}
                    className="min-h-[44px] justify-center"
                  >
                    <Text>{t.retryProgressRead}</Text>
                  </Pressable>
                </View>
              ) : !progress.xp ? (
                <Text>{t.progressLoading}</Text>
              ) : (
                <>
                  <View className="rounded-[22px] bg-[#E4EEE5] p-[24px] gap-[16px]">
                    <Text className="text-[13px] font-bold text-[#425C54]">
                      {en ? 'EXPERIENCE' : 'EXPÉRIENCE'}
                    </Text>
                    <Text
                      accessibilityLabel={t.xpTotal(progress.xp.total)}
                      style={{ color: accent }}
                      className="text-[64px] leading-[76px] font-extrabold tracking-[-3px]"
                    >
                      {progress.xp.total}
                      <Text className="text-[20px] tracking-normal"> XP</Text>
                    </Text>
                    <View
                      accessibilityRole="progressbar"
                      accessibilityLabel={t.xpNext(progress.xp.next)}
                      accessibilityValue={{
                        min: progress.xp.next - 100,
                        max: progress.xp.next,
                        now: progress.xp.total,
                      }}
                      className="h-[8px] rounded-full bg-[#CBDCD0] overflow-hidden"
                    >
                      <View
                        style={{
                          width: `${progress.xp.total % 100}%`,
                          backgroundColor: accent,
                          height: '100%',
                        }}
                      />
                    </View>
                    <Text className="text-[14px] text-[#425C54]">
                      {t.xpNext(progress.xp.next)}
                    </Text>
                  </View>
                  {progress.mastery && (
                    <View className="rounded-[20px] border border-[#D8E1D8] bg-[#FFFEF8] p-[24px] gap-[16px]">
                      <Text
                        accessibilityRole="header"
                        className="text-[20px] font-bold text-[#183332]"
                      >
                        AI-200
                      </Text>
                      <CourseMastery mastery={progress.mastery} />
                    </View>
                  )}
                </>
              )}
            </View>
            <View
              style={width > 800 ? { flex: 1, minWidth: 0 } : undefined}
              className="rounded-[20px] bg-[#FFFEF8] border border-[#D8E1D8] p-[24px] gap-[28px]"
            >
              <Text
                accessibilityRole="header"
                className="text-[22px] font-bold text-[#183332]"
              >
                {en ? 'Settings' : 'Réglages'}
              </Text>
              <StudyGoals active={active} />
              <View className="border-t border-[#D8E1D8] pt-[16px]">
                <LanguageSelector />
              </View>
              {progress.profile && (
                <View className="border-t border-[#D8E1D8] pt-[20px] gap-[12px]">
                  <Text accessibilityRole="header" className="font-bold">
                    {en ? 'Profile color' : 'Couleur du profil'}
                  </Text>
                  <ProfileColors
                    profile={progress.profile}
                    saving={progress.colorSaving}
                    error={progress.colorError}
                    equip={progress.equipColor}
                  />
                </View>
              )}
            </View>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
