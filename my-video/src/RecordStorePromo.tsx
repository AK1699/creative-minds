import { useVideoConfig } from "remotion";
import { TransitionSeries, linearTiming } from "@remotion/transitions";
import { fade } from "@remotion/transitions/fade";
import { slide } from "@remotion/transitions/slide";
import { IntroScene } from "./scenes/IntroScene";
import { SelectionScene } from "./scenes/SelectionScene";
import { MarqueeScene } from "./scenes/MarqueeScene";
import { CtaScene } from "./scenes/CtaScene";

export const RecordStorePromo: React.FC = () => {
  const { fps } = useVideoConfig();
  const t = (secs: number) => Math.round(secs * fps);

  return (
    <TransitionSeries>
      <TransitionSeries.Sequence durationInFrames={t(3)}>
        <IntroScene />
      </TransitionSeries.Sequence>

      <TransitionSeries.Transition
        presentation={fade()}
        timing={linearTiming({ durationInFrames: t(0.5) })}
      />

      <TransitionSeries.Sequence durationInFrames={t(3.2)}>
        <SelectionScene />
      </TransitionSeries.Sequence>

      <TransitionSeries.Transition
        presentation={slide({ direction: "from-right" })}
        timing={linearTiming({ durationInFrames: t(0.5) })}
      />

      <TransitionSeries.Sequence durationInFrames={t(2.8)}>
        <MarqueeScene />
      </TransitionSeries.Sequence>

      <TransitionSeries.Transition
        presentation={fade()}
        timing={linearTiming({ durationInFrames: t(0.5) })}
      />

      <TransitionSeries.Sequence durationInFrames={t(3.5)}>
        <CtaScene />
      </TransitionSeries.Sequence>
    </TransitionSeries>
  );
};
