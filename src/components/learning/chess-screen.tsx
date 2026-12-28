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
  useWindowDimensions,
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
import { ChessBoard, ChessPiece } from './chess-board';
import { useIsFocused } from 'expo-router';
import {
  evaluateChessMove,
  playChessMove,
} from '@/application/learning/evaluate-chess-move.use-case';
import { ProgressBar } from './subject-card';

function Action({
  children,
  onPress,
  disabled = false,
  label,
  active,
  primary = false,
}: {
  children: ReactNode;
  onPress(): void;
  disabled?: boolean;
  label?: string;
  active?: boolean;
  primary?: boolean;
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
      className={`min-h-[48px] items-center justify-center rounded-[14px] px-[18px] py-[12px] ${primary || active ? 'bg-primary' : active === false ? '' : 'border border-border bg-card'}`}
      style={{ opacity: disabled ? 0.5 : 1 }}
    >
      <Text
        className={`font-semibold ${primary || active ? 'text-primary-foreground' : 'text-foreground'}`}
      >
        {children}
      </Text>
    </Pressable>
  );
}

const icons: Record<string, string> = {
  'london-setup': 'B',
  'london-queen-pressure': 'Q',
  'london-bishop-tension': 'R',
  'london-kingside-attack': 'N',
  'italian-castling': 'K',
};

