// Vite embeds these assets in the standalone build as data URLs.
declare module '*.mp3?inline' {
  const url: string;
  export default url;
}
