"""
OrnaTech — South Indian Bridal Jewellery E-Commerce Backend (Single-File Flask App)
Supports:
  - STORAGE_MODE=local  (Persistent JSON database inside instance/demo_data.json)
  - STORAGE_MODE=aws    (Amazon DynamoDB + Amazon SNS via Boto3 & IAM instance profile)
"""

from __future__ import annotations

import json
import os
import secrets
from datetime import datetime, timedelta, timezone
from decimal import Decimal
from functools import wraps
from pathlib import Path
from typing import Any

from dotenv import load_dotenv
from flask import (
    Flask,
    flash,
    jsonify,
    redirect,
    render_template,
    request,
    session,
    url_for,
)
from werkzeug.security import check_password_hash, generate_password_hash

load_dotenv()

BASE_DIR = Path(__file__).resolve().parent
INSTANCE_DIR = BASE_DIR / "instance"
DATA_FILE = INSTANCE_DIR / "demo_data.json"

STORAGE_MODE = os.getenv("STORAGE_MODE", "local").strip().lower()
AWS_REGION = os.getenv("AWS_REGION", "ap-south-1")
SNS_TOPIC_ARN = os.getenv("SNS_TOPIC_ARN", "").strip()

TABLES = {
    "products": os.getenv("DDB_PRODUCTS_TABLE", "JewelleryProducts"),
    "customers": os.getenv("DDB_CUSTOMERS_TABLE", "Customers"),
    "wishlists": os.getenv("DDB_WISHLISTS_TABLE", "Wishlists"),
    "carts": os.getenv("DDB_CARTS_TABLE", "ShoppingCarts"),
    "orders": os.getenv("DDB_ORDERS_TABLE", "Orders"),
    "coupons": os.getenv("DDB_COUPONS_TABLE", "Coupons"),
    "quiz": os.getenv("DDB_QUIZ_RESULTS_TABLE", "QuizResults"),
    "notifications": os.getenv("DDB_NOTIFICATIONS_TABLE", "Notifications"),
    "contacts": os.getenv("DDB_CONTACTS_TABLE", "ContactMessages"),
}

CATEGORIES = [
    "Temple Jewellery",
    "Bridal Necklace Sets",
    "Haram",
    "Gold Bangles",
    "Jhumkas",
    "Earrings",
    "Mangalsutra",
    "Rings",
    "Maang Tikka",
    "Waist Belts",
    "Antique Jewellery",
]

QUIZ_QUESTIONS = [
    {
        "id": 1,
        "topic": "Temple Jewellery",
        "question": "Which historic temple town in Tamil Nadu is most celebrated as the birthplace of classical South Indian Temple Jewellery?",
        "options": ["Nagercoil", "Udupi", "Mysuru", "Warangal"],
        "correct_index": 0,
        "explanation": "Nagercoil has crafted kemp-set gold temple ornaments for shrines and classical dancers for centuries.",
    },
    {
        "id": 2,
        "topic": "Traditional Bridal Ornaments",
        "question": "What does 'Kasu' traditionally refer to in the iconic South Indian Kasu Mala necklace?",
        "options": ["Freshwater pearls", "Overlapping gold coins", "Carved lotus buds", "Coral beads"],
        "correct_index": 1,
        "explanation": "A Kasu Mala arranges overlapping gold coins bearing Lakshmi motifs, symbolizing prosperity.",
    },
    {
        "id": 3,
        "topic": "Bridal Waist Belts",
        "question": "Which traditional ornament holds the Kanjeevaram silk saree pleats elegantly at the waist?",
        "options": ["Netti Chutti", "Oddiyanam / Vaddanam", "Jimikki", "Mullai Mottu"],
        "correct_index": 1,
        "explanation": "Oddiyanam (Tamil) or Vaddanam (Telugu) anchors bridal silk pleats with embossed temple reliefs.",
    },
    {
        "id": 4,
        "topic": "Gemstone Heritage",
        "question": "What are the deep crimson cabochon stones widely set into antique South Indian temple jewellery called?",
        "options": ["Kemp stones", "Navratna pearls", "Polki diamonds", "Pachai glass"],
        "correct_index": 0,
        "explanation": "Kemp cabochons pair richly with antique matte gold and deep maroon silk sarees.",
    },
    {
        "id": 5,
        "topic": "Craftsmanship",
        "question": "What is 'Nakshi' work in traditional South Indian goldsmithing?",
        "options": ["Reverse enamelling", "Hand-hammered deep relief embossing", "Fine gold mesh", "Silver electroplating"],
        "correct_index": 1,
        "explanation": "Nakshi artisans chisel gold sheets from both sides into three-dimensional deities and peacocks.",
    },
    {
        "id": 6,
        "topic": "Head Ornaments",
        "question": "Which traditional ornament adorns the center parting of a South Indian bride's forehead?",
        "options": ["Netti Chutti / Maang Tikka", "Kasu Haram", "Vanki", "Mattal"],
        "correct_index": 0,
        "explanation": "Netti Chutti rests cleanly at the forehead hairline, often paired with Surya and Chandra accents.",
    },
    {
        "id": 7,
        "topic": "Traditional Names",
        "question": "What is the bell-shaped dangling earring fringed with seed pearls called?",
        "options": ["Thoda", "Jhumka / Jimikki", "Mookuthi", "Olagai"],
        "correct_index": 1,
        "explanation": "Jhumkas (Jimikki) evolved from Chola bronze sanctuary bells softened with pearl drops.",
    },
    {
        "id": 8,
        "topic": "Mangalsutra Traditions",
        "question": "What traditional motif is commonly engraved on South Indian bridal Thaali pendants?",
        "options": ["Simple hexagon", "Temple emblem or lotus motif", "Anchor crest", "Star compass"],
        "correct_index": 1,
        "explanation": "Sacred Thaali pendants feature lineage motifs such as temple silhouettes or lotus buds.",
    },
]

