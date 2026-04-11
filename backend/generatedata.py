import csv
import random

products = ["PhoneX Pro", "FreshBrew Coffee", "RunFast Shoes"]

reviews_pool = [
    ("Battery life is amazing, lasts all day", "PhoneX Pro", 5),
    ("Camera quality is superb, best phone ever", "PhoneX Pro", 5),
    ("Phone heats up too much during gaming", "PhoneX Pro", 2),
    ("Screen brightness is excellent outdoors", "PhoneX Pro", 4),
    ("Phone froze multiple times in first week", "PhoneX Pro", 1),
    ("Face unlock works instantly, impressive", "PhoneX Pro", 5),
    ("Battery drains fast with 5G on", "PhoneX Pro", 2),
    ("Speakers are loud and clear", "PhoneX Pro", 4),
    ("Phone slipped and cracked easily", "PhoneX Pro", 2),
    ("Best camera in this price range honestly", "PhoneX Pro", 5),
    ("Coffee aroma is amazing every morning", "FreshBrew Coffee", 5),
    ("Taste is bitter even on mild setting", "FreshBrew Coffee", 2),
    ("Freshest coffee I have ever ordered online", "FreshBrew Coffee", 5),
    ("Beans arrived stale, very disappointed", "FreshBrew Coffee", 1),
    ("Rich flavour, perfect for mornings", "FreshBrew Coffee", 5),
    ("Too expensive for the quantity provided", "FreshBrew Coffee", 2),
    ("Coffee keeps me energised all day", "FreshBrew Coffee", 4),
    ("Mild roast is perfect for my taste", "FreshBrew Coffee", 5),
    ("Not as advertised, very weak flavour", "FreshBrew Coffee", 1),
    ("Best coffee I have tried in years", "FreshBrew Coffee", 5),
    ("Shoes are comfortable from day one", "RunFast Shoes", 5),
    ("Sole came off after two weeks", "RunFast Shoes", 1),
    ("Perfect fit, runs true to size", "RunFast Shoes", 5),
    ("Feet were hurting after one hour", "RunFast Shoes", 2),
    ("Lightweight and great for long runs", "RunFast Shoes", 5),
    ("Colour faded after first wash", "RunFast Shoes", 2),
    ("Great grip on wet surfaces", "RunFast Shoes", 4),
    ("Too narrow for wide feet", "RunFast Shoes", 2),
    ("Best running shoes I have owned", "RunFast Shoes", 5),
    ("Stitching came loose within a month", "RunFast Shoes", 1),
]

packaging_complaints = [
    ("Packaging was completely damaged when arrived", 1),
    ("Box was crushed, product inside broken", 1),
    ("Terrible packaging, item not protected at all", 1),
    ("Packaging torn open, looked like used return", 1),
    ("Poor packaging caused the product to break", 1),
    ("Yaar packaging bilkul kharab thi, product toot gaya", 1),
    ("Packaging damage kar diya product ko, bahut bura tha", 1),
    ("Received open box, packaging was destroyed", 1),
    ("No bubble wrap, product scratched due to bad packaging", 2),
    ("Packaging so flimsy, product rattled inside the box", 2),
    ("Outer box was wet and damaged on delivery", 1),
    ("Packaging giri hui thi, andar ka product kharab", 1),
    ("Item arrived with zero protection in packaging", 1),
    ("Shocked at how poorly this was packaged", 2),
    ("Packaging failure led to product damage", 1),
    ("Box was taped poorly, fell open during delivery", 2),
    ("No protective material inside, just thrown in a box", 1),
    ("Packaging was a joke, product was loose inside", 2),
    ("Damaged packaging, will not order again", 1),
]

rows = []

# First 170 reviews — normal reviews with unique text
for i, (text, product, rating) in enumerate(reviews_pool * 6):
    if len(rows) >= 170:
        break
    rows.append({
        "review_text": text,
        "product": product,
        "date": f"2024-01-{(i % 28) + 1:02d}",
        "rating": rating
    })

# Last 50 reviews — 19 packaging complaints seeded in
for i in range(50):
    if i < 19:
        text, rating = packaging_complaints[i % len(packaging_complaints)]
        product = random.choice(products)
        rows.append({
            "review_text": text,
            "product": product,
            "date": f"2024-02-{(i % 28) + 1:02d}",
            "rating": rating
        })
    else:
        text, product, rating = random.choice(reviews_pool)
        rows.append({
            "review_text": text,
            "product": product,
            "date": f"2024-02-{((i-19) % 28) + 1:02d}",
            "rating": rating
        })

with open("reviews.csv", "w", newline="", encoding="utf-8") as f:
    writer = csv.DictWriter(f, fieldnames=["review_text","product","date","rating"])
    writer.writeheader()
    writer.writerows(rows)

print(f"Generated {len(rows)} reviews saved to reviews.csv")