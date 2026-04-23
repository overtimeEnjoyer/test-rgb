import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication, ValidationPipe } from '@nestjs/common';
import request from 'supertest';
import { randomUUID } from 'crypto';
import { AppModule } from '../src/app.module';
import { PrismaService } from '../src/prisma/prisma.service';

const describeOrSkip = process.env.RUN_E2E === 'true' ? describe : describe.skip;

describeOrSkip('App e2e', () => {
  let app: INestApplication;
  let prisma: PrismaService;
  let clientId = '';
  let dealId = '';
  const email = `e2e-${Date.now()}@test.com`;

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    app.useGlobalPipes(
      new ValidationPipe({
        whitelist: true,
        transform: true,
        forbidNonWhitelisted: true,
      }),
    );
    await app.init();

    prisma = app.get(PrismaService);
  });

  afterAll(async () => {
    if (dealId) {
      await prisma.deal.deleteMany({ where: { id: dealId } });
    }
    if (clientId) {
      await prisma.client.deleteMany({ where: { id: clientId } });
    }
    await app.close();
  });

  it('creates client', async () => {
    const response = await request(app.getHttpServer()).post('/clients').send({
      name: 'E2E User',
      email,
      phone: '+380991112233',
    });

    expect(response.status).toBe(201);
    expect(response.body.id).toBeDefined();
    clientId = response.body.id;
  });

  it('rejects duplicate email', async () => {
    const response = await request(app.getHttpServer()).post('/clients').send({
      name: 'Duplicate User',
      email,
    });

    expect(response.status).toBe(409);
  });

  it('rejects deal with non-existing client', async () => {
    const response = await request(app.getHttpServer()).post('/deals').send({
      title: 'Invalid relation deal',
      amount: 25,
      status: 'NEW',
      clientId: randomUUID(),
    });

    expect(response.status).toBe(404);
  });

  it('creates deal for client', async () => {
    const response = await request(app.getHttpServer()).post('/deals').send({
      title: 'E2E deal',
      amount: 120,
      status: 'IN_PROGRESS',
      clientId,
    });

    expect(response.status).toBe(201);
    dealId = response.body.id;
  });

  it('cascades deals on client delete', async () => {
    const deleteClientResponse = await request(app.getHttpServer()).delete(`/clients/${clientId}`);
    expect(deleteClientResponse.status).toBe(204);

    const dealsResponse = await request(app.getHttpServer()).get(`/deals?clientId=${clientId}`);
    expect(dealsResponse.status).toBe(200);
    expect(dealsResponse.body).toEqual([]);

    clientId = '';
    dealId = '';
  });
});
