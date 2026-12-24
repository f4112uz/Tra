/**
 * Note: When using the Node.JS APIs, the config file
 * doesn't apply. Instead, pass options directly to the APIs.
 *
 * All configuration options: https://remotion.dev/docs/config
 */

import { Config } from "@remotion/cli/config";

Config.setRspack(true);
Config.setVideoImageFormat("jpeg");
Config.setJpegQuality(95);
Config.setCrf(17);
Config.setPixelFormat("yuv420p");
Config.setColorSpace("bt709");
Config.setAudioBitrate("256k");
Config.setOverwriteOutput(true);
// 3D needs a WebGL backend. On a machine without a GPU pass --gl=swangle.
Config.setChromiumOpenGlRenderer("angle");
Config.setDefaultPremountInSeconds(2);
