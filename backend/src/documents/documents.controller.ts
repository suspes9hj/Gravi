import { Controller, Get, Query, Res } from '@nestjs/common';
import type { Response } from 'express';
import { DocumentsService } from './documents.service';

@Controller('documents')
export class DocumentsController {
  constructor(private readonly documentsService: DocumentsService) {}

  @Get()
  async getDocumentsList(
    @Query('search') search?: string,
    @Query('status') status?: string,
    @Query('hasAnomalies') hasAnomalies?: string,
    @Query('fromDate') fromDate?: string,
    @Query('toDate') toDate?: string,
    @Query('page') page?: string,
    @Query('limit') limit?: string,
  ) {
    return this.documentsService.getDocumentsList({
      search,
      status,
      hasAnomalies: hasAnomalies === 'true',
      fromDate: fromDate ? new Date(fromDate) : undefined,
      toDate: toDate ? new Date(toDate) : undefined,
      page: page ? parseInt(page, 10) : 1,
      limit: limit ? parseInt(limit, 10) : 10,
    });
  }

  @Get('export')
  async exportDocuments(
    @Query('status') status?: string,
    @Query('hasAnomalies') hasAnomalies?: string,
    @Query('fromDate') fromDate?: string,
    @Query('toDate') toDate?: string,
    @Res({ passthrough: true }) res?: Response,
  ) {
    const result = await this.documentsService.exportToJson({
  status,
  hasAnomalies: hasAnomalies === 'true',
  fromDate: fromDate ? new Date(fromDate) : undefined,
  toDate: toDate ? new Date(toDate) : undefined,
});


if (res) {
  res.set({
    'Content-Type': 'application/json',
    'Content-Disposition': `attachment; filename="documents-export-${Date.now()}.json"`,
  });
}

return result;
  }
}