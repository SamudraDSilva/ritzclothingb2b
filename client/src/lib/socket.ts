import { io, Socket } from 'socket.io-client';

class SocketService {
  private socket: Socket | null = null;
  private reconnectAttempts = 0;
  private maxReconnectAttempts = 5;
  private reconnectDelay = 1000;

  connect(token: string): Promise<Socket> {
    return new Promise((resolve, reject) => {
      console.log('SocketService: Attempting to connect to server...');
      
      if (this.socket?.connected) {
        console.log('SocketService: Already connected');
        resolve(this.socket);
        return;
      }

      this.socket = io('http://localhost:3000', {
        auth: {
          token: token
        },
        transports: ['websocket', 'polling'],
        timeout: 20000,
        forceNew: true
      });

      this.socket.on('connect', () => {
        console.log('SocketService: Connected successfully');
        this.reconnectAttempts = 0;
        resolve(this.socket!);
      });

      this.socket.on('connect_error', (error) => {
        console.error(`SocketService: Socket connection error (attempt ${this.reconnectAttempts + 1}/${this.maxReconnectAttempts}):`, error.message);
        
        this.reconnectAttempts++;
        
        if (this.reconnectAttempts >= this.maxReconnectAttempts) {
          console.error('SocketService: Max reconnection attempts reached, giving up');
          this.socket?.disconnect();
          reject(error);
        } else {
          // Wait before next attempt
          setTimeout(() => {
            console.log(`SocketService: Retrying connection (attempt ${this.reconnectAttempts + 1}/${this.maxReconnectAttempts})`);
          }, this.reconnectDelay * this.reconnectAttempts);
        }
      });

      this.socket.on('disconnect', (reason) => {
        console.log('SocketService: Disconnected:', reason);
        
        if (reason === 'io server disconnect') {
          // Server initiated disconnect, don't reconnect
          console.log('SocketService: Server initiated disconnect');
        } else {
          // Client initiated disconnect or network issue, attempt to reconnect
          console.log('SocketService: Attempting to reconnect...');
        }
      });

      this.socket.on('reconnect', (attemptNumber) => {
        console.log(`SocketService: Reconnected after ${attemptNumber} attempts`);
        this.reconnectAttempts = 0;
      });

      this.socket.on('reconnect_error', (error) => {
        console.error('SocketService: Reconnection error:', error.message);
      });

      this.socket.on('error', (error) => {
        console.error('SocketService: Socket error:', error);
      });
    });
  }

  disconnect() {
    console.log('SocketService: Disconnecting...');
    if (this.socket) {
      this.socket.disconnect();
      this.socket = null;
    }
  }

  isConnected(): boolean {
    return this.socket?.connected || false;
  }

  getSocket(): Socket | null {
    return this.socket;
  }

  // Message handling methods
  joinConversation(conversationId: string) {
    if (this.socket?.connected) {
      console.log('SocketService: Joining conversation:', conversationId);
      this.socket.emit('join_conversation', conversationId);
    }
  }

  leaveConversation(conversationId: string) {
    if (this.socket?.connected) {
      console.log('SocketService: Leaving conversation:', conversationId);
      this.socket.emit('leave_conversation', conversationId);
    }
  }

  sendMessage(messageData: any) {
    if (this.socket?.connected) {
      console.log('SocketService: Sending message:', messageData);
      this.socket.emit('send_message', messageData);
    } else {
      console.error('SocketService: Cannot send message - not connected');
    }
  }

  onNewMessage(callback: (message: any) => void) {
    if (this.socket) {
      this.socket.on('new_message', callback);
    }
  }

  onMessageNotification(callback: (notification: any) => void) {
    if (this.socket) {
      this.socket.on('message_notification', callback);
    }
  }

  onUserTyping(callback: (data: any) => void) {
    if (this.socket) {
      this.socket.on('user_typing', callback);
    }
  }

  onUserStopTyping(callback: (data: any) => void) {
    if (this.socket) {
      this.socket.on('user_stop_typing', callback);
    }
  }

  startTyping(conversationId: string) {
    if (this.socket?.connected) {
      this.socket.emit('typing_start', { conversationId });
    }
  }

  stopTyping(conversationId: string) {
    if (this.socket?.connected) {
      this.socket.emit('typing_stop', { conversationId });
    }
  }

  // Remove all listeners
  removeAllListeners() {
    if (this.socket) {
      this.socket.removeAllListeners();
    }
  }
}

export default new SocketService();