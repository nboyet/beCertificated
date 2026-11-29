import { useState } from "react";
import catalog from "./ai-200-catalog.json";
import type { LessonLocale } from "@/domain/learning/entities/lesson";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Text } from "@/components/ui/text";
import { Pressable, View } from "react-native";
import { LessonRow, type LessonRowData } from "./lesson-row";

export function CourseCard({
  downloads,
  progressAvailable = false,
  savedCount,
  saving,
  loading,
  courseSaved,
  save,
  storageError,
  refresh,
  rows,
  open,
  remove,
}: {
  downloads: boolean;
  progressAvailable?: boolean;
  savedCount: number;
  saving: boolean;
  loading: boolean;
  courseSaved: boolean;
  save: () => Promise<void>;
  storageError: string | null;
  refresh: () => Promise<void>;
  rows: LessonRowData[];
  open: (id: string, language: LessonLocale) => Promise<void>;
  remove: (id: string, language: LessonLocale) => Promise<boolean>;
}) {
  const [expanded, setExpanded] = useState<string[]>([]);
  return (
    <Card className="gap-0 bg-card border-border border-[1px] rounded-[18px] px-[22px] py-0 shadow-none">
      <View className="flex-row flex-wrap items-center gap-[18px] py-[24px]">
        <View className="flex-1 gap-[8px]">
          <Text className="text-foreground text-[18px] font-bold">
            {downloads ? "Leçons enregistrées" : "Leçons du cours"}
          </Text>
          <Text className="text-muted-foreground text-[12px] leading-[19px]">
            {downloads
              ? `${savedCount} leçon${savedCount > 1 ? "s" : ""} enregistrée${savedCount > 1 ? "s" : ""} · français`
              : "Toutes les leçons publiées sont accessibles"}
          </Text>
        </View>
        {!downloads && (
          <CourseSaveButton
            saving={saving}
            loading={loading}
            courseSaved={courseSaved}
            save={save}
          />
        )}
      </View>
      {loading && (
        <Text
          accessibilityLiveRegion="polite"
          className="text-muted-foreground text-[12px] leading-[19px]"
        >
          Chargement des leçons enregistrées…
        </Text>
      )}
      {storageError && (
        <View accessibilityLiveRegion="polite">
          <Text
            accessibilityRole="alert"
            className="text-muted-foreground text-[12px] leading-[19px]"
          >
            {storageError}
          </Text>
          <Pressable
            accessibilityRole="button"
            onPress={() => void refresh()}
            className="min-h-[44px] justify-center"
          >
            <Text className="text-[#315D51] text-[12px]">
              Actualiser les leçons enregistrées
            </Text>
          </Pressable>
        </View>
      )}
      {downloads && !loading && !savedCount && (
        <Text className="text-muted-foreground text-[12px] leading-[19px]">
          Aucune leçon téléchargée. Téléchargez le cours depuis Leçons pour le lire hors ligne.
        </Text>
      )}
      {downloads ? rows.map((lesson, index) => (
        <DownloadedLesson key={`${lesson.id}/${lesson.locale}`} lesson={lesson} index={index} open={open} remove={remove} />
      )) : [
        ["C", "Conteneurs"], ["D", "Données"], ["I", "Intégration"], ["S", "Sécurité et supervision"],
      ].map(([prefix, title]) => {
        const lessons = rows.filter((row) => catalog.find((entry) => entry.id === row.id)?.objective.startsWith(prefix));
        const completed = lessons.filter((lesson) => lesson.completed).length;
        const isExpanded = expanded.includes(prefix);
        return (
          <View key={prefix} className="border-t border-border py-[12px] gap-[8px]">
            <Pressable accessibilityRole="button" accessibilityLabel={title} accessibilityState={{ expanded: isExpanded }} aria-expanded={isExpanded} onPress={() => setExpanded(isExpanded ? expanded.filter((key) => key !== prefix) : [...expanded, prefix])} className="min-h-[44px] flex-row items-center justify-between">
              <Text className="font-bold text-[18px]">{title}</Text>
              <Text>{isExpanded ? "⌃" : "⌄"}</Text>
            </Pressable>
            {progressAvailable ? <>
            <Text>{`${completed}/${lessons.length} leçons terminées`}</Text>
            <View accessible accessibilityRole="progressbar" accessibilityLabel={`Progression : ${title}`} accessibilityValue={{ min: 0, max: lessons.length, now: completed }} aria-valuemin={0} aria-valuemax={lessons.length} aria-valuenow={completed} className="h-[8px] rounded-full bg-secondary overflow-hidden">
              <View className="h-full bg-[#08766F]" style={{ width: `${lessons.length ? completed / lessons.length * 100 : 0}%` }} />
            </View>
            </> : <Text className="text-muted-foreground text-[12px]">Progression indisponible</Text>}
            {isExpanded && lessons.map((lesson, index) => <LessonRow key={`${lesson.id}/${lesson.locale}`} lesson={lesson} index={index} open={open} />)}
          </View>
        );
      })}
    </Card>
  );
}

