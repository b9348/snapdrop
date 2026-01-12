import mqttService from './mqtt.js';

class FileTransferService {
  constructor() {
    this.connections = new Map();
    this.callbacks = {
      onFileTransferStart: null,
      onFileTransferProgress: null,
      onFileTransferComplete: null,
      onFileTransferError: null,
    };
  }

  async createPeerConnection(targetDeviceId, isInitiator = false) {
    const config = {
      iceServers: [
        { urls: 'stun:stun.l.google.com:19302' },
        { urls: 'stun:stun1.l.google.com:19302' },
      ],
    };

    const pc = new RTCPeerConnection(config);
    
    pc.onicecandidate = (event) => {
      if (event.candidate) {
        // 通过MQTT发送ICE候选
        mqttService.sendMessage(targetDeviceId, {
          type: 'ice-candidate',
          candidate: event.candidate,
        });
      }
    };

    pc.onconnectionstatechange = () => {
      console.log('Connection state:', pc.connectionState);
      if (pc.connectionState === 'connected') {
        console.log('Peer connection established');
      } else if (pc.connectionState === 'disconnected' || pc.connectionState === 'failed') {
        this.connections.delete(targetDeviceId);
      }
    };

    this.connections.set(targetDeviceId, pc);

    if (isInitiator) {
      await this.createOffer(targetDeviceId, pc);
    }

    return pc;
  }

  async createOffer(targetDeviceId, pc) {
    const offer = await pc.createOffer();
    await pc.setLocalDescription(offer);

    mqttService.sendMessage(targetDeviceId, {
      type: 'offer',
      offer: offer,
    });
  }

  async handleOffer(targetDeviceId, offer) {
    let pc = this.connections.get(targetDeviceId);
    if (!pc) {
      pc = await this.createPeerConnection(targetDeviceId, false);
    }

    await pc.setRemoteDescription(offer);
    const answer = await pc.createAnswer();
    await pc.setLocalDescription(answer);

    mqttService.sendMessage(targetDeviceId, {
      type: 'answer',
      answer: answer,
    });
  }

  async handleAnswer(targetDeviceId, answer) {
    const pc = this.connections.get(targetDeviceId);
    if (pc) {
      await pc.setRemoteDescription(answer);
    }
  }

  async handleIceCandidate(targetDeviceId, candidate) {
    const pc = this.connections.get(targetDeviceId);
    if (pc) {
      await pc.addIceCandidate(candidate);
    }
  }

  async sendFile(targetDeviceId, file) {
    const pc = this.connections.get(targetDeviceId);
    if (!pc) {
      throw new Error('No peer connection found');
    }

    // 发送文件信息
    const fileInfo = {
      name: file.name,
      size: file.size,
      type: file.type,
    };

    mqttService.sendFileInfo(targetDeviceId, fileInfo);

    // 创建数据通道
    const dataChannel = pc.createDataChannel('file-transfer');
    
    dataChannel.onopen = () => {
      console.log('Data channel opened');
      this.sendFileOverChannel(dataChannel, file);
    };

    dataChannel.onerror = (error) => {
      console.error('Data channel error:', error);
      this.callbacks.onFileTransferError?.(error);
    };

    return dataChannel;
  }

  async sendFileOverChannel(dataChannel, file) {
    const chunkSize = 16384; // 16KB chunks
    const fileSize = file.size;
    let bytesSent = 0;

    this.callbacks.onFileTransferStart?.(file.name, fileSize);

    const reader = new FileReader();
    
    const sendChunk = () => {
      if (bytesSent >= fileSize) {
        dataChannel.send(JSON.stringify({ type: 'file-complete' }));
        return;
      }

      const chunk = file.slice(bytesSent, bytesSent + chunkSize);
      reader.readAsArrayBuffer(chunk);
    };

    reader.onload = (event) => {
      const chunk = event.target.result;
      dataChannel.send(chunk);
      bytesSent += chunk.byteLength;
      
      const progress = (bytesSent / fileSize) * 100;
      this.callbacks.onFileTransferProgress?.(file.name, progress, bytesSent, fileSize);
      
      // 使用setTimeout避免阻塞
      setTimeout(sendChunk, 10);
    };

    sendChunk();
  }

  async handleDataChannel(pc) {
    pc.ondatachannel = (event) => {
      const dataChannel = event.channel;
      let receivedBytes = [];
      let fileInfo = null;
      let totalSize = 0;

      dataChannel.onmessage = (event) => {
        const data = event.data;
        
        if (typeof data === 'string') {
          try {
            const message = JSON.parse(data);
            if (message.type === 'file-complete') {
              this.saveFile(fileInfo, receivedBytes);
            }
          } catch (error) {
            console.error('Error parsing message:', error);
          }
        } else {
          receivedBytes.push(new Uint8Array(data));
          const bytesReceived = receivedBytes.reduce((sum, arr) => sum + arr.length, 0);
          
          const progress = (bytesReceived / totalSize) * 100;
          this.callbacks.onFileTransferProgress?.(fileInfo?.name, progress, bytesReceived, totalSize);
        }
      };
    };
  }

  saveFile(fileInfo, receivedBytes) {
    if (!fileInfo) return;

    const blob = new Blob(receivedBytes, { type: fileInfo.type });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = fileInfo.name;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);

    this.callbacks.onFileTransferComplete?.(fileInfo.name);
  }

  setFileInfo(fileInfo) {
    this.fileInfo = fileInfo;
    this.totalSize = fileInfo.size;
  }

  on(event, callback) {
    if (Object.prototype.hasOwnProperty.call(this.callbacks, `onFileTransfer${event.charAt(0).toUpperCase() + event.slice(1)}`)) {
      this.callbacks[`onFileTransfer${event.charAt(0).toUpperCase() + event.slice(1)}`] = callback;
    }
  }
}

export default new FileTransferService();