import { Injectable } from '@nestjs/common';

@Injectable()
export class HcmService {
    private balances = new Map<string, number>();

    //Creates an initial mock user
    constructor() {
        this.balances.set('123-BR', 10);
    }

    //manages time off requests
    requestTimeOff(employeeId: string, locationId: string, days: number) {
        const key = `${employeeId}-${locationId}`;
        const balance = this.balances.get(key) || 0;

        if (days > balance) {
            throw new Error('Insufficient balance');
        }

        this.balances.set(key, balance - days);

        return {
            employeeId,
            locationId,
            remainingBalance: balance - days,
        };
    }

    //Get the balance of days
    getBalance(employeeId: string, locationId: string) {
        const key = `${employeeId}-${locationId}`;

        return {
            employeeId,
            locationId,
            balance: this.balances.get(key) || 0,
        };
    }
}