type FaqPairCardProps = {
  question: string;
  answer: string;
};

export function FaqPairCard({ question, answer }: FaqPairCardProps) {
  return (
    <div className="rounded-xl border border-neutral-100 border-l-4 border-l-primary-500 bg-surface p-4 shadow-sm">
      <p className="text-body-sm font-semibold text-neutral-900">{question}</p>
      <p className="mt-2 text-body-sm text-neutral-500">{answer}</p>
    </div>
  );
}
