import { router, useIsFocused } from 'expo-router';
import { useLanguage } from '@/i18n/language';
import { useEffect, useRef, useState, type ComponentRef } from 'react';
import { Fonts } from '@/constants/theme';
import { Text } from '@/components/ui/text';
import {
  AccessibilityInfo,
  BackHandler,
  findNodeHandle,
  Modal,
  Image,
  Platform,
  Pressable,
  ScrollView,
  Text as RNText,
  View,
} from 'react-native';
import type { OpenDownloadedLessonResult } from '@/application/learning/open-downloaded-lesson.use-case';
import type { LessonProgressStore } from '@/application/learning/record-lesson-completion.use-case';
import { LessonPractice } from './lesson-practice';
import { PgvectorPractice } from './pgvector-practice';
import { KqlPractice } from './kql-practice';
import { LessonQuiz } from './lesson-quiz';
import { LessonCompletion } from './lesson-completion';
import { lessonCodeBlocks } from './lesson-content';
import { useStudyTime } from './use-study-time';
import {
  previewLessonId,
  allPreviewLessons,
  allEnglishLessons,
} from './lesson-preview';

export function LessonReaderModal({
  result,
  closeReader,
  openSource,
  sourceError,
  progressStore,
}: {
  result: OpenDownloadedLessonResult;
  closeReader: () => void;
  openSource: (link: string) => Promise<void>;
  sourceError: string | null;
  progressStore: LessonProgressStore;
}) {
  const { t, locale } = useLanguage();
  const isFocused = useIsFocused();
  const scroll = useRef<ComponentRef<typeof ScrollView>>(null);
  const heading = useRef<ComponentRef<typeof RNText>>(null);
  const [sourcesExpanded, setSourcesExpanded] = useState(false);
  const [quizVisible, setQuizVisible] = useState(false);
  const [practiceVisible, setPracticeVisible] = useState(false);
  const [reachedEnd, setReachedEnd] = useState(false);
  const [attemptStarted, setAttemptStarted] = useState(false);
  const [savingResult, setSavingResult] = useState(false);
  const viewportHeight = useRef(0);
  const contentHeight = useRef(0);
  const readingLesson = !quizVisible && !practiceVisible;
  const studyError = useStudyTime(
    result.status === 'opened' && !practiceVisible,
  );
  function checkEnd(offset = 0) {
    if (
      readingLesson &&
      viewportHeight.current > 0 &&
      contentHeight.current > 0 &&
      offset + viewportHeight.current >= contentHeight.current - 1
    )
      setReachedEnd(true);
  }
  useEffect(() => {
    scroll.current?.scrollTo({ y: 0, animated: false });
    if (quizVisible) return;
    if (Platform.OS === 'web') heading.current?.focus();
    else {
      const node = findNodeHandle(heading.current);
      if (node) AccessibilityInfo.setAccessibilityFocus(node);
    }
  }, [quizVisible, practiceVisible]);
  useEffect(() => {
    if (Platform.OS !== 'android' || !isFocused || quizVisible) return;
    const back = BackHandler.addEventListener('hardwareBackPress', () => {
      if (!savingResult) closeReader();
      return true;
    });
    return () => back.remove();
  }, [isFocused, quizVisible, savingResult, closeReader]);
  useEffect(() => {
    if (Platform.OS !== 'web' || !isFocused) return;
    const escape = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && !savingResult) closeReader();
    };
    window.addEventListener('keydown', escape);
    return () => window.removeEventListener('keydown', escape);
  }, [isFocused, savingResult, closeReader]);
  const content = (
    <View
      className={
        quizVisible
          ? 'flex-1 justify-center items-center p-[10px] bg-[rgba(15,_26,_49,_0.55)]'
          : 'flex-1 items-center bg-white'
      }
    >
      <View
        className={
          quizVisible
            ? 'bg-white rounded-[18px] p-[18px] w-[100%] max-w-[800px] max-h-[94%] gap-[12px]'
            : 'flex-1 bg-white p-[20px] w-[100%] max-w-[800px] gap-[16px]'
        }
        accessibilityViewIsModal={quizVisible}
      >
        {studyError && (
          <Text accessibilityRole="alert">
            {locale === 'en'
              ? 'Study time not saved.'
              : 'Temps d’étude non sauvegardé.'}
          </Text>
        )}
        <View className="flex-row flex-wrap items-center justify-between gap-[16px]">
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={t.closeLesson}
            disabled={savingResult}
            accessibilityState={{ disabled: savingResult }}
            onPress={closeReader}
            className="min-h-[44px] justify-center"
          >
            <Text className="text-[#52627B] text-[13px] font-semibold">
              {readingLesson
                ? locale === 'fr'
                  ? '‹ Retour'
                  : '‹ Back'
                : t.close}
            </Text>
          </Pressable>
          <Text
            ref={heading}
            tabIndex={-1}
            accessibilityRole="header"
            className="text-[11px] tracking-[1.8px] font-extrabold text-[#2459D3]"
          >
            {result.status === 'opened'
              ? practiceVisible
                ? t.practiceBadge
                : quizVisible
                  ? t.quizBadge
                  : t.lessonBadge
              : t.connectionRequired}
          </Text>
          <Pressable
            accessibilityRole="button"
            disabled={savingResult}
            onPress={() => router.navigate('/account')}
            className="min-h-[44px] justify-center rounded-[8px] bg-secondary px-[10px]"
          >
            <Text className="text-[13px] font-semibold text-[#52627B]">
              {t.account}
            </Text>
          </Pressable>
        </View>
        <ScrollView
          ref={scroll}
          contentContainerClassName="gap-[12px]"
          accessibilityLabel={readingLesson ? t.lessonContent : undefined}
          onLayout={(event) => {
            if (!readingLesson) return;
            viewportHeight.current = event.nativeEvent.layout.height;
            checkEnd();
          }}
          onContentSizeChange={(_width, height) => {
            if (!readingLesson) return;
            contentHeight.current = height;
            checkEnd();
          }}
          onScroll={(event) => {
            if (!readingLesson) return;
            viewportHeight.current = event.nativeEvent.layoutMeasurement.height;
            contentHeight.current = event.nativeEvent.contentSize.height;
            checkEnd(event.nativeEvent.contentOffset.y);
          }}
          scrollEventThrottle={16}
        >
          {result.status === 'opened' && quizVisible && result.lesson.quiz ? (
            <LessonQuiz
              lessonId={result.lesson.id}
              quiz={result.lesson.quiz}
              progressStore={progressStore}
              onReturn={() => setQuizVisible(false)}
              onQuestionChange={() =>
                scroll.current?.scrollTo({ y: 0, animated: false })
              }
              onSavingChange={setSavingResult}
            />
          ) : result.status === 'opened' &&
            practiceVisible &&
            result.lesson.pgvectorPractice ? (
            <PgvectorPractice
              practice={result.lesson.pgvectorPractice}
              onReturn={() => setPracticeVisible(false)}
            />
          ) : result.status === 'opened' &&
            practiceVisible &&
            result.lesson.kqlPractice ? (
            <KqlPractice
              practice={result.lesson.kqlPractice}
              onReturn={() => setPracticeVisible(false)}
            />
          ) : result.status === 'opened' &&
            practiceVisible &&
            result.lesson.practice ? (
            <LessonPractice
              practice={result.lesson.practice}
              onReturn={() => setPracticeVisible(false)}
            />
          ) : result.status === 'opened' ? (
            <>
              <Text
                accessibilityRole="header"
                className="text-[24px] tracking-[-0.6px] font-bold text-foreground"
              >
                {
                  (locale === 'en'
                    ? allEnglishLessons
                    : allPreviewLessons
                  ).find((lesson) => lesson.id === result.lesson.id)?.title
                }
              </Text>
              {result.lesson.content
                .split(lessonCodeBlocks)
                .map((block, index) => {
                  const code = /^```([a-z][a-z0-9-]*)\n([\s\S]*?)\n```$/u.exec(
                    block,
                  );
                  return code ? (
                    <View
                      key={index}
                      className="gap-[6px] bg-[#EEF2F8] rounded-[8px] p-[12px]"
                    >
                      <Text className="text-[12px] font-bold">
                        {code[1] === 'bash'
                          ? 'Bash'
                          : code[1] === 'powershell'
                            ? 'PowerShell'
                            : code[1]}
                      </Text>
                      <ScrollView horizontal>
                        <Text
                          selectable
                          accessibilityLabel={t.commands(code[1])}
                          style={{ fontFamily: Fonts.mono }}
                          className="text-[#27364F] text-[13px] leading-[22px]"
                        >
                          {code[2]}
                        </Text>
                      </ScrollView>
                    </View>
                  ) : (
                    <View key={index} className="gap-[12px]">
                      {block
                        .split(/\n\n/u)
                        .filter((part) => part.trim())
                        .map((paragraph, paragraphIndex) => {
                          if (paragraph === '[[screenshot]]')
                            return result.lesson.screenshot ? (
                              <View key={paragraphIndex} className="gap-[8px]">
                                <Image
                                  accessible={Platform.OS !== 'web'}
                                  source={{
                                    uri: `data:image/png;base64,${result.lesson.screenshot.pngBase64}`,
                                  }}
                                  accessibilityRole={
                                    Platform.OS === 'web' ? undefined : 'image'
                                  }
                                  accessibilityLabel={
                                    result.lesson.screenshot.alt
                                  }
                                  resizeMode="contain"
                                  style={{
                                    width: '100%',
                                    aspectRatio: 1306 / 1076,
                                  }}
                                />
                                <Text className="text-muted-foreground text-[12px] leading-[19px]">
                                  {result.lesson.screenshot.caption}
                                </Text>
                              </View>
                            ) : null;
                          const section = /^## (.+)$/u.exec(paragraph);
                          return (
                            <Text
                              key={paragraphIndex}
                              selectable
                              accessibilityRole={section ? 'header' : undefined}
                              aria-level={section ? '2' : undefined}
                              className={
                                section
                                  ? 'mt-[20px] text-[20px] font-bold text-foreground'
                                  : 'text-[#27364F] leading-[27px] text-[17px]'
                              }
                            >
                              {(section?.[1] ?? paragraph)
                                .split(
                                  /(`[^`\n]+`|\*\*[^*\n]+\*\*|\*[^*\n]+\*)/u,
                                )
                                .map((part, partIndex) =>
                                  part.startsWith('`') && part.endsWith('`') ? (
                                    <Text
                                      key={partIndex}
                                      style={{ fontFamily: Fonts.mono }}
                                    >
                                      {part.slice(1, -1)}
                                    </Text>
                                  ) : part.startsWith('**') &&
                                    part.endsWith('**') ? (
                                    <Text
                                      key={partIndex}
                                      style={{ fontWeight: 'bold' }}
                                    >
                                      {part.slice(2, -2)}
                                    </Text>
                                  ) : part.startsWith('*') &&
                                    part.endsWith('*') ? (
                                    <Text
                                      key={partIndex}
                                      style={{ fontStyle: 'italic' }}
                                    >
                                      {part.slice(1, -1)}
                                    </Text>
                                  ) : (
                                    part
                                  ),
                                )}
                            </Text>
                          );
                        })}
                    </View>
                  );
                })}
              {result.lesson.practice ||
              result.lesson.kqlPractice ||
              result.lesson.pgvectorPractice ? (
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel={t.practice}
                  onPress={() => setPracticeVisible(true)}
                  className="min-h-[44px] justify-center"
                >
                  <Text className="text-[#2459D3] font-bold">{t.practice}</Text>
                </Pressable>
              ) : result.lesson.id === previewLessonId ||
                result.lesson.id === 'kql-latence-erreurs' ||
                result.lesson.id === 'postgresql-rag-recherche-filtree' ? (
                <Text>{t.practiceUpdateGuidance}</Text>
              ) : null}
              {result.lesson.id !== previewLessonId && !result.lesson.quiz && (
                <LessonCompletion
                  key={result.lesson.id}
                  lessonId={result.lesson.id}
                  progressStore={progressStore}
                />
              )}
              {!result.lesson.quiz && <Text>{t.quizUpdateGuidance}</Text>}
              <View className="gap-[6px] border-t-[1px] border-[#E0E6EF] pt-[15px]">
                <Text className="text-muted-foreground text-[12px] leading-[19px]">
                  {t.versionVerified(
                    result.lesson.version,
                    result.lesson.verifiedOn,
                  )}
                </Text>
                <Text className="text-muted-foreground text-[12px] leading-[19px]">
                  {t.identifier(result.lesson.id)}
                </Text>
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel={t.sources}
                  aria-expanded={sourcesExpanded}
                  onPress={() => setSourcesExpanded((expanded) => !expanded)}
                  className="min-h-[44px] justify-center"
                >
                  <Text className="text-[#2459D3] font-bold">
                    {t.sources} {sourcesExpanded ? '−' : '+'}
                  </Text>
                </Pressable>
                {sourcesExpanded &&
                  result.lesson.sourceLinks.map((link) => (
                    <Pressable
                      key={link}
                      accessibilityRole="link"
                      accessibilityLabel={
                        result.lesson.id.startsWith('cca-')
                          ? `Source Claude : ${link}`
                          : t.microsoftSource(link)
                      }
                      onPress={() => void openSource(link)}
                      className="min-h-[44px] justify-center"
                    >
                      <Text className="text-[#2459D3] text-[13px] underline">
                        {link} ↗
                      </Text>
                    </Pressable>
                  ))}
                {sourcesExpanded && sourceError && (
                  <Text
                    accessibilityRole="alert"
                    className="text-muted-foreground text-[12px] leading-[19px]"
                  >
                    {sourceError}
                  </Text>
                )}
              </View>
            </>
          ) : (
            <Text className="text-[#27364F] leading-[27px] text-[17px]">
              {t.connectToDownload}
            </Text>
          )}
        </ScrollView>
        {result.status === 'opened' && result.lesson.quiz && readingLesson && (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={t.quiz}
            disabled={!reachedEnd || attemptStarted}
            accessibilityState={{ disabled: !reachedEnd || attemptStarted }}
            onPress={() => {
              setAttemptStarted(true);
              setQuizVisible(true);
            }}
            className="min-h-[44px] justify-center border-t-[1px] border-[#E0E6EF]"
          >
            <Text
              className={
                !reachedEnd || attemptStarted
                  ? 'text-muted-foreground font-bold'
                  : 'text-[#2459D3] font-bold'
              }
            >
              {t.quiz}
            </Text>
          </Pressable>
        )}
      </View>
    </View>
  );
  return quizVisible ? (
    <Modal
      transparent
      animationType="fade"
      visible={isFocused}
      onRequestClose={() => {
        if (!savingResult) closeReader();
      }}
    >
      {content}
    </Modal>
  ) : (
    <View style={{ flex: 1 }}>{content}</View>
  );
}
