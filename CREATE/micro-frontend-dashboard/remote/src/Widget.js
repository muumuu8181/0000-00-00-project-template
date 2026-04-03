import React from 'react';
import { useSelector, useDispatch } from 'react-redux';

const Widget = () => {
  // Defensive programming: check if store exists (it might not in standalone without wrapper)
  // However, we'll wrap it in bootstrap for standalone.

  const theme = useSelector((state) => state.dashboard?.theme || 'light');
  const user = useSelector((state) => state.dashboard?.user || 'Guest');
  const dispatch = useDispatch();

  const styles = {
    widget: {
      padding: '1rem',
      border: `2px dashed ${theme === 'light' ? '#ccc' : '#666'}`,
      borderRadius: '8px',
      backgroundColor: theme === 'light' ? '#fafafa' : '#2a2a2a',
      color: theme === 'light' ? '#333' : '#eee',
      textAlign: 'center',
    },
    button: {
      marginTop: '1rem',
      padding: '0.5rem 1rem',
      backgroundColor: theme === 'light' ? '#28a745' : '#1e7e34',
      color: '#fff',
      border: 'none',
      borderRadius: '4px',
      cursor: 'pointer',
    }
  };

  return (
    <div style={styles.widget}>
      <h4>Remote Widget Component</h4>
      <p>Current User: <strong>{user}</strong></p>
      <p>Current Theme: <strong>{theme}</strong></p>
      <p><em>(I am running from port 3002 but using Host's state!)</em></p>

      <button
        style={styles.button}
        onClick={() => dispatch({ type: 'dashboard/toggleTheme' })}
      >
        Toggle Host Theme from Remote
      </button>
    </div>
  );
};

export default Widget;
