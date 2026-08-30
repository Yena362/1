/** 대기 표시. 스피너 대신 지문 톤의 느린 점멸. 재촉으로 읽히지 않게. */
export default function WaitingMark() {
  return (
    <p className="waiting-mark my-6 text-center text-[15px] text-direction" aria-live="polite">
      ...
    </p>
  );
}
