import { useLanguage } from '@/i18n/language';
import { Text } from '@/components/ui/text';
import { Pressable, View } from 'react-native';
import type { LessonLocale } from '@/domain/learning/entities/lesson';

export type LessonRowData = {
  id: string;
  title: string;
  locale: LessonLocale;
  locked: boolean;
  downloaded: boolean;
  completed?: boolean;
};

export function LessonRow({
  lesson,
  index,
  open,
}: {
  lesson: LessonRowData;
  index: number;
  open: (id: string, language: LessonLocale) => Promise<void>;
}) {
  const { t } = useLanguage();
  const { locked, downloaded } = lesson;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={t.lessonLabel(
        lesson.title,
        lesson.locale,
        locked
          ? t.lockedSample
          : downloaded
            ? t.offlineAvailable
            : t.notDownloaded,
        !!lesson.completed,
      )}
      accessibilityState={{ disabled: locked }}
      disabled={locked}
      onPress={() => void open(lesson.id, lesson.locale)}
      className="flex-row items-center gap-[14px] py-[23px] border-b-[1px] border-[#E6EAF1] active:opacity-[0.65]"
    >
      <View
        style={lesson.completed ? { backgroundColor: '#E5F4ED' } : undefined}
        className="w-[36px] h-[36px] rounded-full bg-[#EEF2F8] items-center justify-center"
      >
        <Text
          className={
            lesson.completed
              ? 'text-[20px] font-bold text-[#087A61]'
              : 'text-[13px] text-[#52627B]'
          }
        >
          {lesson.completed ? '✓' : String(index + 1).padStart(2, '0')}
        </Text>
      </View>
      <View className="flex-1 gap-[5px]">
        <Text className="text-foreground text-[16px] font-semibold leading-[22px]">
          {lesson.title}
        </Text>
        <View className="flex-row flex-wrap items-center gap-x-[10px] gap-y-[3px]">
          <Text className="text-muted-foreground text-[12px] leading-[19px]">
            {locked
              ? 'Locked · sample access state'
              : t.lessonLanguage(lesson.locale)}
          </Text>
          {lesson.completed && (
            <Text className="text-[#087A61] text-[11px] font-semibold">
              {t.completedBadge}
            </Text>
          )}
          {!locked && (
            <Text
              className={
                downloaded
                  ? 'text-[#52627B] text-[11px] font-semibold'
                  : 'text-muted-foreground text-[12px] leading-[19px]'
              }
            >
              {downloaded ? t.offlineAvailableBadge : t.notDownloadedOnDevice}
            </Text>
          )}
        </View>
      </View>
      {!locked && <Text className="text-[23px] text-[#2459D3] p-[5px]">›</Text>}
    </Pressable>
  );
}
