import type { MetadataRoute } from "next";

/** 홈 화면에 추가하면 주소창 없이 앱처럼 열린다. */
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "테모 채점기",
    short_name: "채점기",
    description: "답지를 한 번 등록해 두고, 내 답만 찍어서 채점하는 자동 채점기.",
    lang: "ko",
    start_url: "/",
    display: "standalone",
    background_color: "#000000",
    theme_color: "#000000",
    icons: [{ src: "/icon.svg", sizes: "any", type: "image/svg+xml" }],
  };
}
