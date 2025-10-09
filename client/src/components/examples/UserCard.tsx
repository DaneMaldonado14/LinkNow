import UserCard from '../UserCard';

export default function UserCardExample() {
  return (
    <div className="grid grid-cols-2 gap-4 p-4 max-w-2xl mx-auto">
      <UserCard
        id="1"
        name="Sarah Johnson"
        age={28}
        distance={125}
        bio="Designer & coffee enthusiast"
        interests={["Design", "Coffee", "Travel"]}
        isOnline={true}
        onClick={() => console.log('Clicked Sarah')}
      />
      <UserCard
        id="2"
        name="Mike Chen"
        age={32}
        distance={280}
        bio="Tech entrepreneur"
        interests={["Startups", "AI", "Music"]}
        onClick={() => console.log('Clicked Mike')}
      />
    </div>
  );
}
