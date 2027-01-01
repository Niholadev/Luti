import React from "react";
import { AlertTriangle, RotateCcw } from "lucide-react";
import { Button } from "../common/Button";

export class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#101426] text-[#f5f7ff] flex items-center justify-center p-6">
          <div className="max-w-md w-full rounded-3xl bg-[#19233e] border border-white/15 p-8 text-center">
            <AlertTriangle className="w-10 h-10 text-[#ffd166] mx-auto mb-3" />
            <h1 className="text-2xl font-bold">Something went unexpectedly</h1>
            <p className="text-sm text-[#b2bdd4] mt-2">
              The interface hit a rendering error. Reloading restores the companion preview safely.
            </p>
            <Button
              variant="primary"
              className="mt-6"
              onClick={() => window.location.reload()}
            >
              <RotateCcw className="w-4 h-4" />
              <span>Reload page</span>
            </Button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
