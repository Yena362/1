/** 말풍선을 쓰지 않는다. 배역명 라벨 아래에 대사 텍스트만 놓는다. */
export default function Line({
  name,
  text,
  mine,
}: {
  name: string;
  text: string;
  mine: boolean;
}) {
  return (
    <div className="mb-5">
      <div className={`text-label uppercase ${mine ? "text-grn" : "text-ink3"}`}>{name}</div>
      <p className="mt-1.5 whitespace-pre-wrap text-body text-ink">{text}</p>
    </div>
  );
}
