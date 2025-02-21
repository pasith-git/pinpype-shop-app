import { Socket } from "socket.io-client";

declare module "#app" {
  interface NuxtApp {
    $nuxtSocket: WebSocket;
  }
}
