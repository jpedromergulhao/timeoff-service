import { Injectable } from '@nestjs/common';
import { HttpService } from '@nestjs/axios';
import { firstValueFrom } from 'rxjs';
import { InjectRepository } from '@nestjs/typeorm';
import { TimeOffRequest } from './timeoff.entity';
import { Repository } from 'typeorm';
import { HcmResponse } from '../types/hcm-response.type';

type TimeoffResult =
  | { status: 'SUCCESS'; data: HcmResponse }
  | { status: 'REJECTED'; reason: string };

@Injectable()
export class TimeoffService {
    constructor(
        private readonly httpService: HttpService,
        @InjectRepository(TimeOffRequest)
        private readonly repo: Repository<TimeOffRequest>,
    ) { }

    private failureCount = 0;
    private isOpen = false;
    private readonly FAILURE_THRESHOLD = 3;
    private readonly RESET_TIMEOUT = 10000; // 10s

    //erros
    private resolveError(error: any): string {
        if (error.message === 'CIRCUIT_OPEN') return 'HCM temporarily unavailable (circuit open)';
        if (error.code === 'ECONNABORTED') return 'HCM timeout';
        if (!error.response) return 'HCM unavailable';
        return error.response?.data || 'HCM error';
    }

    //Avoid calling HCM if it's failing consistently
    private async callHcmWithCircuitBreaker(fn: () => Promise<any>) {
        if (this.isOpen) {
            throw new Error('CIRCUIT_OPEN');
        }

        try {
            const response = await fn();

            //Success > resets counter
            this.failureCount = 0;

            return response;
        } catch (err) {
            this.failureCount++;

            if (this.failureCount >= this.FAILURE_THRESHOLD) {
                this.isOpen = true;

                setTimeout(() => {
                    this.isOpen = false;
                    this.failureCount = 0;
                }, this.RESET_TIMEOUT);
            }

            throw err;
        }
    }

    //retry function to attempt to resolve intermittent failure cases
    private async retryRequest<TimeoffResult>(fn: () => Promise<TimeoffResult>, retries = 3) {
        for (let i = 0; i < retries; i++) {
            try {
                return await fn();
            } catch (err) {
                if (i === retries - 1) throw err;
                await new Promise(r => setTimeout(r, 200)); //delay
            }
        }
    }

    async requestTimeOff(employeeId: string, locationId: string, days: number) {
        try {
            const response = await this.callHcmWithCircuitBreaker(() =>
                this.retryRequest(() =>
                    firstValueFrom(
                        this.httpService.post('http://localhost:3000/hcm/request-timeoff',
                            { employeeId, locationId, days, },
                            { timeout: 2000 }
                        )
                    )
                )
            );

            if (!response.data || !response.data.status) {
                await this.repo.save({
                    employeeId,
                    locationId,
                    days,
                    status: 'REJECTED',
                });

                return {
                    status: 'REJECTED',
                    reason: 'Invalid HCM response',
                };
            }

            const data = response.data as HcmResponse;

            const result = {
                status: 'SUCCESS',
                data: data,
            };

            await this.repo.save({
                employeeId,
                locationId,
                days,
                status: response.data.status,
            });

            return result;
        } catch (error: any) {
            const reason = this.resolveError(error);

            await this.repo.save({
                employeeId,
                locationId,
                days,
                status: 'REJECTED',
                reason,
            });

            return {
                status: 'REJECTED',
                reason,
            };
        }
    }

    async getBalance(employeeId: string, locationId: string) {
        try {
            const response = await this.callHcmWithCircuitBreaker(() =>
                this.retryRequest(() =>
                    firstValueFrom(
                        this.httpService.get('http://localhost:3000/hcm/balance', {
                            params: { employeeId, locationId }
                        })
                    )
                )
            );

            if (!response.data || response.data.balance === undefined) {
                return {
                    status: 'REJECTED',
                    reason: 'Invalid HCM response',
                };
            }

            const data = response.data as HcmResponse;

            return {
                status: 'SUCCESS',
                data: data,
            };
        } catch (error: any) {
            const reason = this.resolveError(error);

            return {
                status: 'REJECTED',
                reason
            }
        }
    }
}