import type { ReactNode } from 'react';
import { Pressable, View } from 'react-native';
import { Text } from '@/components/ui/text';

export function ProgressBar({ done, total }: { done: number; total: number }) {
  return (
    <View className="h-[6px] rounded-full bg-secondary overflow-hidden">
      <View
        className="h-full rounded-full bg-primary"
        style={{ width: `${total ? (done / total) * 100 : 0}%` }}
      />
    </View>
  );
}

export function SubjectCard({
  compact,
  open,
  label,
  tint,
  art,
  title,
  subtitle,
  action,
  progress,
}: {
  compact: boolean;
  open(): void;
  label: string;
  tint: string;
  art: ReactNode;
  title: string;
  subtitle: string;
  action: string;
  progress?: { done: number; total: number };
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      onPress={open}
      className="rounded-[24px] border border-border bg-card p-[18px] gap-[16px] shadow-sm shadow-black/5 active:opacity-[0.8]"
      style={{ flex: compact ? undefined : 1, minWidth: 0 }}
    >
      <View className="flex-row items-center gap-[16px]">
        <View
          accessibilityElementsHidden
          importantForAccessibility="no-hide-descendants"
          className="w-[68px] h-[68px] rounded-[18px] overflow-hidden items-center justify-center"
          style={{ backgroundColor: tint }}
        >
          {art}
        </View>
        <View className="flex-1 gap-[2px]">
          <Text className="text-[20px] leading-[26px] font-bold tracking-[-0.4px]">
            {title}
          </Text>
          <Text className="text-[14px] leading-[20px] text-muted-foreground">
            {subtitle}
          </Text>
        </View>
      </View>
      <View className="gap-[10px]" style={{ marginTop: 'auto' }}>
        {progress && <ProgressBar {...progress} />}
        <View className="flex-row items-center justify-between">
          <Text className="text-[14px] font-semibold text-primary">
            {action}
          </Text>
          {progress && (
            <Text className="text-[13px] text-muted-foreground">
              {progress.done}/{progress.total}
            </Text>
          )}
        </View>
      </View>
    </Pressable>
  );
}
