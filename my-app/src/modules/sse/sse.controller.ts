import { Controller, Param, Sse } from '@nestjs/common';
import { ApiCreatedResponse, ApiOperation } from '@nestjs/swagger';
import { Observable } from 'rxjs';
import { Public } from 'src/decorators/is-public.decorator';
import { SseService } from './sse.service';

@Controller('sse')
export class SseController {
  constructor(private readonly sseService: SseService) {}

  /**
   * @summary Sse register channel
   * @route SSE / stream/:channel
   * @param { channel } - SSE Channel's name
   * @returns - Access to SSE channel
   */
  @ApiOperation({
    summary: 'Sse register channel',
    description: 'User hit to register a certain sse channel',
  })
  @ApiCreatedResponse({
    description: 'Connected to sse channel successfully',
    schema: {
      properties: {
        channel: { type: 'string', example: 'USER_REGISTER' },
      },
    },
  })
  // @Permissions() need one for roles || admin permissions
  @Public()
  @Sse('stream/:channel')
  stream(@Param('channel') channel: string): Observable<{ data: any }> {
    return this.sseService.subscribe(channel);
  }
}
