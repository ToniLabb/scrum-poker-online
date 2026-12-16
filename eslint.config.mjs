import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

export default defineConfig([
  ...nextVitals,
  ...nextTs,
  globalIgnores([
    ".next/**",
    "Countly/**",
    "PomodoroTimer/**",
    "instadown/**",
    "yt-download/**",
    "yt-downthumbs/**",
    "Media-Downloader-Bot/**",
    "social-media-video-downloader/**",
  ]),
]);
