import { Text } from "@/components/ui/text";
import { cn } from "@/lib/utils";
import { useEffect, useRef, useState, type ComponentRef } from "react";
import {
  AccessibilityInfo,
  findNodeHandle,
  Platform,
  Pressable,
  Text as RNText,
  ScrollView,
  View,
  useWindowDimensions,
} from "react-native";
import { SafeAreaView as NativeSafeAreaView } from "react-native-safe-area-context";
import { withUniwind } from "uniwind";
import { useLearningScreen } from "./use-learning-screen";
import { CourseHero } from "./course-hero";
import { CourseCard } from "./course-card";
import { LessonReaderModal } from "./lesson-reader-modal";
import { useCourseProgress } from "./use-course-progress";
import { lessonProgressStore } from "@/infrastructure/learning/lesson-progress-store";
import { fullMockExamStore, mockExamStore } from "@/infrastructure/learning/mock-exam-store";
import { ai200FullMockQuestions } from "@/infrastructure/learning/ai-200-full-mock";
import { ai200MockQuestions } from "@/infrastructure/learning/ai-200-mock";
import { MockExam } from "./mock-exam";

const SafeAreaView = withUniwind(NativeSafeAreaView);

export function LearningScreen({ downloads = false }: { downloads?: boolean }) {
  const scroll = useRef<ComponentRef<typeof ScrollView>>(null);
  const focusPending = useRef(false);
  const pageHeading = useRef<ComponentRef<typeof RNText>>(null);
  const [coursePage, setCoursePage] = useState(false);
  const [examPage, setExamPage] = useState<"short" | "full" | null>(null);
  const { width } = useWindowDimensions();
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  const compact = (Platform.OS !== "web" || mounted) && width <= 740;
  const {
    sourceError,
    result,
    saved,
    loading,
    saving,
    storageError,
    refresh,
    open,
    save,
    remove,
    courseSaved,
    closeReader,
    rows,
    openSource,
  } = useLearningScreen(downloads);
  const progress = useCourseProgress(coursePage && !downloads, result !== null, lessonProgressStore);
  useEffect(() => {
    if (!focusPending.current) return;
    focusPending.current = false;
    const frame = requestAnimationFrame(() => {
      const target = pageHeading.current;
      if (Platform.OS === "web") target?.focus();
      else {
        const heading = findNodeHandle(target);
        if (heading) AccessibilityInfo.setAccessibilityFocus(heading);
      }
    });
    return () => cancelAnimationFrame(frame);
  }, [coursePage, examPage]);
  function showCourse(show: boolean) {
    focusPending.current = true;
    setCoursePage(show);
    scroll.current?.scrollTo({ y: 0, animated: false });
  }
  if (examPage) return (
    <SafeAreaView className="flex-1 bg-background" edges={["top", "left", "right"]}>
      <MockExam
        store={examPage === "full" ? fullMockExamStore : mockExamStore}
        questions={examPage === "full" ? ai200FullMockQuestions : ai200MockQuestions}
        full={examPage === "full"}
        close={() => { focusPending.current = true; setExamPage(null); }}
      />
    </SafeAreaView>
  );
  return (
    <SafeAreaView
      className="flex-1 bg-background"
      edges={["top", "left", "right"]}
    >
      <ScrollView ref={scroll} contentContainerClassName="items-center pb-[120px]">
        <View
          className={cn(
            "w-[100%] max-w-[1120px] px-[24px] pt-[92px]",
            compact && "px-[18px] pt-[80px]",
          )}
        >
          <View
            className={cn(
              "flex-row items-center justify-between flex-wrap gap-[12px] mb-[42px]",
              compact && "mb-[20px]",
            )}
          >
            <Text className="text-[25px] font-extrabold tracking-[-1px] text-[#172D30]">
              be<RNText className="text-[#087D74]">Certified</RNText>
              <RNText className="text-[#EE764F]">.</RNText>
            </Text>
            <View className="bg-[#E9EBDD] rounded-[6px] p-[8px]">
              <Text className="text-[#4D594C] text-[10px] font-bold tracking-[1.2px]">
                ÉTUDE PERSONNELLE
              </Text>
            </View>
          </View>
          <View
            className={cn(
              "flex-row items-end flex-wrap gap-[20px] mb-[30px]",
              compact && "mb-[20px]",
            )}
          >
            <View className="flex-1 min-w-[230px]">
              <Text
                ref={pageHeading}
                tabIndex={-1}
                accessibilityRole="header"
                className="text-[43px] leading-[56px] pb-[4px] tracking-[-1.9px] font-extrabold text-[#183332]"
              >
                {downloads ? "Téléchargements" : coursePage ? "Votre parcours AI-200" : "Leçons"}
              </Text>
              {downloads && (
                <Text className="text-[15px] leading-[23px] text-[#657270] mt-[14px]">
                  Leçons disponibles hors ligne sur cet appareil.
                </Text>
              )}
            </View>

          </View>
          {!downloads && !coursePage && <CourseHero compact={compact} open={() => showCourse(true)} />}
          {coursePage && !downloads && (
            <View className="gap-[12px] mb-[20px]">
              <Pressable accessibilityRole="button" accessibilityLabel="Retour" onPress={() => showCourse(false)} className="min-h-[44px] justify-center">
                <Text>‹ Retour</Text>
              </Pressable>
              {progress.completed !== null ? (
                <View className="gap-[8px]">
                <Text accessibilityLiveRegion="polite">{`Progression : ${progress.completed.length}/${rows.length} leçon${rows.length > 1 ? "s" : ""} terminée${rows.length > 1 ? "s" : ""}`}</Text>
                <View accessible accessibilityRole="progressbar" accessibilityLabel="Progression du cours" accessibilityValue={{ min: 0, max: rows.length, now: progress.completed.length }} aria-valuemin={0} aria-valuemax={rows.length} aria-valuenow={progress.completed.length} className="h-[10px] rounded-full bg-secondary overflow-hidden">
                  <View className="h-full bg-[#08766F]" style={{ width: `${rows.length ? progress.completed.length / rows.length * 100 : 0}%` }} />
                </View>
                </View>
              ) : progress.error ? (
                <View>
                  <Text accessibilityRole="alert">Impossible de lire la progression. Réessayez.</Text>
                  <Pressable accessibilityRole="button" accessibilityLabel="Réessayer la lecture de la progression" onPress={() => void progress.refresh()} className="min-h-[44px] justify-center">
                    <Text>Réessayer la lecture de la progression</Text>
                  </Pressable>
                </View>
              ) : <Text accessibilityLiveRegion="polite">Chargement de la progression…</Text>}
              <Pressable accessibilityRole="button" accessibilityLabel="Examen blanc" accessibilityHint="8 questions, chronomètre facultatif de 12 minutes" onPress={() => setExamPage("short")} className="min-h-[44px] justify-center items-center rounded-[9px] border border-[#08766F] bg-secondary px-[16px] py-[12px]">
                <Text className="text-[#08766F] font-bold">Examen blanc · 8 questions</Text>
              </Pressable>
              <Pressable accessibilityRole="button" accessibilityLabel="Examen blanc complet" accessibilityHint="40 questions, chronomètre facultatif de 60 minutes" onPress={() => setExamPage("full")} className="min-h-[44px] justify-center items-center rounded-[9px] border border-[#08766F] bg-secondary px-[16px] py-[12px]">
                <Text className="text-[#08766F] font-bold">Examen blanc complet · 40 questions</Text>
              </Pressable>
            </View>
          )}
          {(downloads || coursePage) && <>
          <View className="flex-row items-center gap-[14px] mb-[20px]">
            <View className="flex-1">
              <Text className="text-[10px] tracking-[1.8px] font-extrabold text-[#08766F] mb-[10px]">
                {downloads ? "HORS LIGNE" : "VOTRE COURS"}
              </Text>
              <Text
                accessibilityRole="header"
                className="text-[24px] tracking-[-0.6px] font-bold text-foreground"
              >
                AI-200 · Azure
              </Text>
            </View>
            <Text className="text-[#53654F] border-[#D7DFCD] border-[1px] rounded-[8px] p-[10px] text-[11px] font-bold">
              AI-200
            </Text>
          </View>
          <CourseCard
            downloads={downloads}
            progressAvailable={progress.completed !== null}
            savedCount={saved.length}
            saving={saving}
            loading={loading}
            courseSaved={courseSaved}
            save={save}
            storageError={storageError}
            refresh={refresh}
            rows={rows.map((row) => ({ ...row, completed: coursePage && !downloads && progress.completed?.includes(row.id) === true }))}
            open={open}
            remove={remove}
          />
          </>}
          {result && (
            <LessonReaderModal
              result={result}
              closeReader={closeReader}
              openSource={openSource}
              sourceError={sourceError}
              progressStore={lessonProgressStore}
            />
          )}
          {(downloads || coursePage) && <View className="flex-row gap-[12px] items-center py-[24px]">
            <View className="w-[25px] h-[25px] rounded-[13px] border-[1px] border-[#A5B4A4] items-center justify-center">
              <Text className="text-[#71856C] text-[13px]">i</Text>
            </View>
            <Text className="flex-1 text-[#758071] text-[11px] leading-[18px]">
              Téléchargez le cours avec une connexion Internet, puis lisez les leçons hors ligne.
            </Text>
          </View>}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
