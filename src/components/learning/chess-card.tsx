import { Pressable, View } from 'react-native';
import { Text } from '@/components/ui/text';
import { useLanguage } from '@/i18n/language';
import { ChessPiece } from './chess-board';

export function ChessCard({ open }: { open(): void }) {
  const { locale } = useLanguage();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={locale === 'fr' ? 'Ouvrir les échecs' : 'Open chess'}
      onPress={open}
      className="rounded-[22px] p-[24px] mb-[24px] flex-row items-center gap-[20px]"
      style={{ backgroundColor: '#174b3a' }}
    >
      <View className="flex-1 gap-[8px]">
        <Text
          style={{ color: '#f4efdf' }}
          className="text-[28px] font-extrabold"
        >
          {locale === 'fr' ? 'Échecs' : 'Chess'}
        </Text>
        <Text
          style={{ color: '#e1ebdf' }}
          className="text-[15px] leading-[23px]"
        >
          {locale === 'fr'
            ? 'Comprendre un coup. Le retrouver sur le plateau.'
            : 'Understand a move. Find it on the board.'}
        </Text>
        <Text style={{ color: '#f4efdf' }} className="font-bold mt-[8px]">
          {locale === 'fr' ? 'Apprendre hors ligne →' : 'Learn offline →'}
        </Text>
      </View>
      <View
        accessible={false}
        accessibilityElementsHidden
        importantForAccessibility="no-hide-descendants"
        style={{ width: 88, height: 88, borderRadius: 12, overflow: 'hidden' }}
      >
        <View style={{ flexDirection: 'row', flexWrap: 'wrap' }}>
          {Array.from({ length: 16 }, (_, i) => (
            <View
              key={i}
              style={{
                width: 22,
                height: 22,
                backgroundColor:
                  (Math.floor(i / 4) + i) % 2 ? '#70957d' : '#dce4cf',
              }}
            />
          ))}
        </View>
        <View style={{ position: 'absolute', inset: 5 }}>
          <ChessPiece piece="N" size={78} />
        </View>
      </View>
    </Pressable>
  );
}
