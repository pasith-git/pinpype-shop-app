import { defineNuxtPlugin } from "#app";
import { useTemp } from "~/store/temp";

export default defineNuxtPlugin((nuxtApp) => {
  const temp = useTemp();
  const fileSocket = new WebSocket("ws://localhost:8088/ws/file");
  fileSocket.onopen = () => {
    console.log("✅ WebSocket for files connected");
  };

  const dataSocket = new WebSocket("ws://localhost:8088/ws/data");
  dataSocket.onopen = () => {
    console.log("✅ WebSocket for data connected");
  };

  const sockets = {
    file: fileSocket,
    data: dataSocket,
  };

  nuxtApp.provide("nuxtSocket", sockets);
});
