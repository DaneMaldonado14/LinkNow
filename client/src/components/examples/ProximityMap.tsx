import ProximityMap from '../ProximityMap';

export default function ProximityMapExample() {
  const mockUsers = [
    { id: '1', name: 'Sarah J', distance: 125, latitude: 0, longitude: 0 },
    { id: '2', name: 'Mike C', distance: 280, latitude: 0, longitude: 0 },
    { id: '3', name: 'Emma D', distance: 350, latitude: 0, longitude: 0 },
    { id: '4', name: 'John S', distance: 180, latitude: 0, longitude: 0 },
    { id: '5', name: 'Lisa M', distance: 420, latitude: 0, longitude: 0 },
  ];

  return (
    <div className="w-full h-[500px] p-4">
      <ProximityMap
        currentLocation={{ latitude: 0, longitude: 0 }}
        nearbyUsers={mockUsers}
        onUserClick={(id) => console.log('User clicked:', id)}
        onRecenter={() => console.log('Recenter clicked')}
      />
    </div>
  );
}
