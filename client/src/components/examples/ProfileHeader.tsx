import ProfileHeader from '../ProfileHeader';

export default function ProfileHeaderExample() {
  return (
    <div className="max-w-md mx-auto">
      <ProfileHeader
        name="Sarah Johnson"
        age={28}
        bio="Product designer passionate about creating beautiful and functional experiences. Coffee addict ☕ Always up for networking at tech events!"
        location="San Francisco, CA"
        interests={["Design", "Coffee", "Travel", "Photography", "Tech Events"]}
        connections={127}
        isOnline={true}
        isOwnProfile={true}
        onEditProfile={() => console.log('Edit profile')}
        onSettings={() => console.log('Settings')}
        socialLinks={{
          instagram: "https://instagram.com",
          linkedin: "https://linkedin.com",
          twitter: "https://twitter.com",
          github: "https://github.com"
        }}
      />
    </div>
  );
}
