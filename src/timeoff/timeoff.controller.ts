import { Controller, Post, Body, Get, Query, BadRequestException } from '@nestjs/common';
import { TimeoffService } from './timeoff.service';
import { RequestTimeOffDto } from './dto/timeoff.dto';

@Controller('timeoff')
export class TimeoffController {
    constructor(private readonly timeoffService: TimeoffService) { }

    @Get('balance')
    getBalance(
        @Query('employeeId') employeeId: string,
        @Query('locationId') locationId: string
    ) {
        if (!employeeId || !locationId) {
            throw new BadRequestException('Missing params');
        }

        return this.timeoffService.getBalance(employeeId, locationId);
    }

    @Post()
    requestTimeOff(@Body() body: RequestTimeOffDto) {
        return this.timeoffService.requestTimeOff(
            body.employeeId,
            body.locationId,
            body.days
        );
    }
}