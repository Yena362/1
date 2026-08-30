"use client";

import ChoicePad from "./ChoicePad";
import type { QuestionType } from "@/lib/types";

type Props = {
  type: QuestionType;
  choiceCount: number;
  value: string;
  onChange: (value: string) => void;
  answer?: string;
  disabled?: boolean;
  placeholder?: string;
};

/** 객관식이면 버튼, 주관식이면 짧은 입력칸. 두 화면(등록·채점)이 같은 걸 쓴다. */
export default function AnswerInput({
  type,
  choiceCount,
  value,
  onChange,
  answer,
  disabled,
  placeholder = "단답 입력",
}: Props) {
  if (type === "choice") {
    return (
      <ChoicePad
        count={choiceCount}
        value={value}
        onChange={onChange}
        answer={answer}
        disabled={disabled}
      />
    );
  }

  return (
    <input
      value={value}
      onChange={(e) => onChange(e.target.value)}
      disabled={disabled}
      inputMode="text"
      autoComplete="off"
      placeholder={placeholder}
      className="h-11 w-full rounded-ctl bg-surface2 px-3 text-[16px] text-ink placeholder:text-ink3 focus:outline-none focus:ring-2 focus:ring-amber/70 disabled:opacity-60"
    />
  );
}
