import { Search, SlidersHorizontal } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

interface SearchBarProps {
  value: string;
  onChange: (value: string) => void;
  onFilter?: () => void;
  placeholder?: string;
}

export default function SearchBar({
  value,
  onChange,
  onFilter,
  placeholder = "Search..."
}: SearchBarProps) {
  return (
    <div className="flex items-center gap-2 p-4">
      <div className="relative flex-1">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground pointer-events-none" />
        <Input
          type="search"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          data-testid="input-search"
          className="pl-10 pr-4 h-11 bg-card border-card-border rounded-xl"
        />
      </div>
      {onFilter && (
        <Button
          size="icon"
          variant="secondary"
          onClick={() => {
            onFilter();
            console.log('Filter clicked');
          }}
          data-testid="button-filter"
          className="h-11 w-11 rounded-xl flex-shrink-0"
        >
          <SlidersHorizontal className="w-5 h-5" />
        </Button>
      )}
    </div>
  );
}
