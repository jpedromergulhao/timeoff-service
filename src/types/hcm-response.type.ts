export interface HcmResponse {
    status: 'SUCCESS' | 'REJECTED';
    remainingBalance?: number;
    balance?: number;
    reason?: string;
}