import { useCSSVariable } from 'uniwind';
import { useLanguage } from '@/i18n/language';
import { useId, useState } from 'react';
import { Platform, Pressable, TextInput, View } from 'react-native';
import { Text } from '@/components/ui/text';
import type { LessonPractice as Practice } from '@/domain/learning/entities/lesson-practice';
import { evaluateLessonPractice } from '@/application/learning/evaluate-lesson-practice.use-case';

export function LessonPractice({
  practice,
  onReturn,
}: {
  practice: Practice;
  onReturn: () => void;
}) {
  const { t } = useLanguage();
  const foreground = String(useCSSVariable('--color-foreground'));
  const border = String(useCSSVariable('--color-border'));
  const primary = String(useCSSVariable('--color-primary'));

  const [reference, setReference] = useState('');
  const [selection, setSelection] = useState(() => new Map<string, string>());
  const [feedback, setFeedback] = useState<ReturnType<
    typeof evaluateLessonPractice
  > | null>(null);
  const group = useId();
  const ready =
    reference.length > 0 &&
    practice.questions.every((question) => selection.has(question.id));
  function reset() {
    setReference('');
    setSelection(new Map());
    setFeedback(null);
  }
  function submit() {
    if (ready && !feedback)
      setFeedback(evaluateLessonPractice(practice, reference, selection));
  }
  const responses = feedback && (
    <View accessibilityLiveRegion="polite" className="gap-[12px]">
      {feedback.map((answer, index) => (
        <View key={index} className="gap-[6px]">
          <Text className="font-bold">
            {answer.correct ? t.correctAnswer : t.incorrectAnswer}
          </Text>
          <Text>{answer.explanation}</Text>
        </View>
      ))}
    </View>
  );
  const fields = (
    <>
      <Text accessibilityRole="header" className="text-[24px] font-bold">
        {t.practice}
      </Text>
      <Text>{practice.instruction}</Text>
      <View
        accessible={Platform.OS === 'web'}
        accessibilityLabel={
          Platform.OS === 'web' ? t.simulatedTagsDigests : undefined
        }
        className="gap-[8px] bg-secondary p-[12px] rounded-[8px]"
      >
        {practice.tags.map((item) =>
          Platform.OS === 'web' ? (
            <span
              key={item.tag}
              style={{ overflowWrap: 'anywhere', color: foreground }}
            >
              {item.tag} : {item.digest}
            </span>
          ) : (
            <Text selectable key={item.tag}>
              {item.tag} : {item.digest}
            </Text>
          ),
        )}
      </View>
      {Platform.OS === 'web' ? (
        <label
          style={{
            display: 'flex',
            flexDirection: 'column',
            gap: 8,
            color: foreground,
          }}
        >
          {t.imageReference}
          <input
            value={reference}
            disabled={!!feedback}
            autoCapitalize="none"
            autoCorrect="off"
            onChange={(event) => setReference(event.target.value)}
            style={{
              minHeight: 44,
              padding: 10,
              border: `1px solid ${border}`,
              borderRadius: 8,
              width: '100%',
              boxSizing: 'border-box',
            }}
          />
        </label>
      ) : (
        <View className="gap-[8px]">
          <Text nativeID={`${group}-reference`}>{t.imageReference}</Text>
          <TextInput
            accessibilityLabel={t.imageReference}
            accessibilityLabelledBy={`${group}-reference`}
            value={reference}
            onChangeText={setReference}
            editable={!feedback}
            autoCapitalize="none"
            autoCorrect={false}
            className="min-h-[44px] border-[1px] border-border rounded-[8px] p-[10px]"
          />
        </View>
      )}
      {practice.questions.map((question) => (
        <View key={question.id} className="gap-[8px]">
          <Text accessibilityRole="header" className="font-bold">
            {question.prompt}
          </Text>
          <View
            accessibilityRole="radiogroup"
            accessibilityLabel={question.prompt}
            className="gap-[6px]"
          >
            {question.options.map((option) => {
              const checked = selection.get(question.id) === option.id;
              return Platform.OS === 'web' ? (
                <label
                  key={option.id}
                  style={{
                    minHeight: 44,
                    display: 'flex',
                    alignItems: 'center',
                    gap: 10,
                    borderRadius: 8,
                    border: `1px solid ${border}`,
                    padding: 10,
                    color: foreground,
                  }}
                >
                  <input
                    type="radio"
                    name={`${group}:${question.id}`}
                    value={option.id}
                    checked={checked}
                    disabled={!!feedback}
                    onChange={() =>
                      setSelection((current) =>
                        new Map(current).set(question.id, option.id),
                      )
                    }
                    style={{ accentColor: primary, flexShrink: 0 }}
                  />
                  <Text className="flex-1">{option.label}</Text>
                </label>
              ) : (
                <Pressable
                  key={option.id}
                  accessibilityRole="radio"
                  accessibilityLabel={option.label}
                  accessibilityState={{ checked, disabled: !!feedback }}
                  disabled={!!feedback}
                  onPress={() =>
                    setSelection((current) =>
                      new Map(current).set(question.id, option.id),
                    )
                  }
                  className="min-h-[44px] flex-row items-center gap-[10px] rounded-[8px] border-[1px] border-border p-[10px]"
                >
                  <Text aria-hidden className="text-primary">
                    {checked ? '◉' : '○'}
                  </Text>
                  <Text className="flex-1">{option.label}</Text>
                </Pressable>
              );
            })}
          </View>
        </View>
      ))}
      {responses}
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={feedback ? t.restartPractice : t.submitAnswers}
        accessibilityState={{ disabled: !feedback && !ready }}
        disabled={!feedback && !ready}
        onPress={() => (feedback ? reset() : submit())}
        className="min-h-[44px] justify-center"
      >
        <Text className="text-primary font-bold">
          {feedback ? t.restartPractice : t.submitAnswers}
        </Text>
      </Pressable>
    </>
  );
  return (
    <View className="gap-[16px]">
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={t.returnToLesson}
        onPress={onReturn}
        className="min-h-[44px] justify-center"
      >
        <Text className="text-primary font-bold">{t.returnToLessonButton}</Text>
      </Pressable>
      {Platform.OS === 'web' ? (
        <form
          onSubmit={(event) => {
            event.preventDefault();
            submit();
          }}
          style={{ display: 'flex', flexDirection: 'column', gap: 16 }}
        >
          {fields}
        </form>
      ) : (
        fields
      )}
    </View>
  );
}
