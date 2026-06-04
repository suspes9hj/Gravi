import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

interface GetDocumentsFilters {
  search?: string;
  status?: string;
  hasAnomalies?: boolean;
  fromDate?: Date;
  toDate?: Date;
  page?: number;
  limit?: number;
}

@Injectable()
export class DocumentsService {
  constructor(private prisma: PrismaService) {}

  async getDocumentsList(filters: GetDocumentsFilters = {}) {
    const {
      search,
      status,
      hasAnomalies,
      fromDate,
      toDate,
      page = 1,
      limit = 10,
    } = filters;

    const where: any = {};

    // Поиск
    if (search) {
      where.OR = [
        { originalFileName: { contains: search, mode: 'insensitive' } },
        { documentNumber: { contains: search, mode: 'insensitive' } },
      ];
    }

    // Статус
    if (status) {
      where.status = status;
    }

    // Аномалии
    if (hasAnomalies !== undefined) {
      where.hasAnomalies = hasAnomalies;
    }

    // Даты
    if (fromDate || toDate) {
      where.createdAt = {};
      if (fromDate) where.createdAt.gte = fromDate;
      if (toDate) where.createdAt.lte = toDate;
    }

    const [data, total] = await Promise.all([
      this.prisma.document.findMany({
        where,
        orderBy: { createdAt: 'desc' },
        skip: (page - 1) * limit,
        take: limit,
      }),
      this.prisma.document.count({ where }),
    ]);

    return {
      data,
      pagination: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  async exportToJson(filters: GetDocumentsFilters = {}) {
    const documents = await this.prisma.document.findMany({
      where: {
        ...(filters.status && { status: filters.status }),
        ...(filters.hasAnomalies !== undefined && { hasAnomalies: filters.hasAnomalies }),
        ...(filters.fromDate && { createdAt: { gte: filters.fromDate } }),
        ...(filters.toDate && { createdAt: { lte: filters.toDate } }),
      },
    });

    return {
      exportedAt: new Date().toISOString(),
      totalCount: documents.length,
      documents,
    };
  }
}