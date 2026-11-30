import { useLanguage } from '@/i18n/language';
import { useCallback, useEffect, useRef, useState } from "react";
import { useFocusEffect } from "expo-router";
import { Pressable, View } from "react-native";
import { Text } from "@/components/ui/text";
import type { LearningXp as Xp } from '@/application/learning/award-learning-xp.use-case';
import { LearningXp } from './learning-xp';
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
  const { t } = useLanguage();
  const [xp, setXp] = useState<Xp | null>(null);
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
      const savedXp = await recordLessonCompletion(lessonId, progressStore);
      if (mounted.current) {
        setXp(savedXp);
        setProgress("completed");
      }
    } catch {
      if (mounted.current) setProgress("save-error");
    } finally {
      saving.current = false;
    }
  }
  return (
    <View className="gap-[8px]">
      {xp && <LearningXp xp={xp} />}
      {progress === "completed" ? (
        <Text accessibilityLiveRegion="polite" className="text-[#08766F] font-bold">
          {t.lessonCompleted}
        </Text>
      ) : progress === "loading" || progress === "saving" ? (
        <Text accessibilityLiveRegion="polite">
          {progress === "loading"
            ? t.progressLoading
            : t.progressSaving}
        </Text>
      ) : progress === "read-error" ? (
        <>
          <Text accessibilityRole="alert">
            {t.progressReadError}
          </Text>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={t.retryProgressRead}
            onPress={() => void readProgress()}
            className="min-h-[44px] justify-center"
          >
            <Text className="text-[#08766F] font-bold">
              {t.retryProgressRead}
            </Text>
          </Pressable>
        </>
      ) : (
        <>
          {progress === "save-error" && (
            <Text accessibilityRole="alert">
              {t.progressSaveError}
            </Text>
          )}
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={t.markCompleted}
            onPress={() => void completeLesson()}
            className="min-h-[44px] justify-center"
          >
            <Text className="text-[#08766F] font-bold">
              {t.markCompleted}
            </Text>
          </Pressable>
        </>
      )}
    </View>
  );
}
