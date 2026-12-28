import { useLanguage } from '@/i18n/language';
import { useState } from 'react';
import catalog from '@/infrastructure/learning/ai-200-catalog.json';
import type { LessonLocale } from '@/domain/learning/entities/lesson';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Text } from '@/components/ui/text';
import { Pressable, View } from 'react-native';
import { LessonRow, type LessonRowData } from './lesson-row';

export function CourseCard({
  downloads,
  progressAvailable = false,
  savedCount,
  saving,
  loading,
  courseSaved,
  save,
  storageError,
  downloadError,
  downloadProgress,
  refresh,
  rows,
  open,
  remove,
  lessons = catalog,
  sections,
}: {
  downloads: boolean;
  lessons?: readonly { id: string; objective: string }[];
  sections?: string[][];
  progressAvailable?: boolean;
  savedCount: number;
  saving: boolean;
  loading: boolean;
  courseSaved: boolean;
  save: () => Promise<void>;
  storageError: string | null;
  downloadError: string | null;
  downloadProgress: { saved: number; total: number } | null;
  refresh: () => Promise<void>;
  rows: LessonRowData[];
  open: (id: string, language: LessonLocale) => Promise<void>;
  remove: (id: string, language: LessonLocale) => Promise<boolean>;
}) {
  const { t, locale } = useLanguage();
  const [expanded, setExpanded] = useState<string[]>([]);
  return (
    <Card className="gap-0 bg-card border-border border-[1px] rounded-[24px] px-[18px] py-0 shadow-none">
      <View className="flex-row flex-wrap items-center gap-[18px] pt-[20px] pb-[14px]">
        <View className="flex-1 gap-[8px]">
          <Text className="text-foreground text-[18px] font-bold">
            {downloads ? t.savedLessons : t.courseLessons}
          </Text>
          <Text className="text-muted-foreground text-[12px] leading-[19px]">
            {downloads
              ? t.savedCount(
                  savedCount,
                  locale === 'fr' ? 'français' : 'English',
                )
              : t.publishedAccess}
          </Text>
        </View>
      </View>
      {!loading &&
        !downloads &&
        locale === 'en' &&
        rows.every((row) => !row.downloaded) && (
          <Text>{t.contentUnavailable}</Text>
        )}
      {loading && (
        <Text
          accessibilityLiveRegion="polite"
          className="text-muted-foreground text-[12px] leading-[19px]"
        >
          {t.savedLessonsLoading}
        </Text>
      )}
      {!!storageError && (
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
            <Text className="text-muted-foreground text-[12px]">
              {t.refreshSavedLessons}
            </Text>
          </Pressable>
        </View>
      )}
      {downloads && !loading && !savedCount && (
        <Text className="text-muted-foreground text-[12px] leading-[19px]">
          {t.noDownloads}
        </Text>
      )}
      {downloads
        ? rows.map((lesson, index) => (
            <DownloadedLesson
              key={`${lesson.id}/${lesson.locale}`}
              lesson={lesson}
              index={index}
              open={open}
              remove={remove}
            />
          ))
        : (
            sections ?? [
              ['C', t.containers],
              ['D', t.data],
              ['I', t.integration],
              ['S', t.securityMonitoring],
            ]
          ).map(([prefix, title]) => {
            const sectionLessons = rows.filter((row) =>
              lessons
                .find((entry) => entry.id === row.id)
                ?.objective.startsWith(prefix),
            );
            const completed = sectionLessons.filter(
              (lesson) => lesson.completed,
            ).length;
            const isExpanded = expanded.includes(prefix);
            return (
              <View
                key={prefix}
                className="border-t border-border py-[12px] gap-[8px]"
              >
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel={title}
                  accessibilityState={{ expanded: isExpanded }}
                  aria-expanded={isExpanded}
                  onPress={() =>
                    setExpanded(
                      isExpanded
                        ? expanded.filter((key) => key !== prefix)
                        : [...expanded, prefix],
                    )
                  }
                  className="min-h-[44px] flex-row items-center justify-between"
                >
                  <Text className="flex-1 font-semibold text-[17px]">
                    {title}
                  </Text>
                  <Text className="text-[18px] text-muted-foreground">
                    {isExpanded ? '⌃' : '⌄'}
                  </Text>
                </Pressable>
                {progressAvailable ? (
                  <>
                    <Text className="text-[13px] text-muted-foreground">
                      {t.progress(completed, sectionLessons.length)}
                    </Text>
                    <View
                      accessible
                      accessibilityRole="progressbar"
                      accessibilityLabel={t.sectionProgress(title)}
                      accessibilityValue={{
                        min: 0,
                        max: sectionLessons.length,
                        now: completed,
                      }}
                      aria-valuemin={0}
                      aria-valuemax={sectionLessons.length}
                      aria-valuenow={completed}
                      className="h-[6px] rounded-full bg-secondary overflow-hidden"
                    >
                      <View
                        className="h-full bg-primary"
                        style={{
                          width: `${sectionLessons.length ? (completed / sectionLessons.length) * 100 : 0}%`,
                        }}
                      />
                    </View>
                  </>
                ) : (
                  <Text className="text-muted-foreground text-[12px]">
                    {t.progressUnavailable}
                  </Text>
                )}
                {isExpanded &&
                  sectionLessons.map((lesson, index) => (
                    <LessonRow
                      key={`${lesson.id}/${lesson.locale}`}
                      lesson={lesson}
                      index={index}
                      open={open}
                    />
                  ))}
              </View>
            );
          })}
      {!downloads && (
        <View className="py-[20px]">
          <CourseSaveButton
            saving={saving}
            loading={loading}
            courseSaved={courseSaved}
            save={save}
          />
          {saving && downloadProgress && (
            <View className="mt-3 gap-2">
              <Text accessibilityLiveRegion="polite">
                {downloadProgress.saved} / {downloadProgress.total}
              </Text>
              <View
                accessible
                accessibilityRole="progressbar"
                accessibilityLabel={
                  locale === 'fr'
                    ? 'Téléchargement du cours'
                    : 'Course download'
                }
                accessibilityValue={{
                  min: 0,
                  max: downloadProgress.total,
                  now: downloadProgress.saved,
                }}
                className="h-2 overflow-hidden rounded-full bg-secondary"
              >
                <View
                  className="h-full bg-primary"
                  style={{
                    width: `${downloadProgress.total ? (downloadProgress.saved / downloadProgress.total) * 100 : 0}%`,
                  }}
                />
              </View>
            </View>
          )}
          {!!downloadError && (
            <View accessibilityLiveRegion="polite">
              <Text accessibilityRole="alert">{t.downloadInterrupted}</Text>
              <Text>{downloadError}</Text>
            </View>
          )}
        </View>
      )}
    </Card>
  );
}

