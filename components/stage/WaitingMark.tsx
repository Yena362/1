/**
 * 대기 표시. 스피너도 진행률도 아니고 흐린 점 세 개뿐이다.
 * 기다림이 압박으로 읽히지 않게, 아주 느리게 숨만 쉰다.
 */
export default function WaitingMark() {
  return (
    <p className="waiting-mark my-6 text-center text-[15px] tracking-[0.3em] text-direction" aria-live="polite">
      •••
    </p>
  );
}
