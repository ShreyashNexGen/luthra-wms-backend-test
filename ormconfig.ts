
import { DataSource } from 'typeorm';
import { ConfigService } from '@nestjs/config';
import { config } from 'dotenv';
config();
const configService = new ConfigService();
//const type = configService.get('DB_TYPE');
export const AppDataSource = new DataSource({
    type: 'mysql',
    host: configService.get('DB_HOST'),
    port: configService.get('DB_PORT'),
    username: configService.get('DB_USERNAME'),
    password: configService.get('DB_PASSWORD'),
    database: configService.get('DB_DATABASE'),
    entities: [__dirname + '/**/**.entity{.ts,.js}'],
    logging: true,
    synchronize: true,
    migrationsRun: false,
    migrations: ['dist/**/migrations/*.js'],
    migrationsTableName: 'migrations_history',
    ssl:
      configService.get('DB_SSL') === 'true'
        ? { rejectUnauthorized: false }
        : false,
})