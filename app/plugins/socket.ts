import { defineNuxtPlugin } from "#app";
import { useTemp } from "~/store/temp";

export default defineNuxtPlugin((nuxtApp) => {
  const config = useRuntimeConfig();
  const webSocketUrl = process.env.NODE_ENV === "production" ? "128.199.225.101" : "localhost";
  const webSocketPort = process.env.NODE_ENV === "production" ? "8080/shop" : "8080";
  const temp = useTemp();
  const fileSocket = new WebSocket(`ws://${webSocketUrl}:${webSocketPort}/ws/file`);

  fileSocket.onopen = () => {
    console.log("✅ WebSocket for files connected");
  };

  const dataSocket = new WebSocket(`ws://${webSocketUrl}:${webSocketPort}/ws/data`);
  dataSocket.onopen = () => {
    console.log("✅ WebSocket for data connected");
  };

  const notificationSocket = new WebSocket(`ws://${webSocketUrl}:${webSocketPort}/ws/notification`);
  notificationSocket.onopen = () => {
    console.log("✅ WebSocket for notification connected");
  };

  const announcementSocket = new WebSocket(`ws://${webSocketUrl}:${webSocketPort}/ws/announcement`);
  announcementSocket.onopen = () => {
    console.log("✅ WebSocket for announcement connected");
  };

  const sockets = {
    file: fileSocket,
    data: dataSocket,
    notification: notificationSocket,
    announcement: announcementSocket,
  };

  nuxtApp.provide("nuxtSocket", sockets);
});
