import { ApolloClient, HttpLink, InMemoryCache, split, from, ApolloLink } from '@apollo/client';
import { GraphQLWsLink } from '@apollo/client/link/subscriptions';
import { createClient } from 'graphql-ws';
import { getMainDefinition } from '@apollo/client/utilities';
import { onError } from '@apollo/client/link/error';
import { GraphQLConfig } from './types';

export const createApolloClient = (config: GraphQLConfig) => {
  // HTTP Link
  const httpLink = new HttpLink({
    uri: config.httpUri,
  });

  // Error Link
  const errorLink = onError(({ graphQLErrors, networkError }) => {
    if (graphQLErrors)
      graphQLErrors.forEach(({ message, locations, path }) =>
        console.error(
          `[GraphQL error]: Message: ${message}, Location: ${locations}, Path: ${path}`
        )
      );
    if (networkError) console.error(`[Network error]: ${networkError}`);
  });

  // Split Link (HTTP + WS)
  let splitLink: ApolloLink = httpLink;

  if (config.wsUri) {
    const wsLink = new GraphQLWsLink(
      createClient({
        url: config.wsUri,
        // Optional: setup authentication params here
        connectionParams: {
          // authToken: ...
        },
      })
    );

    splitLink = split(
      ({ query }) => {
        const definition = getMainDefinition(query);
        return (
          definition.kind === 'OperationDefinition' &&
          definition.operation === 'subscription'
        );
      },
      wsLink,
      httpLink
    );
  }

  // Cache Configuration
  const cache = new InMemoryCache({
    typePolicies: {
      Query: {
        fields: {
          stepRecords: {
            // Merging logic for pagination (simple example: concat)
            keyArgs: false,
            merge(existing = [], incoming) {
              return [...existing, ...incoming];
            },
          },
        },
      },
      StepRecord: {
        // Unique identifier
        keyFields: ['id'],
      }
    },
  });

  // Apollo Client Instance
  const client = new ApolloClient({
    link: from([errorLink, splitLink]),
    cache,
    // Optional: connectToDevTools: true,
  });

  return client;
};
