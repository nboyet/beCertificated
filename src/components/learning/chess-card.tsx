import { useLanguage } from '@/i18n/language';
import { ChessPiece } from './chess-board';
import { SubjectCard } from './subject-card';

export function ChessCard({
  compact,
  open,
}: {
  compact: boolean;
  open(): void;
}) {
  const { locale } = useLanguage();
  const fr = locale === 'fr';
  return (
    <SubjectCard
      compact={compact}
      open={open}
      label={fr ? 'Ouvrir les échecs' : 'Open chess'}
      tint="#6f9460"
      art={<ChessPiece piece="N" size={56} />}
      title={fr ? 'Échecs' : 'Chess'}
      subtitle={
        fr ? 'Ouvertures à jouer sur le plateau' : 'Openings on the board'
      }
      action={fr ? 'Apprendre hors ligne' : 'Learn offline'}
    />
  );
}
