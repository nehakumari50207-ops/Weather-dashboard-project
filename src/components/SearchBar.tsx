import { useState } from "react";
import type { LocationOption } from "../types";
import { classNames } from "../utils/formatters";

type SearchBarProps = {
  query: string;
  onQueryChange: (value: string) => void;
  results: LocationOption[];
  loading: boolean;
  onSelect: (location: LocationOption) => void;
  onUseMyLocation: () => void;
};

export const SearchBar = ({
  query,
  onQueryChange,
  results,
  loading,
  onSelect,
  onUseMyLocation
}: SearchBarProps) => {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <div className="search-shell">
      <div className="search-bar">
        <div>
          <p className="eyebrow">Live forecast intelligence</p>
          <h1>Weather Dashboard Pro</h1>
        </div>
        <div className="search-controls">
          <label className="search-input">
            <span className="sr-only">Search location</span>
            <input
              value={query}
              onFocus={() => setIsOpen(true)}
              onChange={(event) => onQueryChange(event.target.value)}
              placeholder="Search city, region, or country"
            />
          </label>
          <button className="secondary-button" onClick={onUseMyLocation} type="button">
            Use my location
          </button>
        </div>
      </div>

      <div className={classNames("search-results", isOpen && (results.length > 0 || loading) && "open")}>
        {loading && <p className="muted">Finding locations...</p>}
        {!loading &&
          results.map((location) => (
            <button
              key={location.id}
              className="search-result"
              onClick={() => {
                onSelect(location);
                setIsOpen(false);
              }}
              type="button"
            >
              <strong>{location.name}</strong>
              <span>
                {[location.admin1, location.country].filter(Boolean).join(", ")}
              </span>
            </button>
          ))}
      </div>
    </div>
  );
};
