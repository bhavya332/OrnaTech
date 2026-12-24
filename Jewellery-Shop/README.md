# OrnaTech — South Indian Bridal Jewellery E-Commerce (AWS + Flask)

## 1. Project Overview
OrnaTech is a full-stack South Indian bridal jewellery storefront featuring temple jewellery, kasu harams, kemp chokers, nakshi bangles, jhumkas, and ceremonial oddiyanams. It ships in **two modes** controlled by `STORAGE_MODE`:
- `STORAGE_MODE=local`: Persistent local JSON storage inside `instance/demo_data.json` with simulated SNS notifications.
- `STORAGE_MODE=aws`: Production mode powered by **Amazon DynamoDB**, **Amazon SNS**, **AWS IAM Roles (EC2 Instance Profile)**, and **Amazon EC2**.

## 2. Folder Structure
```
Jewellery-Shop/
├── app.py                   # Single-file Flask backend (local + AWS modes)
├── requirements.txt
├── .env.example
├── .gitignore
├── README.md
├── templates/               # All 12 Jinja2 HTML templates
├── static/
│   ├── css/style.css
│   └── js/script.js
├── instance/
│   └── demo_data.json       # Auto-created persistent local demo database
└── scripts/
    ├── create_tables.py     # Creates DynamoDB tables
    ├── seed_data.py         # Seeds JewelleryProducts into DynamoDB
    └── iam_policy.json      # Least-privilege IAM policy for EC2 role
```

## 3. DynamoDB Table Design
| Table | Partition Key | Sort Key | Purpose |
| :--- | :--- | :--- | :--- |
| `JewelleryProducts` | `product_id` (S) | — | Product catalog, price, origin, stock |
| `Customers` | `customer_id` (S) | — | Customer profiles & salted password hashes |
| `Wishlists` | `customer_id` (S) | `product_id` (S) | Saved favourite ornaments |
| `ShoppingCarts` | `customer_id` (S) | `product_id` (S) | Active bag items & quantities |
| `Orders` | `order_id` (S) | — | Confirmed demo orders & line items |
| `Coupons` | `coupon_code` (S) | — | Quiz coupons with single-use conditional lock |
| `QuizResults` | `result_id` (S) | — | Heritage quiz attempt scores |
| `Notifications` | `notification_id` (S) | — | Simulated / published SNS notification log |
| `ContactMessages` | `message_id` (S) | — | Customer showroom inquiries |

## 4. Local Setup & Running
```bash
cd Jewellery-Shop
python3 -m venv .venv
source .venv/bin/activate      # On Windows: .venv\Scripts\activate
pip install -r requirements.txt
cp .env.example .env
python app.py
```
Open `http://127.0.0.1:5000` in your browser.

## 5. AWS Setup (DynamoDB, IAM, SNS & EC2)
1. **Create IAM Role**: Attach `scripts/iam_policy.json` (replace `ACCOUNT_ID` and region) to an EC2 IAM role. Never hardcode `AWS_ACCESS_KEY_ID` or `AWS_SECRET_ACCESS_KEY`.
2. **Launch EC2 Instance**: Amazon Linux 2023 or Ubuntu 24.04 (`t2.micro`/`t3.micro`), attach the IAM instance profile, and allow inbound TCP port `80` (or `5000` for testing) in the Security Group.
3. **Create SNS Topic**: Create `ornatech-notifications` in Amazon SNS, add an email subscription, confirm it, and copy the topic ARN into `.env` (`SNS_TOPIC_ARN=...`).
4. **Provision & Seed DynamoDB**:
   ```bash
   python scripts/create_tables.py
   python scripts/seed_data.py
   ```
5. **Run with Gunicorn on EC2**:
   ```bash
   export STORAGE_MODE=aws
   gunicorn -w 2 -b 0.0.0.0:8000 app:app
   ```

## 6. Security Safeguards
- Passwords hashed with Werkzeug (`scrypt`/`pbkdf2:sha256`), never stored in plaintext.
- No hardcoded AWS credentials; uses Boto3 default credential provider chain (EC2 IAM instance profile).
- All prices, subtotals, discounts, and coupon single-use locks are verified strictly on the server.
- Checkout is clearly labelled as a **Demo Order Process** with no real payment processing.
