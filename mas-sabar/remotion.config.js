const {Config} = require('@remotion/cli/config');
Config.setBrowserExecutable(process.env.REMOTION_BROWSER || null);
Config.setChromiumOpenGlRenderer('swangle');
Config.setOverwriteOutput(true);
