/** Used in the sample question until the user has added a card of their own. */
const EXAMPLE_CARD = "HDFC Millennia";

export const benefitsQuestion = (cardName: string) => `What are the benefits of ${cardName}?`;

/** Sample chats: tapping one sends it as a message. */
export function sampleQuestions(cardNames: string[]): string[] {
  return [
    benefitsQuestion(cardNames[0] ?? EXAMPLE_CARD),
    "Which card for ₹70,000 on Amazon?",
    "Swiggy order of 800",
    "Flight for 25k on MakeMyTrip",
  ];
}
