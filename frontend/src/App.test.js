import React from 'react';
import { render, screen } from '@testing-library/react';
import { BrowserRouter } from 'react-router-dom';
import { AppProvider } from './context/AppContext';
import Welcome from './pages/Welcome';
import Login from './pages/Login';
import Benchmarks from './pages/Benchmarks';

// Helper to render with providers
function renderWithProviders(ui, { route = '/' } = {}) {
  window.history.pushState({}, 'Test page', route);
  return render(
    <AppProvider>
      <BrowserRouter>{ui}</BrowserRouter>
    </AppProvider>
  );
}

// ════════════════════════════════════════
// Welcome Page Tests
// ════════════════════════════════════════
describe('Welcome Page', () => {
  test('renders main heading', () => {
    renderWithProviders(<Welcome />);
    expect(screen.getByText('Summarizer')).toBeInTheDocument();
  });

  test('renders Gemma 2B branding', () => {
    renderWithProviders(<Welcome />);
    expect(screen.getByText(/Gemma 2B \+ LoRA/i)).toBeInTheDocument();
  });

  test('renders Get Started link', () => {
    renderWithProviders(<Welcome />);
    expect(screen.getByText('Get Started')).toBeInTheDocument();
  });

  test('renders all 4 prompt cards', () => {
    renderWithProviders(<Welcome />);
    expect(screen.getByText('Customer Support')).toBeInTheDocument();
    expect(screen.getByText('Team Meeting')).toBeInTheDocument();
    expect(screen.getByText('Interview')).toBeInTheDocument();
    expect(screen.getByText('Chat Logs')).toBeInTheDocument();
  });
});

// ════════════════════════════════════════
// Login Page Tests
// ════════════════════════════════════════
describe('Login Page', () => {
  test('renders NexusAI brand', () => {
    renderWithProviders(<Login />);
    expect(screen.getByText('NexusAI')).toBeInTheDocument();
  });

  test('renders sign in form by default', () => {
    renderWithProviders(<Login />);
    expect(screen.getByText('Welcome Back')).toBeInTheDocument();
    expect(screen.getByPlaceholderText('your_username')).toBeInTheDocument();
    expect(screen.getByPlaceholderText('••••••••')).toBeInTheDocument();
  });

  test('renders sign in and register tabs', () => {
    renderWithProviders(<Login />);
    const signInElements = screen.getAllByText('Sign In');
    expect(signInElements.length).toBeGreaterThanOrEqual(2); // tab + submit
    expect(screen.getByText('Register')).toBeInTheDocument();
  });

  test('renders submit button', () => {
    renderWithProviders(<Login />);
    const submitBtn = screen.getAllByRole('button').find(b => b.type === 'submit');
    expect(submitBtn).toBeTruthy();
    expect(submitBtn.textContent).toMatch(/sign in/i);
  });
});

// ════════════════════════════════════════
// Benchmarks Page Tests
// ════════════════════════════════════════
describe('Benchmarks Page', () => {
  test('renders benchmark heading', () => {
    renderWithProviders(<Benchmarks />);
    expect(screen.getByText(/Benchmarks/i)).toBeInTheDocument();
  });

  test('renders ROUGE metrics', () => {
    renderWithProviders(<Benchmarks />);
    expect(screen.getAllByText('ROUGE-1').length).toBeGreaterThanOrEqual(1);
    expect(screen.getAllByText('ROUGE-2').length).toBeGreaterThanOrEqual(1);
    expect(screen.getAllByText('ROUGE-L').length).toBeGreaterThanOrEqual(1);
  });

  test('renders ROUGE Score Comparison section', () => {
    renderWithProviders(<Benchmarks />);
    expect(screen.getByText('ROUGE Score Comparison')).toBeInTheDocument();
    expect(screen.getByText('Detailed Scores')).toBeInTheDocument();
  });
});
