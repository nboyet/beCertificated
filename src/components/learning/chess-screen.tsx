import {
  useEffect,
  useRef,
  useState,
  type ComponentRef,
  type ReactNode,
} from 'react';
import {
  BackHandler,
  Platform,
  Pressable,
  ScrollView,
  View,
} from 'react-native';
import { Text } from '@/components/ui/text';
import { useLanguage } from '@/i18n/language';
import { chessLessons } from '@/application/learning/chess.use-case';
import {
  recordChessPosition,
  type ChessProgress,
  type ChessProgressStore,
} from '@/application/learning/record-chess-position.use-case';
import { chessProgressStore } from '@/infrastructure/learning/chess-progress-store';
import { ChessBoard } from './chess-board';
import { useIsFocused } from 'expo-router';
import { evaluateChessMove } from '@/application/learning/evaluate-chess-move.use-case';

function Action({
  children,
  onPress,
  disabled = false,
  label,
  active,
}: {
  children: ReactNode;
  onPress(): void;
  disabled?: boolean;
  label?: string;
  active?: boolean;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      aria-pressed={active}
      accessibilityState={{
        disabled,
        ...(active === undefined ? {} : { selected: active }),
      }}
      disabled={disabled}
      onPress={onPress}
      className={`min-h-[48px] justify-center rounded-[12px] border border-border px-[16px] py-[12px] ${active ? 'bg-primary' : 'bg-card'}`}
      style={{ opacity: disabled ? 0.5 : 1 }}
    >
      <Text
        className={`font-semibold ${active ? 'text-primary-foreground' : 'text-foreground'}`}
      >
        {children}
      </Text>
    </Pressable>
  );
}

