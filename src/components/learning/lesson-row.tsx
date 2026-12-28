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
      className="flex-row items-center gap-[14px] min-h-[64px] py-[12px] active:opacity-[0.65]"
    >
      <View className="w-[32px] h-[32px] rounded-full bg-secondary items-center justify-center">
        <Text
          className={
            lesson.completed
              ? 'text-[17px] font-bold text-success'
              : 'text-[13px] text-muted-foreground'
          }
        >
          {lesson.completed ? '✓' : index + 1}
        </Text>
      </View>
      <View className="flex-1 gap-[2px]">
        <Text className="text-foreground text-[16px] font-semibold leading-[22px]">
          {lesson.title}
        </Text>
        <View className="flex-row flex-wrap items-center gap-x-[10px] gap-y-[3px]">
          {locked && (
            <Text className="text-muted-foreground text-[12px] leading-[19px]">
              Locked · sample access state
            </Text>
          )}
          {lesson.completed && (
            <Text className="text-success text-[12px] font-semibold">
              {t.completedBadge}
            </Text>
          )}
          {!locked && downloaded && (
            <Text className="text-muted-foreground text-[12px]">
              {t.offlineAvailableBadge}
            </Text>
          )}
        </View>
      </View>
      {!locked && (
        <Text className="text-[22px] text-muted-foreground px-[4px]">›</Text>
      )}
    </Pressable>
  );
}
