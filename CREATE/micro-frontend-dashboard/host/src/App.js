import React, { Suspense, useState } from 'react';
import { Provider, useSelector, useDispatch } from 'react-redux';
import { store, toggleTheme } from './store';

const RemoteWidget = React.lazy(() => import('widget_remote/Widget').catch(() => {
  return { default: () => <div style={{padding: 20, border: '1px solid red'}}>Widget Load Failed</div> };
}));

const Layout = ({ children }) => {
  const theme = useSelector((state) => state.dashboard.theme);
  const user = useSelector((state) => state.dashboard.user);
  const dispatch = useDispatch();

  const styles = {
    container: {
      fontFamily: 'system-ui, sans-serif',
      backgroundColor: theme === 'light' ? '#f0f2f5' : '#1a1a1a',
      color: theme === 'light' ? '#000' : '#fff',
      minHeight: '100vh',
      display: 'flex',
      flexDirection: 'column',
    },
    header: {
      backgroundColor: theme === 'light' ? '#fff' : '#333',
      padding: '1rem 2rem',
      boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'center',
    },
    main: {
      padding: '2rem',
      flex: 1,
      display: 'grid',
      gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
      gap: '2rem',
    },
    button: {
      padding: '0.5rem 1rem',
      borderRadius: '4px',
      border: 'none',
      cursor: 'pointer',
      backgroundColor: '#007bff',
      color: '#fff',
    }
  };

  return (
    <div style={styles.container}>
      <header style={styles.header}>
        <h1>Micro Frontend Dashboard</h1>
        <div style={{display: 'flex', alignItems: 'center', gap: '1rem'}}>
          <span>Welcome, {user}</span>
          <button style={styles.button} onClick={() => dispatch(toggleTheme())}>
            Toggle Theme
          </button>
        </div>
      </header>
      <main style={styles.main}>
        {children}
      </main>
    </div>
  );
};

const DashboardCard = ({ title, children }) => {
  const theme = useSelector((state) => state.dashboard.theme);
  const styles = {
    card: {
      backgroundColor: theme === 'light' ? '#fff' : '#2d2d2d',
      borderRadius: '8px',
      padding: '1.5rem',
      boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
      height: '100%',
    },
    title: {
      marginTop: 0,
      marginBottom: '1rem',
      fontSize: '1.25rem',
      borderBottom: `1px solid ${theme === 'light' ? '#eee' : '#444'}`,
      paddingBottom: '0.5rem',
    }
  };

  return (
    <div style={styles.card}>
      <h3 style={styles.title}>{title}</h3>
      {children}
    </div>
  );
};

const App = () => {
  return (
    <Provider store={store}>
      <Layout>
        <DashboardCard title="Host Local Widget">
          <p>This component is defined in the Host app.</p>
          <p>It shares the Redux store with remote widgets.</p>
        </DashboardCard>

        <DashboardCard title="Remote Widget (Module Federation)">
          <Suspense fallback={<div>Loading Widget...</div>}>
            <RemoteWidget />
          </Suspense>
        </DashboardCard>

        <DashboardCard title="Another Remote Instance">
           <Suspense fallback={<div>Loading Widget...</div>}>
            <RemoteWidget />
          </Suspense>
        </DashboardCard>
      </Layout>
    </Provider>
  );
};

export default App;
