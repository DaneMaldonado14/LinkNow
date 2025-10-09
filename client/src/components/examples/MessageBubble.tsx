import MessageBubble from '../MessageBubble';

export default function MessageBubbleExample() {
  return (
    <div className="max-w-md mx-auto p-4">
      <MessageBubble
        id="1"
        message="Hey! Are you at the conference?"
        timestamp={new Date(Date.now() - 10 * 60 * 1000)}
        isSent={false}
      />
      <MessageBubble
        id="2"
        message="Yes! I'm in the main hall. Where are you?"
        timestamp={new Date(Date.now() - 8 * 60 * 1000)}
        isSent={true}
        status="read"
      />
      <MessageBubble
        id="3"
        message="I'm at the coffee stand near the entrance. Want to meet up?"
        timestamp={new Date(Date.now() - 5 * 60 * 1000)}
        isSent={false}
      />
      <MessageBubble
        id="4"
        message="Sure! Be there in 5 minutes"
        timestamp={new Date(Date.now() - 2 * 60 * 1000)}
        isSent={true}
        status="sent"
      />
    </div>
  );
}
