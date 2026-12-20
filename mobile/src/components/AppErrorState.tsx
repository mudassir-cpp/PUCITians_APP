import { AppEmptyState } from './AppEmptyState';

type Props = {
  message: string;
  onRetry?: () => void;
};

export function AppErrorState({ message, onRetry }: Props) {
  return (
    <AppEmptyState
      title="Something went wrong"
      body={message}
      actionLabel={onRetry ? 'Try again' : undefined}
      onAction={onRetry}
    />
  );
}
