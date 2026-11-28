import { useEffect, useRef, useState, type ComponentRef } from "react";
import { Fonts } from "@/constants/theme";
import { Text } from "@/components/ui/text";
import {
  AccessibilityInfo,
  findNodeHandle,
  Modal,
  Image,
  Platform,
  Pressable,
  ScrollView,
  Text as RNText,
  View,
} from "react-native";
import type { OpenDownloadedLessonResult } from "@/application/learning/open-downloaded-lesson.use-case";
import type { LessonProgressStore } from "@/application/learning/record-lesson-completion.use-case";
import type { LessonQuizAttemptStore } from "@/application/learning/lesson-quiz-attempt";
import { LessonPractice } from "./lesson-practice";
import { LessonQuiz } from "./lesson-quiz";
import { LessonCompletion } from "./lesson-completion";
import { lessonCodeBlocks } from "./lesson-content";
import { previewLessons } from "./lesson-preview";

export function LessonReaderModal({
  result,
  closeReader,
  openSource,
  sourceError,
  progressStore,
  quizAttemptStore,
}: {
  result: OpenDownloadedLessonResult;
  closeReader: () => void;
  openSource: (link: string) => Promise<void>;
  sourceError: string | null;
  progressStore: LessonProgressStore;
  quizAttemptStore: LessonQuizAttemptStore;
}) {
  const scroll = useRef<ComponentRef<typeof ScrollView>>(null);
  const heading = useRef<ComponentRef<typeof RNText>>(null);
  const [quizVisible, setQuizVisible] = useState(false);
  const [practiceVisible, setPracticeVisible] = useState(false);
  useEffect(() => {
    scroll.current?.scrollTo({ y: 0, animated: false });
    if (Platform.OS === "web") heading.current?.focus();
    else {
      const node = findNodeHandle(heading.current);
      if (node) AccessibilityInfo.setAccessibilityFocus(node);
    }
  }, [quizVisible, practiceVisible]);
  return (
    <Modal
      transparent
      animationType="fade"
      visible
      onRequestClose={closeReader}
    >
      <View className="flex-1 justify-center items-center p-[20px] bg-[rgba(15,_35,_32,_0.55)]">
        <View
          className="bg-[#EDF3E6] rounded-[18px] p-[24px] w-[100%] max-w-[760px] max-h-[90%] gap-[12px]"
          accessibilityViewIsModal
        >
          <View className="flex-row items-center justify-between gap-[12px]">
            <Text
              ref={heading}
              tabIndex={-1}
              accessibilityRole="header"
              className="text-[10px] tracking-[1.8px] font-extrabold text-[#08766F] mb-[10px]"
            >
              {result.status === "opened"
                ? practiceVisible ? "EXERCICE" : quizVisible ? "QUIZ" : "LEÇON"
                : "CONNEXION NÉCESSAIRE"}
            </Text>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Fermer la leçon"
              onPress={closeReader}
              className="min-h-[44px] justify-center"
            >
              <Text className="text-[#315D51] text-[12px]">Fermer ×</Text>
            </Pressable>
          </View>
          <ScrollView ref={scroll} contentContainerClassName="gap-[12px]">
            {result.status === "opened" && practiceVisible && result.lesson.practice ? (
              <LessonPractice
                practice={result.lesson.practice}
                onReturn={() => setPracticeVisible(false)}
              />
            ) : result.status === "opened" ? (
              <LessonQuiz
                key={`${result.lesson.id}:${result.lesson.quiz?.revision ?? "legacy"}`}
                lessonId={result.lesson.id}
                quiz={result.lesson.quiz}
                store={quizAttemptStore}
                onViewChange={setQuizVisible}
              >
                <Text
                  accessibilityRole="header"
                  className="text-[24px] tracking-[-0.6px] font-bold text-foreground"
                >
                  {
                    previewLessons.find(
                      (lesson) => lesson.id === result.lesson.id,
                    )?.title
                  }
                </Text>
                {result.lesson.content.split(lessonCodeBlocks).map((block, index) => {
                  const code = /^```(bash|powershell)\n([\s\S]*?)\n```$/u.exec(block);
                  return code ? (
                    <View key={index} className="gap-[6px] bg-[#DFE8DA] rounded-[8px] p-[12px]">
                      <Text className="text-[12px] font-bold">{code[1] === "bash" ? "Bash" : "PowerShell"}</Text>
                      <ScrollView horizontal>
                        <Text selectable accessibilityLabel={`Commandes ${code[1]}`} style={{ fontFamily: Fonts.mono }} className="text-[#243E37] text-[13px] leading-[22px]">{code[2]}</Text>
                      </ScrollView>
                    </View>
                  ) : (
                    <View key={index} className="gap-[12px]">
                      {block.split(/\n\n/u).filter(part => part.trim()).map((paragraph, paragraphIndex) => {
                        if (paragraph === "[[screenshot]]") return result.lesson.screenshot ? (
                          <View key={paragraphIndex} className="gap-[8px]">
                            <Image
                              accessible={Platform.OS !== "web"}
                              source={{ uri: `data:image/png;base64,${result.lesson.screenshot.pngBase64}` }}
                              accessibilityRole={Platform.OS === "web" ? undefined : "image"}
                              accessibilityLabel={result.lesson.screenshot.alt}
                              resizeMode="contain"
                              style={{ width: "100%", aspectRatio: 1306 / 1076 }}
                            />
                            <Text className="text-muted-foreground text-[12px] leading-[19px]">{result.lesson.screenshot.caption}</Text>
                          </View>
                        ) : null;
                        const section = /^## (.+)$/u.exec(paragraph);
                        return (
                          <Text key={paragraphIndex} selectable accessibilityRole={section ? "header" : undefined} aria-level={section ? "2" : undefined} className={section ? "text-[20px] font-bold text-foreground" : "text-[#243E37] leading-[27px] text-[16px]"}>
                            {(section?.[1] ?? paragraph).split(/(\*\*[^*\n]+\*\*|\*[^*\n]+\*)/u).map((part, partIndex) =>
                              part.startsWith("**") && part.endsWith("**") ? (
                                <Text key={partIndex} style={{ fontWeight: "bold" }}>{part.slice(2, -2)}</Text>
                              ) : part.startsWith("*") && part.endsWith("*") ? (
                                <Text key={partIndex} style={{ fontStyle: "italic" }}>{part.slice(1, -1)}</Text>
                              ) : part,
                            )}
                          </Text>
                        );
                      })}
                    </View>
                  );
                })}
                {result.lesson.practice ? (
                  <Pressable
                    accessibilityRole="button"
                    accessibilityLabel="S’entraîner"
                    onPress={() => setPracticeVisible(true)}
                    className="min-h-[44px] justify-center"
                  >
                    <Text className="text-[#08766F] font-bold">
                      S’entraîner
                    </Text>
                  </Pressable>
                ) : (
                  <Text>
                    Mettez à jour le cours dans Leçons pour télécharger
                    l’exercice.
                  </Text>
                )}
                <LessonCompletion
                  key={result.lesson.id}
                  lessonId={result.lesson.id}
                  progressStore={progressStore}
                />
                <View className="gap-[6px] border-t-[1px] border-[#D1DDC9] pt-[15px]">
                  <Text className="text-muted-foreground text-[12px] leading-[19px]">
                    Version {result.lesson.version} · Vérifié le{" "}
                    {result.lesson.verifiedOn}
                  </Text>
                  <Text className="text-muted-foreground text-[12px] leading-[19px]">
                    Identifiant : {result.lesson.id}
                  </Text>
                  {result.lesson.sourceLinks.map((link) => (
                    <Pressable
                      key={link}
                      accessibilityRole="link"
                      accessibilityLabel={`Source Microsoft : ${link}`}
                      onPress={() => void openSource(link)}
                      className="min-h-[44px] justify-center"
                    >
                      <Text className="text-[#08766F] text-[13px] underline">
                        {link} ↗
                      </Text>
                    </Pressable>
                  ))}
                  {sourceError && (
                    <Text
                      accessibilityRole="alert"
                      className="text-muted-foreground text-[12px] leading-[19px]"
                    >
                      {sourceError}
                    </Text>
                  )}
                </View>
              </LessonQuiz>
            ) : (
              <Text className="text-[#243E37] leading-[27px] text-[16px]">
                Connectez-vous à Internet puis téléchargez le cours depuis Leçons pour lire cette leçon hors ligne.
              </Text>
            )}
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
}
