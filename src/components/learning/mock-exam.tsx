import { useEffect, useRef, useState, type ComponentRef } from 'react';
import { AccessibilityInfo, AppState, findNodeHandle, Platform, Pressable, ScrollView, Text as RNText, View } from 'react-native';
import { Text } from '@/components/ui/text';
import { createMockExam, type MockExamStore } from '@/application/learning/run-mock-exam.use-case';
import type { LessonQuiz } from '@/domain/learning/entities/lesson-quiz';

export function MockExam({ store, questions, full = false, close }: { store: MockExamStore; questions: LessonQuiz['questions']; full?: boolean; close: () => void }) {
  const durationMinutes = full ? 60 : 12;
  const [exam] = useState(() => createMockExam(store, questions, Date.now, durationMinutes));
  const [state, setState] = useState(exam.snapshot);
  const [clock, setClock] = useState(Date.now);
  const heading = useRef<ComponentRef<typeof RNText>>(null);
  const resultHeading = useRef<ComponentRef<typeof RNText>>(null);
  const scroll = useRef<ComponentRef<typeof ScrollView>>(null);
  useEffect(() => {
    const unsubscribe = exam.subscribe(() => { setState(exam.snapshot()); setClock(Date.now()); });
    void exam.load();
    if (Platform.OS === 'web') heading.current?.focus();
    else {
      const node = findNodeHandle(heading.current);
      if (node) AccessibilityInfo.setAccessibilityFocus(node);
    }
    return unsubscribe;
  }, [exam]);
  const deadline = state.attempt?.deadline;
  const finished = !!state.attempt?.result;
  useEffect(() => {
    if (deadline == null || finished) return;
    const refresh = () => { setClock(Date.now()); void exam.checkExpiry(); };
    const interval = setInterval(refresh, 1000);
    const subscription = AppState.addEventListener('change', status => { if (status === 'active') refresh(); });
    refresh();
    return () => { clearInterval(interval); subscription.remove(); };
  }, [exam, deadline, finished]);
  const remaining = deadline == null ? null : Math.max(0, Math.ceil((deadline - clock) / 1000));
  const disabled = state.busy || state.locked;
  const result = state.attempt?.result;
  useEffect(() => {
    if (!result) return;
    scroll.current?.scrollTo({ y: 0, animated: false });
    if (Platform.OS === 'web') resultHeading.current?.focus();
    else {
      const node = findNodeHandle(resultHeading.current);
      if (node) AccessibilityInfo.setAccessibilityFocus(node);
    }
  }, [result]);
  const buttonClass = 'min-h-[44px] justify-center rounded-[8px] border-[1px] border-[#A5B4A4] p-[10px]';
  return (
    <View className="flex-1">
      {state.error && (
        <View className="gap-[8px] bg-[#F3E5CB] p-[12px]">
          <Text accessibilityRole="alert">Impossible de lire ou d’enregistrer l’examen. Réessayez.</Text>
          <Pressable accessibilityRole="button" accessibilityLabel="Réessayer" disabled={state.busy} accessibilityState={{ disabled: state.busy }} onPress={() => void exam.retry()} className={buttonClass}>
            <Text className="text-[#08766F] font-bold">Réessayer</Text>
          </Pressable>
        </View>
      )}
      {state.attempt && !result && remaining !== null && <View className="items-center bg-[#EDF3E6] p-[12px]"><Text className="text-[20px] font-bold">Temps restant : {`${Math.floor(remaining / 60)}`.padStart(2, '0')}:{`${remaining % 60}`.padStart(2, '0')}</Text></View>}
      <ScrollView ref={scroll} contentContainerClassName="items-center pb-[120px]">
      <View className="w-[100%] max-w-[900px] px-[24px] pt-[48px] gap-[20px]">
        <Pressable accessibilityRole="button" accessibilityLabel="Retour au cours" disabled={state.busy} accessibilityState={{ disabled: state.busy }} onPress={() => { if (!exam.snapshot().busy) close(); }} className="min-h-[44px] justify-center">
          <Text className="text-[#08766F] font-bold">‹ Retour au cours</Text>
        </Pressable>
        <Text ref={heading} tabIndex={-1} accessibilityRole="header" className="text-[32px] font-extrabold text-[#183332]">{full ? 'Examen blanc complet AI-200' : 'Examen blanc AI-200'}</Text>
        <Text className="text-[15px] leading-[23px] text-[#657270]">{full ? 'Quarante questions originales couvrant les 27 objectifs AI-200.' : 'Huit questions originales, deux par domaine.'}</Text>
        {!state.loaded && !state.error && <Text>Chargement de l’examen…</Text>}
        {state.loaded && (!state.attempt || result) && (
          <View className="gap-[12px]">
            {result && <Text ref={resultHeading} tabIndex={-1} accessibilityRole="header" accessibilityLiveRegion="polite" className="text-[24px] font-bold">Score : {result.correct}/{result.total}</Text>}
            {result && <Text accessibilityRole="header" className="text-[20px] font-bold">Nouvel examen</Text>}
            <Pressable accessibilityRole="button" accessibilityLabel="Commencer sans chrono" disabled={state.busy} accessibilityState={{ disabled: state.busy }} onPress={() => { scroll.current?.scrollTo({ y: 0, animated: false }); void exam.start(false); }} className={buttonClass}>
              <Text className="text-[#08766F] font-bold">Commencer sans chrono</Text>
            </Pressable>
            <View className="rounded-[8px] bg-[#F3E5CB] p-[12px] gap-[6px]">
              <Text>Le chronomètre continue même si vous fermez l’application.</Text>
              <Text className="text-[12px]">Durée : {durationMinutes} minutes. L’heure de l’appareil détermine le temps restant.</Text>
            </View>
            <Pressable accessibilityRole="button" accessibilityLabel="Commencer avec chrono" disabled={state.busy} accessibilityState={{ disabled: state.busy }} onPress={() => { scroll.current?.scrollTo({ y: 0, animated: false }); void exam.start(true); }} className={buttonClass}>
              <Text className="text-[#08766F] font-bold">Commencer avec chrono</Text>
            </Pressable>
          </View>
        )}
        {state.attempt && !result && (
          <>
            {state.locked && <Text>L’examen est terminé. Enregistrement du résultat requis.</Text>}
            {questions.map((question, index) => (
              <View key={question.id} className="gap-[10px] rounded-[12px] bg-[#EDF3E6] p-[18px]">
                <Text className="font-bold text-[18px]">Question {index + 1} · {question.prompt}</Text>
                <View accessible={Platform.OS === 'web'} accessibilityRole="radiogroup" accessibilityLabel={`Question ${index + 1} · ${question.prompt}`} className="gap-[8px]">
                  {question.options.map((option, optionIndex) => {
                    const checked = state.attempt?.answers[index] === option.id;
                    return Platform.OS === 'web' ? (
                      <button key={option.id} type="button" role="radio" aria-checked={checked} aria-disabled={disabled} disabled={state.locked}
                        tabIndex={checked || (state.attempt?.answers[index] === null && optionIndex === 0) ? 0 : -1}
                        onClick={() => void exam.answer(index, option.id)}
                        onKeyDown={event => {
                          if (disabled) return;
                          const keys = ['ArrowRight', 'ArrowDown', 'ArrowLeft', 'ArrowUp', 'Home', 'End'];
                          if (!keys.includes(event.key)) return;
                          event.preventDefault();
                          const next = event.key === 'Home' ? 0 : event.key === 'End' ? question.options.length - 1 :
                            (optionIndex + (event.key === 'ArrowRight' || event.key === 'ArrowDown' ? 1 : -1) + question.options.length) % question.options.length;
                          const buttons = event.currentTarget.parentElement?.querySelectorAll<HTMLButtonElement>('button');
                          buttons?.[next]?.focus();
                          void exam.answer(index, question.options[next].id);
                        }}
                        style={{ minHeight: 44, display: 'flex', alignItems: 'center', gap: 10, borderRadius: 8, border: '1px solid #A5B4A4', padding: 10, color: '#243E37', background: 'transparent', textAlign: 'left' }}>
                        <Text aria-hidden>{checked ? '◉' : '○'}</Text><Text className="flex-1">{option.label}</Text>
                      </button>
                    ) : (
                      <Pressable key={option.id} accessibilityRole="radio" accessibilityLabel={option.label} accessibilityState={{ checked, disabled }} disabled={disabled}
                        onPress={() => void exam.answer(index, option.id)} className="min-h-[44px] flex-row items-center gap-[10px] rounded-[8px] border-[1px] border-[#A5B4A4] p-[10px]">
                        <Text aria-hidden>{checked ? '◉' : '○'}</Text><Text className="flex-1">{option.label}</Text>
                      </Pressable>
                    );
                  })}
                </View>
              </View>
            ))}
            <Pressable accessibilityRole="button" accessibilityLabel="Terminer l’examen" disabled={disabled} accessibilityState={{ disabled }} onPress={() => void exam.finish()} className={buttonClass}>
              <Text className="text-[#08766F] font-bold">Terminer l’examen</Text>
            </Pressable>
          </>
        )}
        {result && (
          <View className="gap-[20px]">
            <Text accessibilityRole="header" className="text-[24px] font-bold">Corrections</Text>
            {questions.map((question, index) => (
              <View key={question.id} className="gap-[8px] rounded-[12px] bg-[#EDF3E6] p-[18px]">
                <Text className="font-bold">Question {index + 1} · {question.prompt}</Text>
                <Text>Votre réponse : {question.options.find(option => option.id === state.attempt?.answers[index])?.label ?? 'Sans réponse'}</Text>
                <Text className="font-bold">Bonne réponse : {question.options.find(option => option.id === question.correctOptionId)?.label}</Text>
                <Text>{question.explanation}</Text>
              </View>
            ))}
          </View>
        )}
      </View>
      </ScrollView>
    </View>
  );
}
