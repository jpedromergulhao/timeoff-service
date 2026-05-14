import { Test, TestingModule } from '@nestjs/testing';
import { TimeoffController } from './timeoff.controller';
import { TimeoffService } from './timeoff.service';

describe('TimeoffController', () => {
  let controller: TimeoffController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [TimeoffController],
      providers: [
        {
          provide: TimeoffService,
          useValue: {
            requestTimeOff: jest.fn(),
            getBalance: jest.fn(),
          },
        },
      ],
    }).compile();

    controller = module.get<TimeoffController>(TimeoffController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});