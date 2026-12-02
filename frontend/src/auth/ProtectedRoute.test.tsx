import { act, type ReactNode } from 'react';
import { createRoot } from 'react-dom/client';
import { MemoryRouter, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './AuthContext';
import ProtectedRoute from './ProtectedRoute';
declare const describe: (name: string, fn: () => void) => void;
declare const expect: (value: unknown) => { toBeTruthy(): void };
declare const it: (name: string, fn: () => void) => void;

function render(ui: ReactNode) {
  const container = document.createElement('div');
  document.body.appendChild(container);
  act(() => {
    createRoot(container).render(ui);
  });
}

const screen = {
  getByText(text: string) {
    const element = Array.from(document.querySelectorAll('*')).find(
      (node) => node.textContent === text
    );

    if (!element) {
      throw new Error(`No se encontró el texto: ${text}`);
    }

    return element;
  },
};

describe('ProtectedRoute', () => {
  it('redirige a /login cuando no hay sesión', () => {
    localStorage.clear();
    render(
      <AuthProvider>
        <MemoryRouter initialEntries={['/privada']}>
          <Routes>
            <Route path="/login" element={<p>pantalla login</p>} />
            <Route element={<ProtectedRoute />}>
              <Route path="/privada" element={<p>contenido privado</p>} />
            </Route>
          </Routes>
        </MemoryRouter>
      </AuthProvider>
    );
    expect(screen.getByText('pantalla login')).toBeTruthy();
  });
});