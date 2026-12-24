import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { Alert, View } from 'react-native';

import { AppText, Button, Card, ChoiceChips, Screen, ScreenHeader, TextField } from '@/components';
import { useAuth } from '@/providers/AuthProvider';
import { useToast } from '@/providers/ToastProvider';
import { changeTips, createTip, generateTipDrafts, watchTipHistory, watchTips } from '@/services/admin';
import { callableErrorMessage } from '@/services/family';
import { palette, useTheme } from '@/theme';
import { TIP_TOPICS, type TipDoc, type TipHistoryEvent, type TipStatus, type TipTopic, type WithId } from '@/types';

const TOPIC_OPTIONS = TIP_TOPICS.map((t) => ({ value: t, label: t[0].toUpperCase() + t.slice(1) }));
const STATUS_OPTIONS: { value: TipStatus; label: string }[] = [
  { value: 'draft', label: 'Drafts' },
  { value: 'approved', label: 'Approved' },
  { value: 'rejected', label: 'Rejected' },
];
const COUNT_OPTIONS = [
  { value: '5', label: '5' },
  { value: '10', label: '10' },
  { value: '25', label: '25' },
];

/**
 * Tips (admin, PLAN.md Phase 4): generate drafts from the book (OpenAI), write by hand, and review: approve, reject,
 * edit, re-tag, with history. Tips reach athletes only with OPS Pro (v1.1); this builds the library ahead of it.
 */
export default function Tips() {
  const { spacing } = useTheme();
  const { user } = useAuth();
  const toast = useToast();
  const [tips, setTips] = useState<WithId<TipDoc>[] | null>(null);
  const [status, setStatus] = useState<TipStatus>('draft');
  const [topic, setTopic] = useState<TipTopic | null>(null);
  const [mode, setMode] = useState<'list' | 'generate' | 'write'>('list');
  const [error, setError] = useState<string | null>(null);

  useEffect(() => watchTips(setTips), []);
  if (!tips || !user) return <Screen>{null}</Screen>;
  const by = { uid: user.uid, email: user.email ?? '' };

  const shown = tips.filter((t) => t.status === status && (!topic || t.topic === topic));
  const approved = tips.filter((t) => t.status === 'approved');

  async function run(fn: () => Promise<unknown>, done: string) {
    setError(null);
    try {
      await fn();
      toast({ title: done });
    } catch (e) {
      setError(callableErrorMessage(e));
    }
  }

  if (mode === 'generate') return <Generate onClose={() => setMode('list')} />;
  if (mode === 'write') return <Write onClose={() => setMode('list')} onSave={(text, t) => run(() => createTip(by, text, t), 'Tip saved as a draft')} />;

  return (
    <Screen footer={<Button label="Back" variant="ghost" onPress={() => router.back()} />}>
      <ScreenHeader title="Tips" icon="bulb" />
      <Card>
        <AppText variant="label" color="textMuted">
          Library
        </AppText>
        <AppText>
          {approved.length} approved · {tips.filter((t) => t.status === 'draft').length} drafts waiting
        </AppText>
        <AppText variant="bodySmall" color="textSecondary">
          {TIP_TOPICS.map((t) => `${t} ${approved.filter((a) => a.topic === t).length}`).join(' · ')}
        </AppText>
        <AppText variant="caption" color="textMuted">
          At one tip a day, the approved library lasts {approved.length} days before repeating.
        </AppText>
      </Card>
      <View style={{ flexDirection: 'row', gap: spacing.sm }}>
        <View style={{ flex: 1 }}>
          <Button label="Generate drafts" variant="secondary" onPress={() => setMode('generate')} />
        </View>
        <View style={{ flex: 1 }}>
          <Button label="Write a tip" variant="outline" onPress={() => setMode('write')} />
        </View>
      </View>
      {error ? <AppText color="error">{error}</AppText> : null}

      <ChoiceChips label="Status" options={STATUS_OPTIONS} value={status} onChange={(v) => v && setStatus(v)} />
      <ChoiceChips label="Topic" options={TOPIC_OPTIONS} value={topic} onChange={setTopic} allowClear />
      {status === 'draft' && shown.length > 1 ? (
        <Button
          label={`Approve all ${shown.length} shown`}
          variant="ghost"
          onPress={() =>
            Alert.alert(`Approve ${shown.length} tips?`, 'Each approval is recorded in its history.', [
              { text: 'Cancel', style: 'cancel' },
              { text: 'Approve all', onPress: () => run(() => changeTips(by, shown, { status: 'approved' }), `${shown.length} tips approved`) },
            ])
          }
        />
      ) : null}
      <View style={{ gap: spacing.md }}>
        {shown.map((t) => (
          <TipCard key={t.id} tip={t} onChange={(change, done) => run(() => changeTips(by, [t], change), done)} />
        ))}
        {shown.length === 0 ? <AppText color="textMuted">No tips here.</AppText> : null}
      </View>
    </Screen>
  );
}

