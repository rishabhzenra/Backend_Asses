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

  describe('create', () => {
    it('creates and persists a new service', async () => {
      const dto = {
        title: 'Haircut',
        description: 'A haircut',
        duration: 30,
        price: 20,
      };
      const created = { id: 'svc-1', ...dto, isActive: true } as Service;
      repo.create!.mockReturnValue(created);
      repo.save!.mockResolvedValue(created);

      const result = await service.create(dto);

      expect(repo.create).toHaveBeenCalledWith(dto);
      expect(repo.save).toHaveBeenCalledWith(created);
      expect(result).toEqual(created);
    });
  });

  describe('update', () => {
    it('merges the update dto onto the existing service and saves it', async () => {
      const existing = {
        id: 'svc-1',
        title: 'Haircut',
        price: 20,
      } as Service;
      repo.findOne!.mockResolvedValue(existing);
      repo.save!.mockImplementation((s: Service) => Promise.resolve(s));

      const result = await service.update('svc-1', { price: 25 });

      expect(result.price).toBe(25);
      expect(result.title).toBe('Haircut');
    });

    it('throws NotFoundException when updating a missing service', async () => {
      repo.findOne!.mockResolvedValue(null);

      await expect(
        service.update('missing-id', { price: 25 }),
      ).rejects.toBeInstanceOf(NotFoundException);
    });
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
