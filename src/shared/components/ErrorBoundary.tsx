import { Component } from "react";
import { ErrorFallback } from "./ErrorFallback";

type ErrorHandlerProps = {
  children: React.ReactNode;
};

type State = {
  hasError: boolean;
  error: Error | null;
};
export class ErrorBoundary extends Component<ErrorHandlerProps, State> {
  constructor(props: ErrorHandlerProps) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error };
  }

  resetErrorBoundary = () => this.setState({ hasError: false, error: null });

  render() {
    const { children } = this.props;
    const { hasError, error } = this.state;

    if (hasError && error)
      return (
        <ErrorFallback error={error} resetError={this.resetErrorBoundary} />
      );

    return children;
  }
}
