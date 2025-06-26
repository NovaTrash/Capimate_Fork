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
import { TransactionType } from './transaction/entities/transaction-type.entity';
import { TransactionModule } from './transaction/transaction.module';
import { CsvuploadModule } from './csvupload/csvupload.module';
import { TransactionTypeModule } from './transaction/types/transaction-type.module';
import { SavingGoalModule } from './savinggoal/saving-goal.module';
import { RecommendationModule } from './recommendation/recommendation/recommendation.module';
import { BudgetModule } from './budget/budget.module';
import { Budget } from './budget/entities/budget.entity';
import { SavingGoal } from './savinggoal/entities/saving-goal.entity';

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
    TransactionTypeModule,
    SavingGoalModule,
    RecommendationModule,
    BudgetModule,

    TypeOrmModule.forRootAsync({
      useFactory: (configService: ConfigService) => {
        const dbConfig = configService.get<DatabaseConfig>('database');

        console.log({
          host: process.env.DB_HOST,
          port: process.env.DB_PORT,
          user: process.env.DB_USERNAME,
          password: process.env.DB_PASSWORD,
          db: process.env.DB_NAME,
        });

        return {
          type: 'postgres',
          host: dbConfig ? dbConfig.host : 'localhost',
          port: dbConfig ? dbConfig.port : 5432,
          username: dbConfig ? dbConfig.username : 'nestuser',
          password: dbConfig ? dbConfig.password : 'nestpassword',
          database: dbConfig ? dbConfig.name : 'nestdb',
          autoLoadEntities: true,
          entities: [User, Transaction, TransactionType, Budget, SavingGoal],
          synchronize: true,
          ssl: process.env.NODE_ENV === 'production' ? { rejectUnauthorized: false } : false,
        };
      },
      inject: [ConfigService],
    }),
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
