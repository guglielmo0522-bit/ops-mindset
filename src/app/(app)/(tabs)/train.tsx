import { ComingSoon } from '@/components';

export default function Train() {
  return (
    <ComingSoon
      title="Train"
      intro="Choose Practice or Game before you train or compete, and use the right mindset for each."
      items={[
        'Training Mindset (Practice): today’s performance goals; mistakes are part of learning',
        'Game-Day Mindset: no technique analysis, just your cues',
        'Mindset check afterwards: did you use the right mindset?',
        'Performance Goals you control',
        'Refocus technique and pre-game mental warm-up',
      ]}
    />
  );
}
