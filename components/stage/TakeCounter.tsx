/** 숫자가 올라가는 건 진행 표시다. 강조하지도, 숨기지도 않는다. */
export default function TakeCounter({ take }: { take: number }) {
  return (
    <div className="text-label uppercase tabular-nums text-ink3">
      TAKE <span className="text-ink2">{String(take).padStart(2, "0")}</span>
    </div>
  );
}
