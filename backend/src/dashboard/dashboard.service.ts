import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class DashboardService {
  constructor(private prisma: PrismaService) {}

  async getStats() {
    const [
      total,
      processing,
      errors,
      completed,
      confirmed,
      withAnomalies,
    ] = await Promise.all([
      this.prisma.document.count(),
      this.prisma.document.count({ where: { ocrStatus: { in: ['pending', 'processing'] } } }),
      this.prisma.document.count({ where: { ocrStatus: 'error' } }),
      this.prisma.document.count({ where: { ocrStatus: 'completed' } }),
      this.prisma.document.count({ where: { status: 'confirmed' } }),
      this.prisma.document.count({ where: { hasAnomalies: true } }),
    ]);

    return {
      total,
      processing,
      errors,
      completed,
      confirmed,
      withAnomalies,
    };
  }
}