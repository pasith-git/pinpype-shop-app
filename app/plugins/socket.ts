import { defineNuxtPlugin } from "#app";
import { useTemp } from "~/store/temp";

export default defineNuxtPlugin((nuxtApp) => {
  const temp = useTemp();
  const socket = new WebSocket("ws://localhost:8088/ws/file");
  socket.onopen = () => {
    console.log("✅ WebSocket connected");
    socket.onmessage = (event) => {
      console.log(event);
      downloadFile(event.data, { filename: temp.data.name });
    };
  };

  nuxtApp.provide("nuxtSocket", socket);
});
