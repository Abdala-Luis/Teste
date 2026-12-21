import type { NextConfig } from 'next';
import dotenv from 'dotenv';
import path from 'node:path';
dotenv.config({path:path.resolve(process.cwd(),'../.env')});
const config: NextConfig = {
  webpack(config, { dev }) {
    if (dev) {
      config.watchOptions = {
        ...config.watchOptions,
        aggregateTimeout: 300,
        poll: 1000,
        ignored: ['**/node_modules/**', '**/.next/**'],
      };
    }
    return config;
  },
};

export default config;
