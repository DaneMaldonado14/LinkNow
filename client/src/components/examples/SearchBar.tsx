import SearchBar from '../SearchBar';
import { useState } from 'react';

export default function SearchBarExample() {
  const [searchValue, setSearchValue] = useState('');

  return (
    <div className="max-w-md mx-auto">
      <SearchBar
        value={searchValue}
        onChange={setSearchValue}
        onFilter={() => console.log('Filter clicked')}
        placeholder="Search for people..."
      />
      {searchValue && (
        <p className="text-center text-sm text-muted-foreground mt-4">
          Searching for: "{searchValue}"
        </p>
      )}
    </div>
  );
}
