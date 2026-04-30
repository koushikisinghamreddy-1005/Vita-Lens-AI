import { ExpoRequest, ExpoResponse } from 'expo-router/server';

export async function GET(request: ExpoRequest): Promise<ExpoResponse> {
  return ExpoResponse.json({ status: "server-side-api-is-working" });
}