function DownloadedLesson({
  lesson,
  index,
  open,
  remove,
}: {
  lesson: LessonRowData;
  index: number;
  open: (id: string, language: LessonLocale) => Promise<void>;
  remove: (id: string, language: LessonLocale) => Promise<boolean>;
}) {
  const { t } = useLanguage();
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
      {failed && <Text accessibilityRole="alert">{t.removeError}</Text>}
      {confirming ? (
        <View>
          <Text>{t.confirmDownloadRemoval(lesson.title)}</Text>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={t.cancelRemoval}
            disabled={pending}
            onPress={() => setConfirming(false)}
            className="min-h-[44px] justify-center"
          >
            <Text>{t.cancelRemoval}</Text>
          </Pressable>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={t.confirmRemoval}
            disabled={pending}
            accessibilityState={{ disabled: pending, busy: pending }}
            onPress={() => void confirm()}
            className="min-h-[44px] justify-center"
          >
            <Text>{pending ? t.removing : t.confirmRemoval}</Text>
          </Pressable>
        </View>
      ) : (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={t.removeDownloadLabel(lesson.title)}
          onPress={() => setConfirming(true)}
          className="min-h-[44px] justify-center"
        >
          <Text>{t.removeDownload}</Text>
        </Pressable>
      )}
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
  const { t, locale } = useLanguage();
  return (
    <Button
      variant="secondary"
      disabled={saving || loading}
      onPress={() => void save()}
      accessibilityRole="button"
      accessibilityLabel={t.saveCourseLabel(
        courseSaved,
        locale === 'fr' ? 'français' : 'English',
      )}
      accessibilityState={{ disabled: saving || loading, busy: saving }}
      className="h-auto py-0 sm:h-auto bg-secondary px-[14px] min-h-[44px] justify-center rounded-[14px]"
    >
      <Text className="text-[14px] text-secondary-foreground font-semibold">
        {saving
          ? t.downloading
          : courseSaved
            ? t.updateCourse
            : t.downloadCourse}
      </Text>
    </Button>
  );
}
