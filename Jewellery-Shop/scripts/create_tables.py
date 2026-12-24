"""Create OrnaTech DynamoDB tables using the default AWS credential chain (IAM role / profile)."""

import os
import boto3
from botocore.exceptions import ClientError
from dotenv import load_dotenv

load_dotenv()

REGION = os.getenv("AWS_REGION", "ap-south-1")
dynamodb = boto3.client("dynamodb", region_name=REGION)

TABLES = [
    {
        "TableName": os.getenv("DDB_PRODUCTS_TABLE", "JewelleryProducts"),
        "KeySchema": [{"AttributeName": "product_id", "KeyType": "HASH"}],
        "AttributeDefinitions": [{"AttributeName": "product_id", "AttributeType": "S"}],
    },
    {
        "TableName": os.getenv("DDB_CUSTOMERS_TABLE", "Customers"),
        "KeySchema": [{"AttributeName": "customer_id", "KeyType": "HASH"}],
        "AttributeDefinitions": [{"AttributeName": "customer_id", "AttributeType": "S"}],
    },
    {
        "TableName": os.getenv("DDB_WISHLISTS_TABLE", "Wishlists"),
        "KeySchema": [
            {"AttributeName": "customer_id", "KeyType": "HASH"},
            {"AttributeName": "product_id", "KeyType": "RANGE"},
        ],
        "AttributeDefinitions": [
            {"AttributeName": "customer_id", "AttributeType": "S"},
            {"AttributeName": "product_id", "AttributeType": "S"},
        ],
    },
    {
        "TableName": os.getenv("DDB_CARTS_TABLE", "ShoppingCarts"),
        "KeySchema": [
            {"AttributeName": "customer_id", "KeyType": "HASH"},
            {"AttributeName": "product_id", "KeyType": "RANGE"},
        ],
        "AttributeDefinitions": [
            {"AttributeName": "customer_id", "AttributeType": "S"},
            {"AttributeName": "product_id", "AttributeType": "S"},
        ],
    },
    {
        "TableName": os.getenv("DDB_ORDERS_TABLE", "Orders"),
        "KeySchema": [{"AttributeName": "order_id", "KeyType": "HASH"}],
        "AttributeDefinitions": [{"AttributeName": "order_id", "AttributeType": "S"}],
    },
    {
        "TableName": os.getenv("DDB_COUPONS_TABLE", "Coupons"),
        "KeySchema": [{"AttributeName": "coupon_code", "KeyType": "HASH"}],
        "AttributeDefinitions": [{"AttributeName": "coupon_code", "AttributeType": "S"}],
    },
    {
        "TableName": os.getenv("DDB_QUIZ_RESULTS_TABLE", "QuizResults"),
        "KeySchema": [{"AttributeName": "result_id", "KeyType": "HASH"}],
        "AttributeDefinitions": [{"AttributeName": "result_id", "AttributeType": "S"}],
    },
    {
        "TableName": os.getenv("DDB_NOTIFICATIONS_TABLE", "Notifications"),
        "KeySchema": [{"AttributeName": "notification_id", "KeyType": "HASH"}],
        "AttributeDefinitions": [{"AttributeName": "notification_id", "AttributeType": "S"}],
    },
    {
        "TableName": os.getenv("DDB_CONTACTS_TABLE", "ContactMessages"),
        "KeySchema": [{"AttributeName": "message_id", "KeyType": "HASH"}],
        "AttributeDefinitions": [{"AttributeName": "message_id", "AttributeType": "S"}],
    },
]


def ensure_tables() -> None:
    for spec in TABLES:
        name = spec["TableName"]
        try:
            dynamodb.create_table(
                TableName=name,
                KeySchema=spec["KeySchema"],
                AttributeDefinitions=spec["AttributeDefinitions"],
                BillingMode="PAY_PER_REQUEST",
            )
            print(f"Creating table: {name}")
            waiter = dynamodb.get_waiter("table_exists")
            waiter.wait(TableName=name)
            print(f"Ready: {name}")
        except ClientError as exc:
            code = exc.response.get("Error", {}).get("Code")
            if code == "ResourceInUseException":
                print(f"Already exists: {name}")
            else:
                raise


if __name__ == "__main__":
    ensure_tables()
