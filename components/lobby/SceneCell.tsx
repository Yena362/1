import Chevron from "./Chevron";
import type { Scene } from "@/lib/types";

export default function SceneCell({ scene, onSelect }: { scene: Scene; onSelect: () => void }) {
  return (
    <button
      type="button"
      onClick={onSelect}
      className="pressable flex w-full items-center gap-4 rounded-card bg-surface p-gutter text-left shadow-card"
    >
      <span className="min-w-0 flex-1">
        <span className="block break-keep text-body font-medium text-ink">{scene.title}</span>
        <span className="mt-1 block truncate text-sub text-ink2">{scene.place}</span>
      </span>
      <span className="shrink-0 text-sub text-ink3">{scene.difficulty}</span>
      <Chevron />
    </button>
  );
}
