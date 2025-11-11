import '@testing-library/jest-dom';
import { TextEncoder, TextDecoder } from 'util';
import { ReadableStream, WritableStream, TransformStream } from 'stream/web';

// Set up TextEncoder/TextDecoder
Object.assign(global, {
  TextEncoder,
  TextDecoder,
});

import { JSDOM } from 'jsdom';

// Set up browser environment based on test environment
if (process.env['JEST_WORKER_ID']) {
  if (typeof window === 'undefined') {
    // Node environment setup for API tests
    Object.assign(global, {
      ReadableStream,
      WritableStream,
      TransformStream,
    });
  }
} else {
  // JSDOM environment setup for component tests
  const jsdom = new JSDOM('<!doctype html><html><body></body></html>', {
    url: 'http://localhost/',
    pretendToBeVisual: true,
  });

  const { window } = jsdom;

  Object.assign(global, {
    window,
    document: window.document,
    navigator: window.navigator,
    location: window.location,
    requestAnimationFrame: (callback: FrameRequestCallback) =>
      window.setTimeout(callback, 0),
    cancelAnimationFrame: (id: number) => window.clearTimeout(id),
  });

  // Add browser APIs needed for tests
  Object.assign(global, {
    BroadcastChannel: class BroadcastChannel {
      constructor(channel: string) {
        /* noop */
      }
      postMessage(message: any) {
        /* noop */
      }
      close() {
        /* noop */
      }
      addEventListener(type: string, listener: EventListener) {
        /* noop */
      }
      removeEventListener(type: string, listener: EventListener) {
        /* noop */
      }
    },
  });
}

import { server } from './mocks/server';

beforeAll(() => server.listen({ onUnhandledRequest: 'error' }));
afterEach(() => server.resetHandlers());
afterAll(() => server.close());
