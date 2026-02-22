import pandas as pd
from faker import Faker

from src.config import AnonymizerConfig
from src.utils import hash_value, mask_email


class Anonymizer:
    def __init__(self, config: AnonymizerConfig):
        self.config = config
        self.faker = Faker()
        self.faker.seed_instance(config.seed)

    def anonymize(self, df: pd.DataFrame) -> pd.DataFrame:
        """
        Applies anonymization rules to the DataFrame.
        Returns a new DataFrame with anonymized data.
        """
        # Create a copy to avoid modifying the original dataframe
        df_out = df.copy()

        for rule in self.config.rules:
            if rule.column not in df_out.columns:
                # If the column is missing, we skip it.
                # In a real app, we might want to log a warning.
                continue

            if rule.action == "drop":
                df_out.drop(columns=[rule.column], inplace=True)
                continue

            # For other actions, we transform the column
            if rule.action == "mask_email":
                df_out[rule.column] = df_out[rule.column].apply(mask_email)

            elif rule.action == "hash":
                df_out[rule.column] = df_out[rule.column].apply(hash_value)

            elif rule.action == "fake_phone":
                # We use a lambda to generate a new fake value for each row
                df_out[rule.column] = df_out[rule.column].apply(
                    lambda _: self.faker.phone_number()
                )

            elif rule.action == "fake_name":
                df_out[rule.column] = df_out[rule.column].apply(
                    lambda _: self.faker.name()
                )

            elif rule.action == "replace":
                df_out[rule.column] = rule.value

        return df_out
