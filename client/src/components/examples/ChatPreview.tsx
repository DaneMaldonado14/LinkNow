import ChatPreview from '../ChatPreview';

export default function ChatPreviewExample() {
  return (
    <div className="max-w-md mx-auto">
      <ChatPreview
        id="1"
        userName="Sarah Johnson"
        lastMessage="Hey! Are you at the conference?"
        timestamp={new Date(Date.now() - 5 * 60 * 1000)}
        unreadCount={2}
        isOnline={true}
        onClick={() => console.log('Clicked chat with Sarah')}
      />
      <ChatPreview
        id="2"
        userName="Mike Chen"
        lastMessage="Great meeting you today!"
        timestamp={new Date(Date.now() - 30 * 60 * 1000)}
        onClick={() => console.log('Clicked chat with Mike')}
      />
      <ChatPreview
        id="3"
        userName="Emma Davis"
        lastMessage="Let's grab coffee tomorrow?"
        timestamp={new Date(Date.now() - 120 * 60 * 1000)}
        unreadCount={1}
        isOnline={true}
        onClick={() => console.log('Clicked chat with Emma')}
      />
    </div>
  );
}
