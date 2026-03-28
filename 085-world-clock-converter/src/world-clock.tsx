import { List, ActionPanel, Action, Icon, LocalStorage, showToast, Toast, Form, useNavigation } from "@raycast/api";
import { useEffect, useState } from "react";
import { formatTime, getOffset } from "./utils/time";

interface City {
    name: string;
    timezone: string;
}

const DEFAULT_CITIES: City[] = [
    { name: "Tokyo", timezone: "Asia/Tokyo" },
    { name: "New York", timezone: "America/New_York" },
    { name: "London", timezone: "Europe/London" },
    { name: "San Francisco", timezone: "America/Los_Angeles" },
];

export default function Command() {
    const [cities, setCities] = useState<City[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [searchText, setSearchText] = useState("");
    const [now, setNow] = useState(new Date());

    useEffect(() => {
        async function loadCities() {
            const stored = await LocalStorage.getItem<string>("cities");
            if (stored) {
                try {
                    setCities(JSON.parse(stored));
                } catch {
                    setCities(DEFAULT_CITIES);
                }
            } else {
                setCities(DEFAULT_CITIES);
                await LocalStorage.setItem("cities", JSON.stringify(DEFAULT_CITIES));
            }
            setIsLoading(false);
        }
        loadCities();
    }, []);

    useEffect(() => {
        const interval = setInterval(() => setNow(new Date()), 1000);
        return () => clearInterval(interval);
    }, []);

    const handleDelete = async (cityToDelete: City) => {
        const newCities = cities.filter(c => c !== cityToDelete);
        setCities(newCities);
        await LocalStorage.setItem("cities", JSON.stringify(newCities));
        await showToast(Toast.Style.Success, "City removed");
    };

    const handleAdd = async (city: City) => {
        const newCities = [...cities, city];
        setCities(newCities);
        await LocalStorage.setItem("cities", JSON.stringify(newCities));
        await showToast(Toast.Style.Success, "City added");
    };

    const filtered = cities.filter(c =>
        c.name.toLowerCase().includes(searchText.toLowerCase()) ||
        c.timezone.toLowerCase().includes(searchText.toLowerCase())
    );

    return (
        <List isLoading={isLoading} onSearchTextChange={setSearchText} searchBarPlaceholder="Search cities...">
            <List.Section title="World Clock">
                {filtered.map((city) => {
                    let timeStr = "--:--";
                    let dateStr = "---";
                    let offset = "";
                    try {
                        timeStr = formatTime(now, city.timezone, "HH:mm:ss");
                        dateStr = formatTime(now, city.timezone, "EEE, MMM d");
                        offset = getOffset(city.timezone);
                    } catch (e) {
                        console.error(e);
                    }

                    return (
                        <List.Item
                            key={`${city.name}-${city.timezone}`}
                            title={city.name}
                            subtitle={`UTC${offset}`}
                            accessories={[{ text: dateStr }, { text: timeStr }]}
                            actions={
                                <ActionPanel>
                                    <Action.CopyToClipboard content={timeStr} title="Copy Time" />
                                    <Action.Push
                                        title="Add City"
                                        icon={Icon.Plus}
                                        target={<AddCityForm onAdd={handleAdd} />}
                                    />
                                    <Action
                                        title="Remove City"
                                        style={Action.Style.Destructive}
                                        icon={Icon.Trash}
                                        onAction={() => handleDelete(city)}
                                    />
                                </ActionPanel>
                            }
                        />
                    );
                })}
            </List.Section>
             <List.Section title="Management">
                <List.Item
                    title="Add New City"
                    icon={Icon.Plus}
                    actions={
                        <ActionPanel>
                             <Action.Push
                                title="Add City"
                                target={<AddCityForm onAdd={handleAdd} />}
                             />
                        </ActionPanel>
                    }
                />
            </List.Section>
        </List>
    );
}

function AddCityForm({ onAdd }: { onAdd: (city: City) => void }) {
    const { pop } = useNavigation();

    let timezones: string[] = [];
    try {
        timezones = Intl.supportedValuesOf('timeZone') as string[];
    } catch {
        // Fallback for environments without Intl.supportedValuesOf
        timezones = [
            "UTC",
            "Asia/Tokyo",
            "America/New_York",
            "Europe/London",
            "America/Los_Angeles",
            "Europe/Paris",
            "Asia/Shanghai",
            "Australia/Sydney"
        ];
    }

    return (
        <Form
            actions={
                <ActionPanel>
                    <Action.SubmitForm
                        title="Add City"
                        onSubmit={(values) => {
                            if (values.name && values.timezone) {
                                onAdd({ name: values.name, timezone: values.timezone });
                                pop();
                            } else {
                                showToast(Toast.Style.Failure, "Name and Timezone required");
                            }
                        }}
                    />
                </ActionPanel>
            }
        >
            <Form.TextField id="name" title="City Name" placeholder="e.g. Paris" />
            <Form.Dropdown id="timezone" title="Timezone">
                {timezones.map(tz => <Form.Dropdown.Item key={tz} value={tz} title={tz} />)}
            </Form.Dropdown>
        </Form>
    );
}
