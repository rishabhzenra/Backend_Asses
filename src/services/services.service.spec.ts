import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { NotFoundException } from '@nestjs/common';
import { Repository } from 'typeorm';
import { ServicesService } from './services.service';
import { Service } from './service.entity';

type MockRepo = Partial<Record<keyof Repository<Service>, jest.Mock>>;

describe('ServicesService', () => {
  let service: ServicesService;
  let repo: MockRepo;

  beforeEach(async () => {
    repo = {
      create: jest.fn(),
      save: jest.fn(),
      findOne: jest.fn(),
      remove: jest.fn(),
      createQueryBuilder: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        ServicesService,
        { provide: getRepositoryToken(Service), useValue: repo },
      ],
    }).compile();

    service = module.get(ServicesService);
  });

  describe('findOne', () => {
    it('throws NotFoundException when the service does not exist', async () => {
      repo.findOne!.mockResolvedValue(null);

      await expect(service.findOne('missing-id')).rejects.toBeInstanceOf(
        NotFoundException,
      );
    });

    it('returns the service when found', async () => {
      const found = { id: 'svc-1', title: 'Haircut' } as Service;
      repo.findOne!.mockResolvedValue(found);

      await expect(service.findOne('svc-1')).resolves.toEqual(found);
    });
  });

  describe('remove', () => {
    it('removes an existing service', async () => {
      const found = { id: 'svc-1' } as Service;
      repo.findOne!.mockResolvedValue(found);
      repo.remove!.mockResolvedValue(found);

      await service.remove('svc-1');
      expect(repo.remove).toHaveBeenCalledWith(found);
    });

    it('throws NotFoundException when removing a missing service', async () => {
      repo.findOne!.mockResolvedValue(null);

      await expect(service.remove('missing-id')).rejects.toBeInstanceOf(
        NotFoundException,
      );
    });
  });
});
