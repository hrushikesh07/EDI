import { Injectable, OnDestroy } from '@angular/core';
import { Subject, Observable, timer } from 'rxjs';
import { environment } from '../../../environments/environment';

export interface WsMessage<T = unknown> {
  type:    string;
  payload: T;
}

@Injectable({ providedIn: 'root' })
export class WebSocketService implements OnDestroy {
  private ws:       WebSocket | null = null;
  private subject = new Subject<WsMessage>();
  private reconnectDelay = 3000;

  get messages$(): Observable<WsMessage> { return this.subject.asObservable(); }

  connect(path = '/ws/events'): void {
    const url = `${environment.wsUrl}${path}`;
    try {
      this.ws = new WebSocket(url);
      this.ws.onmessage = (ev) => {
        try { this.subject.next(JSON.parse(ev.data)); } catch {}
      };
      this.ws.onclose = () => {
        timer(this.reconnectDelay).subscribe(() => this.connect(path));
      };
      this.ws.onerror = () => this.ws?.close();
    } catch {
      // WebSocket not available (e.g. SSR) — silently skip
    }
  }

  send(type: string, payload: unknown): void {
    if (this.ws?.readyState === WebSocket.OPEN) {
      this.ws.send(JSON.stringify({ type, payload }));
    }
  }

  disconnect(): void {
    this.ws?.close();
    this.ws = null;
  }

  ngOnDestroy() { this.disconnect(); }
}