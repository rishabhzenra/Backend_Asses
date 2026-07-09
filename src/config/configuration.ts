import type { StringValue } from 'ms';

export interface AppConfig {
  nodeEnv: string;
  port: number;
  apiPrefix: string;
  swaggerEnabled: boolean;
  database: {
    type: 'better-sqlite3' | 'postgres';
    database: string;
    host?: string;
    port?: number;
    username?: string;
    password?: string;
    name?: string;
  };
  jwt: {
    secret: string;
    expiresIn: StringValue;
    refreshSecret: string;
    refreshExpiresIn: StringValue;
  };
}

export default (): AppConfig => ({
  nodeEnv: process.env.NODE_ENV ?? 'development',
  port: parseInt(process.env.PORT ?? '3000', 10),
  apiPrefix: process.env.API_PREFIX ?? 'api',
  swaggerEnabled: process.env.SWAGGER_ENABLED !== 'false',
  database: {
    type:
      (process.env.DB_TYPE as 'better-sqlite3' | 'postgres') ??
      'better-sqlite3',
    database: process.env.DB_DATABASE ?? 'data/booking-platform.sqlite',
    host: process.env.DB_HOST,
    port: process.env.DB_PORT ? parseInt(process.env.DB_PORT, 10) : undefined,
    username: process.env.DB_USERNAME,
    password: process.env.DB_PASSWORD,
    name: process.env.DB_NAME,
  },
  jwt: {
    secret: process.env.JWT_SECRET as string,
    expiresIn: (process.env.JWT_EXPIRES_IN ?? '15m') as StringValue,
    refreshSecret: process.env.JWT_REFRESH_SECRET as string,
    refreshExpiresIn: (process.env.JWT_REFRESH_EXPIRES_IN ??
      '7d') as StringValue,
  },
});
