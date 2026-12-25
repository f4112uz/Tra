import React, { useEffect, useState } from "react";
import { AbsoluteFill, useDelayRender } from "remotion";
import { fontsReady } from "./theme";

/** The corners fall off a little, as they do in a photograph. */
export const Corners: React.FC = () => (
  <AbsoluteFill
    style={{
      background:
        "radial-gradient(ellipse 82% 82% at 50% 46%, transparent 58%, rgba(70,52,24,0.10) 100%)",
    }}
  />
);

/** Holds the first frame until the typefaces have loaded. */
export const Gate: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { delayRender, continueRender } = useDelayRender();
  const [ready, setReady] = useState(false);
  const [handle] = useState(() => delayRender("Loading fonts"));
  useEffect(() => {
    fontsReady.then(() => {
      setReady(true);
      continueRender(handle);
    });
  }, [handle, continueRender]);
  return ready ? <>{children}</> : null;
};
