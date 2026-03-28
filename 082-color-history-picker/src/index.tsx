import { Action, ActionPanel, Icon, List, showToast } from "@raycast/api";
import { useState } from "react";
import { useColorHistory } from "./hooks/useColorHistory";
import { parseColor } from "./utils/color";
import { ColorItem } from "./types";

export default function Command() {
  const {
    history,
    isLoading,
    addColor,
    removeColor,
    toggleFavorite,
    clearHistory,
  } = useColorHistory();
  const [searchText, setSearchText] = useState("");

  const parsedColor = searchText ? parseColor(searchText) : null;
  const isNewColorValid = parsedColor?.isValid;

  const handleAddColor = () => {
    if (parsedColor && parsedColor.isValid) {
      addColor(parsedColor);
      setSearchText("");
      showToast({ title: "Color added", message: parsedColor.hex });
    }
  };

  const favorites = history.filter((item) => item.isFavorite);
  const recent = history.filter((item) => !item.isFavorite);

  const filterList = (list: ColorItem[]) => {
    if (!searchText) return list;
    const lower = searchText.toLowerCase();
    return list.filter(
      (item) =>
        item.hex.toLowerCase().includes(lower) ||
        item.name.toLowerCase().includes(lower),
    );
  };

  const filteredFavorites = filterList(favorites);
  const filteredRecent = filterList(recent);

  return (
    <List
      isLoading={isLoading}
      onSearchTextChange={setSearchText}
      searchText={searchText}
      searchBarPlaceholder="Type a color (hex, name, rgb)..."
    >
      {isNewColorValid && parsedColor && (
        <List.Section title="New Color">
          <List.Item
            icon={{ source: Icon.Circle, tintColor: parsedColor.hex }}
            title={parsedColor.name}
            subtitle={`${parsedColor.hex} • ${parsedColor.rgb}`}
            actions={
              <ActionPanel>
                <Action
                  title="Add to History"
                  onAction={handleAddColor}
                  icon={Icon.Plus}
                />
                <Action.CopyToClipboard
                  content={parsedColor.hex}
                  title="Copy Hex"
                />
              </ActionPanel>
            }
          />
        </List.Section>
      )}

      {filteredFavorites.length > 0 && (
        <List.Section title="Favorites">
          {filteredFavorites.map((item) => (
            <ColorListItem
              key={item.id}
              item={item}
              onToggleFavorite={() => toggleFavorite(item.id)}
              onRemove={() => removeColor(item.id)}
            />
          ))}
        </List.Section>
      )}

      {filteredRecent.length > 0 && (
        <List.Section title="History">
          {filteredRecent.map((item) => (
            <ColorListItem
              key={item.id}
              item={item}
              onToggleFavorite={() => toggleFavorite(item.id)}
              onRemove={() => removeColor(item.id)}
            />
          ))}
        </List.Section>
      )}

      {!searchText && history.length > 0 && (
        <List.Section title="Actions">
          <List.Item
            title="Clear History"
            icon={Icon.Trash}
            actions={
              <ActionPanel>
                <Action
                  title="Clear All History"
                  onAction={clearHistory}
                  style={Action.Style.Destructive}
                />
              </ActionPanel>
            }
          />
        </List.Section>
      )}
    </List>
  );
}

function ColorListItem({
  item,
  onToggleFavorite,
  onRemove,
}: {
  item: ColorItem;
  onToggleFavorite: () => void;
  onRemove: () => void;
}) {
  const colorInfo = parseColor(item.hex);

  return (
    <List.Item
      icon={{ source: Icon.Circle, tintColor: item.hex }}
      title={item.name || item.hex}
      subtitle={item.hex}
      accessories={[
        { text: new Date(item.date).toLocaleDateString() },
        { icon: item.isFavorite ? Icon.Star : undefined },
      ]}
      actions={
        <ActionPanel>
          <ActionPanel.Section title="Copy">
            <Action.CopyToClipboard content={colorInfo.hex} title="Copy Hex" />
            <Action.CopyToClipboard content={colorInfo.rgb} title="Copy Rgb" />
            <Action.CopyToClipboard content={colorInfo.hsl} title="Copy Hsl" />
            <Action.CopyToClipboard
              content={colorInfo.tailwind}
              title="Copy Tailwind"
            />
          </ActionPanel.Section>
          <ActionPanel.Section title="Manage">
            <Action
              title={item.isFavorite ? "Unfavorite" : "Favorite"}
              icon={item.isFavorite ? Icon.StarDisabled : Icon.Star}
              onAction={onToggleFavorite}
            />
            <Action
              title="Remove"
              icon={Icon.Trash}
              style={Action.Style.Destructive}
              onAction={onRemove}
            />
          </ActionPanel.Section>
        </ActionPanel>
      }
    />
  );
}
