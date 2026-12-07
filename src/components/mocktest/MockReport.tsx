import React, { useState } from 'react';
import { View } from 'react-native';
import type { SerializedError } from '@reduxjs/toolkit';
import type { FetchBaseQueryError } from '@reduxjs/toolkit/query';
import { MockLeaderboard } from '@/components/mocktest/MockLeaderboard';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Text } from '@/components/ui/Text';
import { useTheme } from '@/theme/ThemeProvider';
import type { CodingStatus, MockAttemptResult, MockTest } from '@/types/mockTest';
import { Illustration } from '@/components/ui/Illustration';

export const CODING_LABEL: Record<CodingStatus, string> = {
  none: 'Not attempted',
  partial: 'Partly done',
  solved: 'Solved',
};

export function MockReport({
  test,
  answers,
  status,
  result,
  isLoading,
  error,
  onRetry,
  onExit,
}: {
  test: MockTest;
  answers: Record<string, number[]>;
  status: Record<string, CodingStatus>;
  result?: MockAttemptResult;
  isLoading: boolean;
  error?: FetchBaseQueryError | SerializedError;
  onRetry: () => void;
  onExit: () => void;
}) {
  const { colors, spacing } = useTheme().theme;
  const [review, setReview] = useState(false);

  if (!result) {
    const isError = !!error;
    // 403 = attempts used up (e.g. on the web meanwhile): retrying can never succeed.
    const refused = !!error && 'status' in error && error.status === 403;
    return (
      <View style={{ gap: spacing.md, paddingVertical: spacing.xl }}>
        <Text variant="body" color={isError ? colors.destructive : colors.mutedForeground}>
          {refused
            ? 'This attempt was not saved: you have no attempts left or no access.'
            : isError
            ? 'Could not submit your attempt. Your answers are kept, so try again.'
            : 'Submitting your attempt…'}
        </Text>
        {refused ? <Button label="Done" onPress={onExit} /> : null}
        {isError && !refused ? <Button label="Try again" loading={isLoading} onPress={onRetry} /> : null}
      </View>
    );
  }

  const { score, total } = result;
  const topics: Record<string, { right: number; all: number }> = {};
  test.sections.forEach((s) => {
    const key = result.sections.find((r) => r.key === s.key);
    s.questions.forEach((q, i) => {
      const t = (topics[q.topic] ??= { right: 0, all: 0 });
      t.all += 1;
      if (answers[s.key][i] === key?.review[i]?.correctIndex) t.right += 1;
    });
  });
  const weak = Object.entries(topics)
    .filter(([, v]) => v.right / v.all < 0.6)
    .map(([k]) => k);

  return (
    <View style={{ gap: spacing.md, paddingBottom: spacing.xl }}>
      <Card tone="hero" style={{ gap: spacing.xs }}>
        <Illustration icon="stats-chart-outline" accent="navy" style={{ alignSelf: 'flex-end', position: 'absolute', right: spacing.md, top: spacing.sm }} />
        <Text variant="h1" color="#ffffff">
          {score}/{total}
        </Text>
        <Text variant="small" color="#ffffff">
          {Math.round((score / Math.max(total, 1)) * 100)}% on the MCQ sections · {Math.round(result.totalSeconds / 60)} min
          in total
        </Text>
      </Card>

      <Card style={{ gap: spacing.sm }}>
        <Text variant="h4">Sections</Text>
        {test.sections.map((s) => {
          const r = result.sections.find((x) => x.key === s.key);
          return (
            <View key={s.key} style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
              <Text variant="small">{s.title}</Text>
              <Text variant="small">
                {r?.correct ?? 0}/{r?.total ?? s.questions.length} · {Math.round((r?.seconds ?? 0) / 60)} min
              </Text>
            </View>
          );
        })}
      </Card>

      <Card style={{ gap: spacing.sm }}>
        <Text variant="h4">By topic</Text>
        {Object.entries(topics).map(([name, v]) => (
          <View key={name} style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
            <Text variant="small">{name}</Text>
            <Text variant="small" color={v.right / v.all < 0.6 ? colors.destructive : colors.foreground}>
              {v.right}/{v.all}
            </Text>
          </View>
        ))}
        {weak.length ? (
          <Text variant="small" color={colors.mutedForeground}>
            Revise: {weak.join(', ')}
          </Text>
        ) : (
          <Text variant="small" color={colors.success}>
            No weak topics. Nice work.
          </Text>
        )}
      </Card>

      {test.coding.problems.length ? (
        <Card style={{ gap: spacing.sm }}>
          <Text variant="h4">Coding (self-reported)</Text>
          {test.coding.problems.map((p) => (
            <View key={p.key} style={{ gap: 2 }}>
              <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
                <Text variant="small">{p.title}</Text>
                <Text variant="small">{CODING_LABEL[status[p.key] ?? 'none']}</Text>
              </View>
              <Text variant="label" color={colors.mutedForeground}>
                {result.coding.find((c) => c.key === p.key)?.approach}
              </Text>
            </View>
          ))}
        </Card>
      ) : null}

      <MockLeaderboard testId={test.id} />
      {result.attemptsLeft != null ? (
        <Text variant="small" color={colors.mutedForeground}>
          {result.attemptsLeft === 0
            ? 'That was your last attempt.'
            : `${result.attemptsLeft} attempt${result.attemptsLeft === 1 ? '' : 's'} left.`}
        </Text>
      ) : null}

      <Button
        label={review ? 'Hide answers' : 'Review answers'}
        variant="outline"
        onPress={() => setReview((v) => !v)}
      />
      {review
        ? test.sections.map((s) => {
            const r = result.sections.find((x) => x.key === s.key);
            return (
              <View key={s.key} style={{ gap: spacing.sm }}>
                <Text variant="h4">{s.title}</Text>
                {s.questions.map((q, i) => {
                  const picked = answers[s.key][i];
                  const key = r?.review[i];
                  const ok = picked === key?.correctIndex;
                  return (
                    <Card key={i} style={{ gap: spacing.xs }}>
                      <Text variant="body">
                        {i + 1}. {q.question}
                      </Text>
                      <Text variant="small" color={ok ? colors.success : colors.destructive}>
                        Your answer: {picked >= 0 ? q.options[picked] : 'Not answered'}
                      </Text>
                      {!ok && key ? (
                        <Text variant="small" color={colors.success}>
                          Correct: {q.options[key.correctIndex]}
                        </Text>
                      ) : null}
                      {key?.explanation ? (
                        <Text variant="small" color={colors.mutedForeground}>
                          {key.explanation}
                        </Text>
                      ) : null}
                    </Card>
                  );
                })}
              </View>
            );
          })
        : null}
      <Button label="Done" onPress={onExit} />
    </View>
  );
}
