import * as signalR from '@microsoft/signalr';
import { API_BASE_URL } from '@/core/constants';
import { Notification } from '../features/notification/data/models/notification.model';

type NotificationCallback = (notification: Notification) => void;

class NotificationHubService {
  private connection: signalR.HubConnection | null = null;
  private listeners: NotificationCallback[] = [];
  private accessToken: string | null = null;

  setAccessToken(token: string) {
    this.accessToken = token;
  }

  async start(): Promise<void> {
    if (this.connection?.state === signalR.HubConnectionState.Connected) {
      return;
    }

    if (!this.accessToken) {
      console.warn('[NotificationHub] No access token available');
      return;
    }

    this.connection = new signalR.HubConnectionBuilder()
      .withUrl(`${API_BASE_URL}/hubs/notification`, {
        accessTokenFactory: () => this.accessToken!,
      })
      .withAutomaticReconnect()
      .configureLogging(signalR.LogLevel.Warning)
      .build();

    this.connection.on('ReceiveNotification', (notification: Notification) => {
      console.log('[NotificationHub] Received:', notification);
      this.listeners.forEach((callback) => callback(notification));
    });

    try {
      await this.connection.start();
      console.log('[NotificationHub] Connected');
    } catch (error) {
      console.error('[NotificationHub] Connection failed:', error);
    }
  }

  async stop(): Promise<void> {
    if (this.connection) {
      await this.connection.stop();
      this.connection = null;
      console.log('[NotificationHub] Disconnected');
    }
  }

  onNotification(callback: NotificationCallback): () => void {
    this.listeners.push(callback);
    return () => {
      this.listeners = this.listeners.filter((l) => l !== callback);
    };
  }
}

export const notificationHubService = new NotificationHubService();
