const rawProfessors = [
  ['fisher', 'Roger Fisher', 'Harvard', 'Interest-based negotiation, principled negotiation', 'Separate people from the problem and focus on interests, not positions.', ['Getting to Yes']],
  ['ury', 'William Ury', 'Harvard', 'Going to the balcony, breakthrough negotiation', 'Create space before reacting so you can re-enter with control.', ['Getting to Yes', 'Getting Past No']],
  ['raiffa', 'Howard Raiffa', 'Harvard', 'Decision analysis and negotiation analysis', 'Quantify tradeoffs and think probabilistically about outcomes.', ['The Art and Science of Negotiation']],
  ['mnookin', 'Robert Mnookin', 'Harvard', 'Difficult decisions, dealmaking, mediation', 'Choose carefully when to bargain and when not to.', ['Bargaining with the Devil']],
  ['susskind', 'Lawrence Susskind', 'MIT/Harvard PON', 'Multi-party negotiation and consensus building', 'Design the process so stakeholders can own the agreement.', ['Breaking Robert’s Rules']],
  ['heen', 'Sheila Heen', 'Harvard', 'Difficult conversations and feedback', 'Identity and emotion drive more deals than the spreadsheet suggests.', ['Difficult Conversations']],
  ['stone', 'Douglas Stone', 'Harvard', 'Conflict communication, difficult conversations', 'Separate intent from impact and work from what is actually true.', ['Difficult Conversations']],
  ['patton', 'Bruce Patton', 'Harvard', 'Principled negotiation practice', 'Translate elegant theory into language people can actually use.', ['Getting to Yes']],
  ['sebenius', 'James Sebenius', 'Harvard', '3D negotiation, setup, deal architecture', 'Many victories are created away from the table.', ['3D Negotiation']],
  ['shell', 'G. Richard Shell', 'Wharton', 'Personal style and ethical negotiation', 'The right strategy fits both the situation and the negotiator.', ['Bargaining for Advantage']],
  ['grant', 'Adam Grant', 'Wharton', 'Influence, reciprocity, motivation', 'Influence grows when value creation and trust reinforce each other.', ['Give and Take']],
  ['schweitzer', 'Maurice Schweitzer', 'Wharton', 'Trust, deception, ethics', 'Trust is a measurable variable, not a vague feeling.', ['Friend & Foe']],
  ['diamond', 'Stuart Diamond', 'Wharton', 'Practical persuasion and emotional drivers', 'People do things for their reasons, not yours.', ['Getting More']],
  ['thompson', 'Leigh Thompson', 'Kellogg', 'Negotiation psychology and preparation', 'Preparation expands the set of possible moves.', ['The Mind and Heart of the Negotiator']],
  ['medvec', 'Victoria Medvec', 'Kellogg', 'Decision making and expectation effects', 'What people expect shapes what they feel they won.', ['Negotiate Without Fear']],
  ['brett', 'Jeanne Brett', 'Kellogg', 'Cross-cultural negotiation', 'Culture changes the rules of signaling, trust, and pacing.', ['Negotiating Globally']],
  ['neale', 'Margaret Neale', 'Stanford', 'Preparation, claiming value, strategic asks', 'Most negotiators settle low because they start low.', ['Getting (More of) What You Want']],
  ['galinsky', 'Adam Galinsky', 'Columbia', 'Power, perspective taking, influence', 'Perspective taking sharpens power instead of softening it.', ['Friend & Foe']],
  ['ames', 'Melissa Ames', 'Columbia', 'Strategic communication and power dynamics', 'Power is interpreted through confidence, timing, and clarity.', ['Negotiation case notes']],
  ['voss', 'Chris Voss', 'Practitioner-Academic', 'Tactical empathy and calibrated questions', 'Emotion is often the front door to value.', ['Never Split the Difference']],
  ['cohen', 'Herb Cohen', 'Practitioner-Academic', 'Leverage, time, information', 'Power in negotiation comes from information, time, and options.', ['You Can Negotiate Anything']],
  ['malhotra', 'Deepak Malhotra', 'Harvard', 'Leverage and strategic persuasion', 'Power is often more malleable than it first appears.', ['Negotiation Genius']],
  ['bazerman', 'Max Bazerman', 'Harvard', 'Behavioral ethics and decision bias', 'Bias is often the invisible counterpart at the table.', ['Negotiation Genius']],
  ['kolb', 'Deborah Kolb', 'Simmons/PON', 'Shadow negotiation and hidden dynamics', 'Status, legitimacy, and framing shape what is negotiable.', ['Everyday Negotiation']],
  ['shapiro', 'Daniel Shapiro', 'Harvard', 'Identity, emotion, conflict resolution', 'Threats to identity often masquerade as positional conflict.', ['Negotiating the Nonnegotiable']],
]

export const professors = rawProfessors.map(
  ([id, name, institution, framework, coreContribution, keyBooks]) => ({
    id,
    name,
    institution,
    framework,
    coreContribution,
    keyBooks,
    bestFor: [framework.split(',')[0], 'Preparation', 'Complex human dynamics'],
  }),
)

export function getProfessorById(id) {
  return professors.find((item) => item.id === id)
}
