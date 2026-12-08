import { ComingSoon } from '@/components';

export default function Progress() {
  return (
    <ComingSoon
      title="Progress"
      intro="See your mental training add up over time."
      items={[
        'Streak: any mental training activity counts for the day',
        'Confidence and focus check-ins over time',
        'Goals created and worked on, reflections completed',
        'Mindset accuracy in Practice and Game',
      ]}
    />
  );
}