app = Flask(__name__)
app.secret_key = os.getenv("FLASK_SECRET_KEY") or secrets.token_hex(32)
app.config["SESSION_COOKIE_HTTPONLY"] = True
app.config["SESSION_COOKIE_SAMESITE"] = "Lax"

# Lazy AWS clients so local mode runs with zero AWS configuration
_ddb_resource = None
_sns_client = None


def get_ddb():
    global _ddb_resource
    if _ddb_resource is None:
        import boto3
        _ddb_resource = boto3.resource("dynamodb", region_name=AWS_REGION)
    return _ddb_resource


def get_sns():
    global _sns_client
    if _sns_client is None:
        import boto3
        _sns_client = boto3.client("sns", region_name=AWS_REGION)
    return _sns_client


def parse_iso_utc(raw: str) -> datetime:
    cleaned = raw.strip()
    if cleaned.endswith("Z"):
        cleaned = cleaned[:-1] + "+00:00"
    dt = datetime.fromisoformat(cleaned)
    if dt.tzinfo is None:
        dt = dt.replace(tzinfo=timezone.utc)
    return dt.astimezone(timezone.utc)


def now_iso() -> str:
    return datetime.now(timezone.utc).isoformat()


def _to_native(obj: Any) -> Any:
    if isinstance(obj, Decimal):
        return int(obj) if obj % 1 == 0 else float(obj)
    if isinstance(obj, dict):
        return {k: _to_native(v) for k, v in obj.items()}
    if isinstance(obj, list):
        return [_to_native(v) for v in obj]
    return obj


