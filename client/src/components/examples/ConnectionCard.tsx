import ConnectionCard from '../ConnectionCard';

export default function ConnectionCardExample() {
  return (
    <div className="max-w-md mx-auto space-y-3 p-4">
      <ConnectionCard
        id="1"
        name="Sarah Johnson"
        bio="Product designer at TechCo"
        distance={125}
        status="connected"
        isOnline={true}
        onClick={() => console.log('Clicked Sarah')}
        onMessage={() => console.log('Message Sarah')}
      />
      <ConnectionCard
        id="2"
        name="Mike Chen"
        bio="Software engineer"
        status="pending-received"
        onClick={() => console.log('Clicked Mike')}
        onAccept={() => console.log('Accept Mike')}
        onDecline={() => console.log('Decline Mike')}
      />
      <ConnectionCard
        id="3"
        name="Emma Davis"
        bio="Marketing specialist"
        status="pending-sent"
        onClick={() => console.log('Clicked Emma')}
      />
    </div>
  );
}
