import GhostLight from "@/components/GhostLight";
import SafetyNotice from "./SafetyNotice";
import SceneCell from "./SceneCell";
import { SCENES } from "@/lib/scenes";
import type { Scene } from "@/lib/types";

export default function LobbyScreen({ onSelect }: { onSelect: (scene: Scene) => void }) {
  return (
    <div className="mx-auto flex min-h-[100dvh] w-full max-w-[480px] flex-col bg-base">
      <header className="px-gutter pb-2 pt-4">
        <GhostLight />
      </header>

      <main className="flex-1 px-gutter">
        <div className="pb-section pt-8">
          <h1 className="text-large-title text-ink">리허설</h1>
          <p className="mt-2 text-sub text-ink2">
            사람을 만나기 전에, 먼저 여기서 몇 번이든 연습합니다.
          </p>
        </div>

        <ul className="flex flex-col gap-2">
          {SCENES.map((scene) => (
            <li key={scene.id}>
              <SceneCell scene={scene} onSelect={() => onSelect(scene)} />
            </li>
          ))}
        </ul>
      </main>

      <footer className="px-gutter pb-[calc(24px+env(safe-area-inset-bottom))] pt-section">
        <SafetyNotice />
      </footer>
    </div>
  );
}