def default_products() -> list[dict[str, Any]]:
    created = "2026-11-15T10:00:00+00:00"
    return [
        {
            "product_id": "OT-101",
            "name": "Nagercoil Kasu Lakshmi Haram",
            "category": "Haram",
            "price": 184500,
            "description": "Long heirloom kasu mala crafted with overlapping coin reliefs framing a sculpted Gajalakshmi pendant and kemp rubies.",
            "heritage_notes": "Inspired by 18th-century Chola temple treasuries with warm antique patina.",
            "craft_origin": "Nagercoil, Tamil Nadu",
            "purity_weight": "22K Antique Gold Finish · 68g approx.",
            "image_url": "/static/images/product_temple_haram.jpg",
            "stock": 5,
            "created_at": created,
        },
        {
            "product_id": "OT-102",
            "name": "Madurai Kemp Bridal Choker Set",
            "category": "Bridal Necklace Sets",
            "price": 142000,
            "description": "Close-fitting bridal choker featuring dancing peacocks, deep crimson kemp cabochons, and pearl tassels.",
            "heritage_notes": "Balanced to frame Kanjeevaram zari borders during muhurtham ceremonies.",
            "craft_origin": "Madurai, Tamil Nadu",
            "purity_weight": "22K Heritage Gold · 52g approx.",
            "image_url": "/static/images/product_bridal_necklace.jpg",
            "stock": 7,
            "created_at": created,
        },
        {
            "product_id": "OT-103",
            "name": "Mayura Gopuram Nakshi Kadas",
            "category": "Gold Bangles",
            "price": 116000,
            "description": "Matched pair of wide screw-clasp bridal kada bangles embossed with peacocks and temple vimana domes.",
            "heritage_notes": "Over 90 hours of hand-chased deep Nakshi embossing per pair.",
            "craft_origin": "Coimbatore, Tamil Nadu",
            "purity_weight": "22K Antique Gold · 44g pair",
            "image_url": "/static/images/product_gold_bangles.jpg",
            "stock": 6,
            "created_at": created,
        },
        {
            "product_id": "OT-104",
            "name": "Thanjavur Lotus Temple Jhumkas",
            "category": "Jhumkas",
            "price": 54800,
            "description": "Classic bell-shaped bridal jhumkas anchored by crimson lotus studs and ivory pearl drops.",
            "heritage_notes": "Hollow-chambered Chola temple bell design offers light ceremonial comfort.",
            "craft_origin": "Thanjavur, Tamil Nadu",
            "purity_weight": "22K Antique Gold · 21g pair",
            "image_url": "/static/images/product_jhumkas.jpg",
            "stock": 10,
            "created_at": created,
        },
        {
            "product_id": "OT-105",
            "name": "Srirangam Gopuram Bridal Oddiyanam",
            "category": "Waist Belts",
            "price": 228000,
            "description": "Articulated temple waist belt (Vaddanam) featuring carved shrine towers, peacocks, and gold bell festoons.",
            "heritage_notes": "Concealed hinged panels drape smoothly over pleated Kanjeevaram sarees.",
            "craft_origin": "Tiruchirappalli, Tamil Nadu",
            "purity_weight": "22K Antique Gold · 86g approx.",
            "image_url": "/static/images/product_waist_belt_oddiyanam.jpg",
            "stock": 3,
            "created_at": created,
        },
        {
            "product_id": "OT-106",
            "name": "Kanchipuram Royal Bridal Suite",
            "category": "Temple Jewellery",
            "price": 365000,
            "description": "Five-piece wedding trousseau uniting layered Lakshmi haram, choker, jhumkas, and netti chutti.",
            "heritage_notes": "Curated so every motif shares identical antique temple patina.",
            "craft_origin": "Kanchipuram, Tamil Nadu",
            "purity_weight": "22K Antique Gold · 138g complete set",
            "image_url": "/static/images/hero_bridal_temple_set.jpg",
            "stock": 2,
            "created_at": created,
        },
    ]


def load_local_db() -> dict[str, list[dict[str, Any]]]:
    INSTANCE_DIR.mkdir(parents=True, exist_ok=True)
    if not DATA_FILE.exists():
        fresh = {
            "JewelleryProducts": default_products(),
            "Customers": [],
            "Wishlists": [],
            "ShoppingCarts": [],
            "Orders": [],
            "Coupons": [],
            "QuizResults": [],
            "Notifications": [],
            "ContactMessages": [],
        }
        save_local_db(fresh)
        return fresh
    data = json.loads(DATA_FILE.read_text(encoding="utf-8"))
    if not data.get("JewelleryProducts"):
        data["JewelleryProducts"] = default_products()
    for key in [
        "Customers",
        "Wishlists",
        "ShoppingCarts",
        "Orders",
        "Coupons",
        "QuizResults",
        "Notifications",
        "ContactMessages",
    ]:
        data.setdefault(key, [])
    return data


def save_local_db(data: dict[str, list[dict[str, Any]]]) -> None:
    INSTANCE_DIR.mkdir(parents=True, exist_ok=True)
    tmp = DATA_FILE.with_suffix(".tmp")
    tmp.write_text(json.dumps(data, indent=2), encoding="utf-8")
    tmp.replace(DATA_FILE)


