import { useState } from "react";
import "../styles/SearchBar.css";

type SearchBarProps = {
  onSearch: (query: string) => void;
};

function SearchBar({ onSearch }: SearchBarProps) {
  const [query, setQuery] = useState("");

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    onSearch(query);
  };

  return (
    <form className="search-form" onSubmit={submit}>
      <input
        className="search-form__input"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder="Search songs..."
        aria-label="Search songs"
      />

      <button className="search-form__button" type="submit">
        Search
      </button>
    </form>
  );
}

export default SearchBar;
