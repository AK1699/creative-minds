import { TransitionSeries, linearTiming } from "@remotion/transitions";
import { fade } from "@remotion/transitions/fade";
import { slide } from "@remotion/transitions/slide";
import { wipe } from "@remotion/transitions/wipe";
import { SCENE_FRAMES, TRANSITION_FRAMES } from "./timing";
import { TitleScene } from "./scenes/TitleScene";
import { KineticScene } from "./scenes/KineticScene";
import { CounterScene } from "./scenes/CounterScene";
import { StepsScene } from "./scenes/StepsScene";
import { BarsScene } from "./scenes/BarsScene";
import { QuoteScene } from "./scenes/QuoteScene";
import { ShapesScene } from "./scenes/ShapesScene";
import { OutroScene } from "./scenes/OutroScene";

const SCENES: React.FC[] = [
  TitleScene,
  KineticScene,
  CounterScene,
  StepsScene,
  BarsScene,
  QuoteScene,
  ShapesScene,
  OutroScene,
];

// Rotate through a few presentations so consecutive cuts feel varied. Each
// element is built in its own expression to keep the prop types independent.
const transitionBefore = (i: number) => {
  const timing = linearTiming({ durationInFrames: TRANSITION_FRAMES });
  const key = `transition-${i}`;
  switch (i % 4) {
    case 1:
      return <TransitionSeries.Transition key={key} presentation={slide({ direction: "from-right" })} timing={timing} />;
    case 2:
      return <TransitionSeries.Transition key={key} presentation={wipe({ direction: "from-left" })} timing={timing} />;
    case 3:
      return <TransitionSeries.Transition key={key} presentation={slide({ direction: "from-bottom" })} timing={timing} />;
    default:
      return <TransitionSeries.Transition key={key} presentation={fade()} timing={timing} />;
  }
};

export const AnimatedShort: React.FC = () => {
  // Build a flat array of Sequence/Transition children — TransitionSeries
  // flattens arrays, so each scene gets a transition before it (except the first).
  const children: React.ReactNode[] = [];
  SCENES.forEach((Scene, i) => {
    if (i > 0) {
      children.push(transitionBefore(i));
    }
    children.push(
      <TransitionSeries.Sequence key={`scene-${i}`} durationInFrames={SCENE_FRAMES}>
        <Scene />
      </TransitionSeries.Sequence>,
    );
  });

  return <TransitionSeries>{children}</TransitionSeries>;
};
