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

const colors = {
  light: '#eceed6',
  dark: '#739552',
  lightMark: '#f4f284',
  darkMark: '#bccb3f',
  arrow: '#e8912d',
};

function Arrow({ from, to, size }: { from: number; to: number; size: number }) {
  const cell = size / 8;
  const dx = ((to % 8) - (from % 8)) * cell;
  const dy = (Math.floor(to / 8) - Math.floor(from / 8)) * cell;
  const length = Math.hypot(dx, dy) - cell * 0.2;
  const head = cell * 0.36;
  return (
    <View
      accessible={false}
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      style={{
        position: 'absolute',
        pointerEvents: 'none',
        left: ((from % 8) + 0.5) * cell + dx / 2 - length / 2,
        top: (Math.floor(from / 8) + 0.5) * cell + dy / 2 - head,
        width: length,
        height: head * 2,
        flexDirection: 'row',
        alignItems: 'center',
        opacity: 0.85,
        transform: [{ rotate: `${Math.atan2(dy, dx)}rad` }],
      }}
    >
      <View
        style={{
          flex: 1,
          height: cell * 0.16,
          borderRadius: 99,
          marginRight: -2,
          backgroundColor: colors.arrow,
        }}
      />
      <View
        style={{
          borderTopWidth: head,
          borderBottomWidth: head,
          borderLeftWidth: head * 1.2,
          borderTopColor: 'transparent',
          borderBottomColor: 'transparent',
          borderLeftColor: colors.arrow,
        }}
      />
    </View>
  );
}

export function ChessBoard({
  board,
  arrow,
  targets = [],
  highlights,
  selected,
  interactive,
  choose,
  locale,
}: {
  board: string;
  arrow?: { from: number; to: number } | null;
  targets?: readonly number[];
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
        width: size,
        height: size,
        alignSelf: 'center',
        borderRadius: 12,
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
                  backgroundColor:
                    marked || selected === index
                      ? (row + column) % 2
                        ? colors.darkMark
                        : colors.lightMark
                      : (row + column) % 2
                        ? colors.dark
                        : colors.light,
                }}
              >
                {targets.includes(index) && (
                  <View
                    style={{
                      position: 'absolute',
                      width: piece === '.' ? '30%' : '92%',
                      aspectRatio: 1,
                      borderRadius: 99,
                      backgroundColor:
                        piece === '.' ? 'rgba(20, 30, 10, 0.28)' : undefined,
                      borderWidth: piece === '.' ? 0 : 3,
                      borderColor: 'rgba(20, 30, 10, 0.28)',
                    }}
                  />
                )}
                {piece !== '.' && (
                  <ChessPiece piece={piece} size={(size / 8) * 0.94} />
                )}
              </Pressable>
            );
          })}
        </View>
      ))}
      {arrow && <Arrow {...arrow} size={size} />}
    </View>
  );
}