export function ChessScreen({
  close,
  store = chessProgressStore,
}: {
  close(): void;
  store?: ChessProgressStore;
}) {
  const { locale } = useLanguage();
  const focused = useIsFocused();
  const fr = locale === 'fr';
  const lessons = chessLessons(locale);
  const [lessonId, setLessonId] = useState<string | null>(null);
  const [index, setIndex] = useState(0);
  const [mode, setMode] = useState<'demo' | 'test'>('demo');
  const [phase, setPhase] = useState<'start' | 'white' | 'black'>('start');
  const [selected, setSelected] = useState<number | null>(null);
  const [correct, setCorrect] = useState<boolean | null>(null);
  const [invalid, setInvalid] = useState(false);
  const [progress, setProgress] = useState<ChessProgress | null>(null);
  const [pending, setPending] = useState<ChessProgress | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [reload, setReload] = useState(0);
  const [queue, setQueue] = useState<readonly { id: string; index: number }[]>(
    [],
  );
  const writing = useRef(false);
  const scroll = useRef<ComponentRef<typeof ScrollView>>(null);
  const heading = useRef<ComponentRef<typeof Text>>(null);
  const lesson = lessons.find((item) => item.id === lessonId);
  const step = lesson?.steps[index];
  const next = lesson?.steps[index + 1];
  const locked = loading || saving || pending !== null || progress === null;
  const weak = lessons.flatMap((item) =>
    item.steps.flatMap((_, position) => {
      const stats = progress?.[`${item.id}:${position}`];
      return stats && stats.errors > stats.firstTry
        ? [{ id: item.id, index: position }]
        : [];
    }),
  );

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError(null);
    void store
      .read()
      .then((saved) => {
        if (active) setProgress(saved);
      })
      .catch((cause: unknown) => {
        if (active)
          setError(cause instanceof Error ? cause.message : String(cause));
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [store, reload]);

  function back() {
    if (lessonId) {
      setLessonId(null);
      setQueue([]);
    } else close();
  }
  useEffect(() => {
    if (!focused) return;
    const listener = BackHandler.addEventListener('hardwareBackPress', () => {
      back();
      return true;
    });
    if (Platform.OS !== 'web') return () => listener.remove();
    const escape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        back();
      }
    };
    document.addEventListener('keydown', escape);
    return () => {
      listener.remove();
      document.removeEventListener('keydown', escape);
    };
  });
  useEffect(() => {
    scroll.current?.scrollTo({ y: 0, animated: false });
    if (Platform.OS === 'web') heading.current?.focus();
  }, [lessonId, index]);

  function reset() {
    setSelected(null);
    setCorrect(null);
    setInvalid(false);
    setPhase('start');
  }
  function start(id: string, position: number, test: boolean) {
    setLessonId(id);
    setIndex(position);
    setMode(test ? 'test' : 'demo');
    reset();
  }
  async function save(candidate: ChessProgress) {
    if (writing.current) return;
    writing.current = true;
    setSaving(true);
    setError(null);
    try {
      await store.write(candidate);
      setProgress(candidate);
      setPending(null);
    } catch (cause) {
      setPending(candidate);
      setError(cause instanceof Error ? cause.message : String(cause));
    } finally {
      writing.current = false;
      setSaving(false);
    }
  }
  function choose(square: number) {
    if (
      !step ||
      locked ||
      mode !== 'test' ||
      correct !== null ||
      writing.current
    )
      return;
    if (selected === null || /^[KQRBNP]$/.test(step.board[square])) {
      if (/^[KQRBNP]$/.test(step.board[square]))
        setSelected(square === selected ? null : square);
      return;
    }
    if (!evaluateChessMove(step.board, selected, square)) {
      setInvalid(true);
      setSelected(null);
      return;
    }
    setInvalid(false);
    const success = selected === step.from && square === step.to;
    setCorrect(success);
    setPhase('white');
    setSelected(null);
    const candidate = recordChessPosition(
      progress!,
      `${lessonId}:${index}`,
      success,
    );
    setPending(candidate);
    void save(candidate);
  }

  const moved = step?.board.split('') ?? [];
  if (step) {
    moved[step.to] = moved[step.from];
    moved[step.from] = '.';
  }
  const whiteBoard = moved.join('');
  const board = !step
    ? ''
    : phase === 'start'
      ? step.board
      : phase === 'black' && next
        ? next.board
        : whiteBoard;
  const highlights = !step
    ? []
    : phase === 'black' && next
      ? [...next.board].flatMap((piece, square) =>
          piece !== whiteBoard[square] ? [square] : [],
        )
      : mode === 'demo' || correct !== null
        ? [step.from, step.to]
        : [];
  const stats = progress?.[`${lessonId}:${index}`] ?? {
    errors: 0,
    firstTry: 0,
  };
  const canAdvance = queue.length > 0 ? queue.length > 1 : !!next;
  function advance() {
    if (queue.length > 1) {
      const remaining = queue.slice(1);
      setQueue(remaining);
      start(remaining[0].id, remaining[0].index, true);
    } else {
      setIndex(index + 1);
      reset();
    }
  }

  return (
    <ScrollView
      ref={scroll}
      className="flex-1 bg-background"
      contentContainerClassName="items-center px-[20px] pt-[20px] pb-[120px]"
    >
      <View className="w-full max-w-[640px] gap-[16px]">
        <Action onPress={back}>
          {lesson
            ? fr
              ? 'Retour aux leçons'
              : 'Back to lessons'
            : fr
              ? 'Retour à l’accueil'
              : 'Back to home'}
        </Action>
        <Text
          ref={heading}
          tabIndex={-1}
          accessibilityRole="header"
          className="text-foreground text-[30px] font-extrabold"
        >
          {lesson?.title ?? (fr ? 'Échecs' : 'Chess')}
        </Text>
        {loading && (
          <Text
            className="text-muted-foreground"
            accessibilityLiveRegion="polite"
          >
            {fr ? 'Chargement du suivi local…' : 'Loading local progress…'}
          </Text>
        )}
        {error && (
          <View className="gap-[8px]">
            <Text accessibilityRole="alert" className="text-foreground">
              {pending
                ? fr
                  ? 'Résultat non sauvegardé. Réessayez.'
                  : 'Result not saved. Try again.'
                : fr
                  ? 'Suivi local indisponible. Réessayez.'
                  : 'Local progress unavailable. Try again.'}{' '}
              {error}
            </Text>
            <Action
              disabled={saving}
              onPress={() =>
                pending ? void save(pending) : setReload(reload + 1)
              }
            >
              {pending
                ? fr
                  ? 'Réessayer la sauvegarde'
                  : 'Retry saving'
                : fr
                  ? 'Réessayer le chargement'
                  : 'Retry loading'}
            </Action>
          </View>
        )}
        {!lesson && (
          <>
            <Text className="text-muted-foreground leading-[24px]">
              {fr
                ? 'Observez, puis jouez les blancs sans indices. Tout reste sur cet appareil, sans connexion ni XP.'
                : 'Watch, then play White without hints. Everything stays on this device, without a connection or XP.'}
            </Text>
            {lessons.map((item, position) => (
              <Action
                key={item.id}
                label={item.title}
                onPress={() => {
                  setQueue([]);
                  start(item.id, 0, false);
                }}
              >
                <Text className="text-muted-foreground">{`${String(position + 1).padStart(2, '0')}  `}</Text>
                {item.title}
              </Action>
            ))}
            {lessons.length === 0 && (
              <Text className="text-muted-foreground">
                {fr ? 'Leçons indisponibles.' : 'Lessons unavailable.'}
              </Text>
            )}
            <Action
              disabled={locked || weak.length === 0}
              onPress={() => {
                setQueue(weak);
                start(weak[0].id, weak[0].index, true);
              }}
            >
              {fr
                ? `Revoir mes positions faibles (${weak.length})`
                : `Review my weak positions (${weak.length})`}
            </Action>
          </>
        )}
        {step && lesson && (
          <>
            <Text className="text-muted-foreground">
              {fr
                ? `Position ${index + 1} / ${lesson.steps.length}`
                : `Position ${index + 1} / ${lesson.steps.length}`}
            </Text>
            <View className="flex-row flex-wrap gap-[8px]">
              <Action
                active={mode === 'demo'}
                disabled={saving || pending !== null}
                onPress={() => {
                  setMode('demo');
                  reset();
                }}
              >
                {fr ? 'Démonstration' : 'Demonstration'}
              </Action>
              <Action
                active={mode === 'test'}
                disabled={locked}
                onPress={() => {
                  setMode('test');
                  reset();
                }}
              >
                {fr ? 'Me tester' : 'Test myself'}
              </Action>
            </View>
            <Text
              accessibilityLiveRegion="polite"
              className="text-foreground font-semibold"
            >
              {phase === 'black'
                ? fr
                  ? 'Réponse noire'
                  : 'Black’s reply'
                : mode === 'demo'
                  ? step.prompt
                  : correct === null
                    ? fr
                      ? 'À vous : touchez une pièce blanche, puis sa destination.'
                      : 'Your turn: tap a white piece, then its destination.'
                    : correct
                      ? fr
                        ? 'Bien joué'
                        : 'Well played'
                      : fr
                        ? 'À revoir'
                        : 'Needs practice'}
            </Text>
            <ChessBoard
              board={board}
              highlights={highlights}
              selected={
                mode === 'demo' && phase === 'start' ? step.from : selected
              }
              interactive={mode === 'test' && correct === null && !locked}
              choose={choose}
              locale={locale}
            />
            {invalid && (
              <Text accessibilityRole="alert" className="text-foreground">
                {fr
                  ? 'Coup impossible : vérifiez le déplacement et les pièces sur le chemin. Plateau et bilan inchangés.'
                  : 'Impossible move: check the movement and pieces in the way. Board and record unchanged.'}
              </Text>
            )}
            {(mode === 'demo' || correct !== null) && (
              <View className="bg-card border border-border rounded-[16px] p-[16px] gap-[8px]">
                {correct === false && (
                  <Text className="text-foreground font-bold">
                    {fr
                      ? 'Le coup attendu est encadré sur le plateau.'
                      : 'The expected move is outlined on the board.'}
                  </Text>
                )}
                <Text className="text-foreground leading-[24px]">
                  {step.why}
                </Text>
              </View>
            )}
            {mode === 'demo' && phase === 'start' && (
              <Action onPress={() => setPhase('white')}>
                {fr ? 'Montrer le coup' : 'Show the move'}
              </Action>
            )}
            {phase === 'white' && next && (
              <Action
                disabled={saving || pending !== null}
                onPress={() => setPhase('black')}
              >
                {fr ? 'Montrer la réponse noire' : 'Show Black’s reply'}
              </Action>
            )}
            {(phase === 'black' || (phase === 'white' && !next)) &&
              canAdvance && (
                <Action disabled={locked} onPress={advance}>
                  {fr ? 'Position suivante' : 'Next position'}
                </Action>
              )}
            {phase === 'white' && !next && (
              <Text className="text-muted-foreground">
                {fr ? 'Fin de cette séquence.' : 'End of this sequence.'}
              </Text>
            )}
            {mode === 'test' && correct !== null && (
              <Action disabled={locked} onPress={reset}>
                {fr ? 'Rejouer' : 'Play again'}
              </Action>
            )}
            {progress && (
              <Text className="text-muted-foreground">
                {fr
                  ? `Erreurs : ${stats.errors} · Réussites au premier essai : ${stats.firstTry}`
                  : `Errors: ${stats.errors} · First-try successes: ${stats.firstTry}`}
              </Text>
            )}
            <Text className="text-muted-foreground leading-[22px]">
              {fr
                ? 'Chaque passage, même rejoué, compte sa première réponse légale : une erreur ou une réussite au premier essai. Les coups impossibles ne comptent pas.'
                : 'Each pass, including replays, counts its first legal answer: one error or one first-try success. Impossible moves do not count.'}
            </Text>
            {saving && (
              <Text
                accessibilityLiveRegion="polite"
                className="text-muted-foreground"
              >
                {fr ? 'Sauvegarde…' : 'Saving…'}
              </Text>
            )}
          </>
        )}
      </View>
    </ScrollView>
  );
}
