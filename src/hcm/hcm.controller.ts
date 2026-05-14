import { Controller, Get, Post, Query, Body, BadRequestException } from '@nestjs/common';
import { HcmService } from './hcm.service';
import { RequestHcmDto } from './dto/hcm.dto';

@Controller('hcm')
export class HcmController {
    constructor(private readonly hcmService: HcmService) { }

    @Get('balance')
    getBalance(
        @Query('employeeId') employeeId: string,
        @Query('locationId') locationId: string
    ) {
        if (!employeeId || !locationId) {
            throw new BadRequestException('Missing params');
        }

        //simulating possible intermittent failure
        if (Math.random() < 0.3) {
            throw new Error('Internal HCM error');
        }

        return this.hcmService.getBalance(employeeId, locationId);
    }

    @Post('request-timeoff')
    async requestTimeOff(@Body() body: RequestHcmDto) {
        await new Promise(resolve => setTimeout(resolve, 5000)); //5s delay

        if (body.days > 5) {
            return {
                status: 'REJECTED',
                reason: 'Max 5 days per request',
            };
        }

        if (body.days > 10) {
            return {
                status: 'REJECTED',
                reason: 'Insufficient balance',
            };
        }

        //simulating possible intermittent failure
        if (Math.random() < 0.3) {
            throw new Error('Internal HCM error');
        }

        return this.hcmService.requestTimeOff(
            body.employeeId,
            body.locationId,
            body.days
        );
    }
}