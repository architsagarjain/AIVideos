import {Config} from '@remotion/cli/config';

Config.setVideoImageFormat('jpeg');
Config.setJpegQuality(92);
Config.setCodec('h264');
Config.setCrf(16);
Config.setPixelFormat('yuv420p');
Config.setBrowserExecutable(process.env.REMOTION_BROWSER ?? null);
Config.setChromiumOpenGlRenderer('swangle');
