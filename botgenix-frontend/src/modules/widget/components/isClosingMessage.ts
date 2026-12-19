export function isClosingMessage(message: string): boolean {
  if (message.includes("?")) return false;

  const text = message
    .toLowerCase()
    .replace(/[’']/g, "")
    .replace(/[^\p{L}\p{N}]+/gu, " ")
    .trim();

  return closingPatterns.some((pattern) => pattern.test(text));
}
const closingPatterns = [
  /^(?:thanks(?: so much| a lot| for (?:your |the )?help)?|thank you(?: so much| very much| for (?:your |the )?help)?)$/,
  /^(?:good ?bye|bye(?: for now)?|see you(?: later)?|have a (?:good|great|nice) day)$/,
  /^(?:thats all|that is all|nothing else|im all set|all set|that helped|that(?:s| is) (?:helpful|perfect)|that solved (?:it|my issue)|my issue is resolved|got it|no more questions|no thanks)(?: (?:for now|thanks|thank you|bye))?$/,
  /^(?:thanks|thank you) (?:thats all|that helped|that solved it|im all set|bye)$/,
];

