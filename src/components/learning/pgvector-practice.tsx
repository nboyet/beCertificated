import { useState } from 'react';
import { Pressable, View } from 'react-native';
import { Text } from '@/components/ui/text';
import { useLanguage } from '@/i18n/language';
import type { PgvectorPractice as Practice } from '@/domain/learning/entities/pgvector-practice';
import { runPgvectorPractice } from '@/application/learning/run-pgvector-practice.use-case';

export function PgvectorPractice({
  practice,
  onReturn,
}: {
  practice: Practice;
  onReturn: () => void;
}) {
  const { t, locale } = useLanguage();
  const [filtered, setFiltered] = useState<boolean>();
  const french = locale === 'fr';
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
        {french
          ? 'Comparer les voisins avec pgvector'
          : 'Compare neighbors with pgvector'}
      </Text>
      <Text>
        {french
          ? 'Simulation locale sur vecteurs synthétiques, sans PostgreSQL ni Azure. Distance cosinus : 1 − produit scalaire / produit des normes. Plus la distance est faible, plus le vecteur est proche.'
          : 'Local simulation with synthetic vectors, without PostgreSQL or Azure. Cosine distance: 1 − dot product / product of norms. A smaller distance means a closer vector.'}
      </Text>
      <Text>{`${french ? 'Vecteur recherché' : 'Query vector'} : [${practice.query.join(', ')}]`}</Text>
      {practice.records.map((record) => (
        <Text
          key={record.id}
        >{`${record.id} — ${record.category} — [${record.vector.join(', ')}]`}</Text>
      ))}
      <View
        accessibilityRole="radiogroup"
        accessibilityLabel={french ? 'Filtre de catégorie' : 'Category filter'}
      >
        {[false, true].map((value) => {
          const label = value
            ? `${french ? 'Catégorie : ' : 'Category: '}${practice.category}`
            : french
              ? 'Sans filtre'
              : 'Without filter';
          return (
            <Pressable
              key={String(value)}
              accessibilityRole="radio"
              accessibilityLabel={label}
              accessibilityState={{ checked: filtered === value }}
              onPress={() => setFiltered(value)}
              className="min-h-[44px] justify-center"
            >
              <Text>
                {filtered === value ? '◉ ' : '○ '}
                {label}
              </Text>
            </Pressable>
          );
        })}
      </View>
      {filtered !== undefined && (
        <View accessibilityLiveRegion="polite" className="gap-[8px]">
          {runPgvectorPractice(practice, filtered).map((record, index) => (
            <Text
              key={record.id}
            >{`${index + 1}. ${record.id} — ${record.category} — ${record.distance.toLocaleString(locale, { minimumFractionDigits: 3, maximumFractionDigits: 3 })}`}</Text>
          ))}
          <Text>
            {french
              ? 'Comparer le premier résultat avant et après filtrage. Le filtre conserve seulement les passages admissibles avant de les classer. La similarité ne remplace jamais un contrôle d’accès.'
              : 'Compare the first result before and after filtering. The filter keeps only eligible passages before ranking them. Similarity never replaces access control.'}
          </Text>
        </View>
      )}
    </View>
  );
}