# ---------------- Repository Helpers (local vs AWS DynamoDB) ----------------

def list_products(search: str = "", category: str = "") -> list[dict[str, Any]]:
    if STORAGE_MODE == "aws":
        items = _to_native(get_ddb().Table(TABLES["products"]).scan().get("Items", []))
    else:
        items = list(load_local_db()["JewelleryProducts"])
    if category and category != "All":
        items = [p for p in items if p.get("category", "").lower() == category.lower()]
    if search:
        q = search.lower()
        items = [
            p
            for p in items
            if q in p.get("name", "").lower()
            or q in p.get("category", "").lower()
            or q in p.get("description", "").lower()
        ]
    return items


def get_product(product_id: str) -> dict[str, Any] | None:
    if STORAGE_MODE == "aws":
        resp = get_ddb().Table(TABLES["products"]).get_item(Key={"product_id": product_id})
        item = resp.get("Item")
        return _to_native(item) if item else None
    return next((p for p in load_local_db()["JewelleryProducts"] if p["product_id"] == product_id), None)


def find_customer_by_email(email: str) -> dict[str, Any] | None:
    email_norm = email.strip().lower()
    if STORAGE_MODE == "aws":
        from boto3.dynamodb.conditions import Attr
        resp = get_ddb().Table(TABLES["customers"]).scan(FilterExpression=Attr("email").eq(email_norm))
        items = resp.get("Items", [])
        return _to_native(items[0]) if items else None
    return next((c for c in load_local_db()["Customers"] if c["email"] == email_norm), None)


def get_customer(customer_id: str) -> dict[str, Any] | None:
    if STORAGE_MODE == "aws":
        resp = get_ddb().Table(TABLES["customers"]).get_item(Key={"customer_id": customer_id})
        item = resp.get("Item")
        return _to_native(item) if item else None
    return next((c for c in load_local_db()["Customers"] if c["customer_id"] == customer_id), None)


def create_customer(customer: dict[str, Any]) -> None:
    if STORAGE_MODE == "aws":
        get_ddb().Table(TABLES["customers"]).put_item(Item=customer)
    else:
        db = load_local_db()
        db["Customers"].append(customer)
        save_local_db(db)


def get_wishlist(customer_id: str) -> list[dict[str, Any]]:
    if STORAGE_MODE == "aws":
        from boto3.dynamodb.conditions import Key
        rows = _to_native(
            get_ddb()
            .Table(TABLES["wishlists"])
            .query(KeyConditionExpression=Key("customer_id").eq(customer_id))
            .get("Items", [])
        )
    else:
        rows = [w for w in load_local_db()["Wishlists"] if w["customer_id"] == customer_id]
    enriched = []
    for row in rows:
        prod = get_product(row["product_id"])
        if prod:
            enriched.append({**row, "product": prod})
    return enriched


def get_cart(customer_id: str) -> tuple[list[dict[str, Any]], int]:
    if STORAGE_MODE == "aws":
        from boto3.dynamodb.conditions import Key
        rows = _to_native(
            get_ddb()
            .Table(TABLES["carts"])
            .query(KeyConditionExpression=Key("customer_id").eq(customer_id))
            .get("Items", [])
        )
    else:
        rows = [c for c in load_local_db()["ShoppingCarts"] if c["customer_id"] == customer_id]
    enriched = []
    subtotal = 0
    for row in rows:
        prod = get_product(row["product_id"])
        if prod:
            line = int(prod["price"]) * int(row["quantity"])
            subtotal += line
            enriched.append({**row, "product": prod, "line_total": line})
    return enriched, subtotal