function DownloadedLesson({ lesson, index, open, remove }: {
  lesson: LessonRowData;
  index: number;
  open: (id: string, language: LessonLocale) => Promise<void>;
  remove: (id: string, language: LessonLocale) => Promise<boolean>;
}) {
  const [confirming, setConfirming] = useState(false);
  const [pending, setPending] = useState(false);
  const [failed, setFailed] = useState(false);
  async function confirm() {
    if (pending) return;
    setPending(true);
    const removed = await remove(lesson.id, lesson.locale);
    setPending(false);
    setConfirming(false);
    setFailed(!removed);
  }
  return (
    <View>
      <LessonRow lesson={lesson} index={index} open={open} />
      {failed && <Text accessibilityRole="alert">Impossible de supprimer cette leçon. Réessayez.</Text>}
      {confirming ? <View>
        <Text>{`Supprimer le téléchargement de « ${lesson.title} » ? La progression sera conservée.`}</Text>
        <Pressable accessibilityRole="button" accessibilityLabel="Annuler la suppression" disabled={pending} onPress={() => setConfirming(false)} className="min-h-[44px] justify-center">
          <Text>Annuler la suppression</Text>
        </Pressable>
        <Pressable accessibilityRole="button" accessibilityLabel="Confirmer la suppression" disabled={pending} accessibilityState={{ disabled: pending, busy: pending }} onPress={() => void confirm()} className="min-h-[44px] justify-center">
          <Text>{pending ? "Suppression…" : "Confirmer la suppression"}</Text>
        </Pressable>
      </View> : <Pressable accessibilityRole="button" accessibilityLabel={`Supprimer le téléchargement : ${lesson.title}`} onPress={() => setConfirming(true)} className="min-h-[44px] justify-center">
        <Text>Supprimer le téléchargement</Text>
      </Pressable>}
    </View>
  );
}

function CourseSaveButton({
  saving,
  loading,
  courseSaved,
  save,
}: {
  saving: boolean;
  loading: boolean;
  courseSaved: boolean;
  save: () => Promise<void>;
}) {
  return (
    <Button
      variant="secondary"
      disabled={saving || loading}
      onPress={() => void save()}
      accessibilityRole="button"
      accessibilityLabel={`${courseSaved ? "Cours disponible hors ligne. Mettre à jour" : "Télécharger"} le cours en français`}
      accessibilityState={{ disabled: saving || loading, busy: saving }}
      className="h-auto py-0 sm:h-auto bg-secondary px-[14px] min-h-[44px] justify-center rounded-[9px]"
    >
      <Text className="text-[12px] text-secondary-foreground font-bold">
        {saving
          ? "Téléchargement…"
          : courseSaved
            ? "✓  Mettre à jour"
            : "↓  Télécharger"}
      </Text>
    </Button>
  );
}
