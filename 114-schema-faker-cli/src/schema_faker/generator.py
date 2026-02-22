import random
import uuid
from typing import Any, Dict, List

from faker import Faker


class SchemaFaker:
    """
    Generates fake data based on a JSON Schema.
    """

    def __init__(self, locale: str = "en_US") -> None:
        """
        Initialize the SchemaFaker with a specific locale.
        """
        self.fake = Faker(locale)

    def generate(self, schema: Dict[str, Any]) -> Any:
        """
        Generate data according to the provided schema.
        """
        if not schema:
            return None

        # Handle enum constraint directly
        if "enum" in schema:
            return random.choice(schema["enum"])

        schema_type = schema.get("type")

        # Infer type if not explicitly present but properties exist
        if schema_type is None:
            if "properties" in schema:
                schema_type = "object"
            else:
                # Default fallback if no type information
                # In strict schema validation, this might be invalid,
                # but for generation, we'll assume string or try to guess.
                # Here we default to string or look for other hints?
                # Let's check for 'items' -> array
                if "items" in schema:
                    schema_type = "array"

        if schema_type == "object":
            return self._generate_object(schema)
        elif schema_type == "array":
            return self._generate_array(schema)
        elif schema_type == "string":
            return self._generate_string(schema)
        elif schema_type == "integer":
            return self._generate_integer(schema)
        elif schema_type == "number":
            return self._generate_number(schema)
        elif schema_type == "boolean":
            return self.fake.boolean()
        elif schema_type == "null":
            return None

        # Multi-type support (e.g. ["string", "null"])
        if isinstance(schema_type, list):
            chosen_type = random.choice(schema_type)
            # Create a temporary schema with the chosen type to recurse
            temp_schema = schema.copy()
            temp_schema["type"] = chosen_type
            # Remove enum if we are recursing to avoid infinite loop or conflicts?
            # Actually, enum applies to the value, so it was handled above.
            return self.generate(temp_schema)

        return None

    def _generate_object(self, schema: Dict[str, Any]) -> Dict[str, Any]:
        properties = schema.get("properties", {})
        required = set(schema.get("required", []))
        result = {}

        for key, prop_schema in properties.items():
            # For now, we generate all properties defined.
            # In a more advanced version, we could randomly omit optional ones.
            # But let's verify if we should support probability of inclusion?
            # For realistic data, maybe optional fields are sometimes missing.

            # Simple logic: Always include if required. If not required, 80% chance.
            if key in required or random.random() < 0.8:
                result[key] = self.generate(prop_schema)

        return result

    def _generate_array(self, schema: Dict[str, Any]) -> List[Any]:
        items_schema = schema.get("items", {})
        min_items = schema.get("minItems", 1)
        max_items = schema.get("maxItems", 5)

        if max_items < min_items:
            max_items = min_items

        count = random.randint(min_items, max_items)

        return [self.generate(items_schema) for _ in range(count)]

    def _generate_string(self, schema: Dict[str, Any]) -> str:
        fmt = schema.get("format")
        if fmt == "email":
            return self.fake.email()
        elif fmt == "uuid":
            return str(uuid.uuid4())
        elif fmt == "date":
            return str(self.fake.date())
        elif fmt == "date-time":
            return self.fake.iso8601()
        elif fmt == "uri":
            return self.fake.uri()
        elif fmt == "ipv4":
            return self.fake.ipv4()
        elif fmt == "ipv6":
            return self.fake.ipv6()
        elif fmt == "hostname":
            return self.fake.hostname()

        min_len = schema.get("minLength", 5)
        max_len = schema.get("maxLength", 20)

        if max_len < min_len:
            max_len = min_len

        # Faker pystr includes symbols, which might be nice.
        return self.fake.pystr(min_chars=min_len, max_chars=max_len)

    def _generate_integer(self, schema: Dict[str, Any]) -> int:
        minimum = schema.get("minimum")
        maximum = schema.get("maximum")

        # Faker random_int requires explicit bounds or defaults
        # If schema doesn't provide them, we pick reasonable defaults
        min_val = minimum if minimum is not None else 0
        max_val = maximum if maximum is not None else 1000

        if max_val < min_val:
            max_val = min_val

        return random.randint(min_val, max_val)

    def _generate_number(self, schema: Dict[str, Any]) -> float:
        minimum = schema.get("minimum")
        maximum = schema.get("maximum")

        min_val = float(minimum) if minimum is not None else 0.0
        max_val = float(maximum) if maximum is not None else 1000.0

        if max_val < min_val:
            max_val = min_val

        return random.uniform(min_val, max_val)
