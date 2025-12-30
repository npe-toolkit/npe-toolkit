import React from 'react';
import {SafeAreaProvider} from 'react-native-safe-area-context';
import {Scope} from '@toolkit/core/providers/Client';
import TriState from '@toolkit/core/client/TriState';
import {MockDataStore} from './MockDataStore';
import MinderListScreen from './screens/MinderListScreen';
import {StyleSheet, View, Text, ActivityIndicator} from 'react-native';

// App-level providers
const APP_PROVIDERS = [MockDataStore];

function LoadingView() {
  return (
    <View style={S.loadingContainer}>
      <ActivityIndicator size="large" color="#4285F4" />
      <Text style={S.loadingText}>Loading Minders...</Text>
    </View>
  );
}

function ErrorView({error}: {error: Error}) {
  return (
    <View style={S.errorContainer}>
      <Text style={S.errorTitle}>Something went wrong</Text>
      <Text style={S.errorText}>{error.message}</Text>
    </View>
  );
}

export default function App() {
  return (
    <SafeAreaProvider>
      <Scope providers={APP_PROVIDERS} name="app">
        <View style={S.container}>
          <TriState
            loadingView={LoadingView}
            onError={(error) => <ErrorView error={error} />}
          >
            <MinderListScreen />
          </TriState>
        </View>
      </Scope>
    </SafeAreaProvider>
  );
}

const S = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F5F5',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#F5F5F5',
  },
  loadingText: {
    marginTop: 16,
    fontSize: 16,
    color: '#666',
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
    backgroundColor: '#F5F5F5',
  },
  errorTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: '#EA4335',
    marginBottom: 8,
  },
  errorText: {
    fontSize: 14,
    color: '#666',
    textAlign: 'center',
  },
});
