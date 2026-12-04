import { Component } from 'react';
import type { ReactNode } from 'react';
import { Button } from './Button';

export class AppErrorBoundary extends Component<{children:ReactNode},{failed:boolean}> {
  state = {failed:false};
  static getDerivedStateFromError() { return {failed:true}; }
  render() {
    if (!this.state.failed) return this.props.children;
    return <main className="brand-canvas flex min-h-dvh items-center justify-center p-6">
      <section role="alert" className="brand-glass w-full max-w-md rounded-2xl p-6">
        <h1 className="text-xl font-semibold">Something went wrong</h1>
        <p className="mt-2 text-sm text-muted">Reload the application to try again.</p>
        <Button variant="primary" className="mt-5" onClick={()=>window.location.reload()}>Reload application</Button>
      </section>
    </main>;
  }
}
