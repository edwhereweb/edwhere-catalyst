import React, { useEffect, useRef, useState } from 'react';
import { Alert, BackHandler, ScrollView, TouchableOpacity, View } from 'react-native';
import { Stack, useLocalSearchParams, useRouter } from 'expo-router';
import { useKeepAwake } from 'expo-keep-awake';
import { usePreventScreenCapture } from 'expo-screen-capture';
import { QueryState } from '@/components/feedback/QueryState';
import { MockLeaderboard } from '@/components/mocktest/MockLeaderboard';
import { CODING_LABEL, MockReport } from '@/components/mocktest/MockReport';
import { OptionButton } from '@/components/study/OptionButton';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Screen } from '@/components/ui/Screen';
import { ScreenHeader } from '@/components/ui/ScreenHeader';
import { Text } from '@/components/ui/Text';
import { useLeaveGuard } from '@/hooks/useLeaveGuard';
import { useGetMockTestQuery, useSubmitMockAttemptMutation } from '@/store/api/mockTestApi';
import { useTheme } from '@/theme/ThemeProvider';
import type {
  CodingStatus,
  MockAttemptInput,
  MockSection,
  MockTest,
} from '@/types/mockTest';
import { Banner } from '@/components/ui/Banner';

type Phase = { kind: 'intro' } | { kind: 'section'; index: number } | { kind: 'coding' } | { kind: 'report' };

/** Counts down from totalSec; restarts when runKey changes. Uses wall-clock time so it survives backgrounding. */
function useCountdown(totalSec: number, runKey: string, onExpire: () => void) {
  const [left, setLeft] = useState(totalSec);
  const expire = useRef(onExpire);
  expire.current = onExpire;

  useEffect(() => {
    const end = Date.now() + totalSec * 1000;
    setLeft(totalSec);
    const id = setInterval(() => {
      const s = Math.max(0, Math.ceil((end - Date.now()) / 1000));
      setLeft(s);
      if (s === 0) {
        clearInterval(id);
        expire.current();
      }
    }, 1000);
    return () => clearInterval(id);
  }, [runKey, totalSec]);

  return left;
}

