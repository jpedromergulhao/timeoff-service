import { Module } from '@nestjs/common';
import { TimeoffController } from './timeoff.controller';
import { TimeoffService } from './timeoff.service';
import { HttpModule } from '@nestjs/axios';
import { TypeOrmModule } from '@nestjs/typeorm';
import { TimeOffRequest } from './timeoff.entity';

@Module({
  imports: [
    HttpModule,
    TypeOrmModule.forFeature([TimeOffRequest]),
  ],
  controllers: [TimeoffController],
  providers: [TimeoffService],
})
export class TimeoffModule { }