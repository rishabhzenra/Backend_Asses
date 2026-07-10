import { Test, TestingModule } from '@nestjs/testing';
import { AppController } from './app.controller';
import { AppService } from './app.service';

describe('AppController', () => {
  let appController: AppController;
  let appService: { getHealth: jest.Mock };

  beforeEach(async () => {
    appService = {
      getHealth: jest
        .fn()
        .mockResolvedValue({ status: 'ok', database: 'up', timestamp: 'now' }),
    };

    const app: TestingModule = await Test.createTestingModule({
      controllers: [AppController],
      providers: [{ provide: AppService, useValue: appService }],
    }).compile();

    appController = app.get<AppController>(AppController);
  });

  describe('health', () => {
    it('should return an ok status when the database is reachable', async () => {
      await expect(appController.getHealth()).resolves.toMatchObject({
        status: 'ok',
        database: 'up',
      });
    });

    it('should throw a 503 when the database is unreachable', async () => {
      appService.getHealth.mockResolvedValue({
        status: 'error',
        database: 'down',
        timestamp: 'now',
      });

      await expect(appController.getHealth()).rejects.toThrow();
    });
  });
});
