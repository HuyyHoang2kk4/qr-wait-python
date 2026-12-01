import { RouterProvider } from 'react-router-dom';
import { AuthProvider } from './app/AuthContext';
import { ThemeProvider } from './app/ThemeContext';
import { WebSocketProvider } from './app/WebSocketProvider';
import { router } from './app/router';

export default function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <WebSocketProvider>
          <RouterProvider router={router} />
        </WebSocketProvider>
      </AuthProvider>
    </ThemeProvider>
  );
}
