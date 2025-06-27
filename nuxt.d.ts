import { Socket } from "socket.io-client";

declare module "#app" {
  interface NuxtApp {
    $nuxtSocket: {
      file: WebSocket;
      data: WebSocket;
      notification: WebSocket;
      announcement: WebSocket;
    };
  }
}
