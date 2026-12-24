/**
 * Children's privacy notice shown to a parent before they add an athlete under 18 to their account,
 * and quoted in the "email plus" consent emails.
 *
 * DRAFT — needs legal review before launch (PLAN.md, Owner Action Items #6).
 * When the wording changes, bump CONSENT.noticeVersion in policy.ts so new consents record the new version.
 *
 * Framework-free: copied into functions/ by scripts/sync-shared.mjs.
 */

export const NOTICE_CONTACT = {
  company: 'Optimal Performance Solutions LLC',
  address: '36 Brookside Place, New Rochelle, NY 10801',
  phone: '914-733-5350',
  email: 'optimalperformance.info@gmail.com',
} as const;

export interface NoticeSection {
  heading: string;
  body: string;
}

export const CHILD_PRIVACY_NOTICE: readonly NoticeSection[] = [
  {
    heading: 'Who we are',
    body: `OPS Mindset is run by ${NOTICE_CONTACT.company}, ${NOTICE_CONTACT.address}. Contact us at ${NOTICE_CONTACT.email} or ${NOTICE_CONTACT.phone} with any question about your child's information.`,
  },
  {
    heading: 'What we collect',
    body: "Your child's first name or nickname, date of birth and sport, and what they enter while training: goals, journal entries, reflections, Confidence Bank entries, check-ins and reminder settings. We do not collect your child's email address, photos, location or contacts.",
  },
  {
    heading: 'How we use it',
    body: 'Only to run the app for your child: saving their training, showing their progress and sending the reminders you set up. Date of birth is used only to apply the age rules, such as asking you to move your child to their own account when they turn 18.',
  },
  {
    heading: 'Who we share it with',
    body: 'No one. We do not sell or share your child’s information, show ads, or use analytics or advertising tools. It is stored with Google Firebase, which processes it for us under contract. Crash reports carry no names or account details.',
  },
  {
    heading: 'Your choices',
    body: 'Your child’s profile is in your account, and you can see everything they enter. You can review, export or delete it at any time. You can also withdraw consent, which deletes your child’s profile and all of its data.',
  },
] as const;

/** The statement the parent agrees to (checkbox label). */
export const CHILD_CONSENT_STATEMENT =
  'I am this child’s parent or legal guardian. I have read the children’s privacy notice and agree to OPS Mindset collecting and using my child’s information as described.';
