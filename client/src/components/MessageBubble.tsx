import { formatDistanceToNow } from "date-fns";

interface MessageBubbleProps {
  id: string;
  message: string;
  timestamp: Date;
  isSent: boolean;
  status?: 'sending' | 'sent' | 'read';
}

export default function MessageBubble({
  id,
  message,
  timestamp,
  isSent,
  status = 'sent'
}: MessageBubbleProps) {
  return (
    <div
      data-testid={`message-${id}`}
      className={`flex flex-col ${isSent ? 'items-end' : 'items-start'} mb-4 animate-fade-in`}
    >
      <div
        className={`max-w-[75%] rounded-2xl px-4 py-2 ${
          isSent
            ? 'bg-primary text-primary-foreground rounded-br-md'
            : 'bg-card text-card-foreground rounded-bl-md'
        }`}
      >
        <p className="text-sm break-words">{message}</p>
      </div>
      <span className="text-xs text-muted-foreground mt-1 px-1">
        {formatDistanceToNow(timestamp, { addSuffix: true })}
        {isSent && status === 'read' && ' • Read'}
      </span>
    </div>
  );
}