def publish_notification(event_type: str, recipient: str, subject: str, message: str, customer_id: str | None = None) -> dict[str, Any]:
    channel = "Local SNS Simulation"
    if STORAGE_MODE == "aws" and SNS_TOPIC_ARN:
        from botocore.exceptions import BotoCoreError, ClientError
        try:
            get_sns().publish(TopicArn=SNS_TOPIC_ARN, Subject=subject[:100], Message=message)
            channel = "Amazon SNS"
        except (BotoCoreError, ClientError) as exc:
            app.logger.warning("SNS publish failed (%s); logging locally.", exc)

    record = {
        "notification_id": f"NTF-{secrets.token_hex(4).upper()}",
        "customer_id": customer_id,
        "event_type": event_type,
        "recipient": recipient,
        "subject": subject,
        "message": message,
        "channel": channel,
        "created_at": now_iso(),
    }
    if STORAGE_MODE == "aws":
        get_ddb().Table(TABLES["notifications"]).put_item(Item=record)
    else:
        db = load_local_db()
        db["Notifications"].insert(0, record)
        save_local_db(db)
    return record


def validate_coupon(code: str, customer_id: str, subtotal: int) -> tuple[bool, dict[str, Any] | str, int]:
    norm = code.strip().upper()
    if STORAGE_MODE == "aws":
        resp = get_ddb().Table(TABLES["coupons"]).get_item(Key={"coupon_code": norm})
        coupon = _to_native(resp.get("Item")) if resp.get("Item") else None
    else:
        coupon = next((c for c in load_local_db()["Coupons"] if c["coupon_code"] == norm), None)
    if not coupon:
        return False, "Coupon code not found.", 0
    if coupon["customer_id"] != customer_id:
        return False, "This coupon belongs to a different account.", 0
    if coupon.get("is_used"):
        return False, "This coupon has already been redeemed.", 0
    if parse_iso_utc(coupon["expiry_date"]) < datetime.now(timezone.utc):
        return False, "This coupon has expired.", 0
    discount = round(subtotal * int(coupon["discount_percentage"]) / 100)
    return True, coupon, discount


def current_customer() -> dict[str, Any] | None:
    cid = session.get("customer_id")
    return get_customer(cid) if cid else None


def login_required(fn):
    @wraps(fn)
    def wrapper(*args, **kwargs):
        if not session.get("customer_id"):
            if request.path.startswith("/api/"):
                return jsonify({"error": "Authentication required."}), 401
            flash("Please sign in to continue.", "error")
            return redirect(url_for("login_page"))
        return fn(*args, **kwargs)
    return wrapper


@app.context_processor
def inject_globals():
    cust = current_customer()
    cart_count = 0
    wishlist_count = 0
    if cust:
        cart_items, _ = get_cart(cust["customer_id"])
        cart_count = sum(int(i["quantity"]) for i in cart_items)
        wishlist_count = len(get_wishlist(cust["customer_id"]))
    return {
        "active_customer": cust,
        "categories": CATEGORIES,
        "storage_mode": STORAGE_MODE,
        "cart_count": cart_count,
        "wishlist_count": wishlist_count,
    }


# ---------------- HTML Page Routes ----------------

@app.route("/")
def home_page():
    products = list_products()[:6]
    return render_template("index.html", products=products)


@app.route("/explore")
def explore_page():
    search = request.args.get("search", "").strip()
    category = request.args.get("category", "All").strip()
    products = list_products(search=search, category=category)
    return render_template("explore.html", products=products, search=search, selected_category=category)


@app.route("/product/<product_id>")
def product_details_page(product_id: str):
    product = get_product(product_id)
    if not product:
        flash("Jewellery piece not found.", "error")
        return redirect(url_for("explore_page"))
    return render_template("product_details.html", product=product)


@app.route("/wishlist")
@login_required
def wishlist_page():
    items = get_wishlist(session["customer_id"])
    return render_template("wishlist.html", items=items)


@app.route("/cart")
@login_required
def cart_page():
    items, subtotal = get_cart(session["customer_id"])
    return render_template("cart.html", items=items, subtotal=subtotal)


@app.route("/login", methods=["GET", "POST"])
def login_page():
    if request.method == "POST":
        email = request.form.get("email", "").strip().lower()
        password = request.form.get("password", "")
        customer = find_customer_by_email(email)
        if not customer or not check_password_hash(customer["password_hash"], password):
            flash("Invalid email or password.", "error")
            return render_template("login.html"), 401
        session["customer_id"] = customer["customer_id"]
        flash(f"Welcome back, {customer['name']}.", "success")
        return redirect(url_for("home_page"))
    return render_template("login.html")