const clock = (s: number) =>
  `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;

function TimerPill({ seconds }: { seconds: number }) {
  const { colors, radii, spacing } = useTheme().theme;
  const low = seconds <= 60;
  return (
    <View
      style={{
        alignSelf: 'flex-start',
        paddingHorizontal: spacing.md,
        paddingVertical: spacing.xs + 2,
        borderRadius: radii.full,
        backgroundColor: low ? colors.destructive + '20' : colors.muted,
      }}
    >
      <Text variant="button" color={low ? colors.destructive : colors.foreground}>
        {clock(seconds)}
      </Text>
    </View>
  );
}

function Intro({ test, onStart }: { test: MockTest; onStart: () => void }) {
  const { colors, spacing } = useTheme().theme;
  return (
    <View style={{ gap: spacing.md, paddingBottom: spacing.xl }}>
      <Banner accent="red" icon="rocket-outline" title="Ready?" message="Find a quiet spot before you start." style={{ marginBottom: 0 }} />
      <Card style={{ gap: spacing.sm }}>
        <Text variant="h4">How this test works</Text>
        {test.sections.map((s, i) => (
          <Text key={s.key} variant="small">
            {i + 1}. {s.title}: {s.questions.length} questions, {s.minutes} min
          </Text>
        ))}
        {test.coding.problems.length ? (
          <Text variant="small">
            {test.sections.length + 1}. Coding round: {test.coding.problems.length} problems,{' '}
            {test.coding.minutes} min. Solve on your own system and report how it went.
          </Text>
        ) : null}
        <Text variant="small" color={colors.mutedForeground}>
          Each section is timed and submits automatically when time is up. 1 mark per correct answer, no
          negative marking. You cannot go back to a submitted section.
        </Text>
      </Card>
      {test.pattern.length ? (
        <Card tone="tinted" style={{ gap: spacing.xs }}>
          <Text variant="h4">The real process</Text>
          {test.pattern.map((p) => (
            <Text key={p} variant="small">
              • {p}
            </Text>
          ))}
          <Text variant="label" color={colors.mutedForeground} style={{ marginTop: spacing.xs }}>
            Based on candidate-reported experiences, not an official paper. Patterns change.
          </Text>
        </Card>
      ) : null}
      {test.maxAttempts ? (
        <Text variant="small" color={colors.mutedForeground}>
          {test.attemptsLeft === 0
            ? `You have used all ${test.maxAttempts} attempts.`
            : `${test.attemptsLeft} of ${test.maxAttempts} attempts left.`}
        </Text>
      ) : null}
      <Text variant="small" color={colors.mutedForeground}>
        Screenshots and screen recording are blocked. Leaving the app during a question section gives one
        warning; the second time your test is submitted.
      </Text>
      {test.attemptsLeft === 0 ? null : <Button label="Start Test" onPress={onStart} />}
      <MockLeaderboard testId={test.id} />
    </View>
  );
}

function SectionRunner({
  section,
  position,
  total,
  answers,
  onAnswer,
  onSubmit,
}: {
  section: MockSection;
  position: number;
  total: number;
  answers: number[];
  onAnswer: (qi: number, oi: number) => void;
  onSubmit: (seconds: number) => void;
}) {
  const { colors, spacing, radii } = useTheme().theme;
  useKeepAwake();
  const [qi, setQi] = useState(0);
  const [flags, setFlags] = useState<boolean[]>(() => section.questions.map(() => false));
  const startedAt = useRef(Date.now());
  const submit = () => onSubmit(Math.round((Date.now() - startedAt.current) / 1000));
  const left = useCountdown(section.minutes * 60, section.key, submit);
  const q = section.questions[qi];
  const unanswered = answers.filter((a) => a < 0).length;

  const confirmSubmit = () =>
    Alert.alert(
      'Submit section?',
      unanswered ? `${unanswered} question(s) are unanswered.` : 'All questions answered.',
      [{ text: 'Keep going', style: 'cancel' }, { text: 'Submit', onPress: submit }],
    );

  return (
    <View style={{ gap: spacing.md, paddingBottom: spacing.xl }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
        <Badge label={`Section ${position}/${total}`} uppercase={false} />
        <TimerPill seconds={left} />
      </View>
      <Text variant="h3">{section.title}</Text>

      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: spacing.sm }}>
        {section.questions.map((_, i) => {
          const done = answers[i] >= 0;
          const current = i === qi;
          return (
            <TouchableOpacity
              key={i}
              accessibilityLabel={`Question ${i + 1}${flags[i] ? ', flagged' : ''}${done ? ', answered' : ''}`}
              onPress={() => setQi(i)}
              style={{
                width: 36,
                height: 36,
                borderRadius: 18,
                alignItems: 'center',
                justifyContent: 'center',
                borderWidth: 1.5,
                borderColor: current ? colors.primary : flags[i] ? colors.warning : colors.outlineVariant,
                backgroundColor: done ? colors.brandLight : colors.card,
              }}
            >
              <Text variant="label">{i + 1}</Text>
            </TouchableOpacity>
          );
        })}
      </ScrollView>

      <Card style={{ gap: spacing.sm }}>
        <Text variant="label" color={colors.mutedForeground}>
          Question {qi + 1} of {section.questions.length}
        </Text>
        <Text variant="body">{q.question}</Text>
        {q.code ? (
          <View style={{ backgroundColor: colors.muted, borderRadius: radii.lg, padding: spacing.md }}>
            <Text variant="small" style={{ fontFamily: 'monospace' }}>
              {q.code}
            </Text>
          </View>
        ) : null}
        {q.options.map((option, oi) => (
          <OptionButton
            key={oi}
            letter={String.fromCharCode(65 + oi)}
            label={option}
            chosen={answers[qi] === oi}
            onPress={() => onAnswer(qi, oi)}
          />
        ))}
      </Card>

      <View style={{ flexDirection: 'row', gap: spacing.sm }}>
        <Button
          label="Previous"
          variant="outline"
          style={{ flex: 1 }}
          disabled={qi === 0}
          onPress={() => setQi(qi - 1)}
        />
        <Button
          label={flags[qi] ? 'Unflag' : 'Flag'}
          variant="outline"
          style={{ flex: 1 }}
          onPress={() => setFlags((f) => f.map((v, i) => (i === qi ? !v : v)))}
        />
        <Button
          label="Next"
          variant="outline"
          style={{ flex: 1 }}
          disabled={qi === section.questions.length - 1}
          onPress={() => setQi(qi + 1)}
        />
      </View>
      <Button label="Submit Section" onPress={confirmSubmit} />
    </View>
  );
}

function CodingRound({
  test,
  status,
  onStatus,
  onFinish,
}: {
  test: MockTest;
  status: Record<string, CodingStatus>;
  onStatus: (key: string, s: CodingStatus) => void;
  onFinish: (seconds: number) => void;
}) {
  const { colors, spacing, radii } = useTheme().theme;
  const startedAt = useRef(Date.now());
  const finish = () => onFinish(Math.round((Date.now() - startedAt.current) / 1000));
  const left = useCountdown(test.coding.minutes * 60, 'coding', finish);

  return (
    <View style={{ gap: spacing.md, paddingBottom: spacing.xl }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
        <Badge label="Coding round" uppercase={false} />
        <TimerPill seconds={left} />
      </View>
      <Text variant="small" color={colors.mutedForeground}>
        Solve these on your own laptop or editor in any language. Nothing is graded here. When you are done,
        mark how each one went.
      </Text>
      {test.coding.problems.map((p, i) => (
        <Card key={p.key} style={{ gap: spacing.sm }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
            <Text variant="h4" style={{ flex: 1 }}>
              {i + 1}. {p.title}
            </Text>
            <Badge label={p.difficulty} uppercase={false} variant="info" />
          </View>
          <Text variant="body">{p.statement}</Text>
          {p.examples.map((ex, ei) => (
            <View key={ei} style={{ backgroundColor: colors.muted, borderRadius: radii.lg, padding: spacing.md }}>
              <Text variant="small" style={{ fontFamily: 'monospace' }}>
                Input: {ex.input}
                {'\n'}Output: {ex.output}
              </Text>
            </View>
          ))}
          {p.constraints.map((c) => (
            <Text key={c} variant="label" color={colors.mutedForeground}>
              • {c}
            </Text>
          ))}
          <View style={{ flexDirection: 'row', gap: spacing.sm, marginTop: spacing.xs }}>
            {(['none', 'partial', 'solved'] as CodingStatus[]).map((s) => (
              <Button
                key={s}
                size="sm"
                label={CODING_LABEL[s]}
                variant={(status[p.key] ?? 'none') === s ? 'primary' : 'outline'}
                style={{ flex: 1 }}
                onPress={() => onStatus(p.key, s)}
              />
            ))}
          </View>
        </Card>
      ))}
      <Button label="Finish Test" onPress={finish} />
    </View>
  );
}

function MockTestRunner({ test }: { test: MockTest }) {
  const router = useRouter();
  const [submit, { data: result, isLoading, error }] = useSubmitMockAttemptMutation();

  const [phase, setPhase] = useState<Phase>({ kind: 'intro' });
  const [answers, setAnswers] = useState<Record<string, number[]>>(() =>
    Object.fromEntries(test.sections.map((s) => [s.key, s.questions.map(() => -1)])),
  );
  const [seconds, setSeconds] = useState<Record<string, number>>({});
  const [status, setStatus] = useState<Record<string, CodingStatus>>({});
  const codingSeconds = useRef(0);

  const payload = (): MockAttemptInput => ({
    sections: test.sections.map((s) => ({ key: s.key, answers: answers[s.key], seconds: seconds[s.key] ?? 0 })),
    coding: test.coding.problems.map((p) => ({ key: p.key, status: status[p.key] ?? 'none' })),
    codingSeconds: codingSeconds.current,
  });
  const send = () => submit({ testId: test.id, body: payload() });

  const finish = (secs: number) => {
    codingSeconds.current = secs;
    setPhase({ kind: 'report' });
    // State has not re-rendered yet, so build the body from the latest values directly.
    submit({ testId: test.id, body: { ...payload(), codingSeconds: secs } });
  };

  // The last section's time is not in state yet when we send, so pass it explicitly.
  const sendFrom = (key: string, secs: number) => {
    setPhase({ kind: 'report' });
    submit({
      testId: test.id,
      body: {
        ...payload(),
        sections: test.sections.map((s) => ({
          key: s.key,
          answers: answers[s.key],
          seconds: s.key === key ? secs : (seconds[s.key] ?? 0),
        })),
      },
    });
  };

  // Set once the guard ends the test, so a still-open "Submit section?" dialog cannot reopen it.
  const ended = useRef(false);
  const sectionStartedAt = useRef(0);

  const submitSection = (index: number, secs: number) => {
    if (ended.current) return;
    const section = test.sections[index];
    setSeconds((prev) => ({ ...prev, [section.key]: secs }));
    if (index + 1 < test.sections.length) return startSection(index + 1);
    if (test.coding.problems.length) return setPhase({ kind: 'coding' });
    sendFrom(section.key, secs);
  };

  const startSection = (index: number) => {
    sectionStartedAt.current = Date.now();
    setPhase({ kind: 'section', index });
  };

  useLeaveGuard(phase.kind === 'section', (times) => {
    if (phase.kind !== 'section') return;
    if (times === 1) {
      Alert.alert('You left the test', 'This is your only warning. Leave again and your test is submitted.');
      return;
    }
    ended.current = true;
    Alert.alert('Test submitted', 'You left the app twice during the test.');
    sendFrom(test.sections[phase.index].key, Math.round((Date.now() - sectionStartedAt.current) / 1000));
  });

  const running = phase.kind === 'section' || phase.kind === 'coding';
  // Backing out would drop the attempt unrecorded, a free retry after seeing the questions.
  useEffect(() => {
    if (!running) return;
    const sub = BackHandler.addEventListener('hardwareBackPress', () => true);
    return () => sub.remove();
  }, [running]);

  const current = phase.kind === 'section' ? test.sections[phase.index] : null;

  return (
    <Screen scroll padded>
      <Stack.Screen options={{ gestureEnabled: !running }} />
      <ScreenHeader
        title={test.title}
        subtitle={phase.kind === 'report' ? 'Your result' : test.company}
        showBack={!running}
      />
      {phase.kind === 'intro' ? (
        <Intro test={test} onStart={() => startSection(0)} />
      ) : null}
      {phase.kind === 'section' && current ? (
        <SectionRunner
          key={current.key}
          section={current}
          position={phase.index + 1}
          total={test.sections.length}
          answers={answers[current.key]}
          onAnswer={(qi, oi) =>
            setAnswers((prev) => ({
              ...prev,
              [current.key]: prev[current.key].map((a, i) => (i === qi ? oi : a)),
            }))
          }
          onSubmit={(secs) => submitSection(phase.index, secs)}
        />
      ) : null}
      {phase.kind === 'coding' ? (
        <CodingRound
          test={test}
          status={status}
          onStatus={(key, s) => setStatus((prev) => ({ ...prev, [key]: s }))}
          onFinish={finish}
        />
      ) : null}
      {phase.kind === 'report' ? (
        <MockReport
          test={test}
          answers={answers}
          status={status}
          result={result}
          isLoading={isLoading}
          error={error}
          onRetry={send}
          onExit={() => router.replace('/(protected)/mock-tests' as any)}
        />
      ) : null}
    </Screen>
  );
}

export default function MockTestRunScreen() {
  // Android: also blanks the screen for Circle to Search, assistants and screen sharing.
  usePreventScreenCapture('mock-test');
  const { testId } = useLocalSearchParams<{ testId: string }>();
  const { data, isLoading, isError, refetch } = useGetMockTestQuery(String(testId));

  if (!data) {
    return (
      <Screen padded>
        <ScreenHeader title="Mock Test" showBack />
        <QueryState
          isLoading={isLoading}
          isError={isError || !isLoading}
          onRetry={refetch}
          errorMessage="Could not load this test."
        >
          {null}
        </QueryState>
      </Screen>
    );
  }
  return <MockTestRunner test={data} />;
}
