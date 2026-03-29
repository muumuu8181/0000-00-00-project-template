import { OAuth, getPreferenceValues } from "@raycast/api";

export interface Preferences {
  domain: string;
  clientId: string;
  clientSecret: string;
}

let client: OAuth.PKCEClient | null = null;

function getClient() {
  if (!client) {
    client = new OAuth.PKCEClient({
      redirectMethod: OAuth.RedirectMethod.Web,
      providerName: "Jira",
      providerIcon: "jira-logo.png",
      providerId: "jira",
      description: "Connect to your Jira account",
    });
  }
  return client;
}

export async function authorize(): Promise<string> {
  const client = getClient();
  const tokenSet = await client.getTokens();

  if (tokenSet?.accessToken) {
    if (tokenSet.refreshToken && tokenSet.isExpired()) {
      const tokens = await refreshTokens(tokenSet.refreshToken);
      await client.setTokens(tokens);
      return tokens.access_token;
    }
    return tokenSet.accessToken;
  }

  const preferences = getPreferenceValues<Preferences>();

  const authRequest = await client.authorizationRequest({
    endpoint: "https://auth.atlassian.com/authorize",
    clientId: preferences.clientId,
    scope: "read:jira-work write:jira-work offline_access",
  });

  const { authorizationCode } = await client.authorize(authRequest);

  const tokens = await fetchTokens(authRequest, authorizationCode);
  await client.setTokens(tokens);

  return tokens.access_token;
}

async function fetchTokens(
  authRequest: OAuth.AuthorizationRequest,
  authCode: string,
): Promise<OAuth.TokenResponse> {
  const preferences = getPreferenceValues<Preferences>();
  const response = await fetch("https://auth.atlassian.com/oauth/token", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      grant_type: "authorization_code",
      client_id: preferences.clientId,
      client_secret: preferences.clientSecret,
      code: authCode,
      redirect_uri: authRequest.redirectURI,
    }),
  });

  if (!response.ok) {
    const errorText = await response.text();
    console.error("fetchTokens error:", errorText);
    throw new Error("Failed to fetch tokens");
  }

  return (await response.json()) as OAuth.TokenResponse;
}

async function refreshTokens(
  refreshToken: string,
): Promise<OAuth.TokenResponse> {
  const preferences = getPreferenceValues<Preferences>();
  const response = await fetch("https://auth.atlassian.com/oauth/token", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      grant_type: "refresh_token",
      client_id: preferences.clientId,
      client_secret: preferences.clientSecret,
      refresh_token: refreshToken,
    }),
  });

  if (!response.ok) {
    const errorText = await response.text();
    console.error("refreshTokens error:", errorText);
    throw new Error("Failed to refresh tokens");
  }

  return (await response.json()) as OAuth.TokenResponse;
}
