import dataSource from './data-source';
import { Service } from '../services/service.entity';

const SAMPLE_SERVICES: Partial<Service>[] = [
  {
    title: 'Haircut & Styling',
    description: 'A full haircut, wash, and styling session.',
    duration: 45,
    price: 29.99,
    isActive: true,
  },
  {
    title: 'Deep Tissue Massage',
    description: '60 minutes of focused deep tissue massage therapy.',
    duration: 60,
    price: 79.0,
    isActive: true,
  },
  {
    title: 'Manicure',
    description: 'Classic manicure with polish of your choice.',
    duration: 30,
    price: 24.5,
    isActive: true,
  },
];

async function seed(): Promise<void> {
  await dataSource.initialize();
  const repo = dataSource.getRepository(Service);

  const existing = await repo.count();
  if (existing > 0) {
    console.log(`Skipping seed — ${existing} service(s) already exist.`);
    await dataSource.destroy();
    return;
  }

  const services = repo.create(SAMPLE_SERVICES);
  await repo.save(services);

  console.log(`Seeded ${services.length} sample services.`);
  await dataSource.destroy();
}

seed().catch((error: unknown) => {
  console.error('Seeding failed:', error);
  process.exit(1);
});
