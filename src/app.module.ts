import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { User } from './users/entities/user.entity';
import { UsersModule } from './users/users.module';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { DatabaseConfig } from './config/config.interface';
import databaseConfig from './config/database.config';
import { AuthModule } from './auth/auth.module';
import { Transaction } from './transaction/entities/transaction.entity';
import { TransactionType } from './transaction/entities/transactiontype.entity';
import { TransactionModule } from './transaction/transaction.module';
import { TransactionHasType } from './transaction/entities/transactionhastype.entity';
import { CsvuploadModule } from './csvupload/csvupload.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      envFilePath: `.env.${process.env.NODE_ENV || 'development'}`,
      isGlobal: true,
      load: [databaseConfig],
    }),

    UsersModule,
    AuthModule,
    TransactionModule,
    CsvuploadModule,

    TypeOrmModule.forRootAsync({
      useFactory: (configService: ConfigService) => {
        const dbConfig = configService.get<DatabaseConfig>('database');

        return {
          type: 'postgres',
          host: dbConfig ? dbConfig.host : 'localhost',
          port: dbConfig ? dbConfig.port : 5432,
          username: dbConfig ? dbConfig.username : 'nestuser',
          password: dbConfig ? dbConfig.password : 'nestpassword',
          database: dbConfig ? dbConfig.name : 'nestdb',
          autoLoadEntities: true,
          entities: [User, Transaction, TransactionType, TransactionHasType],
          synchronize: true,
          ssl:
            process.env.NODE_ENV === 'production'
              ? { rejectUnauthorized: false }
              : false,
        };
      },
      inject: [ConfigService],
    }),
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