@app.route("/register", methods=["GET", "POST"])
def register_page():
    if request.method == "POST":
        name = request.form.get("name", "").strip()
        email = request.form.get("email", "").strip().lower()
        phone = request.form.get("phone", "").strip()
        address = request.form.get("address", "").strip()
        password = request.form.get("password", "")
        if len(name) < 2 or "@" not in email or len(password) < 6 or len(address) < 5:
            flash("Please fill all required fields accurately (password min 6 chars).", "error")
            return render_template("register.html"), 400
        if find_customer_by_email(email):
            flash("An account with this email already exists.", "error")
            return render_template("register.html"), 409
        customer = {
            "customer_id": f"CUST-{secrets.token_hex(4).upper()}",
            "name": name,
            "email": email,
            "password_hash": generate_password_hash(password),
            "phone": phone,
            "address": address,
            "created_at": now_iso(),
        }
        create_customer(customer)
        publish_notification(
            "CUSTOMER_REGISTRATION",
            email,
            "Welcome to OrnaTech",
            f"Dear {name}, your account {customer['customer_id']} has been created.",
            customer["customer_id"],
        )
        session["customer_id"] = customer["customer_id"]
        flash("Account created successfully!", "success")
        return redirect(url_for("home_page"))
    return render_template("register.html")


@app.route("/logout", methods=["POST"])
def logout():
    session.clear()
    flash("You have been signed out.", "success")
    return redirect(url_for("home_page"))


@app.route("/quiz")
def quiz_page():
    public_questions = [
        {"id": q["id"], "topic": q["topic"], "question": q["question"], "options": q["options"]}
        for q in QUIZ_QUESTIONS
    ]
    return render_template("quiz.html", questions=public_questions)


@app.route("/checkout", methods=["GET", "POST"])
@login_required
def checkout_page():
    items, subtotal = get_cart(session["customer_id"])
    cust = current_customer()
    if request.method == "POST":
        if not items:
            flash("Your bag is empty.", "error")
            return redirect(url_for("explore_page"))
        code = request.form.get("coupon_code", "").strip()
        discount = 0
        coupon_obj = None
        if code:
            ok, result, disc = validate_coupon(code, cust["customer_id"], subtotal)
            if not ok:
                flash(str(result), "error")
                return render_template("checkout.html", items=items, subtotal=subtotal), 400
            coupon_obj = result
            discount = disc
        order_id = f"ORD-{secrets.token_hex(4).upper()}"
        total = max(0, subtotal - discount)
        order = {
            "order_id": order_id,
            "customer_id": cust["customer_id"],
            "customer_name": request.form.get("name", cust["name"]).strip(),
            "customer_phone": request.form.get("phone", cust["phone"]).strip(),
            "delivery_address": request.form.get("address", cust["address"]).strip(),
            "products": [
                {
                    "product_id": i["product_id"],
                    "name": i["product"]["name"],
                    "quantity": int(i["quantity"]),
                    "unit_price": int(i["product"]["price"]),
                    "line_total": int(i["line_total"]),
                }
                for i in items
            ],
            "subtotal": subtotal,
            "discount": discount,
            "total_amount": total,
            "coupon_code": coupon_obj["coupon_code"] if coupon_obj else None,
            "order_status": "Confirmed (Demo Order)",
            "created_at": now_iso(),
        }
        if STORAGE_MODE == "aws":
            ddb = get_ddb()
            if coupon_obj:
                ddb.Table(TABLES["coupons"]).update_item(
                    Key={"coupon_code": coupon_obj["coupon_code"]},
                    UpdateExpression="SET is_used = :u, used_order_id = :o",
                    ConditionExpression="is_used = :f",
                    ExpressionAttributeValues={":u": True, ":o": order_id, ":f": False},
                )
            ddb.Table(TABLES["orders"]).put_item(Item=order)
            for item in items:
                ddb.Table(TABLES["carts"]).delete_item(
                    Key={"customer_id": cust["customer_id"], "product_id": item["product_id"]}
                )
        else:
            db = load_local_db()
            for item in items:
                for prod in db["JewelleryProducts"]:
                    if prod["product_id"] == item["product_id"]:
                        prod["stock"] = max(0, int(prod["stock"]) - int(item["quantity"]))
            if coupon_obj:
                for c in db["Coupons"]:
                    if c["coupon_code"] == coupon_obj["coupon_code"]:
                        c["is_used"] = True
                        c["used_order_id"] = order_id
            db["Orders"].insert(0, order)
            db["ShoppingCarts"] = [c for c in db["ShoppingCarts"] if c["customer_id"] != cust["customer_id"]]
            save_local_db(db)
        publish_notification(
            "ORDER_CONFIRMATION",
            cust["email"],
            f"Order {order_id} Confirmed",
            f"Your demo order {order_id} totalling Rs. {total:,} has been confirmed.",
            cust["customer_id"],
        )
        flash(f"Demo order {order_id} confirmed!", "success")
        return redirect(url_for("orders_page"))
    return render_template("checkout.html", items=items, subtotal=subtotal)


