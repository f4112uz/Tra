import React, { useEffect, useState } from "react";
import { useDelayRender } from "remotion";
import { fontsReady } from "../theme";

/** Holds every frame until the font is loaded. */
export const FontGate: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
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
