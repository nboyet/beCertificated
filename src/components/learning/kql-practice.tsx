import { useState } from 'react';
import { Pressable, View } from 'react-native';
import { Text } from '@/components/ui/text';
import { useLanguage } from '@/i18n/language';
import type { KqlPractice as Practice } from '@/domain/learning/entities/kql-practice';
import { runKqlPractice } from '@/application/learning/run-kql-practice.use-case';

export function KqlPractice({
  practice,
  onReturn,
}: {
  practice: Practice;
  onReturn: () => void;
}) {
  const { t, locale } = useLanguage();
  const [filter, setFilter] = useState<number>();
  const [aggregation, setAggregation] = useState<number>();
  const [submitted, setSubmitted] = useState(false);
  const groups = [
    {
      title:
        locale === 'fr'
          ? 'Filtrer les erreurs HTTP 5xx'
          : 'Filter HTTP 5xx errors',
      options: ['StatusCode == 200', 'StatusCode >= 500 and StatusCode < 600'],
      value: filter,
      select: setFilter,
    },
    {
      title: locale === 'fr' ? 'Compter par heure' : 'Count by hour',
      options: [
        'summarize count()',
        'summarize count() by bin(TimeGenerated, 1h)',
      ],
      value: aggregation,
      select: setAggregation,
    },
  ];
  const ready = filter !== undefined && aggregation !== undefined;
  return (
    <View className="gap-[16px]">
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={t.returnToLesson}
        onPress={onReturn}
        className="min-h-[44px] justify-center"
      >
        <Text>{t.returnToLessonButton}</Text>
      </Pressable>
      <Text accessibilityRole="header">
        {locale === 'fr'
          ? 'Analyser les erreurs HTTP avec KQL'
          : 'Analyze HTTP errors with KQL'}
      </Text>
      <Text>
        {locale === 'fr'
          ? 'Simulation locale : assembler une requête sur ces données fixes, sans service Azure. Table synthétique Requests(TimeGenerated:datetime, StatusCode:int).'
          : 'Local simulation: assemble a query over these fixed records, without Azure. Synthetic table Requests(TimeGenerated:datetime, StatusCode:int).'}
      </Text>
      {practice.records.map((record, index) => (
        <Text key={index}>
          {record.time} — {record.status}
        </Text>
      ))}
      {groups.map((group) => (
        <View
          key={group.title}
          accessibilityRole="radiogroup"
          accessibilityLabel={group.title}
          className="gap-[8px]"
        >
          <Text>{group.title}</Text>
          {group.options.map((option, index) => (
            <Pressable
              key={option}
              accessibilityRole="radio"
              accessibilityLabel={option}
              accessibilityState={{
                checked: group.value === index,
                disabled: submitted,
              }}
              disabled={submitted}
              onPress={() => group.select(index)}
              className="min-h-[44px] justify-center"
            >
              <Text>
                {group.value === index ? '◉ ' : '○ '}
                {option}
              </Text>
            </Pressable>
          ))}
        </View>
      ))}
      {submitted && (
        <View accessibilityLiveRegion="polite" className="gap-[8px]">
          <Text
            selectable
          >{`Requests | where ${groups[0].options[filter!]} | ${groups[1].options[aggregation!]}`}</Text>
          {runKqlPractice(practice, filter === 1, aggregation === 1).map(
            ([hour, count]) => (
              <Text key={hour}>
                {hour} : {count}
              </Text>
            ),
          )}
          <Text>
            {filter === 1 && aggregation === 1
              ? t.correctAnswer
              : t.incorrectAnswer}
          </Text>
          <Text>
            {locale === 'fr'
              ? 'Les codes 500 et 503 sont des erreurs 5xx. bin(TimeGenerated, 1h) regroupe les lignes par heure UTC ; count() compte les lignes retenues par le filtre.'
              : 'Codes 500 and 503 are 5xx errors. bin(TimeGenerated, 1h) groups records by UTC hour; count() counts records retained by the filter.'}
          </Text>
        </View>
      )}
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={submitted ? t.restartPractice : t.submitAnswers}
        accessibilityState={{ disabled: !submitted && !ready }}
        disabled={!submitted && !ready}
        onPress={() => {
          if (submitted) {
            setFilter(undefined);
            setAggregation(undefined);
            setSubmitted(false);
          } else if (ready) setSubmitted(true);
        }}
        className="min-h-[44px] justify-center"
      >
        <Text>{submitted ? t.restartPractice : t.submitAnswers}</Text>
      </Pressable>
    </View>
  );
}
