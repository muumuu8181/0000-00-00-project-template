import { Action, ActionPanel, Icon, List, showToast } from "@raycast/api";
import { useState, useMemo } from "react";
import { useColorHistory } from "./hooks/useColorHistory";
import { getColorInfo } from "./utils/color";
import { ColorHistoryItem } from "./types";

export default function Command() {
  const {
    history,
    isLoading,
    addColor,
    toggleFavorite,
    removeColor,
    clearAll,
  } = useColorHistory();
  const [searchText, setSearchText] = useState("");

  // Derived state
  const favorites = useMemo(
    () => history.filter((item) => item.isFavorite),
    [history],
  );
  const recent = useMemo(
    () => history.filter((item) => !item.isFavorite),
    [history],
  );

  // Handle search input as potential new color
  const inputColor = useMemo(() => {
    if (!searchText) return null;
    return getColorInfo(searchText);
  }, [searchText]);

  const handleAddColor = () => {
    if (inputColor) {
      addColor(inputColor);
      setSearchText("");
      showToast({ title: "Color added", message: inputColor.hex });
    }
  };

  const ColorListItem = ({ item }: { item: ColorHistoryItem }) => (
    <List.Item
      key={item.id}
      icon={{ source: Icon.CircleFilled, tintColor: item.hex }}
      title={item.name || item.hex}
      subtitle={item.hex === item.name ? item.rgb : item.hex}
      keywords={[item.hex, item.rgb, item.hsl, item.name, item.tailwind]}
      accessories={[
        { text: new Date(item.timestamp).toLocaleDateString() },
        { icon: item.isFavorite ? Icon.Star : undefined },
      ]}
      actions={
        <ActionPanel>
          <ActionPanel.Section>
            <Action.CopyToClipboard title="Copy Hex" content={item.hex} />
            <Action.CopyToClipboard title="Copy Rgb" content={item.rgb} />
            <Action.CopyToClipboard title="Copy Hsl" content={item.hsl} />
            <Action.CopyToClipboard
              title="Copy Tailwind"
              content={item.tailwind}
            />
          </ActionPanel.Section>
          <ActionPanel.Section>
            <Action
              title={
                item.isFavorite ? "Remove from Favorites" : "Add to Favorites"
              }
              icon={item.isFavorite ? Icon.StarDisabled : Icon.Star}
              onAction={() => toggleFavorite(item.id)}
            />
            <Action
              title="Remove Color"
              icon={Icon.Trash}
              style={Action.Style.Destructive}
              onAction={() => removeColor(item.id)}
            />
          </ActionPanel.Section>
          <ActionPanel.Section>
            <Action
              title="Clear All History"
              onAction={clearAll}
              style={Action.Style.Destructive}
            />
          </ActionPanel.Section>
        </ActionPanel>
      }
    />
  );

  return (
    <List
      isLoading={isLoading}
      searchText={searchText}
      onSearchTextChange={setSearchText}
      searchBarPlaceholder="Search history or enter a color (hex, rgb, name)..."
    >
      {inputColor && (
        <List.Section title="New Color">
          <List.Item
            icon={{ source: Icon.Plus, tintColor: inputColor.hex }}
            title={`Add ${inputColor.name}`}
            subtitle={`${inputColor.hex} - ${inputColor.rgb}`}
            keywords={[
              inputColor.hex,
              inputColor.rgb,
              inputColor.hsl,
              inputColor.name,
            ]}
            actions={
              <ActionPanel>
                <Action
                  title="Add to History"
                  onAction={handleAddColor}
                  icon={Icon.Plus}
                />
                <Action.CopyToClipboard
                  title="Copy Hex"
                  content={inputColor.hex}
                />
                <Action.CopyToClipboard
                  title="Copy Rgb"
                  content={inputColor.rgb}
                />
                <Action.CopyToClipboard
                  title="Copy Tailwind"
                  content={inputColor.tailwind}
                />
              </ActionPanel>
            }
          />
        </List.Section>
      )}

      {favorites.length > 0 && (
        <List.Section title="Favorites">
          {favorites.map((item) => (
            <ColorListItem key={item.id} item={item} />
          ))}
        </List.Section>
      )}

      {recent.length > 0 && (
        <List.Section title="History">
          {recent.map((item) => (
            <ColorListItem key={item.id} item={item} />
          ))}
        </List.Section>
      )}

      {!inputColor && history.length === 0 && (
        <List.EmptyView
          icon={Icon.Brush}
          title="No colors yet"
          description="Type a color (e.g., #ff0000, red, rgb(0,255,0)) to start."
        />
      )}
    </List>
  );
}
