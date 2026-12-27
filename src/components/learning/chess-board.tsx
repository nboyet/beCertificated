import { Image } from 'expo-image';
import { Pressable, View, useWindowDimensions } from 'react-native';

const pieces = {
  P: require('../../../assets/chess/white-p.svg'),
  p: require('../../../assets/chess/black-p.svg'),
  R: require('../../../assets/chess/white-r.svg'),
  r: require('../../../assets/chess/black-r.svg'),
  N: require('../../../assets/chess/white-n.svg'),
  n: require('../../../assets/chess/black-n.svg'),
  B: require('../../../assets/chess/white-b.svg'),
  b: require('../../../assets/chess/black-b.svg'),
  Q: require('../../../assets/chess/white-q.svg'),
  q: require('../../../assets/chess/black-q.svg'),
  K: require('../../../assets/chess/white-k.svg'),
  k: require('../../../assets/chess/black-k.svg'),
};

export function ChessPiece({ piece, size }: { piece: string; size: number }) {
  return (
    <Image
      accessible={false}
      source={pieces[piece as keyof typeof pieces]}
      style={{ width: size, height: size }}
      contentFit="contain"
    />
  );
}

export function ChessBoard({
  board,
  highlights,
  selected,
  interactive,
  choose,
  locale,
}: {
  board: string;
  highlights: readonly number[];
  selected: number | null;
  interactive: boolean;
  choose: (square: number) => void;
  locale: 'fr' | 'en';
}) {
  const { width } = useWindowDimensions();
  const size = Math.min(440, Math.max(160, width - 40));
  const names: Record<string, string> =
    locale === 'fr'
      ? { K: 'roi', Q: 'dame', R: 'tour', B: 'fou', N: 'cavalier', P: 'pion' }
      : {
          K: 'king',
          Q: 'queen',
          R: 'rook',
          B: 'bishop',
          N: 'knight',
          P: 'pawn',
        };
  return (
    <View
      style={{
        width: '100%',
        maxWidth: 440,
        alignSelf: 'center',
        aspectRatio: 1,
        borderRadius: 16,
        overflow: 'hidden',
      }}
    >
      {Array.from({ length: 8 }, (_, row) => (
        <View key={row} style={{ flex: 1, flexDirection: 'row' }}>
          {Array.from({ length: 8 }, (_, column) => {
            const index = row * 8 + column;
            const piece = board[index];
            const white = piece === piece.toUpperCase();
            const name =
              piece === '.'
                ? locale === 'fr'
                  ? 'vide'
                  : 'empty'
                : locale === 'fr'
                  ? `${names[piece.toUpperCase()]} ${white ? 'blanc' : 'noir'}`
                  : `${white ? 'white' : 'black'} ${names[piece.toUpperCase()]}`;
            const marked = highlights.includes(index);
            return (
              <Pressable
                key={column}
                testID={`chess-square-${index}`}
                accessibilityRole="button"
                accessibilityLabel={
                  locale === 'fr'
                    ? `Ligne ${8 - row}, colonne ${column + 1}, ${name}${marked ? ', case du coup' : ''}`
                    : `Row ${8 - row}, column ${column + 1}, ${name}${marked ? ', move square' : ''}`
                }
                accessibilityState={{
                  selected: selected === index,
                  disabled: !interactive,
                }}
                disabled={!interactive}
                onPress={() => choose(index)}
                style={{
                  flex: 1,
                  alignItems: 'center',
                  justifyContent: 'center',
                  backgroundColor: marked
                    ? '#e5c28a'
                    : (row + column) % 2
                      ? '#91aa98'
                      : '#f4efdf',
                  borderWidth: marked || selected === index ? 3 : 0,
                  borderColor: selected === index ? '#174b3a' : '#854318',
                }}
              >
                {marked && piece === '.' && (
                  <View
                    style={{
                      width: '32%',
                      aspectRatio: 1,
                      borderRadius: 99,
                      backgroundColor: '#854318',
                    }}
                  />
                )}
                {piece !== '.' && (
                  <ChessPiece piece={piece} size={size / 8 - 7} />
                )}
              </Pressable>
            );
          })}
        </View>
      ))}
    </View>
  );
}
