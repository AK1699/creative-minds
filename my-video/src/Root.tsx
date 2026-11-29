import { Composition, Folder } from "remotion";
import { RecordStorePromo } from "./RecordStorePromo";
import { IntroScene } from "./scenes/IntroScene";
import { SelectionScene } from "./scenes/SelectionScene";
import { MarqueeScene } from "./scenes/MarqueeScene";
import { CtaScene } from "./scenes/CtaScene";
import { TitleCard } from "./scenes/TitleCard";
import { AnimatedShort } from "./short/AnimatedShort";
import { TOTAL_FRAMES } from "./short/timing";
import { CypressVsPlaywright } from "./compare/CypressVsPlaywright";
import { TOTAL_FRAMES as COMPARE_FRAMES } from "./compare/timing";

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition
        id="CypressVsPlaywright"
        component={CypressVsPlaywright}
        durationInFrames={COMPARE_FRAMES}
        fps={30}
        width={1920}
        height={1080}
      />
      <Composition
        id="AnimatedShort"
        component={AnimatedShort}
        durationInFrames={TOTAL_FRAMES}
        fps={30}
        width={1080}
        height={1920}
      />
      <Composition
        id="TitleCard"
        component={TitleCard}
        durationInFrames={120}
        fps={30}
        width={1080}
        height={1920}
      />
      <Composition
        id="RecordStorePromo"
        component={RecordStorePromo}
        durationInFrames={330}
        fps={30}
        width={1080}
        height={1920}
      />
      <Folder name="Scenes">
        <Composition
          id="Intro"
          component={IntroScene}
          durationInFrames={90}
          fps={30}
          width={1080}
          height={1920}
        />
        <Composition
          id="Selection"
          component={SelectionScene}
          durationInFrames={96}
          fps={30}
          width={1080}
          height={1920}
        />
        <Composition
          id="Marquee"
          component={MarqueeScene}
          durationInFrames={84}
          fps={30}
          width={1080}
          height={1920}
        />
        <Composition
          id="Cta"
          component={CtaScene}
          durationInFrames={105}
          fps={30}
          width={1080}
          height={1920}
        />
      </Folder>
    </>
  );
};
