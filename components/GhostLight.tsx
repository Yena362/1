/**
 * 시그니처. 극장이 비었을 때도 켜 두는 고스트 라이트.
 * 지름 8px, 6초 주기로 아주 미세하게 밝기가 변한다.
 */
export default function GhostLight() {
  return (
    <div className="flex justify-center" aria-hidden="true">
      <span className="ghost-light block h-2 w-2 rounded-full bg-amber shadow-ghost" />
    </div>
  );
}
