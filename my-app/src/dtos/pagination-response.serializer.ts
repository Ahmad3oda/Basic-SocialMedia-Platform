import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { GetAllQueryDto } from './get-all-query.dto';
import { PaginationMetaSerializer } from './pagination-meta.serializer';

// export function PaginatedResponse<T>(type: T) {}
export class PaginatedResponseSerializer<T> {
  @ApiProperty({ type: PaginationMetaSerializer })
  @Type(() => PaginationMetaSerializer)
  meta: PaginationMetaSerializer;

  @ApiProperty({
    isArray: true,
    type: () => {
      return Object;
    },
  })
  items: T[];

  constructor(query: GetAllQueryDto, items: T[], total: number) {
    const { page = 1, limit = 10 } = query;
    this.meta = {
      page: page,
      limit: limit,
      totalItems: total,
      totalPages: Math.ceil(total / limit),
      hasNext:
        Math.ceil(total / limit) == Math.ceil((page * limit) / limit)
          ? false
          : true,
      hasPrevious: page - 1 ? true : false,
    };
    this.items = items;
  }
}
