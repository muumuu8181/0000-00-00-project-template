import React from 'react';

interface SearchBarProps {
  searchTerm: string;
  onSearchChange: (term: string) => void;
  tags: string[];
  selectedTag: string | null;
  onTagSelect: (tag: string | null) => void;
}

const SearchBar: React.FC<SearchBarProps> = ({
  searchTerm,
  onSearchChange,
  tags,
  selectedTag,
  onTagSelect
}) => {
  return (
    <div className="search-bar">
      <input
        type="text"
        placeholder="Search images..."
        value={searchTerm}
        onChange={(e) => onSearchChange(e.target.value)}
        className="search-input"
      />
      <div className="tags-filter">
        <button
          className={selectedTag === null ? 'active' : ''}
          onClick={() => onTagSelect(null)}
        >
          All
        </button>
        {tags.map(tag => (
          <button
            key={tag}
            className={selectedTag === tag ? 'active' : ''}
            onClick={() => onTagSelect(tag)}
          >
            {tag}
          </button>
        ))}
      </div>
    </div>
  );
};

export default SearchBar;