function TipCard({ tip, onChange }: { tip: WithId<TipDoc>; onChange: (c: Parameters<typeof changeTips>[2], done: string) => void }) {
  const { spacing } = useTheme();
  const [editing, setEditing] = useState(false);
  const [text, setText] = useState(tip.text);
  const [showHistory, setShowHistory] = useState(false);
  const [history, setHistory] = useState<WithId<TipHistoryEvent>[]>([]);
  useEffect(() => (showHistory ? watchTipHistory(tip.id, setHistory) : undefined), [showHistory, tip.id]);

  return (
    <Card>
      <AppText variant="label" style={{ color: palette.orange }}>
        {tip.topic} · {tip.source === 'ai' ? 'AI draft' : 'written'}
      </AppText>
      {editing ? (
        <>
          <TextField label="Tip" value={text} onChangeText={setText} maxLength={280} multiline />
          <Button
            label="Save edit"
            variant="secondary"
            onPress={() => {
              onChange({ text: text.trim() }, 'Tip edited');
              setEditing(false);
            }}
            disabled={text.trim().length < 20}
          />
        </>
      ) : (
        <AppText>{tip.text}</AppText>
      )}
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm }}>
        {tip.status !== 'approved' ? <Button label="Approve" onPress={() => onChange({ status: 'approved' }, 'Approved')} /> : null}
        {tip.status !== 'rejected' ? <Button label="Reject" variant="ghost" onPress={() => onChange({ status: 'rejected' }, 'Rejected')} /> : null}
        {!editing ? <Button label="Edit" variant="ghost" onPress={() => setEditing(true)} /> : null}
        <Button
          label="Re-tag"
          variant="ghost"
          onPress={() =>
            Alert.alert('Topic', undefined, [
              ...TIP_TOPICS.filter((t) => t !== tip.topic).map((t) => ({ text: t, onPress: () => onChange({ topic: t }, `Moved to ${t}`) })),
              { text: 'Cancel', style: 'cancel' as const },
            ])
          }
        />
        <Button label={showHistory ? 'Hide history' : 'History'} variant="ghost" onPress={() => setShowHistory(!showHistory)} />
      </View>
      {showHistory
        ? history.map((h) => (
            <AppText key={h.id} variant="caption" color="textMuted">
              {h.at?.toDate().toLocaleString(undefined, { dateStyle: 'medium', timeStyle: 'short' })} · {h.action} by {h.byEmail}
            </AppText>
          ))
        : null}
    </Card>
  );
}

function Generate({ onClose }: { onClose: () => void }) {
  const toast = useToast();
  const [topic, setTopic] = useState<TipTopic | null>('confidence');
  const [count, setCount] = useState<string | null>('10');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function go() {
    if (!topic || !count) return;
    setBusy(true);
    setError(null);
    try {
      const r = await generateTipDrafts({ topic, count: Number(count) });
      toast({ title: `${r.created} drafts added`, detail: 'Review them under Drafts' });
      onClose();
    } catch (e) {
      setError(callableErrorMessage(e));
    } finally {
      setBusy(false);
    }
  }

  return (
    <Screen
      footer={
        <>
          <Button label="Generate" onPress={go} loading={busy} disabled={!topic || !count} />
          <Button label="Cancel" variant="ghost" onPress={onClose} disabled={busy} />
        </>
      }
    >
      <ScreenHeader title="Generate drafts" icon="bulb" />
      <AppText color="textSecondary">Drafts come only from the book’s text, never from athlete data, and need approval before anyone sees them.</AppText>
      <ChoiceChips label="Topic" options={TOPIC_OPTIONS} value={topic} onChange={setTopic} />
      <ChoiceChips label="How many" options={COUNT_OPTIONS} value={count} onChange={setCount} />
      {error ? <AppText color="error">{error}</AppText> : null}
    </Screen>
  );
}

function Write({ onSave, onClose }: { onSave: (text: string, topic: TipTopic) => void; onClose: () => void }) {
  const [topic, setTopic] = useState<TipTopic | null>(null);
  const [text, setText] = useState('');
  const clean = text.replace(/\s+/g, ' ').trim();
  return (
    <Screen
      footer={
        <>
          <Button
            label="Save as draft"
            onPress={() => {
              if (topic) onSave(clean, topic);
              onClose();
            }}
            disabled={!topic || clean.length < 20}
          />
          <Button label="Cancel" variant="ghost" onPress={onClose} />
        </>
      }
    >
      <ScreenHeader title="Write a tip" icon="bulb" />
      <ChoiceChips label="Topic" options={TOPIC_OPTIONS} value={topic} onChange={setTopic} />
      <TextField label="Tip (20–280 characters)" value={text} onChangeText={setText} maxLength={280} multiline placeholder="Next play. Leave the last one behind." />
    </Screen>
  );
}
