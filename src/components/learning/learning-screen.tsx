import { useIsFocused } from 'expo-router';
import { ReaderNavigation } from './reader-navigation';
import { claudeCourse } from '@/infrastructure/learning/courses';
import {
  allPreviewLessons,
  previewLessons,
  englishClaudeLessons,
} from './lesson-preview';
import { ai200FullMockQuestionsEn } from '@/infrastructure/learning/ai-200-full-mock.en';
import { ai200MockQuestionsEn } from '@/infrastructure/learning/ai-200-mock.en';
import { useLanguage } from '@/i18n/language';
import { Text } from '@/components/ui/text';
import { cn } from '@/lib/utils';
import {
  useContext,
  useEffect,
  useRef,
  useState,
  type ComponentRef,
} from 'react';
import {
  AccessibilityInfo,
  findNodeHandle,
  Platform,
  Pressable,
  Text as RNText,
  ScrollView,
  View,
  useWindowDimensions,
} from 'react-native';
import { SafeAreaView as NativeSafeAreaView } from 'react-native-safe-area-context';
import { withUniwind } from 'uniwind';
import { useLearningScreen } from './use-learning-screen';
import { CourseHero } from './course-hero';
import { CourseCard } from './course-card';
import { LessonReaderModal } from './lesson-reader-modal';
import { useCourseProgress } from './use-course-progress';
import { lessonProgressStore } from '@/infrastructure/learning/lesson-progress-store';
import {
  fullMockExamStore,
  mockExamStore,
} from '@/infrastructure/learning/mock-exam-store';
import { ai200FullMockQuestions } from '@/infrastructure/learning/ai-200-full-mock';
import { ai200MockQuestions } from '@/infrastructure/learning/ai-200-mock';
import { MockExam } from './mock-exam';
import { DailyStudy } from './daily-study';
import { QuestionReviews } from './question-reviews';
import { ChessCard } from './chess-card';
import { ChessScreen } from './chess-screen';

const SafeAreaView = withUniwind(NativeSafeAreaView);

