import csv
import random

# 🔥 MORE PRODUCTS
products = [
    "PhoneX Pro",
    "FreshBrew Coffee",
    "RunFast Shoes",
    "SoundMax Headphones",
    "VisionTab Tablet",
    "FitLife Smartwatch",
    "EcoCool Water Bottle"
]

# 🔥 GENERIC REVIEW TEMPLATES
positive_reviews = [
    "Amazing quality and performance",
    "Exceeded my expectations",
    "Very satisfied with this product",
    "Worth every penny",
    "Highly recommended"
]

negative_reviews = [
    "Very disappointing experience",
    "Not worth the price",
    "Poor quality product",
    "Would not recommend",
    "Stopped working quickly"
]

neutral_reviews = [
    "Average performance",
    "It's okay, nothing special",
    "Decent for the price",
    "Works as expected",
    "Not bad but not great"
]

# 🔥 PACKAGING ISSUES (important for trends)
packaging_complaints = [
    "Packaging was damaged",
    "Box was crushed",
    "Poor packaging quality",
    "Item arrived broken due to packaging",
    "No protection inside box"
]

rows = []

# 🔹 Generate 300 reviews
for i in range(300):
    product = random.choice(products)

    # Decide type
    r = random.random()

    if r < 0.6:
        text = random.choice(positive_reviews)
        rating = random.choice([4, 5])
    elif r < 0.85:
        text = random.choice(negative_reviews)
        rating = random.choice([1, 2])
    else:
        text = random.choice(neutral_reviews)
        rating = 3

    # Inject packaging complaints occasionally
    if random.random() < 0.1:
        text = random.choice(packaging_complaints)
        rating = random.choice([1, 2])

    rows.append({
        "review_text": text + f" ({product})",
        "product": product,
        "date": f"2024-03-{(i % 28) + 1:02d}",
        "rating": rating
    })

# 🔹 Save NEW file
with open("reviews2.csv", "w", newline="", encoding="utf-8") as f:
    writer = csv.DictWriter(f, fieldnames=["review_text","product","date","rating"])
    writer.writeheader()
    writer.writerows(rows)

print(f"Generated {len(rows)} reviews saved to reviews2.csv")