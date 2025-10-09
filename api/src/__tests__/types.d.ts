/// <reference types="jest" />

declare global {
  namespace NodeJS {
    interface ProcessEnv {
      NODE_ENV: 'test' | 'development' | 'production';
      DATABASE_URL: string;
      PORT: string;
    }
  }
}

export {};