@app.route("/orders")
@login_required
def orders_page():
    cid = session["customer_id"]
    if STORAGE_MODE == "aws":
        from boto3.dynamodb.conditions import Attr
        orders = _to_native(get_ddb().Table(TABLES["orders"]).scan(FilterExpression=Attr("customer_id").eq(cid)).get("Items", []))
    else:
        orders = [o for o in load_local_db()["Orders"] if o["customer_id"] == cid]
    return render_template("orders.html", orders=orders)


@app.route("/contact", methods=["GET", "POST"])
def contact_page():
    if request.method == "POST":
        name = request.form.get("name", "").strip()
        email = request.form.get("email", "").strip()
        message = request.form.get("message", "").strip()
        if len(name) < 2 or "@" not in email or len(message) < 10:
            flash("Please provide valid contact details and message.", "error")
            return render_template("contact.html"), 400
        record = {
            "message_id": f"MSG-{secrets.token_hex(4).upper()}",
            "name": name,
            "email": email,
            "message": message,
            "created_at": now_iso(),
        }
        if STORAGE_MODE == "aws":
            get_ddb().Table(TABLES["contacts"]).put_item(Item=record)
        else:
            db = load_local_db()
            db["ContactMessages"].insert(0, record)
            save_local_db(db)
        publish_notification("CONTACT_INQUIRY", "store@ornatech.demo", f"Inquiry from {name}", message, session.get("customer_id"))
        flash("Thank you! Your message has been submitted.", "success")
        return redirect(url_for("contact_page"))
    return render_template("contact.html")


# ---------------- REST API Endpoints ----------------

@app.route("/api/products")
def api_products():
    return jsonify({"products": list_products(request.args.get("search", ""), request.args.get("category", ""))})


@app.route("/api/wishlist", methods=["POST"])
@login_required
def api_wishlist_add():
    pid = (request.get_json(silent=True) or {}).get("product_id", "")
    if not get_product(pid):
        return jsonify({"error": "Product not found."}), 404
    entry = {"customer_id": session["customer_id"], "product_id": pid, "added_at": now_iso()}
    if STORAGE_MODE == "aws":
        get_ddb().Table(TABLES["wishlists"]).put_item(Item=entry)
    else:
        db = load_local_db()
        if not any(w["customer_id"] == entry["customer_id"] and w["product_id"] == pid for w in db["Wishlists"]):
            db["Wishlists"].append(entry)
            save_local_db(db)
    return jsonify({"items": get_wishlist(session["customer_id"])}), 201


@app.route("/api/wishlist/<product_id>", methods=["DELETE"])
@login_required
def api_wishlist_remove(product_id: str):
    cid = session["customer_id"]
    if STORAGE_MODE == "aws":
        get_ddb().Table(TABLES["wishlists"]).delete_item(Key={"customer_id": cid, "product_id": product_id})
    else:
        db = load_local_db()
        db["Wishlists"] = [w for w in db["Wishlists"] if not (w["customer_id"] == cid and w["product_id"] == product_id)]
        save_local_db(db)
    return jsonify({"ok": True})


