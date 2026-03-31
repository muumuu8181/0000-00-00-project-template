export { greet } from './domain/greeting';
export type { User, AppConfig } from './types';
export { createUser } from './usecases/userManagement';

// GraphQL Infrastructure
export * from './infrastructure/graphql/types';
export { createApolloClient } from './infrastructure/graphql/client';
export * from './infrastructure/graphql/hooks';
