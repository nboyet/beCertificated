import { useCallback, useEffect, useId, useRef, useState } from "react";
import { useFocusEffect } from "expo-router";
import { Platform, Pressable, View } from "react-native";
import { Text } from "@/components/ui/text";
import type { LessonQuiz as LessonQuizContent } from "@/domain/learning/entities/lesson-quiz";
import {
  quizAttemptStatus,
  type QuizAttempt,
  type LessonQuizAttemptStore,
} from "@/application/learning/lesson-quiz-attempt";
import { answerLessonQuiz } from "@/application/learning/answer-lesson-quiz.use-case";
import { acknowledgeLessonReread } from "@/application/learning/acknowledge-lesson-reread.use-case";
import { retryLessonQuiz } from "@/application/learning/retry-lesson-quiz.use-case";

export function LessonQuiz({ quiz, children, ...props }: {
  lessonId: string;
  quiz?: LessonQuizContent;
  store: LessonQuizAttemptStore;
  children: React.ReactNode;
  onViewChange: (quizVisible: boolean) => void;
}) {
  return quiz ? (
    <LessonQuizReader {...props} quiz={quiz}>{children}</LessonQuizReader>
  ) : (
    <>
      {children}
      <Text>Mettez à jour le cours dans Leçons pour télécharger le quiz.</Text>
    </>
  );
}

