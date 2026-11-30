import { render, screen } from '@testing-library/react';
import { MemoryRouter, Routes, Route } from 'react-router-dom';
import { describe, it, expect } from 'vitest';
import { AuthProvider } from './AuthContext';
import ProtectedRoute from './ProtectedRoute';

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