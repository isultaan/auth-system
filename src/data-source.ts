import 'dotenv/config';
import { DataSource } from 'typeorm';
import { User } from './entities/User';
import { Role } from './entities/Role';
import { RefreshToken } from './entities/RefreshToken';
import { TwoFactorAuth } from './entities/TwoFactorAuth';

const dataSource = new DataSource({
	type: 'postgres',
	host: process.env.DB_HOST || 'localhost',
	port: parseInt(process.env.DB_PORT || '5432'),
	username: process.env.DB_USERNAME || 'postgres',
	password: process.env.DB_PASSWORD || 'postgres',
	database: process.env.DB_NAME || 'auth_db',
	synchronize: process.env.NODE_ENV === 'development',
	logging: process.env.NODE_ENV === 'development',
	entities: [User, Role, RefreshToken, TwoFactorAuth],
	migrations: ['src/migrations/*.ts']
});

export default dataSource;