function LessonQuizReader({ lessonId, quiz, store, children, onViewChange }: {
  lessonId: string;
  quiz: LessonQuizContent;
  store: LessonQuizAttemptStore;
  children: React.ReactNode;
  onViewChange: (quizVisible: boolean) => void;
}) {
  const [attempt, setAttempt] = useState<QuizAttempt | null>(null);
  const [selection, setSelection] = useState(() => new Map<string, string>());
  const [view, setView] = useState<"lesson" | "quiz">("lesson");
  const [error, setError] = useState<"read" | "save" | null>(null);
  const [busy, setBusy] = useState(false);
  const radioGroup = useId();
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
  const readAttempt = useCallback(async () => {
    if (saving.current) return;
    const version = ++readVersion.current;
    setBusy(true);
    try {
      const saved = await store.read(lessonId, quiz);
      if (mounted.current && readVersion.current === version) {
        setAttempt(saved);
        setError(null);
      }
    } catch {
      if (mounted.current && readVersion.current === version) setError("read");
    } finally {
      if (mounted.current && readVersion.current === version) setBusy(false);
    }
  }, [lessonId, quiz, store]);
  useFocusEffect(
    useCallback(() => {
      void readAttempt();
      return () => { readVersion.current++; };
    }, [readAttempt]),
  );
  function show(next: "lesson" | "quiz") {
    setView(next);
    onViewChange(next === "quiz");
  }
  async function save(action: () => Promise<QuizAttempt>, afterSave?: () => void) {
    if (saving.current) return;
    saving.current = true;
    readVersion.current++;
    setBusy(true);
    setError(null);
    try {
      const saved = await action();
      if (mounted.current) {
        setAttempt(saved);
        afterSave?.();
      }
    } catch {
      if (mounted.current) setError("save");
    } finally {
      saving.current = false;
      if (mounted.current) setBusy(false);
    }
  }
  const status = attempt ? quizAttemptStatus(quiz, attempt) : null;
  const errorMessage = error && (
    <Text accessibilityRole="alert">
      {error === "save"
        ? "Impossible d’enregistrer le quiz. Réessayez."
        : "Impossible de lire le quiz. Réessayez."}
    </Text>
  );
  return (
    <>
      {view === "lesson" ? (
        <>
          {children}
          {errorMessage}
          {status?.requiresReread && attempt && (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="J’ai relu la leçon"
              disabled={busy}
              accessibilityState={{ disabled: busy }}
              onPress={() => void save(
                () => acknowledgeLessonReread(lessonId, quiz, attempt.number, store),
                () => show("quiz"),
              )}
              className="min-h-[44px] justify-center"
            >
              <Text className="text-[#08766F] font-bold">J’ai relu la leçon</Text>
            </Pressable>
          )}
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Quiz de la leçon"
            onPress={() => show("quiz")}
            className="min-h-[44px] justify-center"
          >
            <Text className="text-[#08766F] font-bold">Quiz de la leçon</Text>
          </Pressable>
        </>
      ) : (
        <View className="gap-[16px]">
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Retour à la leçon"
            onPress={() => show("lesson")}
            className="min-h-[44px] justify-center"
          >
            <Text className="text-[#08766F] font-bold">Retour à la leçon</Text>
          </Pressable>
          <Text accessibilityRole="header" className="text-[24px] font-bold">
            Quiz de la leçon
          </Text>
          {errorMessage}
          {error === "read" ? (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Réessayer la lecture du quiz"
              disabled={busy}
              onPress={() => void readAttempt()}
              className="min-h-[44px] justify-center"
            >
              <Text className="text-[#08766F] font-bold">
                Réessayer la lecture du quiz
              </Text>
            </Pressable>
          ) : attempt && status ? (
            <>
              <Text accessibilityLiveRegion="polite" className="font-bold">
                Score : {status.correct}/{quiz.questions.length}
              </Text>
              {quiz.questions.map((question, index) => {
                const answer = attempt.answers.find((item) => item.questionId === question.id);
                return (
                  <View key={question.id} className="gap-[8px]">
                    <Text accessibilityRole="header" className="font-bold">
                      {question.prompt}
                    </Text>
                    <View
                      accessibilityRole="radiogroup"
                      accessibilityLabel={question.prompt}
                      className="gap-[6px]"
                    >
                      {question.options.map((option) => {
                        const checked = (answer?.optionId ?? selection.get(question.id)) === option.id;
                        if (Platform.OS === "web") return (
                          <label
                            key={option.id}
                            style={{
                              minHeight: 44,
                              display: "flex",
                              alignItems: "center",
                              gap: 10,
                              borderRadius: 8,
                              border: "1px solid #A5B4A4",
                              padding: 10,
                              color: "#243E37",
                            }}
                          >
                            <input
                              type="radio"
                              name={`${radioGroup}:${question.id}`}
                              value={option.id}
                              checked={checked}
                              disabled={busy || !!answer}
                              onChange={() => setSelection((current) => new Map(current).set(question.id, option.id))}
                              style={{ accentColor: "#08766F", flexShrink: 0 }}
                            />
                            <Text className="flex-1">{option.label}</Text>
                          </label>
                        );
                        return (
                          <Pressable
                            key={option.id}
                            accessibilityRole="radio"
                            accessibilityLabel={option.label}
                            accessibilityState={{ checked, disabled: busy || !!answer }}
                            disabled={busy || !!answer}
                            onPress={() => setSelection((current) => new Map(current).set(question.id, option.id))}
                            className="min-h-[44px] flex-row items-center gap-[10px] rounded-[8px] border-[1px] border-[#A5B4A4] p-[10px]"
                          >
                            <Text aria-hidden className="text-[#08766F]">
                              {checked ? "◉" : "○"}
                            </Text>
                            <Text className="flex-1">{option.label}</Text>
                          </Pressable>
                        );
                      })}
                    </View>
                    {answer ? (
                      <View className="gap-[6px]" accessibilityLiveRegion="polite">
                        <Text className="font-bold">
                          {answer.optionId === question.correctOptionId
                            ? "Bonne réponse"
                            : "Réponse incorrecte"}
                        </Text>
                        <Text>{question.explanation}</Text>
                      </View>
                    ) : (
                      <Pressable
                        accessibilityRole="button"
                        accessibilityLabel={`Valider la réponse ${index + 1}`}
                        accessibilityState={{ disabled: busy || !selection.get(question.id) }}
                        disabled={busy || !selection.get(question.id)}
                        onPress={() => {
                          const optionId = selection.get(question.id);
                          if (optionId) void save(() => answerLessonQuiz(
                            lessonId, quiz, attempt.number, question.id, optionId, store,
                          ));
                        }}
                        className="min-h-[44px] justify-center"
                      >
                        <Text className="text-[#08766F] font-bold">
                          Valider la réponse {index + 1}
                        </Text>
                      </Pressable>
                    )}
                  </View>
                );
              })}
              {status.finished && (status.requiresReread ? (
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel="Relire la leçon"
                  onPress={() => show("lesson")}
                  className="min-h-[44px] justify-center"
                >
                  <Text className="text-[#08766F] font-bold">Relire la leçon</Text>
                </Pressable>
              ) : (
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel="Recommencer le quiz"
                  accessibilityState={{ disabled: busy }}
                  disabled={busy}
                  onPress={() => void save(
                    () => retryLessonQuiz(lessonId, quiz, attempt.number, store),
                    () => setSelection(new Map()),
                  )}
                  className="min-h-[44px] justify-center"
                >
                  <Text className="text-[#08766F] font-bold">Recommencer le quiz</Text>
                </Pressable>
              ))}
            </>
          ) : (
            <Text accessibilityLiveRegion="polite">Chargement du quiz…</Text>
          )}
        </View>
      )}
    </>
  );
}
