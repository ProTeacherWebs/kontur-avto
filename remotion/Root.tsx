import { Composition } from "remotion";
import { KonturDrive } from "./compositions/KonturDrive";

export const RemotionRoot: React.FC = () => {
  return (
    <Composition
      id="KonturDrive"
      component={KonturDrive}
      durationInFrames={96}
      fps={24}
      width={1280}
      height={720}
    />
  );
};
