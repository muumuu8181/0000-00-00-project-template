import React from 'react';
import { describe, it, expect } from 'vitest';
import { renderHook, waitFor } from '@testing-library/react';
import { MockedProvider } from '@apollo/client/testing/react';
import { createApolloClient } from '../../../../PROTECT/core-system/core/infrastructure/graphql/client';
import { useStepRecords, useAddStepRecord, useStepRecordUpdates, GET_STEP_RECORDS, ADD_STEP_RECORD, STEP_RECORD_ADDED } from '../../../../PROTECT/core-system/core/infrastructure/graphql/hooks';
import { StepRecord } from '../../../../PROTECT/core-system/core/infrastructure/graphql/types';

describe('GraphQL Client Infrastructure', () => {
  it('should create an Apollo Client instance', () => {
    const client = createApolloClient({
      httpUri: 'https://example.com/graphql',
      wsUri: 'wss://example.com/graphql',
    });
    expect(client).toBeDefined();
    // Verify cache is initialized
    expect(client.cache).toBeDefined();
  });
});

describe('GraphQL Hooks', () => {
  const mockStepRecords: StepRecord[] = [
    { id: '1', date: '2023-01-01', count: 5000, note: null, timestamp: '1234567890' },
    { id: '2', date: '2023-01-02', count: 8000, note: null, timestamp: '1234567891' },
  ];

  const mocks = [
    {
      request: {
        query: GET_STEP_RECORDS,
        variables: { limit: 10, offset: 0 },
      },
      result: {
        data: {
          stepRecords: mockStepRecords,
        },
      },
    },
    {
      request: {
        query: ADD_STEP_RECORD,
        variables: { input: { date: '2023-01-03', count: 10000 } },
      },
      result: {
        data: {
          addStepRecord: {
            id: '3',
            date: '2023-01-03',
            count: 10000,
            note: null,
            timestamp: '1234567892',
          },
        },
      },
    },
  ];

  it('useStepRecords should fetch data', async () => {
    const wrapper = ({ children }: { children: React.ReactNode }) => (
      <MockedProvider mocks={mocks} addTypename={false}>
        {children}
      </MockedProvider>
    );

    const { result } = renderHook(() => useStepRecords(), { wrapper });

    expect(result.current.loading).toBe(true);

    await waitFor(() => {
      expect(result.current.loading).toBe(false);
    });

    expect(result.current.data?.stepRecords).toHaveLength(2);
    expect(result.current.data?.stepRecords[0].count).toBe(5000);
  });

  it('useAddStepRecord should execute mutation', async () => {
    const wrapper = ({ children }: { children: React.ReactNode }) => (
      <MockedProvider mocks={mocks} addTypename={false}>
        {children}
      </MockedProvider>
    );

    const { result } = renderHook(() => useAddStepRecord(), { wrapper });

    let mutationResult;
    await waitFor(async () => {
       mutationResult = await result.current[0]({
        variables: { input: { date: '2023-01-03', count: 10000 } },
      });
    });

    expect(mutationResult).toBeDefined();
    expect(mutationResult.data?.addStepRecord.id).toBe('3');
  });

  it('useStepRecordUpdates should handle subscription', async () => {
    const subMock = {
      request: {
        query: STEP_RECORD_ADDED,
      },
      result: {
        data: {
          stepRecordAdded: {
             id: '4',
             date: '2023-01-04',
             count: 12000,
             note: null,
             timestamp: '1234567893'
          }
        }
      }
    };

    const wrapper = ({ children }: { children: React.ReactNode }) => (
      <MockedProvider mocks={[subMock]} addTypename={false}>
        {children}
      </MockedProvider>
    );

    const { result } = renderHook(() => useStepRecordUpdates(), { wrapper });

    // Subscription hooks don't return data immediately but rely on callbacks or state updates.
    // Since useStepRecordUpdates returns the subscription object from useSubscription,
    // we can check if loading is false after connection established, or if data is present.
    // However, MockedProvider for subscriptions is tricky. It usually fires immediately.

    await waitFor(() => {
       expect(result.current.loading).toBe(false);
       expect(result.current.data?.stepRecordAdded.id).toBe('4');
    });
  });
});
