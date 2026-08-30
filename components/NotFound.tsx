import Link from "next/link";
import AppBar from "./AppBar";
import Card from "./Card";

export default function NotFound({ what }: { what: string }) {
  return (
    <>
      <AppBar title="찾을 수 없음" backHref="/" />
      <main className="mx-auto max-w-[640px] px-gutter">
        <Card className="px-6 py-10 text-center">
          <p className="text-body text-ink2">{what}를 찾을 수 없습니다.</p>
          <p className="mt-1 text-sub text-ink3">
            기록은 이 브라우저에만 저장됩니다. 다른 기기나 시크릿 창에서는 보이지 않습니다.
          </p>
          <Link
            href="/"
            className="pressable mt-5 inline-flex h-[50px] items-center rounded-ctl bg-surface2 px-5 text-[17px] font-semibold text-ink"
          >
            처음으로
          </Link>
        </Card>
      </main>
    </>
  );
}
