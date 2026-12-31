import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import { reportarErroSentry } from './lib/sentry';
import './index.css';

class TelaDeFalha extends React.Component<
  { children: React.ReactNode },
  { falhou: boolean }
> {
  state = { falhou: false };

  static getDerivedStateFromError() {
    return { falhou: true };
  }

  componentDidCatch(error: Error) {
    reportarErroSentry(error);
  }

  render() {
    if (!this.state.falhou) return this.props.children;
    return (
      <main className="min-h-screen bg-[#FFFCF5] px-6 py-16 text-[#091835]">
        <div className="mx-auto max-w-md rounded-3xl border border-[#D9E2F0] bg-white p-6 shadow-sm">
          <div className="mb-4 h-1 w-14 rounded-full bg-[#E60012]" />
          <h1 className="text-2xl font-bold">Algo travou por aqui</h1>
          <p className="mt-3 leading-relaxed text-[#2D3C57]">
            Toque no botão para abrir o Manual de novo. Seu progresso salvo neste aparelho continua aqui.
          </p>
          <button
            type="button"
            className="mt-6 min-h-[56px] w-full rounded-2xl bg-[#091835] px-5 font-semibold text-white"
            onClick={() => window.location.reload()}
          >
            Abrir o Manual de novo
          </button>
        </div>
      </main>
    );
  }
}

const rootEl = document.getElementById('root');
if (rootEl) {
  ReactDOM.createRoot(rootEl).render(
    <React.StrictMode>
      <TelaDeFalha>
        <App />
      </TelaDeFalha>
    </React.StrictMode>
  );
}