export function LearningScreen({ downloads = false }: { downloads?: boolean }) {
  const { t, locale } = useLanguage();
  const focused = useIsFocused();
  const { setHidden } = useContext(ReaderNavigation);
  const scroll = useRef<ComponentRef<typeof ScrollView>>(null);
  const focusPending = useRef(false);
  const pageHeading = useRef<ComponentRef<typeof RNText>>(null);
  const [courseId, setCourseId] = useState('ai-200');
  const claude = courseId === claudeCourse.id;
  const courseLessons = claude
    ? locale === 'en'
      ? englishClaudeLessons
      : claudeCourse.lessons
    : previewLessons;
  const [coursePage, setCoursePage] = useState(false);
  const [reviewPage, setReviewPage] = useState(false);
  const [chessPage, setChessPage] = useState(false);
  const [examPage, setExamPage] = useState<'short' | 'full' | null>(null);
  const { width } = useWindowDimensions();
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  const compact = (Platform.OS !== 'web' || mounted) && width <= 740;
  const {
    sourceError,
    result,
    saved,
    loading,
    saving,
    storageError,
    downloadError,
    downloadProgress,
    refresh,
    open,
    save,
    remove,
    courseSaved,
    closeReader,
    rows,
    openSource,
  } = useLearningScreen(downloads, courseId);
  useEffect(() => {
    if (!focused) return;
    setHidden(result !== null);
    return () => setHidden(false);
  }, [result, focused, setHidden]);
  const progress = useCourseProgress(
    coursePage && !downloads,
    result !== null,
    lessonProgressStore,
    courseLessons,
  );
  const home = useCourseProgress(
    !coursePage && !downloads,
    result !== null,
    lessonProgressStore,
    allPreviewLessons,
  );
  const homeProgress = (lessons: readonly { id: string }[]) =>
    home.completed
      ? {
          done: lessons.filter(({ id }) => home.completed!.includes(id)).length,
          total: lessons.length,
        }
      : undefined;
  useEffect(() => {
    if (!focusPending.current) return;
    focusPending.current = false;
    const frame = requestAnimationFrame(() => {
      const target = pageHeading.current;
      if (Platform.OS === 'web') target?.focus();
      else {
        const heading = findNodeHandle(target);
        if (heading) AccessibilityInfo.setAccessibilityFocus(heading);
      }
    });
    return () => cancelAnimationFrame(frame);
  }, [coursePage, examPage, reviewPage, chessPage]);
  function showCourse(show: boolean) {
    focusPending.current = true;
    setCoursePage(show);
    scroll.current?.scrollTo({ y: 0, animated: false });
  }
  if (chessPage && !downloads)
    return (
      <SafeAreaView
        className="flex-1 bg-background"
        edges={['top', 'left', 'right']}
      >
        <ChessScreen
          close={() => {
            focusPending.current = true;
            setChessPage(false);
          }}
        />
      </SafeAreaView>
    );
  if (reviewPage)
    return (
      <SafeAreaView
        className="flex-1 bg-background"
        edges={['top', 'left', 'right']}
      >
        <QuestionReviews
          key={locale}
          store={lessonProgressStore}
          close={() => {
            focusPending.current = true;
            setReviewPage(false);
          }}
          openLesson={(id) => {
            focusPending.current = true;
            setReviewPage(false);
            void open(id);
          }}
        />
      </SafeAreaView>
    );
  if (examPage)
    return (
      <SafeAreaView
        className="flex-1 bg-background"
        edges={['top', 'left', 'right']}
      >
        <MockExam
          store={examPage === 'full' ? fullMockExamStore : mockExamStore}
          key={locale}
          questions={
            examPage === 'full'
              ? locale === 'en'
                ? ai200FullMockQuestionsEn
                : ai200FullMockQuestions
              : locale === 'en'
                ? ai200MockQuestionsEn
                : ai200MockQuestions
          }
          full={examPage === 'full'}
          close={() => {
            focusPending.current = true;
            setExamPage(null);
          }}
        />
      </SafeAreaView>
    );
  return (
    <SafeAreaView
      className="flex-1 bg-background"
      edges={
        result ? ['top', 'left', 'right', 'bottom'] : ['top', 'left', 'right']
      }
    >
      <ScrollView
        style={result ? { display: 'none' } : undefined}
        ref={scroll}
        contentContainerClassName="items-center pb-[120px]"
      >
        <View
          className={cn(
            'w-[100%] max-w-[1120px] px-[32px] pt-[104px]',
            compact && 'px-[20px] pt-[28px]',
            coursePage && !downloads && 'max-w-[860px]',
          )}
        >
          {Platform.OS !== 'web' && (
            <View
              className={cn(
                'flex-row items-center justify-between flex-wrap gap-[12px] mb-[42px]',
                compact && 'mb-[20px]',
              )}
            >
              <Text className="text-[25px] font-extrabold tracking-[-1px] text-foreground">
                be<RNText className="text-primary">Certified</RNText>
                <RNText className="text-[#B46D4E]">.</RNText>
              </Text>
            </View>
          )}
          {coursePage && !downloads && (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={t.back}
              onPress={() => showCourse(false)}
              className="min-h-[44px] justify-center self-start"
            >
              <Text className="font-semibold text-primary">{t.backButton}</Text>
            </Pressable>
          )}
          <View
            className={cn(
              'flex-row items-end flex-wrap gap-[20px] mb-[24px]',
              compact && 'mb-[16px]',
            )}
          >
            <View className="flex-1 min-w-[230px]">
              <Text
                ref={pageHeading}
                tabIndex={-1}
                accessibilityRole="header"
                className="text-[32px] leading-[42px] pb-[2px] tracking-[-0.8px] font-bold text-foreground"
              >
                {downloads
                  ? t.downloads
                  : coursePage
                    ? claude
                      ? claudeCourse.title
                      : t.courseJourney
                    : t.lessons}
              </Text>
              {downloads && (
                <Text className="text-[15px] leading-[23px] text-muted-foreground mt-[14px]">
                  {t.offlineLessonsDescription}
                </Text>
              )}
            </View>
          </View>
          {!downloads && !coursePage && !result && (
            <DailyStudy
              store={lessonProgressStore}
              saved={saved}
              loading={loading}
              storageError={storageError}
              refresh={refresh}
              review={() => setReviewPage(true)}
              open={(id) => void open(id)}
            />
          )}
          {!downloads && !coursePage && (
            <View
              className={cn('gap-[14px] mb-[20px]', !compact && 'flex-row')}
            >
              <CourseHero
                compact={compact}
                progress={homeProgress(previewLessons)}
                open={() => {
                  setCourseId('ai-200');
                  showCourse(true);
                }}
              />
              <CourseHero
                compact={compact}
                title={claudeCourse.title}
                progress={homeProgress(claudeCourse.lessons)}
                open={() => {
                  setCourseId(claudeCourse.id);
                  showCourse(true);
                }}
              />
              <ChessCard compact={compact} open={() => setChessPage(true)} />
            </View>
          )}
          {!downloads && !coursePage && (
            <Pressable
              accessibilityRole="button"
              onPress={() => setReviewPage(true)}
              className="min-h-[44px] justify-center"
            >
              <Text className="text-primary font-bold">{t.reviewTitle}</Text>
            </Pressable>
          )}
          {coursePage && !downloads && (
            <View className="gap-[12px] mb-[20px]">
              {progress.completed !== null ? (
                <View className="gap-[8px]">
                  <Text accessibilityLiveRegion="polite">
                    {t.courseProgressCount(
                      progress.completed.filter((id) =>
                        rows.some((row) => row.id === id),
                      ).length,
                      rows.length,
                    )}
                  </Text>
                  <View
                    accessible
                    accessibilityRole="progressbar"
                    accessibilityLabel={t.courseProgress}
                    accessibilityValue={{
                      min: 0,
                      max: rows.length,
                      now: progress.completed.length,
                    }}
                    aria-valuemin={0}
                    aria-valuemax={rows.length}
                    aria-valuenow={progress.completed.length}
                    className="h-[10px] rounded-full bg-secondary overflow-hidden"
                  >
                    <View
                      className="h-full bg-primary"
                      style={{
                        width: `${rows.length ? (progress.completed.length / rows.length) * 100 : 0}%`,
                      }}
                    />
                  </View>
                </View>
              ) : progress.error ? (
                <View>
                  <Text accessibilityRole="alert">{t.progressReadError}</Text>
                  <Pressable
                    accessibilityRole="button"
                    accessibilityLabel={t.retryProgressRead}
                    onPress={() => void progress.refresh()}
                    className="min-h-[44px] justify-center"
                  >
                    <Text>{t.retryProgressRead}</Text>
                  </Pressable>
                </View>
              ) : (
                <Text accessibilityLiveRegion="polite">
                  {t.progressLoading}
                </Text>
              )}
            </View>
          )}
          {(downloads || coursePage) && (
            <>
              {downloads && (
                <View className="flex-row items-center gap-[14px] mb-[20px]">
                  <View className="flex-1">
                    <Text className="text-[10px] tracking-[1.8px] font-extrabold text-primary mb-[10px]">
                      {t.offlineBadge}
                    </Text>
                    <Text
                      accessibilityRole="header"
                      className="text-[24px] tracking-[-0.6px] font-bold text-foreground"
                    >
                      {locale === 'fr'
                        ? 'AI-200 · Azure / Claude Certified Architect – Professional'
                        : 'AI-200 · Azure'}
                    </Text>
                  </View>
                  <Text className="text-muted-foreground border-border border-[1px] rounded-[8px] p-[10px] text-[11px] font-bold">
                    AI-200
                  </Text>
                </View>
              )}
              <CourseCard
                downloadError={downloadError}
                downloadProgress={downloadProgress}
                key={courseId}
                lessons={courseLessons}
                sections={
                  claude
                    ? locale === 'en'
                      ? claudeCourse.sectionsEn
                      : claudeCourse.sections
                    : undefined
                }
                downloads={downloads}
                progressAvailable={progress.completed !== null}
                savedCount={saved.length}
                saving={saving}
                loading={loading}
                courseSaved={courseSaved}
                save={save}
                storageError={storageError}
                refresh={refresh}
                rows={rows.map((row) => ({
                  ...row,
                  completed:
                    coursePage &&
                    !downloads &&
                    progress.completed?.includes(row.id) === true,
                }))}
                open={open}
                remove={remove}
              />
              {coursePage && !downloads && !claude && (
                <View className="gap-[12px] mt-[24px]">
                  <Pressable
                    accessibilityRole="button"
                    accessibilityLabel={t.shortExam}
                    accessibilityHint={t.shortExamHint}
                    onPress={() => setExamPage('short')}
                    className="min-h-[44px] justify-center items-center rounded-[14px] border border-border bg-card px-[16px] py-[12px]"
                  >
                    <Text className="text-primary font-bold">
                      {t.shortExamButton}
                    </Text>
                  </Pressable>
                  <Pressable
                    accessibilityRole="button"
                    accessibilityLabel={t.fullExam}
                    accessibilityHint={t.fullExamHint}
                    onPress={() => setExamPage('full')}
                    className="min-h-[44px] justify-center items-center rounded-[14px] border border-border bg-card px-[16px] py-[12px]"
                  >
                    <Text className="text-primary font-bold">
                      {t.fullExamButton}
                    </Text>
                  </Pressable>
                  <Pressable
                    accessibilityRole="button"
                    onPress={() => setReviewPage(true)}
                    className="min-h-[44px] justify-center"
                  >
                    <Text className="text-primary font-bold">
                      {t.reviewTitle}
                    </Text>
                  </Pressable>
                </View>
              )}
            </>
          )}
          {(downloads || coursePage) && (
            <View className="flex-row gap-[12px] items-center py-[24px]">
              <View className="w-[25px] h-[25px] rounded-[13px] border-[1px] border-border items-center justify-center">
                <Text className="text-muted-foreground text-[13px]">i</Text>
              </View>
              <Text className="flex-1 text-muted-foreground text-[11px] leading-[18px]">
                {t.downloadGuidance}
              </Text>
            </View>
          )}
        </View>
      </ScrollView>
      {result && (
        <LessonReaderModal
          key={locale}
          result={result}
          closeReader={closeReader}
          openSource={openSource}
          sourceError={sourceError}
          progressStore={lessonProgressStore}
        />
      )}
    </SafeAreaView>
  );
}
