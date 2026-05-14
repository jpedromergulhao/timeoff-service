import { Test, TestingModule } from '@nestjs/testing';
import { TimeoffService } from './timeoff.service';
import { HttpService } from '@nestjs/axios';
import { of, throwError } from 'rxjs';
import { getRepositoryToken } from '@nestjs/typeorm';
import { TimeOffRequest } from './timeoff.entity';

describe('TimeoffService', () => {
  let service: TimeoffService;
  let httpService: HttpService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        TimeoffService,
        {
          provide: HttpService,
          useValue: {
            post: jest.fn(),
            get: jest.fn(),
          },
        },
        {
          provide: getRepositoryToken(TimeOffRequest),
          useValue: {
            save: jest.fn(),
          },
        },
      ],
    }).compile();

    service = module.get<TimeoffService>(TimeoffService);
    httpService = module.get<HttpService>(HttpService);
  });;

  it('should approve time off request', async () => {
    jest.spyOn(httpService, 'post').mockReturnValue(
      of({
        data: { status: 'APPROVED', remainingBalance: 8 },
      } as any),
    );

    const result = await service.requestTimeOff('123', 'BR', 2);

    expect(result.status).toBe('SUCCESS');
  });

  it('should reject when HCM returns error', async () => {
    jest.spyOn(httpService, 'post').mockReturnValue(
      throwError(() => ({
        response: { data: 'Internal error' },
      })),
    );

    const result = await service.requestTimeOff('123', 'BR', 2);

    expect(result).toMatchObject({
      status: 'REJECTED',
      reason: 'Internal error',
    });
  });

  it('should handle timeout', async () => {
    jest.spyOn(httpService, 'post').mockReturnValue(
      throwError(() => ({
        code: 'ECONNABORTED',
      })),
    );

    const result = await service.requestTimeOff('123', 'BR', 2);

    expect(result).toMatchObject({
      status: 'REJECTED',
      reason: 'HCM timeout',
    });
  });

  it('should get balance successfully', async () => {
    jest.spyOn(httpService, 'get').mockReturnValue(
      of({
        data: {
          status: 'SUCCESS',
          balance: 10,
        },
      } as any),
    );

    const result = await service.getBalance('123', 'BR');

    expect(result.status).toBe('SUCCESS');
  });
});