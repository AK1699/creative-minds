import { TransitionSeries, linearTiming } from "@remotion/transitions";
import { fade } from "@remotion/transitions/fade";
import { slide } from "@remotion/transitions/slide";
import { SCENE_FRAMES, TRANSITION_FRAMES } from "./timing";
import { TitleScene } from "./scenes/TitleScene";
import { ArchitectureScene } from "./scenes/ArchitectureScene";
import { SpeedScene } from "./scenes/SpeedScene";
import { PricingScene } from "./scenes/PricingScene";
import { MatrixScene } from "./scenes/MatrixScene";
import { AIScene } from "./scenes/AIScene";
import { VerdictScene } from "./scenes/VerdictScene";
import { OutroScene } from "./scenes/OutroScene";

const SCENES: React.FC[] = [
  TitleScene,
  ArchitectureScene,
  SpeedScene,
  PricingScene,
  MatrixScene,
  AIScene,
  VerdictScene,
  OutroScene,
];

// Built in its own expression per index so prop types stay independent.
const transitionBefore = (i: number) => {
  const timing = linearTiming({ durationInFrames: TRANSITION_FRAMES });
  const key = `transition-${i}`;
  return i % 2 === 0 ? (
    <TransitionSeries.Transition key={key} presentation={fade()} timing={timing} />
  ) : (
    <TransitionSeries.Transition key={key} presentation={slide({ direction: "from-right" })} timing={timing} />
  );
};

export const CypressVsPlaywright: React.FC = () => {
  const children: React.ReactNode[] = [];
  SCENES.forEach((Scene, i) => {
    if (i > 0) {
      children.push(transitionBefore(i));
    }
    children.push(
      <TransitionSeries.Sequence key={`scene-${i}`} durationInFrames={SCENE_FRAMES[i]}>
        <Scene />
      </TransitionSeries.Sequence>,
    );
  });

  return <TransitionSeries>{children}</TransitionSeries>;
};
