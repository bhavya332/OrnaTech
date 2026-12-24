"""Seed JewelleryProducts in Amazon DynamoDB from instance/demo_data.json."""

import json
import os
from decimal import Decimal
from pathlib import Path

import boto3
from dotenv import load_dotenv

load_dotenv()

REGION = os.getenv("AWS_REGION", "ap-south-1")
PRODUCTS_TABLE = os.getenv("DDB_PRODUCTS_TABLE", "JewelleryProducts")
DATA_PATH = Path(__file__).resolve().parent.parent / "instance" / "demo_data.json"


def convert_numbers(obj):
    if isinstance(obj, float):
        return Decimal(str(obj))
    if isinstance(obj, dict):
        return {k: convert_numbers(v) for k, v in obj.items()}
    if isinstance(obj, list):
        return [convert_numbers(v) for v in obj]
    return obj


def seed_products() -> None:
    if not DATA_PATH.exists():
        raise FileNotFoundError(f"Seed file not found: {DATA_PATH}")
    payload = json.loads(DATA_PATH.read_text(encoding="utf-8"))
    products = payload.get("JewelleryProducts", [])
    table = boto3.resource("dynamodb", region_name=REGION).Table(PRODUCTS_TABLE)

    for product in products:
        table.put_item(Item=convert_numbers(product))
        print(f"Seeded {product['product_id']} — {product['name']}")
    print(f"Completed seeding {len(products)} products into {PRODUCTS_TABLE}.")


if __name__ == "__main__":
    seed_products()
