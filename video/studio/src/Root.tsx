import { Composition } from "remotion";
import { FPS } from "./timeline";
import { TL, Video } from "./Video";

export function Root() {
  return <Composition id="Sidangin" component={Video} durationInFrames={Math.ceil(TL.total * FPS)} fps={FPS} width={1920} height={1080} />;
}
