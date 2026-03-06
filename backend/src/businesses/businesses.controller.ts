import {
  Body,
  Controller,
  Get,
  Param,
  Patch,
  Post,
  Query
} from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { BusinessesService } from './businesses.service';
import { CreateBusinessDto } from './dto/create-business.dto';
import { QueryBusinessesDto } from './dto/query-businesses.dto';
import { UpdateBusinessStatusDto } from './dto/update-status.dto';
import { UploadDocumentDto } from './dto/upload-document.dto';
import { Roles } from '../common/decorators/roles.decorator';
import { CurrentUser, AuthenticatedUser } from '../common/decorators/current-user.decorator';

@ApiTags('businesses')
@ApiBearerAuth()
@Controller('businesses')
export class BusinessesController {
  constructor(private readonly businessesService: BusinessesService) {}

  @Post()
  @Roles('admin')
  @ApiOperation({ summary: 'Create a new business and calculate risk score automatically' })
  create(
    @Body() dto: CreateBusinessDto,
    @CurrentUser() user: AuthenticatedUser
  ) {
    return this.businessesService.create(dto, user);
  }

  @Get()
  @Roles('admin', 'viewer')
  @ApiOperation({ summary: 'List businesses with pagination and filters' })
  findAll(@Query() query: QueryBusinessesDto) {
    return this.businessesService.findAll(query);
  }

  @Get(':id')
  @Roles('admin', 'viewer')
  @ApiOperation({ summary: 'Get a business by id with status timeline and documents' })
  findOne(@Param('id') id: string) {
    return this.businessesService.findOne(id);
  }

  @Get(':id/risk')
  @Roles('admin', 'viewer')
  @ApiOperation({ summary: 'Get risk score breakdown for a business' })
  getRisk(@Param('id') id: string) {
    return this.businessesService.getRisk(id);
  }

  @Patch(':id/status')
  @Roles('admin')
  @ApiOperation({ summary: 'Update business status and emit websocket notification' })
  updateStatus(
    @Param('id') id: string,
    @Body() dto: UpdateBusinessStatusDto,
    @CurrentUser() user: AuthenticatedUser
  ) {
    return this.businessesService.updateStatus(id, dto, user);
  }

  @Post(':id/documents')
  @Roles('admin')
  @ApiOperation({ summary: 'Register an associated document' })
  addDocument(@Param('id') id: string, @Body() dto: UploadDocumentDto) {
    return this.businessesService.addDocument(id, dto);
  }

  @Get(':id/documents')
  @Roles('admin', 'viewer')
  @ApiOperation({ summary: 'List business documents' })
  findDocuments(@Param('id') id: string) {
    return this.businessesService.findDocuments(id);
  }
}
