import { useCSSVariable } from 'uniwind';
import { useLanguage } from '@/i18n/language';
import { useEffect, useRef, useState, type ComponentRef } from 'react';
import {
  AccessibilityInfo,
  findNodeHandle,
  Platform,
  Pressable,
  Text as RNText,
  View,
} from 'react-native';
import { Text } from '@/components/ui/text';
import type { LessonQuiz as LessonQuizContent } from '@/domain/learning/entities/lesson-quiz';
import type { LessonProgressStore } from '@/application/learning/record-lesson-completion.use-case';
import {
  recordLessonQuizResult,
  type LessonQuizResult,
} from '@/application/learning/record-lesson-quiz-result.use-case';
import { LearningXp } from './learning-xp';

export function LessonQuiz({
  lessonId,
  quiz,
  progressStore,
  onReturn,
  onQuestionChange,
  onSavingChange,
}: {
  lessonId: string;
  quiz: LessonQuizContent;
  progressStore: LessonProgressStore;
  onReturn: () => void;
  onQuestionChange: () => void;
  onSavingChange: (saving: boolean) => void;
}) {
  const { t, locale } = useLanguage();
  const foreground = String(useCSSVariable('--color-foreground'));
  const border = String(useCSSVariable('--color-border'));
  const success = String(useCSSVariable('--color-success'));
  const destructive = String(useCSSVariable('--color-destructive'));

  const [answers, setAnswers] = useState<string[]>([]);
  const [index, setIndex] = useState(0);
  const [result, setResult] = useState<LessonQuizResult | null>(null);
  const [error, setError] = useState(false);
  const [busy, setBusy] = useState(false);
  const heading = useRef<ComponentRef<typeof RNText>>(null);
  const saving = useRef(false);
  const mounted = useRef(true);
  const question = quiz.questions[index];
  const answer = answers[index];
  const optionColor = (id: string) =>
    !answer
      ? null
      : id === question?.correctOptionId
        ? success
        : id === answer
          ? destructive
          : null;
  const optionMark = (id: string) =>
    !answer
      ? '○'
      : id === question?.correctOptionId
        ? '✓'
        : id === answer
          ? '✕'
          : '○';
  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
    };
  }, []);
  useEffect(() => {
    if (Platform.OS === 'web') heading.current?.focus();
    else {
      const node = findNodeHandle(heading.current);
      if (node) AccessibilityInfo.setAccessibilityFocus(node);
    }
  }, [index]);
  async function saveResult() {
    if (saving.current) return;
    saving.current = true;
    onSavingChange(true);
    setBusy(true);
    setError(false);
    try {
      const saved = await recordLessonQuizResult(
        lessonId,
        quiz,
        answers,
        progressStore,
        locale,
      );
      if (mounted.current) setResult(saved);
    } catch {
      if (mounted.current) setError(true);
    } finally {
      saving.current = false;
      if (mounted.current) {
        setBusy(false);
        onSavingChange(false);
      }
    }
  }
  return (
    <View className="gap-[16px]">
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={t.returnToLesson}
        disabled={busy}
        accessibilityState={{ disabled: busy }}
        onPress={onReturn}
        className="min-h-[44px] justify-center"
      >
        <Text className="text-primary font-bold">{t.returnToLessonButton}</Text>
      </Pressable>
      <Text
        ref={heading}
        tabIndex={-1}
        accessibilityRole="header"
        className="text-[21px] leading-[29px] font-bold"
      >
        {question ? question.prompt : t.quizResult}
      </Text>
      {question ? (
        <>
          <Text className="text-[13px] text-muted-foreground">
            {t.questionCount(index + 1, quiz.questions.length)}
          </Text>
          <View
            accessibilityRole="radiogroup"
            accessibilityLabel={question.prompt}
            className="gap-[10px]"
          >
            {question.options.map((option) =>
              Platform.OS === 'web' ? (
                <button
                  key={option.id}
                  type="button"
                  role="radio"
                  aria-checked={answer === option.id}
                  disabled={!!answer}
                  onClick={() =>
                    setAnswers((current) =>
                      current.length === index
                        ? [...current, option.id]
                        : current,
                    )
                  }
                  style={{
                    minHeight: 44,
                    display: 'flex',
                    alignItems: 'center',
                    gap: 10,
                    borderRadius: 14,
                    border: `1px solid ${optionColor(option.id) ?? border}`,
                    padding: 14,
                    fontSize: 16,
                    color: foreground,
                    background: 'transparent',
                    textAlign: 'left',
                  }}
                >
                  <Text aria-hidden className="text-primary">
                    {optionMark(option.id)}
                  </Text>
                  <Text className="flex-1">{option.label}</Text>
                </button>
              ) : (
                <Pressable
                  key={option.id}
                  accessibilityRole="radio"
                  accessibilityLabel={option.label}
                  accessibilityState={{
                    checked: answer === option.id,
                    disabled: !!answer,
                  }}
                  disabled={!!answer}
                  onPress={() =>
                    setAnswers((current) =>
                      current.length === index
                        ? [...current, option.id]
                        : current,
                    )
                  }
                  style={{ borderColor: optionColor(option.id) ?? border }}
                  className="min-h-[48px] flex-row items-center gap-[10px] rounded-[14px] border-[1px] p-[14px]"
                >
                  <Text aria-hidden className="text-primary">
                    {optionMark(option.id)}
                  </Text>
                  <Text className="flex-1">{option.label}</Text>
                </Pressable>
              ),
            )}
          </View>
          {answer && (
            <View
              accessibilityLiveRegion="polite"
              className="gap-[6px] rounded-[14px] bg-secondary p-[16px]"
            >
              <Text className="font-bold">
                {answer === question.correctOptionId
                  ? t.correctAnswer
                  : t.incorrectAnswer}
              </Text>
              <Text>{question.explanation}</Text>
            </View>
          )}
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={t.next}
            disabled={!answer}
            accessibilityState={{ disabled: !answer }}
            onPress={() => {
              onQuestionChange();
              setIndex(index + 1);
              if (index + 1 === quiz.questions.length) void saveResult();
            }}
            className={`min-h-[50px] items-center justify-center rounded-[14px] ${answer ? 'bg-primary' : 'bg-secondary'}`}
          >
            <Text
              className={
                answer
                  ? 'text-primary-foreground font-semibold'
                  : 'text-muted-foreground font-semibold'
              }
            >
              {t.next}
            </Text>
          </Pressable>
        </>
      ) : (
        <>
          {result && (
            <Text accessibilityLiveRegion="polite" className="font-bold">
              {t.score(result.correct, result.total)}
            </Text>
          )}
          {result && <LearningXp xp={result.xp} />}
          {busy ? (
            <Text accessibilityLiveRegion="polite">{t.progressSaving}</Text>
          ) : error ? (
            <>
              <Text accessibilityRole="alert">{t.progressSaveError}</Text>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={t.retryResultSave}
                onPress={() => void saveResult()}
                className="min-h-[44px] justify-center"
              >
                <Text className="text-primary font-bold">
                  {t.retryResultSave}
                </Text>
              </Pressable>
            </>
          ) : (
            <Text accessibilityLiveRegion="polite">
              {result?.validated ? t.lessonCompleted : t.rereadBeforeRetry}
            </Text>
          )}
        </>
      )}
    </View>
  );
}
