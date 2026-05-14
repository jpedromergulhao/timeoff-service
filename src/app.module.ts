import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { TimeoffModule } from './timeoff/timeoff.module';
import { HcmModule } from './hcm/hcm.module';
import { TypeOrmModule } from '@nestjs/typeorm';
import { TimeOffRequest } from './timeoff/timeoff.entity';

@Module({
  imports: [
    TypeOrmModule.forRoot({
      type: 'sqlite',
      database: 'db.sqlite',
      entities: [TimeOffRequest],
      synchronize: true,
    }),
    TypeOrmModule.forFeature([TimeOffRequest]),
    TimeoffModule,
    HcmModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule { }