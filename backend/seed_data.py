"""
Seed script to populate initial data for the dermatology clinic
"""
import asyncio
from motor.motor_asyncio import AsyncIOMotorClient
from datetime import datetime, timezone
import os
from dotenv import load_dotenv
from pathlib import Path

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

# Sample products
products = [
    {
        "id": "prod-1",
        "name": "Hydrating Face Serum",
        "description": "Deep hydration with hyaluronic acid",
        "price": 1299.00,
        "image": "https://images.unsplash.com/photo-1620916566398-39f1143ab7be?w=400&h=400&fit=crop",
        "stock": 50,
        "category": "Serum",
        "created_at": datetime.now(timezone.utc).isoformat()
    },
    {
        "id": "prod-2",
        "name": "Vitamin C Brightening Cream",
        "description": "Reduce dark spots and brighten skin tone",
        "price": 1599.00,
        "image": "https://images.unsplash.com/photo-1556228852-80a0ac0be9a7?w=400&h=400&fit=crop",
        "stock": 40,
        "category": "Moisturizer",
        "created_at": datetime.now(timezone.utc).isoformat()
    },
    {
        "id": "prod-3",
        "name": "Gentle Cleansing Foam",
        "description": "pH-balanced cleanser for all skin types",
        "price": 799.00,
        "image": "https://images.unsplash.com/photo-1571875257727-256c39da42af?w=400&h=400&fit=crop",
        "stock": 60,
        "category": "Cleanser",
        "created_at": datetime.now(timezone.utc).isoformat()
    },
    {
        "id": "prod-4",
        "name": "SPF 50+ Sunscreen",
        "description": "Broad spectrum UV protection",
        "price": 899.00,
        "image": "https://images.unsplash.com/photo-1556228578-8c89e6adf883?w=400&h=400&fit=crop",
        "stock": 75,
        "category": "Sunscreen",
        "created_at": datetime.now(timezone.utc).isoformat()
    },
    {
        "id": "prod-5",
        "name": "Anti-Aging Night Cream",
        "description": "Retinol-based formula for youthful skin",
        "price": 1999.00,
        "image": "https://images.unsplash.com/photo-1570554886111-e80fcca6a029?w=400&h=400&fit=crop",
        "stock": 30,
        "category": "Anti-Aging",
        "created_at": datetime.now(timezone.utc).isoformat()
    },
    {
        "id": "prod-6",
        "name": "Acne Treatment Gel",
        "description": "Fast-acting spot treatment",
        "price": 699.00,
        "image": "https://images.unsplash.com/photo-1556228841-b0e2a7dd0b2f?w=400&h=400&fit=crop",
        "stock": 45,
        "category": "Treatment",
        "created_at": datetime.now(timezone.utc).isoformat()
    }
]

# Sample blogs
blogs = [
    {
        "id": "blog-1",
        "title": "Understanding Different Skin Types",
        "content": "Knowing your skin type is the foundation of proper skincare. Oily skin tends to produce excess sebum, leading to shine and potential breakouts. Dry skin feels tight and may show flaking. Combination skin has both oily and dry areas. Sensitive skin reacts easily to products and environmental factors. Understanding your type helps choose the right products and routines for optimal skin health.",
        "author": "Dr. Sarah Johnson",
        "image": "https://images.unsplash.com/photo-1556228720-195a672e8a03?w=600&h=400&fit=crop",
        "published": True,
        "created_at": datetime.now(timezone.utc).isoformat()
    },
    {
        "id": "blog-2",
        "title": "The Importance of Sun Protection",
        "content": "Daily sunscreen use is crucial for preventing premature aging and skin cancer. UV rays damage skin cells even on cloudy days. Choose a broad-spectrum sunscreen with SPF 30 or higher. Apply generously 15 minutes before sun exposure and reapply every 2 hours. Don't forget often-missed areas like ears, neck, and hands. Sun protection is the single most important step in any skincare routine.",
        "author": "Dr. Michael Chen",
        "image": "https://images.unsplash.com/photo-1515377905703-c4788e51af15?w=600&h=400&fit=crop",
        "published": True,
        "created_at": datetime.now(timezone.utc).isoformat()
    },
    {
        "id": "blog-3",
        "title": "Building an Effective Skincare Routine",
        "content": "A simple yet effective routine includes cleansing, treating, moisturizing, and protecting. Cleanse twice daily to remove dirt and oil. Apply treatment products like serums on clean skin. Follow with moisturizer to lock in hydration. Use sunscreen every morning. Consistency is key – give new products 4-6 weeks to show results. Start with basics and add targeted treatments as needed.",
        "author": "Dr. Emily White",
        "image": "https://images.unsplash.com/photo-1512290923902-8a9f81dc236c?w=600&h=400&fit=crop",
        "published": True,
        "created_at": datetime.now(timezone.utc).isoformat()
    }
]

# Sample FAQs
faqs = [
    {
        "id": "faq-1",
        "question": "How often should I wash my face?",
        "answer": "Wash your face twice daily – once in the morning and once before bed. Over-washing can strip natural oils and cause irritation. If you exercise or sweat heavily, cleanse immediately after. Use a gentle cleanser suited to your skin type.",
        "category": "General",
        "created_at": datetime.now(timezone.utc).isoformat()
    },
    {
        "id": "faq-2",
        "question": "When should I see a dermatologist?",
        "answer": "Consult a dermatologist for persistent acne, unusual moles or skin changes, severe dryness or irritation, signs of skin cancer, or if over-the-counter treatments aren't working. Annual skin checks are recommended for everyone.",
        "category": "Appointments",
        "created_at": datetime.now(timezone.utc).isoformat()
    },
    {
        "id": "faq-3",
        "question": "What's the difference between chemical and physical sunscreen?",
        "answer": "Physical sunscreens (zinc oxide, titanium dioxide) sit on skin and reflect UV rays. Chemical sunscreens absorb into skin and convert UV rays to heat. Both are effective – choose based on your preference and skin type. Physical sunscreens are better for sensitive skin.",
        "category": "Products",
        "created_at": datetime.now(timezone.utc).isoformat()
    },
    {
        "id": "faq-4",
        "question": "Are expensive skincare products better?",
        "answer": "Price doesn't always equal effectiveness. Look for proven active ingredients rather than fancy packaging. Drugstore brands often contain the same actives as luxury brands. Focus on ingredients like retinol, vitamin C, niacinamide, and hyaluronic acid.",
        "category": "Products",
        "created_at": datetime.now(timezone.utc).isoformat()
    },
    {
        "id": "faq-5",
        "question": "What causes acne and how can I treat it?",
        "answer": "Acne forms when pores become clogged with oil and dead skin cells. Factors include hormones, stress, diet, and genetics. Treatment includes gentle cleansing, salicylic acid or benzoyl peroxide, and consistent routine. Severe acne needs professional treatment.",
        "category": "Treatments",
        "created_at": datetime.now(timezone.utc).isoformat()
    }
]

async def seed_data():
    print("🌱 Starting database seeding...")
    
    # Clear existing data
    print("Clearing existing data...")
    await db.products.delete_many({})
    await db.blogs.delete_many({})
    await db.faqs.delete_many({})
    
    # Insert products
    print(f"Inserting {len(products)} products...")
    await db.products.insert_many(products)
    
    # Insert blogs
    print(f"Inserting {len(blogs)} blog posts...")
    await db.blogs.insert_many(blogs)
    
    # Insert FAQs
    print(f"Inserting {len(faqs)} FAQs...")
    await db.faqs.insert_many(faqs)
    
    print("✅ Database seeding completed!")
    print(f"   - {len(products)} products")
    print(f"   - {len(blogs)} blog posts")
    print(f"   - {len(faqs)} FAQs")

if __name__ == "__main__":
    asyncio.run(seed_data())
    client.close()
