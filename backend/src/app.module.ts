import { Module } from '@nestjs/common';
import { ClientsModule } from './clients/clients.module';
import { DealsModule } from './deals/deals.module';
import { PrismaModule } from './prisma/prisma.module';

@Module({
  imports: [PrismaModule, ClientsModule, DealsModule],
})
export class AppModule {}
