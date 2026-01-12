import mqtt from 'mqtt';

class MQTTService {
  constructor() {
    this.client = null;
    this.deviceId = this.generateDeviceId();
    this.roomId = this.generateRoomId();
    this.callbacks = {
      onConnect: null,
      onDisconnect: null,
      onPeerFound: null,
      onPeerLeft: null,
      onMessageReceived: null,
    };
  }

  generateDeviceId() {
    return 'device-' + Math.random().toString(36).substr(2, 9);
  }

  generateRoomId() {
    // 使用固定的房间ID或从URL获取
    return 'snapdrop-room-' + window.location.pathname.replace('/', '') || 'default';
  }

  connect() {
    const brokerUrl = 'wss://broker.emqx.io:8084/mqtt'; // 公共MQTT broker
    
    this.client = mqtt.connect(brokerUrl, {
      clientId: this.deviceId,
      clean: true,
    });

    this.client.on('connect', () => {
      console.log('Connected to MQTT broker');
      this.subscribe();
      this.announcePresence();
      this.callbacks.onConnect?.();
    });

    this.client.on('disconnect', () => {
      console.log('Disconnected from MQTT broker');
      this.callbacks.onDisconnect?.();
    });

    this.client.on('error', (error) => {
      console.error('MQTT error:', error);
    });

    this.client.on('message', (topic, message) => {
      this.handleMessage(topic, message);
    });
  }

  subscribe() {
    const topics = [
      `${this.roomId}/presence`,
      `${this.roomId}/message/${this.deviceId}`,
      `${this.roomId}/file-info/${this.deviceId}`,
    ];

    topics.forEach(topic => {
      this.client.subscribe(topic);
    });
  }

  announcePresence() {
    const presenceMessage = {
      type: 'presence',
      deviceId: this.deviceId,
      timestamp: Date.now(),
      userAgent: navigator.userAgent,
    };

    this.client.publish(`${this.roomId}/presence`, JSON.stringify(presenceMessage));
  }

  handleMessage(topic, message) {
    try {
      const data = JSON.parse(message.toString());
      
      if (topic.includes('presence')) {
        if (data.type === 'presence' && data.deviceId !== this.deviceId) {
          this.callbacks.onPeerFound?.(data);
        }
      } else if (topic.includes('message')) {
        this.callbacks.onMessageReceived?.(data);
      } else if (topic.includes('file-info')) {
        this.callbacks.onFileInfoReceived?.(data);
      }
    } catch (error) {
      console.error('Error parsing message:', error);
    }
  }

  sendMessage(targetDeviceId, message) {
    const messageData = {
      type: 'message',
      from: this.deviceId,
      to: targetDeviceId,
      message: message,
      timestamp: Date.now(),
    };

    this.client.publish(`${this.roomId}/message/${targetDeviceId}`, JSON.stringify(messageData));
  }

  sendFileInfo(targetDeviceId, fileInfo) {
    const fileData = {
      type: 'file-info',
      from: this.deviceId,
      to: targetDeviceId,
      fileInfo: fileInfo,
      timestamp: Date.now(),
    };

    this.client.publish(`${this.roomId}/file-info/${targetDeviceId}`, JSON.stringify(fileData));
  }

  disconnect() {
    if (this.client) {
      this.client.end();
    }
  }

  on(event, callback) {
    if (Object.prototype.hasOwnProperty.call(this.callbacks, `on${event.charAt(0).toUpperCase() + event.slice(1)}`)) {
      this.callbacks[`on${event.charAt(0).toUpperCase() + event.slice(1)}`] = callback;
    }
  }
}

export default new MQTTService();