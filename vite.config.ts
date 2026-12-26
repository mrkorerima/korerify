import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';
import { createYouTubeApiMiddleware } from './server/youtubeApi';

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '');
  const apiKey = env.YOUTUBE_API_KEY || process.env.YOUTUBE_API_KEY;

  return {
    plugins: [
      react(),
      {
        name: 'youtube-api-server',
        configureServer(server) {
          server.middlewares.use(
            createYouTubeApiMiddleware(apiKey, { readEnvFile: true, envDir: process.cwd() })
          );
        },
        configurePreviewServer(server) {
          server.middlewares.use(
            createYouTubeApiMiddleware(apiKey, { readEnvFile: true, envDir: process.cwd() })
          );
        },
      },
    ],
    server: {
      port: 5173,
      host: true,
    },
  };
});
