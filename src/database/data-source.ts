import { DataSource, DataSourceOptions } from 'typeorm';
import * as dotenv from 'dotenv';

dotenv.config();

const isPostgres = process.env.DB_TYPE === 'postgres';

export const dataSourceOptions: DataSourceOptions = isPostgres
  ? {
      type: 'postgres',
      host: process.env.DB_HOST,
      port: parseInt(process.env.DB_PORT ?? '5432', 10),
      username: process.env.DB_USERNAME,
      password: process.env.DB_PASSWORD,
      database: process.env.DB_NAME,
      entities: [__dirname + '/../**/*.entity{.ts,.js}'],
      migrations: [__dirname + '/migrations/*{.ts,.js}'],
      synchronize: false,
    }
  : {
      type: 'better-sqlite3',
      database: process.env.DB_DATABASE ?? 'data/booking-platform.sqlite',
      entities: [__dirname + '/../**/*.entity{.ts,.js}'],
      migrations: [__dirname + '/migrations/*{.ts,.js}'],
      synchronize: false,
    };

const dataSource = new DataSource(dataSourceOptions);

export default dataSource;
