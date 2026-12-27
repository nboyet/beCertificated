import { useCallback, useState } from 'react';
import { useFocusEffect } from 'expo-router';
import { Pressable, View } from 'react-native';
import { Text } from '@/components/ui/text';
import { useLanguage } from '@/i18n/language';
import type { Lesson } from '@/domain/learning/entities/lesson';
import type { LessonProgressStore } from '@/application/learning/record-lesson-completion.use-case';
import type { QuestionReviewStore } from '@/application/learning/review-questions.use-case';
import { selectDailyStudy } from '@/application/learning/select-daily-study.use-case';
import { allPreviewLessons, allEnglishLessons } from './lesson-preview';

export function DailyStudy({
  review,
  open,
  store,
  saved,
  loading,
  storageError,
  refresh,
}: {
  review: () => void;
  open: (id: string) => void;
  store: Pick<LessonProgressStore, 'read'> &
    Pick<QuestionReviewStore, 'readReviews'>;
  saved: readonly Lesson[];
  loading: boolean;
  storageError: string | null;
  refresh: () => Promise<void>;
}) {
  const { t, locale } = useLanguage();
  const [next, setNext] = useState<
    { id: string; title: string } | 'review' | null
  >(null);
  const [error, setError] = useState(false);
  const [retry, setRetry] = useState(0);
  useFocusEffect(
    useCallback(() => {
      let active = true;
      setNext(null);
      setError(false);
      async function load() {
        try {
          const catalogue =
            locale === 'en' ? allEnglishLessons : allPreviewLessons;
          const eligibleIds =
            loading || storageError
              ? []
              : catalogue
                  .filter((lesson) =>
                    saved.some(
                      (item) => item.id === lesson.id && item.locale === locale,
                    ),
                  )
                  .map((lesson) => lesson.id);
          const action = await selectDailyStudy(locale, eligibleIds, store);
          if (action?.kind === 'review') {
            if (active) setNext('review');
            return;
          }
          if (storageError) throw new Error(storageError);
          if (action?.kind === 'lesson' && active)
            setNext(
              catalogue.find((lesson) => lesson.id === action.id) ?? null,
            );
        } catch {
          if (active) setError(true);
        }
      }
      void load();
      return () => {
        active = false;
      };
    }, [locale, retry, saved, loading, storageError, store]),
  );
  if (!next && !error) return null;
  return (
    <View className="gap-[8px] mb-[20px]">
      {error ? (
        <>
          <Text accessibilityRole="alert">{t.dailyStudyReadError}</Text>
          <Pressable
            accessibilityRole="button"
            className="min-h-[44px] justify-center"
            onPress={() => {
              void refresh();
              setRetry((value) => value + 1);
            }}
          >
            <Text>{t.reviewRetry}</Text>
          </Pressable>
        </>
      ) : (
        next && (
          <Pressable
            accessibilityRole="button"
            className="min-h-[48px] justify-center rounded-[8px] bg-primary p-[16px]"
            onPress={() => (next === 'review' ? review() : open(next.id))}
          >
            <Text className="text-primary-foreground font-bold">
              {next === 'review'
                ? t.dailyStudyReview
                : t.dailyStudyResume(next.title)}
            </Text>
          </Pressable>
        )
      )}
    </View>
  );
}
