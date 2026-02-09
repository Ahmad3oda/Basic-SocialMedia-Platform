/* eslint-disable @typescript-eslint/unbound-method */
import { Test, TestingModule } from '@nestjs/testing';
import { take } from 'rxjs/operators';
import { SseService } from './sse.service';

describe('SseService', () => {
  let service: SseService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [SseService],
    }).compile();

    service = module.get<SseService>(SseService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('getChannel', () => {
    it('should create a new channel if it does not exist', () => {
      const channel = service.getChannel('test');
      expect(channel).toBeDefined();
      // calling again should return the same subject
      const sameChannel = service.getChannel('test');
      expect(channel).toBe(sameChannel);
    });
  });

  describe('broadcast', () => {
    it('should send data to subscribers', (done) => {
      const data = { message: 'hello' };

      service
        .subscribe('my-channel')
        .pipe(take(1))
        .subscribe((msg) => {
          expect(msg).toEqual({ data: { data: JSON.stringify(data) } });
          done();
        });

      service.broadcast('my-channel', data);
    });

    it('should create the channel automatically if it does not exist', (done) => {
      const data = { test: 123 };
      service
        .subscribe('new-channel')
        .pipe(take(1))
        .subscribe((msg) => {
          expect(msg).toEqual({ data: { data: JSON.stringify(data) } });
          done();
        });

      service.broadcast('new-channel', data);
    });

    it('should handle multiple broadcasts', (done) => {
      const data1 = { a: 1 };
      const data2 = { b: 2 };
      const received: any[] = [];

      service
        .subscribe('multi')
        .pipe(take(2))
        .subscribe({
          next: (msg) => received.push(msg),
          complete: () => {
            expect(received.length).toBe(2);
            expect(received[0]).toEqual({
              data: { data: JSON.stringify(data1) },
            });
            expect(received[1]).toEqual({
              data: { data: JSON.stringify(data2) },
            });
            done();
          },
        });

      service.broadcast('multi', data1);
      service.broadcast('multi', data2);
    });
  });

  describe('subscribe', () => {
    it('should return an observable', () => {
      const obs = service.subscribe('channel');
      expect(obs.subscribe).toBeDefined();
    });

    it('should serialize multiple messages properly', (done) => {
      const messages = [{ x: 1 }, { y: 2 }];
      const received: any[] = [];

      service
        .subscribe('test-sub')
        .pipe(take(2))
        .subscribe({
          next: (msg) => received.push(msg),
          complete: () => {
            expect(received[0].data).toEqual({
              data: JSON.stringify(messages[0]),
            });
            expect(received[1].data).toEqual({
              data: JSON.stringify(messages[1]),
            });
            done();
          },
        });

      messages.forEach((m) => service.broadcast('test-sub', m));
    });
  });

  describe('edge cases', () => {
    it('should not share state between channels', (done) => {
      const data1 = { a: 1 };
      const data2 = { b: 2 };

      const receivedChannel1: any[] = [];
      const receivedChannel2: any[] = [];

      service
        .subscribe('channel1')
        .pipe(take(1))
        .subscribe((msg) => receivedChannel1.push(msg));
      service
        .subscribe('channel2')
        .pipe(take(1))
        .subscribe((msg) => receivedChannel2.push(msg));

      service.broadcast('channel1', data1);
      service.broadcast('channel2', data2);

      setTimeout(() => {
        expect(receivedChannel1[0].data).toEqual({
          data: JSON.stringify(data1),
        });
        expect(receivedChannel2[0].data).toEqual({
          data: JSON.stringify(data2),
        });
        done();
      }, 10);
    });
  });
});
