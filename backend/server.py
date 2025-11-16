from fastapi import FastAPI, APIRouter, HTTPException, Depends, File, UploadFile, Form
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
from pathlib import Path
from pydantic import BaseModel, Field, ConfigDict
from typing import List, Optional, Dict
import uuid
from datetime import datetime, timezone, timedelta
import jwt
from passlib.context import CryptContext
import cv2
import numpy as np
from PIL import Image
import io
import base64
from reportlab.lib.pagesizes import letter
from reportlab.pdfgen import canvas
from reportlab.lib.utils import ImageReader
from emergentintegrations.llm.chat import LlmChat, UserMessage
from emergentintegrations.llm.openai import OpenAITextToSpeech

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

# MongoDB connection
mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

# Security
pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")
security = HTTPBearer()
JWT_SECRET = os.environ['JWT_SECRET']
JWT_ALGORITHM = "HS256"

app = FastAPI()
api_router = APIRouter(prefix="/api")

# ===== MODELS =====
class User(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    email: str
    name: str
    role: str  # patient, doctor, husband, developer
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class UserCreate(BaseModel):
    email: str
    password: str
    name: str
    role: str = "patient"

class UserLogin(BaseModel):
    email: str
    password: str

class Appointment(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    user_id: str
    user_name: str
    user_email: str
    date: str
    time: str
    status: str  # pending, approved, rejected
    notes: Optional[str] = None
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class AppointmentCreate(BaseModel):
    date: str
    time: str
    notes: Optional[str] = None

class AppointmentUpdate(BaseModel):
    status: str

class Product(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    name: str
    description: str
    price: float
    image: str
    stock: int
    category: str
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class ProductCreate(BaseModel):
    name: str
    description: str
    price: float
    image: str
    stock: int
    category: str

class Order(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    user_id: str
    items: List[Dict]
    total: float
    status: str  # pending, completed, cancelled
    payment_status: str  # pending, paid, failed
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class OrderCreate(BaseModel):
    items: List[Dict]
    total: float

class BlogPost(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    title: str
    content: str
    author: str
    image: Optional[str] = None
    published: bool = False
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class BlogCreate(BaseModel):
    title: str
    content: str
    image: Optional[str] = None

class FAQ(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    question: str
    answer: str
    category: str
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class FAQCreate(BaseModel):
    question: str
    answer: str
    category: str

class SkincareFact(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    title: str
    content: str
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class SkincareFactCreate(BaseModel):
    title: str
    content: str

class SkinAnalysis(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    user_id: str
    image: str
    diagnosis: str
    severity: str
    explanation: str
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class ChatMessage(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    user_id: str
    session_id: str
    message: str
    response: str
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

# ===== AUTH FUNCTIONS =====
def hash_password(password: str) -> str:
    return pwd_context.hash(password)

def verify_password(plain_password: str, hashed_password: str) -> bool:
    return pwd_context.verify(plain_password, hashed_password)

def create_token(user_id: str, email: str, role: str) -> str:
    payload = {
        "user_id": user_id,
        "email": email,
        "role": role,
        "exp": datetime.now(timezone.utc) + timedelta(days=7)
    }
    return jwt.encode(payload, JWT_SECRET, algorithm=JWT_ALGORITHM)

def verify_token(token: str) -> dict:
    try:
        payload = jwt.decode(token, JWT_SECRET, algorithms=[JWT_ALGORITHM])
        return payload
    except:
        raise HTTPException(status_code=401, detail="Invalid token")

async def get_current_user(credentials: HTTPAuthorizationCredentials = Depends(security)):
    token = credentials.credentials
    payload = verify_token(token)
    return payload

async def require_admin(current_user: dict = Depends(get_current_user)):
    if current_user["role"] not in ["doctor", "husband", "developer"]:
        raise HTTPException(status_code=403, detail="Admin access required")
    return current_user

# ===== AI FUNCTIONS =====
async def analyze_skin_image(image_data: bytes) -> dict:
    """Mock AI skin analysis with basic image processing"""
    # Convert bytes to image
    nparr = np.frombuffer(image_data, np.uint8)
    img = cv2.imdecode(nparr, cv2.IMREAD_COLOR)
    
    # Basic image analysis (mock)
    height, width = img.shape[:2]
    avg_color = np.mean(img, axis=(0, 1))
    
    # Mock diagnosis based on image properties
    diagnoses = [
        {"name": "Eczema", "severity": "Mild", "confidence": 0.75},
        {"name": "Psoriasis", "severity": "Moderate", "confidence": 0.68},
        {"name": "Acne", "severity": "Mild", "confidence": 0.82},
        {"name": "Rosacea", "severity": "Moderate", "confidence": 0.71}
    ]
    
    import random
    selected = random.choice(diagnoses)
    
    return {
        "diagnosis": selected["name"],
        "severity": selected["severity"],
        "confidence": selected["confidence"]
    }

async def get_ai_explanation(diagnosis: str, severity: str) -> str:
    """Get AI explanation for diagnosis"""
    try:
        chat = LlmChat(
            api_key=os.getenv("EMERGENT_LLM_KEY"),
            session_id="skin-analysis",
            system_message="You are a dermatology expert. Provide brief, helpful explanations about skin conditions."
        ).with_model("openai", "gpt-4o-mini")
        
        user_message = UserMessage(
            text=f"Explain {diagnosis} with {severity} severity in 2-3 sentences. Include care tips."
        )
        
        response = await chat.send_message(user_message)
        return response
    except:
        return f"The analysis suggests {diagnosis} with {severity} severity. Please consult with our dermatologist for proper diagnosis and treatment plan."

# ===== AUTH ROUTES =====
@api_router.post("/auth/register")
async def register(user_data: UserCreate):
    # Check if user exists
    existing = await db.users.find_one({"email": user_data.email})
    if existing:
        raise HTTPException(status_code=400, detail="Email already registered")
    
    # Create user
    user = User(
        email=user_data.email,
        name=user_data.name,
        role=user_data.role
    )
    
    user_dict = user.model_dump()
    user_dict["password"] = hash_password(user_data.password)
    user_dict["created_at"] = user_dict["created_at"].isoformat()
    
    await db.users.insert_one(user_dict)
    
    token = create_token(user.id, user.email, user.role)
    
    return {"token": token, "user": user}

@api_router.post("/auth/login")
async def login(credentials: UserLogin):
    user = await db.users.find_one({"email": credentials.email})
    if not user:
        raise HTTPException(status_code=401, detail="Invalid credentials")
    
    if not verify_password(credentials.password, user["password"]):
        raise HTTPException(status_code=401, detail="Invalid credentials")
    
    token = create_token(user["id"], user["email"], user["role"])
    
    return {
        "token": token,
        "user": {
            "id": user["id"],
            "email": user["email"],
            "name": user["name"],
            "role": user["role"]
        }
    }

@api_router.get("/auth/me")
async def get_me(current_user: dict = Depends(get_current_user)):
    user = await db.users.find_one({"id": current_user["user_id"]}, {"_id": 0, "password": 0})
    return user

# ===== APPOINTMENT ROUTES =====
@api_router.post("/appointments", response_model=Appointment)
async def create_appointment(appointment_data: AppointmentCreate, current_user: dict = Depends(get_current_user)):
    user = await db.users.find_one({"id": current_user["user_id"]})
    
    appointment = Appointment(
        user_id=current_user["user_id"],
        user_name=user["name"],
        user_email=user["email"],
        date=appointment_data.date,
        time=appointment_data.time,
        status="pending",
        notes=appointment_data.notes
    )
    
    doc = appointment.model_dump()
    doc["created_at"] = doc["created_at"].isoformat()
    await db.appointments.insert_one(doc)
    
    # Mock notification
    print(f"[MOCK] SMS/Email sent to {user['email']} about appointment on {appointment_data.date}")
    
    return appointment

@api_router.get("/appointments")
async def get_appointments(current_user: dict = Depends(get_current_user)):
    if current_user["role"] in ["doctor", "husband", "developer"]:
        appointments = await db.appointments.find({}, {"_id": 0}).to_list(1000)
    else:
        appointments = await db.appointments.find({"user_id": current_user["user_id"]}, {"_id": 0}).to_list(1000)
    
    return appointments

@api_router.patch("/appointments/{appointment_id}")
async def update_appointment(appointment_id: str, update: AppointmentUpdate, admin: dict = Depends(require_admin)):
    result = await db.appointments.update_one(
        {"id": appointment_id},
        {"$set": {"status": update.status}}
    )
    
    if result.modified_count == 0:
        raise HTTPException(status_code=404, detail="Appointment not found")
    
    # Mock notification
    appointment = await db.appointments.find_one({"id": appointment_id})
    print(f"[MOCK] Notification sent: Appointment {update.status} for {appointment['user_email']}")
    
    return {"message": "Appointment updated"}

# ===== PRODUCT ROUTES =====
@api_router.post("/products")
async def create_product(product_data: ProductCreate, admin: dict = Depends(require_admin)):
    product = Product(**product_data.model_dump())
    doc = product.model_dump()
    doc["created_at"] = doc["created_at"].isoformat()
    await db.products.insert_one(doc)
    return product

@api_router.get("/products")
async def get_products():
    products = await db.products.find({}, {"_id": 0}).to_list(1000)
    return products

@api_router.put("/products/{product_id}")
async def update_product(product_id: str, product_data: ProductCreate, admin: dict = Depends(require_admin)):
    result = await db.products.update_one(
        {"id": product_id},
        {"$set": product_data.model_dump()}
    )
    if result.modified_count == 0:
        raise HTTPException(status_code=404, detail="Product not found")
    return {"message": "Product updated"}

@api_router.delete("/products/{product_id}")
async def delete_product(product_id: str, admin: dict = Depends(require_admin)):
    result = await db.products.delete_one({"id": product_id})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Product not found")
    return {"message": "Product deleted"}

# ===== ORDER ROUTES =====
@api_router.post("/orders")
async def create_order(order_data: OrderCreate, current_user: dict = Depends(get_current_user)):
    order = Order(
        user_id=current_user["user_id"],
        items=order_data.items,
        total=order_data.total,
        status="pending",
        payment_status="pending"
    )
    
    doc = order.model_dump()
    doc["created_at"] = doc["created_at"].isoformat()
    await db.orders.insert_one(doc)
    
    return order

@api_router.post("/orders/{order_id}/payment")
async def process_payment(order_id: str, current_user: dict = Depends(get_current_user)):
    # Mock Razorpay payment
    import random
    success = random.choice([True, True, True, False])  # 75% success rate
    
    if success:
        await db.orders.update_one(
            {"id": order_id},
            {"$set": {"payment_status": "paid", "status": "completed"}}
        )
        
        # Mock invoice generation
        print(f"[MOCK] Invoice generated for order {order_id}")
        print(f"[MOCK] Email sent with invoice to user {current_user['email']}")
        
        return {"success": True, "message": "Payment successful"}
    else:
        await db.orders.update_one(
            {"id": order_id},
            {"$set": {"payment_status": "failed"}}
        )
        raise HTTPException(status_code=400, detail="Payment failed")

@api_router.get("/orders")
async def get_orders(current_user: dict = Depends(get_current_user)):
    if current_user["role"] in ["doctor", "husband", "developer"]:
        orders = await db.orders.find({}, {"_id": 0}).to_list(1000)
    else:
        orders = await db.orders.find({"user_id": current_user["user_id"]}, {"_id": 0}).to_list(1000)
    return orders

# ===== BLOG ROUTES =====
@api_router.post("/blogs")
async def create_blog(blog_data: BlogCreate, admin: dict = Depends(require_admin)):
    blog = BlogPost(
        title=blog_data.title,
        content=blog_data.content,
        author=admin["email"],
        image=blog_data.image
    )
    doc = blog.model_dump()
    doc["created_at"] = doc["created_at"].isoformat()
    await db.blogs.insert_one(doc)
    return blog

@api_router.get("/blogs")
async def get_blogs():
    blogs = await db.blogs.find({}, {"_id": 0}).to_list(1000)
    return blogs

@api_router.put("/blogs/{blog_id}")
async def update_blog(blog_id: str, blog_data: BlogCreate, admin: dict = Depends(require_admin)):
    result = await db.blogs.update_one(
        {"id": blog_id},
        {"$set": blog_data.model_dump()}
    )
    if result.modified_count == 0:
        raise HTTPException(status_code=404, detail="Blog not found")
    return {"message": "Blog updated"}

@api_router.delete("/blogs/{blog_id}")
async def delete_blog(blog_id: str, admin: dict = Depends(require_admin)):
    result = await db.blogs.delete_one({"id": blog_id})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Blog not found")
    return {"message": "Blog deleted"}

@api_router.post("/blogs/generate")
async def generate_blog_content(prompt: dict, admin: dict = Depends(require_admin)):
    """AI-powered blog content generation"""
    try:
        chat = LlmChat(
            api_key=os.getenv("EMERGENT_LLM_KEY"),
            session_id="blog-gen",
            system_message="You are a professional dermatology content writer. Create engaging, informative blog posts."
        ).with_model("openai", "gpt-4o-mini")
        
        user_message = UserMessage(text=prompt["prompt"])
        response = await chat.send_message(user_message)
        
        return {"content": response}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@api_router.post("/blogs/{blog_id}/instagram")
async def post_to_instagram(blog_id: str, admin: dict = Depends(require_admin)):
    """Mock Instagram posting"""
    blog = await db.blogs.find_one({"id": blog_id})
    if not blog:
        raise HTTPException(status_code=404, detail="Blog not found")
    
    print(f"[MOCK] Posted to Instagram: {blog['title']}")
    return {"message": "Posted to Instagram successfully", "post_id": "mock_ig_post_123"}

# ===== FAQ ROUTES =====
@api_router.post("/faqs")
async def create_faq(faq_data: FAQCreate, admin: dict = Depends(require_admin)):
    faq = FAQ(**faq_data.model_dump())
    doc = faq.model_dump()
    doc["created_at"] = doc["created_at"].isoformat()
    await db.faqs.insert_one(doc)
    return faq

@api_router.get("/faqs")
async def get_faqs():
    faqs = await db.faqs.find({}, {"_id": 0}).to_list(1000)
    return faqs

@api_router.put("/faqs/{faq_id}")
async def update_faq(faq_id: str, faq_data: FAQCreate, admin: dict = Depends(require_admin)):
    result = await db.faqs.update_one(
        {"id": faq_id},
        {"$set": faq_data.model_dump()}
    )
    if result.modified_count == 0:
        raise HTTPException(status_code=404, detail="FAQ not found")
    return {"message": "FAQ updated"}

@api_router.delete("/faqs/{faq_id}")
async def delete_faq(faq_id: str, admin: dict = Depends(require_admin)):
    result = await db.faqs.delete_one({"id": faq_id})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="FAQ not found")
    return {"message": "FAQ deleted"}

# ===== SKINCARE FACTS ROUTES =====
@api_router.post("/skincare-facts")
async def create_fact(fact_data: SkincareFactCreate, admin: dict = Depends(require_admin)):
    fact = SkincareFact(**fact_data.model_dump())
    doc = fact.model_dump()
    doc["created_at"] = doc["created_at"].isoformat()
    await db.skincare_facts.insert_one(doc)
    return fact

@api_router.get("/skincare-facts")
async def get_facts():
    facts = await db.skincare_facts.find({}, {"_id": 0}).to_list(1000)
    return facts

# ===== SKIN ANALYSIS ROUTES =====
@api_router.post("/skin-analysis")
async def analyze_skin(file: UploadFile = File(...), current_user: dict = Depends(get_current_user)):
    # Read image
    image_data = await file.read()
    
    # Analyze image
    analysis_result = await analyze_skin_image(image_data)
    
    # Get AI explanation
    explanation = await get_ai_explanation(
        analysis_result["diagnosis"],
        analysis_result["severity"]
    )
    
    # Convert image to base64
    image_base64 = base64.b64encode(image_data).decode('utf-8')
    
    # Save analysis
    skin_analysis = SkinAnalysis(
        user_id=current_user["user_id"],
        image=f"data:image/jpeg;base64,{image_base64}",
        diagnosis=analysis_result["diagnosis"],
        severity=analysis_result["severity"],
        explanation=explanation
    )
    
    doc = skin_analysis.model_dump()
    doc["created_at"] = doc["created_at"].isoformat()
    await db.skin_analyses.insert_one(doc)
    
    return skin_analysis

@api_router.get("/skin-analysis")
async def get_skin_analyses(current_user: dict = Depends(get_current_user)):
    analyses = await db.skin_analyses.find(
        {"user_id": current_user["user_id"]},
        {"_id": 0}
    ).to_list(1000)
    return analyses

# ===== CHATBOT ROUTES =====
@api_router.post("/chat")
async def chat(message: dict, current_user: dict = Depends(get_current_user)):
    try:
        chat_instance = LlmChat(
            api_key=os.getenv("EMERGENT_LLM_KEY"),
            session_id=f"user-{current_user['user_id']}",
            system_message="You are a helpful dermatology clinic assistant. Answer questions about skin care, appointments, and clinic services."
        ).with_model("openai", "gpt-4o-mini")
        
        user_message = UserMessage(text=message["message"])
        response = await chat_instance.send_message(user_message)
        
        # Save chat history
        chat_msg = ChatMessage(
            user_id=current_user["user_id"],
            session_id=f"user-{current_user['user_id']}",
            message=message["message"],
            response=response
        )
        
        doc = chat_msg.model_dump()
        doc["created_at"] = doc["created_at"].isoformat()
        await db.chat_messages.insert_one(doc)
        
        return {"response": response}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@api_router.get("/chat/history")
async def get_chat_history(current_user: dict = Depends(get_current_user)):
    messages = await db.chat_messages.find(
        {"user_id": current_user["user_id"]},
        {"_id": 0}
    ).sort("created_at", -1).limit(50).to_list(50)
    return messages

# ===== VOICE BOT ROUTES =====
@api_router.post("/voice/generate")
async def generate_voice(data: dict):
    try:
        tts = OpenAITextToSpeech(api_key=os.getenv("EMERGENT_LLM_KEY"))
        
        audio_base64 = await tts.generate_speech_base64(
            text=data["text"],
            model="tts-1",
            voice="nova"
        )
        
        return {"audio": audio_base64}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

# ===== ADMIN STATS =====
@api_router.get("/admin/stats")
async def get_admin_stats(admin: dict = Depends(require_admin)):
    stats = {
        "total_users": await db.users.count_documents({}),
        "total_appointments": await db.appointments.count_documents({}),
        "pending_appointments": await db.appointments.count_documents({"status": "pending"}),
        "total_orders": await db.orders.count_documents({}),
        "total_products": await db.products.count_documents({}),
        "total_blogs": await db.blogs.count_documents({}),
    }
    return stats

@api_router.get("/")
async def root():
    return {"message": "Dermatology Clinic API"}

app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=os.environ.get('CORS_ORIGINS', '*').split(','),
    allow_methods=["*"],
    allow_headers=["*"],
)

logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()
