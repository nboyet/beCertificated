import { useState, type ReactNode } from 'react';
import { Image, Platform, Pressable, ScrollView, View } from 'react-native';
import { Text } from '@/components/ui/text';
import { Fonts } from '@/constants/theme';
import type { Lesson } from '@/domain/learning/entities/lesson';
import { useLanguage } from '@/i18n/language';
import { lessonCodeBlocks } from './lesson-content';

type Body = Pick<Lesson, 'content' | 'screenshot'>;
type Section = { title: string | null; blocks: string[] };

const takeaways = /^(À retenir|Key takeaways)$/u;
const practice = /^(Mise en pratique|Apply the decision)$/u;
const answer = /^(Éléments de réponse|Sample answer)$/u;
const footer = /^(Préparation originale|Original preparation)/u;
const listItem = /^(?:[-*]|\d+\.) /u;

function split(content: string) {
  const sections: Section[] = [{ title: null, blocks: [] }];
  const notes: string[] = [];
  for (const part of content.split(lessonCodeBlocks)) {
    const blocks = part.startsWith('```') ? [part] : part.split(/\n\n/u);
    for (const raw of blocks) {
      const block = raw.trim();
      if (!block) continue;
      const title = /^## (.+)$/u.exec(block)?.[1];
      if (title) sections.push({ title, blocks: [] });
      else if (footer.test(block)) notes.push(block);
      else sections[sections.length - 1].blocks.push(block);
    }
  }
  return { sections, notes };
}

function Inline({ text }: { text: string }) {
  return text
    .split(/(`[^`\n]+`|\*\*[^*\n]+\*\*|\*[^*\n]+\*)/u)
    .map((part, index) =>
      part.length > 2 && part.startsWith('`') && part.endsWith('`') ? (
        <Text key={index} style={{ fontFamily: Fonts.mono }}>
          {part.slice(1, -1)}
        </Text>
      ) : part.length > 4 && part.startsWith('**') && part.endsWith('**') ? (
        <Text key={index} style={{ fontWeight: 'bold' }}>
          {part.slice(2, -2)}
        </Text>
      ) : part.length > 2 && part.startsWith('*') && part.endsWith('*') ? (
        <Text key={index} style={{ fontStyle: 'italic' }}>
          {part.slice(1, -1)}
        </Text>
      ) : (
        part
      ),
    );
}

function Block({ block, lesson }: { block: string; lesson: Body }) {
  const { t } = useLanguage();
  const code = /^```([a-z][a-z0-9-]*)\n([\s\S]*?)\n```$/u.exec(block);
  if (code)
    return (
      <View className="gap-[8px] bg-secondary rounded-[14px] p-[14px]">
        <Text className="text-[12px] font-semibold text-muted-foreground">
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
            className="text-foreground text-[13px] leading-[22px]"
          >
            {code[2]}
          </Text>
        </ScrollView>
      </View>
    );
  if (block === '[[screenshot]]')
    return lesson.screenshot ? (
      <View className="gap-[8px]">
        <Image
          accessible={Platform.OS !== 'web'}
          source={{
            uri: `data:image/png;base64,${lesson.screenshot.pngBase64}`,
          }}
          accessibilityRole={Platform.OS === 'web' ? undefined : 'image'}
          accessibilityLabel={lesson.screenshot.alt}
          resizeMode="contain"
          style={{ width: '100%', aspectRatio: 1306 / 1076 }}
        />
        <Text className="text-muted-foreground text-[12px] leading-[19px]">
          {lesson.screenshot.caption}
        </Text>
      </View>
    ) : null;
  const rows = block.split('\n');
  if (rows.every((row) => listItem.test(row)))
    return (
      <View className="gap-[8px]">
        {rows.map((row, index) => (
          <View key={index} className="flex-row gap-[10px]">
            <Text aria-hidden className="text-primary leading-[27px] font-bold">
              {/^\d/u.test(row) ? row.slice(0, row.indexOf(' ')) : '•'}
            </Text>
            <Text
              selectable
              className="flex-1 text-foreground leading-[27px] text-[17px]"
            >
              <Inline text={row.replace(listItem, '')} />
            </Text>
          </View>
        ))}
      </View>
    );
  if (rows.length > 2 && rows.every((row) => /^\|.*\|$/u.test(row)))
    return (
      <View className="rounded-[14px] border border-border overflow-hidden">
        {rows
          .filter((_, index) => index !== 1)
          .map((row, index) => (
            <View
              key={index}
              className={`flex-row ${index ? 'border-t border-border' : 'bg-secondary'}`}
            >
              {row
                .slice(1, -1)
                .split('|')
                .map((cell, column) => (
                  <Text
                    key={column}
                    selectable
                    className={`flex-1 p-[10px] text-[14px] leading-[20px] ${index ? '' : 'font-semibold'}`}
                  >
                    <Inline text={cell.trim()} />
                  </Text>
                ))}
            </View>
          ))}
      </View>
    );
  return (
    <Text selectable className="text-foreground leading-[27px] text-[17px]">
      <Inline text={block} />
    </Text>
  );
}

function Answer({ children }: { children: ReactNode }) {
  const { locale } = useLanguage();
  const [visible, setVisible] = useState(false);
  const label =
    locale === 'fr' ? 'Voir les éléments de réponse' : 'Show sample answer';
  return (
    <View className="gap-[12px]">
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={label}
        accessibilityState={{ expanded: visible }}
        aria-expanded={visible}
        onPress={() => setVisible(!visible)}
        className="min-h-[48px] flex-row items-center justify-between rounded-[14px] border border-border px-[16px]"
      >
        <Text className="flex-1 font-semibold text-primary">{label}</Text>
        <Text aria-hidden className="text-[18px] text-primary">
          {visible ? '−' : '+'}
        </Text>
      </Pressable>
      {visible && children}
    </View>
  );
}

export function LessonBody({ lesson }: { lesson: Body }) {
  const { sections, notes } = split(lesson.content);
  return (
    <>
      {sections.map(({ title, blocks }, index) => {
        const body = blocks.map((block, position) => (
          <Block key={position} block={block} lesson={lesson} />
        ));
        if (title && answer.test(title))
          return <Answer key={index}>{body}</Answer>;
        const callout =
          title && (takeaways.test(title) || practice.test(title));
        return (
          <View
            key={index}
            className={
              callout
                ? `gap-[10px] rounded-[18px] p-[18px] mt-[8px] ${takeaways.test(title) ? 'bg-secondary' : 'border border-primary'}`
                : 'gap-[12px]'
            }
          >
            {title && (
              <Text
                selectable
                accessibilityRole="header"
                aria-level="2"
                className={`text-[20px] leading-[27px] font-bold text-foreground ${callout ? '' : 'mt-[14px]'}`}
              >
                <Inline text={title} />
              </Text>
            )}
            {body}
          </View>
        );
      })}
      {notes.map((note) => (
        <Text
          key={note}
          className="text-muted-foreground text-[12px] leading-[19px]"
        >
          {note}
        </Text>
      ))}
    </>
  );
}