@app.route("/api/cart", methods=["POST"])
@login_required
def api_cart_add():
    body = request.get_json(silent=True) or {}
    pid = str(body.get("product_id", "")).strip()
    try:
        qty = int(body.get("quantity", 1))
    except (TypeError, ValueError):
        return jsonify({"error": "Quantity must be a valid integer."}), 400
    prod = get_product(pid)
    if not prod or qty < 1 or qty > int(prod["stock"]):
        return jsonify({"error": "Invalid product or quantity."}), 400
    cid = session["customer_id"]
    if STORAGE_MODE == "aws":
        get_ddb().Table(TABLES["carts"]).put_item(Item={"customer_id": cid, "product_id": pid, "quantity": qty, "added_at": now_iso()})
    else:
        db = load_local_db()
        existing = next((c for c in db["ShoppingCarts"] if c["customer_id"] == cid and c["product_id"] == pid), None)
        if existing:
            existing["quantity"] = min(int(prod["stock"]), int(existing["quantity"]) + qty)
        else:
            db["ShoppingCarts"].append({"customer_id": cid, "product_id": pid, "quantity": qty, "added_at": now_iso()})
        save_local_db(db)
    items, subtotal = get_cart(cid)
    return jsonify({"items": items, "subtotal": subtotal}), 201


@app.route("/api/cart/<product_id>", methods=["DELETE"])
@login_required
def api_cart_remove(product_id: str):
    cid = session["customer_id"]
    if STORAGE_MODE == "aws":
        get_ddb().Table(TABLES["carts"]).delete_item(Key={"customer_id": cid, "product_id": product_id})
    else:
        db = load_local_db()
        db["ShoppingCarts"] = [c for c in db["ShoppingCarts"] if not (c["customer_id"] == cid and c["product_id"] == product_id)]
        save_local_db(db)
    items, subtotal = get_cart(cid)
    return jsonify({"items": items, "subtotal": subtotal})


@app.route("/api/quiz/submit", methods=["POST"])
@login_required
def api_quiz_submit():
    answers = (request.get_json(silent=True) or {}).get("answers", {})
    if not isinstance(answers, dict):
        return jsonify({"error": "Invalid quiz answers payload."}), 400
    score = 0
    for q in QUIZ_QUESTIONS:
        key = str(q["id"])
        if key in answers:
            try:
                if int(answers[key]) == q["correct_index"]:
                    score += 1
            except (TypeError, ValueError):
                continue
    pct = 20 if score == 8 else 15 if score >= 6 else 10 if score >= 4 else 5 if score >= 1 else 0
    coupon = None
    if pct > 0:
        coupon = {
            "coupon_code": f"ORNA{pct}-{secrets.token_hex(3).upper()}",
            "customer_id": session["customer_id"],
            "discount_percentage": pct,
            "expiry_date": (datetime.now(timezone.utc) + timedelta(days=30)).isoformat(),
            "is_used": False,
            "created_at": now_iso(),
        }
    result = {
        "result_id": f"QZ-{secrets.token_hex(4).upper()}",
        "customer_id": session["customer_id"],
        "score": score,
        "total_questions": len(QUIZ_QUESTIONS),
        "coupon_earned": coupon["coupon_code"] if coupon else None,
        "created_at": now_iso(),
    }
    if STORAGE_MODE == "aws":
        if coupon:
            get_ddb().Table(TABLES["coupons"]).put_item(Item=coupon)
        get_ddb().Table(TABLES["quiz"]).put_item(Item=result)
    else:
        db = load_local_db()
        if coupon:
            db["Coupons"].insert(0, coupon)
        db["QuizResults"].insert(0, result)
        save_local_db(db)
    return jsonify({"result": result, "coupon": coupon}), 201


@app.route("/api/coupons/validate", methods=["POST"])
@login_required
def api_coupon_validate():
    code = (request.get_json(silent=True) or {}).get("coupon_code", "")
    _, subtotal = get_cart(session["customer_id"])
    ok, payload, discount = validate_coupon(code, session["customer_id"], subtotal)
    if not ok:
        return jsonify({"valid": False, "error": payload}), 400
    return jsonify({"valid": True, "coupon": payload, "discount": discount, "total_amount": max(0, subtotal - discount)})


if __name__ == "__main__":
    if STORAGE_MODE == "local":
        load_local_db()
    app.run(host="127.0.0.1", port=int(os.getenv("PORT", "5000")), debug=False)
