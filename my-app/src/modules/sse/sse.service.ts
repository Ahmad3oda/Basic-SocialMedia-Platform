import { Injectable } from '@nestjs/common';
import { Observable, Subject } from 'rxjs';
import { map } from 'rxjs/operators';

@Injectable()
export class SseService {
  private channels: Record<string, Subject<any>> = {};

  /**
   * Broadcast an event for subscribers
   * @param channel - Channel to use
   * @param data - Data to send
   */
  broadcast(channel: string, data: any) {
    const subject = this.getChannel(channel);

    subject.next({
      data: JSON.stringify(data),
    });
  }

  /**
   * Creates new channel if needed.
   * @param channel - Channel name
   * @returns - The wanted channel
   */
  getChannel(channel: string) {
    if (!this.channels[channel]) {
      this.channels[channel] = new Subject<any>();
    }
    return this.channels[channel];
  }

  subscribe(channel: string): Observable<{ data: any }> {
    return this.getChannel(channel).pipe(map((msg) => ({ data: msg })));
  }
}
