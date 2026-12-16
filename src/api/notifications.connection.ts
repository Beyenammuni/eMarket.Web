
import {
  HubConnectionBuilder,
  HubConnectionState,
  LogLevel,
  type HubConnection,
} from "@microsoft/signalr";

import { getAccessToken } from "./auth.storage";

const baseURL = import.meta.env.VITE_API_URL;

let connection: HubConnection | null = null;

export function getNotificationsConnection(): HubConnection {
  if (!connection) {
    const hubUrl = `${baseURL.replace(/\/$/, "")}/hubs/notifications`;

    connection = new HubConnectionBuilder()
      .withUrl(hubUrl, {
        accessTokenFactory: () => getAccessToken() ?? "",
      })
      .withAutomaticReconnect()
      .configureLogging(LogLevel.Warning)
      .build();
  }

  return connection;
}

export async function startNotificationsConnection(): Promise<void> {
  const hubConnection = getNotificationsConnection();

  if (hubConnection.state === HubConnectionState.Disconnected) {
    await hubConnection.start();
  }
}

export async function stopNotificationsConnection(): Promise<void> {
  if (
    connection &&
    connection.state !== HubConnectionState.Disconnected
  ) {
    await connection.stop();
  }
}