export function ChessScreen({
  close,
  store = chessProgressStore,
}: {
  close(): void;
  store?: ChessProgressStore;
}) {
  const { locale } = useLanguage();
  const wide = useWindowDimensions().width >= 900;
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

  const whiteBoard = step ? playChessMove(step.board, step.from, step.to) : '';
  const board = !step
    ? ''
    : phase === 'start'
      ? step.board
      : phase === 'black' && next
        ? next.board
        : whiteBoard;
  const shown = !step
    ? null
    : phase === 'black' && next
      ? { from: step.replyFrom!, to: step.replyTo! }
      : mode === 'demo' || correct !== null
        ? { from: step.from, to: step.to }
        : null;
  const highlights = shown ? [shown.from, shown.to] : [];
  const targets =
    step && mode === 'test' && correct === null && selected !== null
      ? Array.from({ length: 64 }, (_, square) => square).filter((square) =>
          evaluateChessMove(step.board, selected, square),
        )
      : [];
  const mastered = (item: (typeof lessons)[number]) =>
    item.steps.filter((_, position) => {
      const saved = progress?.[`${item.id}:${position}`];
      return !!saved && saved.firstTry > 0 && saved.firstTry >= saved.errors;
    }).length;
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

  const controls = step && lesson && (
    <>
      <View className="flex-row flex-wrap items-center justify-between gap-[10px]">
        <View className="flex-row self-start rounded-[16px] bg-secondary p-[4px]">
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
        <Text className="text-[14px] text-muted-foreground">
          {fr
            ? `Position ${index + 1} / ${lesson.steps.length}`
            : `Position ${index + 1} / ${lesson.steps.length}`}
        </Text>
      </View>
      <Text
        accessibilityLiveRegion="polite"
        className="text-foreground text-[18px] leading-[25px] font-semibold"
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
    </>
  );
  const boardView = step && (
    <ChessBoard
      board={board}
      highlights={highlights}
      arrow={shown}
      targets={targets}
      selected={mode === 'demo' && phase === 'start' ? step.from : selected}
      interactive={mode === 'test' && correct === null && !locked}
      choose={choose}
      locale={locale}
    />
  );

  return (
    <ScrollView
      ref={scroll}
      className="flex-1 bg-background"
      contentContainerClassName="items-center px-[20px] pt-[12px] pb-[120px]"
    >
      <View
        className={`w-full gap-[14px] ${lesson ? 'max-w-[900px]' : 'max-w-[640px]'}`}
      >
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={
            lesson
              ? fr
                ? 'Retour aux leçons'
                : 'Back to lessons'
              : fr
                ? 'Retour à l’accueil'
                : 'Back to home'
          }
          onPress={back}
          className="min-h-[44px] justify-center self-start"
        >
          <Text className="font-semibold text-primary">
            {lesson
              ? fr
                ? '‹ Leçons d’échecs'
                : '‹ Chess lessons'
              : fr
                ? '‹ Accueil'
                : '‹ Home'}
          </Text>
        </Pressable>
        <Text
          ref={heading}
          tabIndex={-1}
          accessibilityRole="header"
          className={`text-foreground font-bold tracking-[-0.5px] ${lesson ? 'text-[22px] leading-[29px]' : 'text-[32px] leading-[42px]'}`}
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
                ? 'Regardez le plan coup par coup, puis rejouez-le sans aide. Vous avez toujours les blancs.'
                : 'Watch the plan move by move, then replay it without help. You always play White.'}
            </Text>
            {weak.length > 0 && (
              <Action
                primary
                disabled={locked}
                onPress={() => {
                  setQueue(weak);
                  start(weak[0].id, weak[0].index, true);
                }}
              >
                {fr
                  ? `Revoir mes positions faibles (${weak.length})`
                  : `Review my weak positions (${weak.length})`}
              </Action>
            )}
            {lessons.map((item) => (
              <Pressable
                key={item.id}
                accessibilityRole="button"
                accessibilityLabel={item.title}
                accessibilityHint={item.goal}
                onPress={() => {
                  setQueue([]);
                  start(item.id, 0, false);
                }}
                className="flex-row items-center gap-[14px] rounded-[20px] border border-border bg-card p-[16px] active:opacity-[0.8]"
              >
                <View className="w-[52px] h-[52px] items-center justify-center rounded-[14px] bg-[#6f9460]">
                  <ChessPiece piece={icons[item.id] ?? 'P'} size={42} />
                </View>
                <View className="flex-1 gap-[4px]">
                  <Text className="text-[16px] leading-[22px] font-semibold">
                    {item.title}
                  </Text>
                  <Text className="text-[14px] leading-[20px] text-muted-foreground">
                    {item.goal}
                  </Text>
                  {progress && (
                    <View className="flex-row items-center gap-[10px] mt-[4px]">
                      <View className="flex-1">
                        <ProgressBar
                          done={mastered(item)}
                          total={item.steps.length}
                        />
                      </View>
                      <Text className="text-[12px] text-muted-foreground">
                        {mastered(item)}/{item.steps.length}
                      </Text>
                    </View>
                  )}
                </View>
              </Pressable>
            ))}
            {lessons.length === 0 && (
              <Text className="text-muted-foreground">
                {fr ? 'Leçons indisponibles.' : 'Lessons unavailable.'}
              </Text>
            )}
          </>
        )}
        {step && lesson && (
          <>
            <View
              className={
                wide ? 'flex-row items-start gap-[32px]' : 'gap-[14px]'
              }
            >
              {!wide && controls}
              {boardView}
              <View className={wide ? 'flex-1 gap-[14px]' : 'gap-[14px]'}>
                {wide && controls}
                {invalid && (
                  <Text accessibilityRole="alert" className="text-foreground">
                    {fr
                      ? 'Coup impossible : vérifiez le déplacement et les pièces sur le chemin. Plateau et bilan inchangés.'
                      : 'Impossible move: check the movement and pieces in the way. Board and record unchanged.'}
                  </Text>
                )}
                {mode === 'demo' && phase === 'start' && (
                  <Action primary onPress={() => setPhase('white')}>
                    {fr ? 'Montrer le coup' : 'Show the move'}
                  </Action>
                )}
                {phase === 'white' && next && (
                  <Action
                    primary
                    disabled={saving || pending !== null}
                    onPress={() => setPhase('black')}
                  >
                    {fr ? 'Montrer la réponse noire' : 'Show Black’s reply'}
                  </Action>
                )}
                {(phase === 'black' || (phase === 'white' && !next)) &&
                  canAdvance && (
                    <Action primary disabled={locked} onPress={advance}>
                      {fr ? 'Position suivante' : 'Next position'}
                    </Action>
                  )}
                {(mode === 'demo' || correct !== null) && (
                  <View className="bg-card border border-border rounded-[18px] p-[16px] gap-[8px]">
                    {correct === false && phase !== 'black' && (
                      <Text className="text-foreground font-bold">
                        {fr
                          ? 'Le coup attendu est fléché sur le plateau.'
                          : 'The expected move is shown by the arrow.'}
                      </Text>
                    )}
                    <Text className="text-foreground leading-[25px]">
                      {phase === 'black' ? step.reply : step.why}
                    </Text>
                  </View>
                )}
                {phase === 'white' && !next && (
                  <View className="rounded-[18px] bg-secondary p-[18px] gap-[10px]">
                    <Text
                      accessibilityRole="header"
                      className="text-[18px] font-bold"
                    >
                      {fr ? 'À retenir' : 'Key takeaways'}
                    </Text>
                    {lesson.recap.map((idea) => (
                      <View key={idea} className="flex-row gap-[10px]">
                        <Text aria-hidden className="text-primary font-bold">
                          •
                        </Text>
                        <Text className="flex-1 leading-[24px]">{idea}</Text>
                      </View>
                    ))}
                  </View>
                )}
                {phase === 'white' && !next && mode === 'demo' && (
                  <Action
                    primary
                    disabled={locked}
                    onPress={() => start(lesson.id, 0, true)}
                  >
                    {fr ? 'Rejouer toute la leçon' : 'Replay the whole lesson'}
                  </Action>
                )}
                {mode === 'test' && correct !== null && (
                  <Action disabled={locked} onPress={reset}>
                    {fr ? 'Rejouer' : 'Play again'}
                  </Action>
                )}
                {progress && (
                  <Text className="text-[13px] text-muted-foreground">
                    {fr
                      ? `Erreurs : ${stats.errors} · Réussites au premier essai : ${stats.firstTry}`
                      : `Errors: ${stats.errors} · First-try successes: ${stats.firstTry}`}
                  </Text>
                )}
                <Text className="text-[12px] leading-[18px] text-muted-foreground">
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
              </View>
            </View>
          </>
        )}
      </View>
    </ScrollView>
  );
}
