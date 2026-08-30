/** 연기를 멈추는 자리. 극본의 일부가 아니므로 배역명 없이 놓는다. */
export default function SafetyBreak({ text }: { text: string }) {
  return (
    <div className="my-6 rounded-card bg-surface p-gutter shadow-card">
      <p className="text-sub leading-relaxed text-ink2">{text}</p>
    </div>
  );
}
