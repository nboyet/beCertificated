import { useCallback, useEffect, useRef, useState } from "react";
import { useFocusEffect } from "expo-router";
import { Pressable, View } from "react-native";
import { Text } from "@/components/ui/text";
import {
  recordLessonCompletion,
  type LessonProgressStore,
} from "@/application/learning/record-lesson-completion.use-case";

export function LessonCompletion({
  lessonId,
  progressStore,
}: {
  lessonId: string;
  progressStore: LessonProgressStore;
}) {
  const [progress, setProgress] = useState<
    "loading" | "incomplete" | "completed" | "saving" | "read-error" | "save-error"
  >("loading");
  const mounted = useRef(true);
  const saving = useRef(false);
  const readVersion = useRef(0);
  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
      readVersion.current++;
    };
  }, []);
  const readProgress = useCallback(async () => {
    if (saving.current) return;
    const version = ++readVersion.current;
    setProgress("loading");
    try {
      const completed = await progressStore.read(lessonId);
      if (mounted.current && version === readVersion.current) {
        setProgress(completed ? "completed" : "incomplete");
      }
    } catch {
      if (mounted.current && version === readVersion.current) {
        setProgress("read-error");
      }
    }
  }, [lessonId, progressStore]);
  useFocusEffect(
    useCallback(() => {
      void readProgress();
      return () => {
        readVersion.current++;
      };
    }, [readProgress]),
  );
  async function completeLesson() {
    if (saving.current || progress === "completed") return;
    saving.current = true;
    readVersion.current++;
    setProgress("saving");
    try {
      await recordLessonCompletion(lessonId, progressStore);
      if (mounted.current) setProgress("completed");
    } catch {
      if (mounted.current) setProgress("save-error");
    } finally {
      saving.current = false;
    }
  }
  return (
    <View className="gap-[8px]">
      {progress === "completed" ? (
        <Text accessibilityLiveRegion="polite" className="text-[#08766F] font-bold">
          Leçon terminée
        </Text>
      ) : progress === "loading" || progress === "saving" ? (
        <Text accessibilityLiveRegion="polite">
          {progress === "loading"
            ? "Chargement de la progression…"
            : "Enregistrement de la progression…"}
        </Text>
      ) : progress === "read-error" ? (
        <>
          <Text accessibilityRole="alert">
            Impossible de lire la progression. Réessayez.
          </Text>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Réessayer la lecture de la progression"
            onPress={() => void readProgress()}
            className="min-h-[44px] justify-center"
          >
            <Text className="text-[#08766F] font-bold">
              Réessayer la lecture de la progression
            </Text>
          </Pressable>
        </>
      ) : (
        <>
          {progress === "save-error" && (
            <Text accessibilityRole="alert">
              Impossible d’enregistrer la progression. Réessayez.
            </Text>
          )}
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Marquer comme terminée"
            onPress={() => void completeLesson()}
            className="min-h-[44px] justify-center"
          >
            <Text className="text-[#08766F] font-bold">
              Marquer comme terminée
            </Text>
          </Pressable>
        </>
      )}
    </View>
  );
}
