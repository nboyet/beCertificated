import { useCSSVariable } from 'uniwind';
import { useLanguage } from '@/i18n/language';
import { useEffect, useRef, useState, type ComponentRef } from 'react';
import {
  AccessibilityInfo,
  AppState,
  findNodeHandle,
  Platform,
  Pressable,
  ScrollView,
  Text as RNText,
  View,
} from 'react-native';
import { Text } from '@/components/ui/text';
import {
  createMockExam,
  type MockExamStore,
} from '@/application/learning/run-mock-exam.use-case';
import type { LessonQuiz } from '@/domain/learning/entities/lesson-quiz';
import { useStudyTime } from './use-study-time';

export function MockExam({
  store,
  questions,
  full = false,
  close,
}: {
  store: MockExamStore;
  questions: LessonQuiz['questions'];
  full?: boolean;
  close: () => void;
}) {
  const { t, locale } = useLanguage();
  const foreground = String(useCSSVariable('--color-foreground'));
  const border = String(useCSSVariable('--color-border'));

  const durationMinutes = full ? 60 : 12;
  const [exam] = useState(() =>
    createMockExam(store, questions, Date.now, durationMinutes, locale),
  );
  const [state, setState] = useState(exam.snapshot);
  const studyError = useStudyTime(
    state.loaded &&
      state.attempt !== null &&
      !state.error &&
      !state.busy &&
      !state.locked,
  );
  const [clock, setClock] = useState(Date.now);
  const heading = useRef<ComponentRef<typeof RNText>>(null);
  const resultHeading = useRef<ComponentRef<typeof RNText>>(null);
  const scroll = useRef<ComponentRef<typeof ScrollView>>(null);
  useEffect(() => {
    const unsubscribe = exam.subscribe(() => {
      setState(exam.snapshot());
      setClock(Date.now());
    });
    void exam.load();
    if (Platform.OS === 'web') heading.current?.focus();
    else {
      const node = findNodeHandle(heading.current);
      if (node) AccessibilityInfo.setAccessibilityFocus(node);
    }
    return unsubscribe;
  }, [exam]);
  const deadline = state.attempt?.deadline;
  const finished = !!state.attempt?.result;
  useEffect(() => {
    if (deadline == null || finished) return;
    const refresh = () => {
      setClock(Date.now());
      void exam.checkExpiry();
    };
    const interval = setInterval(refresh, 1000);
    const subscription = AppState.addEventListener('change', (status) => {
      if (status === 'active') refresh();
    });
    refresh();
    return () => {
      clearInterval(interval);
      subscription.remove();
    };
  }, [exam, deadline, finished]);
  const remaining =
    deadline == null ? null : Math.max(0, Math.ceil((deadline - clock) / 1000));
  const disabled = state.busy || state.locked;
  const result = state.attempt?.result;
  useEffect(() => {
    if (!result) return;
    scroll.current?.scrollTo({ y: 0, animated: false });
    if (Platform.OS === 'web') resultHeading.current?.focus();
    else {
      const node = findNodeHandle(resultHeading.current);
      if (node) AccessibilityInfo.setAccessibilityFocus(node);
    }
  }, [result]);
  const buttonClass =
    'min-h-[44px] justify-center rounded-[8px] border-[1px] border-border p-[10px]';
  return (
    <View className="flex-1">
      {studyError && (
        <Text accessibilityRole="alert">
          {locale === 'en'
            ? 'Study time not saved.'
            : 'Temps d’étude non sauvegardé.'}
        </Text>
      )}
      {state.error && (
        <View className="gap-[8px] bg-secondary p-[12px]">
          <Text accessibilityRole="alert">{t.examStorageError}</Text>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={t.retry}
            disabled={state.busy}
            accessibilityState={{ disabled: state.busy }}
            onPress={() => void exam.retry()}
            className={buttonClass}
          >
            <Text className="text-primary font-bold">{t.retry}</Text>
          </Pressable>
        </View>
      )}
      {state.attempt && !result && remaining !== null && (
        <View className="items-center bg-card p-[12px]">
          <Text className="text-[20px] font-bold">
            {t.timeRemaining(
              `${Math.floor(remaining / 60)}`.padStart(2, '0') +
                ':' +
                `${remaining % 60}`.padStart(2, '0'),
            )}
          </Text>
        </View>
      )}
      <ScrollView
        ref={scroll}
        contentContainerClassName="items-center pb-[120px]"
      >
        <View className="w-[100%] max-w-[900px] px-[24px] pt-[48px] gap-[20px]">
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={t.returnToCourse}
            disabled={state.busy}
            accessibilityState={{ disabled: state.busy }}
            onPress={() => {
              if (!exam.snapshot().busy) close();
            }}
            className="min-h-[44px] justify-center"
          >
            <Text className="text-primary font-bold">
              {t.returnToCourseButton}
            </Text>
          </Pressable>
          <Text
            ref={heading}
            tabIndex={-1}
            accessibilityRole="header"
            className="text-[32px] font-extrabold text-foreground"
          >
            {full ? t.fullExamTitle : t.shortExamTitle}
          </Text>
          <Text className="text-[15px] leading-[23px] text-muted-foreground">
            {full ? t.fullExamDescription : t.shortExamDescription}
          </Text>
          {!state.loaded && !state.error && <Text>{t.examLoading}</Text>}
          {state.loaded && (!state.attempt || result) && (
            <View className="gap-[12px]">
              {result && (
                <Text
                  ref={resultHeading}
                  tabIndex={-1}
                  accessibilityRole="header"
                  accessibilityLiveRegion="polite"
                  className="text-[24px] font-bold"
                >
                  {t.score(result.correct, result.total)}
                </Text>
              )}
              {result && (
                <Text
                  accessibilityRole="header"
                  className="text-[20px] font-bold"
                >
                  {t.newExam}
                </Text>
              )}
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={t.startUntimed}
                disabled={state.busy}
                accessibilityState={{ disabled: state.busy }}
                onPress={() => {
                  scroll.current?.scrollTo({ y: 0, animated: false });
                  void exam.start(false);
                }}
                className={buttonClass}
              >
                <Text className="text-primary font-bold">{t.startUntimed}</Text>
              </Pressable>
              <View className="rounded-[8px] bg-secondary p-[12px] gap-[6px]">
                <Text>{t.timerContinues}</Text>
                <Text className="text-[12px]">
                  {t.duration(durationMinutes)}
                </Text>
              </View>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={t.startTimed}
                disabled={state.busy}
                accessibilityState={{ disabled: state.busy }}
                onPress={() => {
                  scroll.current?.scrollTo({ y: 0, animated: false });
                  void exam.start(true);
                }}
                className={buttonClass}
              >
                <Text className="text-primary font-bold">{t.startTimed}</Text>
              </Pressable>
            </View>
          )}
          {state.attempt && !result && (
            <>
              {state.locked && <Text>{t.examFinishedSavingRequired}</Text>}
              {questions.map((question, index) => (
                <View
                  key={question.id}
                  className="gap-[10px] rounded-[12px] bg-card p-[18px]"
                >
                  <Text className="font-bold text-[18px]">
                    {t.examQuestion(index + 1, question.prompt)}
                  </Text>
                  <View
                    accessible={Platform.OS === 'web'}
                    accessibilityRole="radiogroup"
                    accessibilityLabel={t.examQuestion(
                      index + 1,
                      question.prompt,
                    )}
                    className="gap-[8px]"
                  >
                    {question.options.map((option, optionIndex) => {
                      const checked =
                        state.attempt?.answers[index] === option.id;
                      return Platform.OS === 'web' ? (
                        <button
                          key={option.id}
                          type="button"
                          role="radio"
                          aria-checked={checked}
                          aria-disabled={disabled}
                          disabled={state.locked}
                          tabIndex={
                            checked ||
                            (state.attempt?.answers[index] === null &&
                              optionIndex === 0)
                              ? 0
                              : -1
                          }
                          onClick={() => void exam.answer(index, option.id)}
                          onKeyDown={(event) => {
                            if (disabled) return;
                            const keys = [
                              'ArrowRight',
                              'ArrowDown',
                              'ArrowLeft',
                              'ArrowUp',
                              'Home',
                              'End',
                            ];
                            if (!keys.includes(event.key)) return;
                            event.preventDefault();
                            const next =
                              event.key === 'Home'
                                ? 0
                                : event.key === 'End'
                                  ? question.options.length - 1
                                  : (optionIndex +
                                      (event.key === 'ArrowRight' ||
                                      event.key === 'ArrowDown'
                                        ? 1
                                        : -1) +
                                      question.options.length) %
                                    question.options.length;
                            const buttons =
                              event.currentTarget.parentElement?.querySelectorAll<HTMLButtonElement>(
                                'button',
                              );
                            buttons?.[next]?.focus();
                            void exam.answer(index, question.options[next].id);
                          }}
                          style={{
                            minHeight: 44,
                            display: 'flex',
                            alignItems: 'center',
                            gap: 10,
                            borderRadius: 8,
                            border: `1px solid ${border}`,
                            padding: 10,
                            color: foreground,
                            background: 'transparent',
                            textAlign: 'left',
                          }}
                        >
                          <Text aria-hidden>{checked ? '◉' : '○'}</Text>
                          <Text className="flex-1">{option.label}</Text>
                        </button>
                      ) : (
                        <Pressable
                          key={option.id}
                          accessibilityRole="radio"
                          accessibilityLabel={option.label}
                          accessibilityState={{ checked, disabled }}
                          disabled={disabled}
                          onPress={() => void exam.answer(index, option.id)}
                          className="min-h-[44px] flex-row items-center gap-[10px] rounded-[8px] border-[1px] border-border p-[10px]"
                        >
                          <Text aria-hidden>{checked ? '◉' : '○'}</Text>
                          <Text className="flex-1">{option.label}</Text>
                        </Pressable>
                      );
                    })}
                  </View>
                </View>
              ))}
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={t.finishExam}
                disabled={disabled}
                accessibilityState={{ disabled }}
                onPress={() => void exam.finish()}
                className={buttonClass}
              >
                <Text className="text-primary font-bold">{t.finishExam}</Text>
              </Pressable>
            </>
          )}
          {result && (
            <View className="gap-[20px]">
              <Text
                accessibilityRole="header"
                className="text-[24px] font-bold"
              >
                {t.corrections}
              </Text>
              {questions.map((question, index) => (
                <View
                  key={question.id}
                  className="gap-[8px] rounded-[12px] bg-card p-[18px]"
                >
                  <Text className="font-bold">
                    {t.examQuestion(index + 1, question.prompt)}
                  </Text>
                  <Text>
                    {t.yourAnswer(
                      question.options.find(
                        (option) => option.id === state.attempt?.answers[index],
                      )?.label ?? t.unanswered,
                    )}
                  </Text>
                  <Text className="font-bold">
                    {t.correctAnswerLabel(
                      question.options.find(
                        (option) => option.id === question.correctOptionId,
                      )?.label ?? '',
                    )}
                  </Text>
                  <Text>{question.explanation}</Text>
                </View>
              ))}
            </View>
          )}
        </View>
      </ScrollView>
    </View>
  );
}
