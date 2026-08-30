import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}", "./lib/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        // 배경은 층으로 쌓는다. 테두리로 나누지 않는다.
        base: "#000000",
        surface: "#1C1C1E",
        surface2: "#2C2C2E",
        hairline: "rgba(255,255,255,0.08)",
        ink: "#FFFFFF",
        ink2: "rgba(235,235,245,0.60)",
        ink3: "rgba(235,235,245,0.30)",
        direction: "rgba(235,235,245,0.45)",
        amber: "#FFB340",
        grn: "#30D158",
      },
      fontFamily: {
        sans: [
          "-apple-system",
          "BlinkMacSystemFont",
          "SF Pro Display",
          "SF Pro Text",
          "Pretendard Variable",
          "Pretendard",
          "system-ui",
          "sans-serif",
        ],
      },
      fontSize: {
        "large-title": ["34px", { lineHeight: "1.15", letterSpacing: "-0.02em", fontWeight: "700" }],
        title: ["22px", { lineHeight: "1.25", letterSpacing: "-0.01em", fontWeight: "600" }],
        body: ["17px", { lineHeight: "1.47", fontWeight: "400" }],
        sub: ["15px", { lineHeight: "1.4", fontWeight: "400" }],
        caption: ["13px", { lineHeight: "1.4", fontWeight: "400" }],
        label: ["12px", { lineHeight: "1.2", letterSpacing: "0.06em", fontWeight: "600" }],
      },
      borderRadius: {
        card: "16px",
        ctl: "12px",
      },
      boxShadow: {
        card: "0 1px 3px rgba(0,0,0,0.4)",
        ghost: "0 0 24px rgba(255,179,64,0.5)",
      },
      spacing: {
        section: "32px",
        gutter: "20px",
      },
      transitionTimingFunction: {
        press: "cubic-bezier(.25,.1,.25,1)",
        sheet: "cubic-bezier(.32,.72,0,1)",
      },
    },
  },
  plugins: [],
};

export default config;
