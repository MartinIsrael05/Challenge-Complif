import { Logger } from '@nestjs/common';
import {
  OnGatewayConnection,
  OnGatewayInit,
  WebSocketGateway,
  WebSocketServer
} from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';

interface StatusChangeEvent {
  businessId: string;
  previousStatus: string;
  newStatus: string;
  changedBy: string;
  changedAt: string;
}

@WebSocketGateway({
  cors: {
    origin: '*'
  }
})
export class NotificationsGateway implements OnGatewayInit, OnGatewayConnection {
  @WebSocketServer()
  server!: Server;

  private readonly logger = new Logger(NotificationsGateway.name);

  afterInit(): void {
    this.logger.log('WebSocket gateway initialized');
  }

  handleConnection(client: Socket): void {
    this.logger.log(`Client connected: ${client.id}`);
  }

  emitStatusChange(payload: StatusChangeEvent): void {
    this.server.emit('business.status.changed', payload);
    this.logger.log(JSON.stringify({
      event: 'business.status.changed',
      payload
    }));
  }
}
