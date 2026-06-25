import * as signalR from '@microsoft/signalr';
import Cookies from 'js-cookie';
import { AUTH_COOKIES } from '@/core/constants';
import { ChatMessage, SendMessageRequest } from '../models/chat.model';

const HUB_URL = '/hubs/chat';

type MessageCallback = (message: ChatMessage) => void;

class ChatSignalrDatasource {
  private connection: signalR.HubConnection | null = null;
  private messageCallbacks: MessageCallback[] = [];
  private currentConsultationId: number | null = null;

  async start(): Promise<void> {
    if (this.connection && this.connection.state === signalR.HubConnectionState.Connected) {
      return;
    }

    const token = Cookies.get(AUTH_COOKIES.accessToken);

    this.connection = new signalR.HubConnectionBuilder()
      .withUrl(HUB_URL, {
        accessTokenFactory: () => token || '',
        transport: signalR.HttpTransportType.WebSockets | signalR.HttpTransportType.LongPolling,
      })
      .withAutomaticReconnect([0, 2000, 5000, 10000, 30000])
      .configureLogging(signalR.LogLevel.Information)
      .build();

    this.connection.on('ReceiveMessage', (message: ChatMessage) => {
      this.messageCallbacks.forEach((cb) => cb(message));
    });

    this.connection.onreconnecting(() => {
      console.log('[SignalR] Reconnecting...');
    });

    this.connection.onreconnected(async () => {
      console.log('[SignalR] Reconnected');
      if (this.currentConsultationId !== null) {
        await this.joinConsultation(this.currentConsultationId);
      }
    });

    this.connection.onclose((error) => {
      console.log('[SignalR] Connection closed', error);
    });

    await this.connection.start();
    console.log('[SignalR] Connected');
  }

  async stop(): Promise<void> {
    if (this.connection) {
      if (this.currentConsultationId !== null) {
        await this.leaveConsultation(this.currentConsultationId);
      }
      await this.connection.stop();
      this.connection = null;
      this.currentConsultationId = null;
    }
  }

  private isConnected(): boolean {
    return this.connection?.state === signalR.HubConnectionState.Connected;
  }

  async joinConsultation(consultationId: number): Promise<void> {
    if (!this.isConnected()) return;
    this.currentConsultationId = consultationId;
    await this.connection!.invoke('JoinConsultation', consultationId);
  }

  async leaveConsultation(consultationId: number): Promise<void> {
    if (!this.isConnected()) return;
    await this.connection!.invoke('LeaveConsultation', consultationId);
    if (this.currentConsultationId === consultationId) {
      this.currentConsultationId = null;
    }
  }

  async sendMessage(consultationId: number, request: SendMessageRequest): Promise<void> {
    if (!this.isConnected()) {
      await this.start();
      if (this.currentConsultationId !== null) {
        await this.joinConsultation(this.currentConsultationId);
      }
    }
    await this.connection!.invoke('SendMessage', consultationId, request);
  }

  onMessage(callback: MessageCallback): () => void {
    this.messageCallbacks.push(callback);
    return () => {
      this.messageCallbacks = this.messageCallbacks.filter((cb) => cb !== callback);
    };
  }

  getConnectionState(): signalR.HubConnectionState | null {
    return this.connection?.state ?? null;
  }
}

export const chatSignalrDatasource = new ChatSignalrDatasource();
