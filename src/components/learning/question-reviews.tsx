import { useEffect, useRef, useState, type ComponentRef } from 'react';
import {
  AccessibilityInfo,
  findNodeHandle,
  Platform,
  Pressable,
  ScrollView,
  Text as RNText,
  View,
} from 'react-native';
import { Text } from '@/components/ui/text';
import { useLanguage } from '@/i18n/language';
import type { QuestionReviewStore } from '@/application/learning/review-questions.use-case';
import type { QuestionReview } from '@/domain/learning/entities/question-review';
import { useStudyTime } from './use-study-time';

export function QuestionReviews({
  store,
  openLesson,
  close,
}: {
  store: QuestionReviewStore;
  openLesson: (id: string) => void;
  close: () => void;
}) {
  const { t, locale } = useLanguage();
  const studyError = useStudyTime(true);
  const [items, setItems] = useState<readonly QuestionReview[] | null>(null);
  const [answer, setAnswer] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(false);
  const saving = useRef(false);
  const heading = useRef<ComponentRef<typeof RNText>>(null);
  const item = items?.[0];
  async function load() {
    setError(false);
    try {
      setItems(await store.readReviews(locale));
    } catch {
      setError(true);
    }
  }
  useEffect(() => {
    void load();
  }, []);
  useEffect(() => {
    if (Platform.OS === 'web') heading.current?.focus();
    else {
      const node = findNodeHandle(heading.current);
      if (node) AccessibilityInfo.setAccessibilityFocus(node);
    }
  }, [item?.id]);
  async function submit(selected: string) {
    if (!item || saving.current || answer) return;
    saving.current = true;
    setBusy(true);
    setError(false);
    try {
      await store.answerReview(item.id, selected);
      setAnswer(selected);
    } catch {
      setError(true);
    } finally {
      saving.current = false;
      setBusy(false);
    }
  }
  return (
    <ScrollView contentContainerClassName="p-[24px] gap-[16px]">
      {studyError && (
        <Text accessibilityRole="alert">
          {locale === 'en'
            ? 'Study time not saved.'
            : 'Temps d’étude non sauvegardé.'}
        </Text>
      )}
      <Pressable
        accessibilityRole="button"
        disabled={busy}
        accessibilityState={{ disabled: busy }}
        onPress={close}
        className="min-h-[44px] justify-center"
      >
        <Text>{t.reviewClose}</Text>
      </Pressable>
      <Text
        ref={heading}
        tabIndex={-1}
        accessibilityRole="header"
        className="text-[24px] font-bold"
      >
        {item?.question.prompt ?? t.reviewTitle}
      </Text>
      {error && (
        <View accessibilityLiveRegion="polite">
          <Text>{t.reviewSaveError}</Text>
          {items === null && (
            <Pressable
              accessibilityRole="button"
              onPress={() => void load()}
              className="min-h-[44px] justify-center"
            >
              <Text>{t.reviewRetry}</Text>
            </Pressable>
          )}
        </View>
      )}
      {items?.length === 0 && <Text>{t.reviewEmpty}</Text>}
      {item && (
        <>
          {item.question.options.map((option) => (
            <Pressable
              key={option.id}
              accessibilityRole="button"
              accessibilityLabel={option.label}
              disabled={busy || answer !== null}
              accessibilityState={{ disabled: busy || answer !== null }}
              onPress={() => void submit(option.id)}
              className="min-h-[44px] justify-center rounded-[8px] border-[1px] border-[#A5B4A4] p-[10px]"
            >
              <Text>{option.label}</Text>
            </Pressable>
          ))}
          {answer && (
            <View accessibilityLiveRegion="polite" className="gap-[12px]">
              <Text>
                {answer === item.question.correctOptionId
                  ? t.correctAnswer
                  : t.incorrectAnswer}
              </Text>
              <Text>
                {
                  item.question.options.find(
                    (option) => option.id === item.question.correctOptionId,
                  )?.label
                }
              </Text>
              <Text>{item.question.explanation}</Text>
              <Pressable
                accessibilityRole="button"
                onPress={() => openLesson(item.lessonId)}
                className="min-h-[44px] justify-center"
              >
                <Text>{t.reviewLesson}</Text>
              </Pressable>
              <Pressable
                accessibilityRole="button"
                onPress={() => {
                  setAnswer(null);
                  setItems(items.slice(1));
                }}
                className="min-h-[44px] justify-center"
              >
                <Text>{t.reviewNext}</Text>
              </Pressable>
            </View>
          )}
        </>
      )}
    </ScrollView>
  );
}
