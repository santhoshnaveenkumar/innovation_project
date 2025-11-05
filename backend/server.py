from fastapi import FastAPI, APIRouter, HTTPException, Query, Depends
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
from pathlib import Path
from pydantic import BaseModel, Field, ConfigDict, EmailStr
from typing import List, Optional, Dict, Any
import uuid
from datetime import datetime, timezone, timedelta
from emergentintegrations.llm.chat import LlmChat, UserMessage
import jwt
import bcrypt


ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

# MongoDB connection
mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

# Get Emergent LLM Key
EMERGENT_LLM_KEY = os.environ.get('EMERGENT_LLM_KEY')
if not EMERGENT_LLM_KEY:
    raise ValueError("EMERGENT_LLM_KEY not found in environment variables")

# JWT Secret Key
JWT_SECRET = os.environ.get('JWT_SECRET', 'your-secret-key-change-in-production')
JWT_ALGORITHM = 'HS256'
JWT_EXPIRATION_HOURS = 24

# Create the main app without a prefix
app = FastAPI()

# Create a router with the /api prefix
api_router = APIRouter(prefix="/api")

# Security
security = HTTPBearer()


# Define Models
class StatusCheck(BaseModel):
    model_config = ConfigDict(extra="ignore")  # Ignore MongoDB's _id field
    
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    client_name: str
    timestamp: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class StatusCheckCreate(BaseModel):
    client_name: str

# Authentication Models
class UserSignup(BaseModel):
    email: EmailStr
    password: str
    name: str

class UserLogin(BaseModel):
    email: EmailStr
    password: str

class UserResponse(BaseModel):
    id: str
    email: str
    name: str
    created_at: str

class AuthResponse(BaseModel):
    token: str
    user: UserResponse

# Translation Models
class TranslationRequest(BaseModel):
    text: str = Field(..., description="Text to translate")
    target_language: str = Field(..., description="Target language for translation")

class TranslationResponse(BaseModel):
    original_text: str
    translated_text: str
    source_language: str
    target_language: str
    timestamp: str
    response_time: float

# Budget Models
class BudgetRequest(BaseModel):
    location: str = Field(..., description="Travel destination")
    duration: int = Field(..., description="Duration in days")
    preferences: str = Field(default="mid-range", description="Budget preferences")

class BudgetBreakdown(BaseModel):
    accommodation: float
    food: float
    transport: float
    activities: float

class BudgetResponse(BaseModel):
    location: str
    duration: int
    total_estimated_cost: float
    breakdown: BudgetBreakdown
    currency: str
    tips: List[str]
    response_time: float

# Context Models
class ContextResponse(BaseModel):
    query: str
    context: str
    suggestions: List[str]
    average_costs: Dict[str, str]
    response_time: float


# Helper Functions
def hash_password(password: str) -> str:
    """Hash a password using bcrypt"""
    return bcrypt.hashpw(password.encode('utf-8'), bcrypt.gensalt()).decode('utf-8')

def verify_password(password: str, hashed: str) -> bool:
    """Verify a password against its hash"""
    return bcrypt.checkpw(password.encode('utf-8'), hashed.encode('utf-8'))

def create_jwt_token(user_id: str, email: str) -> str:
    """Create a JWT token for a user"""
    expiration = datetime.now(timezone.utc) + timedelta(hours=JWT_EXPIRATION_HOURS)
    payload = {
        'user_id': user_id,
        'email': email,
        'exp': expiration
    }
    return jwt.encode(payload, JWT_SECRET, algorithm=JWT_ALGORITHM)

async def get_current_user(credentials: HTTPAuthorizationCredentials = Depends(security)) -> dict:
    """Get current user from JWT token"""
    try:
        token = credentials.credentials
        payload = jwt.decode(token, JWT_SECRET, algorithms=[JWT_ALGORITHM])
        user = await db.users.find_one({'id': payload['user_id']}, {'_id': 0})
        if not user:
            raise HTTPException(status_code=401, detail="User not found")
        return user
    except jwt.ExpiredSignatureError:
        raise HTTPException(status_code=401, detail="Token expired")
    except jwt.InvalidTokenError:
        raise HTTPException(status_code=401, detail="Invalid token")

# Add your routes to the router instead of directly to app
@api_router.get("/")
async def root():
    return {"message": "Intelligent Travel Assistant API - Ready!"}

# Authentication Endpoints
@api_router.post("/auth/signup", response_model=AuthResponse)
async def signup(user: UserSignup):
    """Create a new user account"""
    # Check if user already exists
    existing_user = await db.users.find_one({'email': user.email})
    if existing_user:
        raise HTTPException(status_code=400, detail="Email already registered")
    
    # Create new user
    user_id = str(uuid.uuid4())
    hashed_password = hash_password(user.password)
    
    user_doc = {
        'id': user_id,
        'email': user.email,
        'password': hashed_password,
        'name': user.name,
        'created_at': datetime.now(timezone.utc).isoformat()
    }
    
    await db.users.insert_one(user_doc)
    
    # Create JWT token
    token = create_jwt_token(user_id, user.email)
    
    # Return user and token
    user_response = UserResponse(
        id=user_id,
        email=user.email,
        name=user.name,
        created_at=user_doc['created_at']
    )
    
    return AuthResponse(token=token, user=user_response)

@api_router.post("/auth/login", response_model=AuthResponse)
async def login(credentials: UserLogin):
    """Login with email and password"""
    # Find user
    user = await db.users.find_one({'email': credentials.email})
    if not user:
        raise HTTPException(status_code=401, detail="Invalid email or password")
    
    # Verify password
    if not verify_password(credentials.password, user['password']):
        raise HTTPException(status_code=401, detail="Invalid email or password")
    
    # Create JWT token
    token = create_jwt_token(user['id'], user['email'])
    
    # Return user and token
    user_response = UserResponse(
        id=user['id'],
        email=user['email'],
        name=user['name'],
        created_at=user['created_at']
    )
    
    return AuthResponse(token=token, user=user_response)

@api_router.get("/auth/me", response_model=UserResponse)
async def get_me(current_user: dict = Depends(get_current_user)):
    """Get current user information"""
    return UserResponse(
        id=current_user['id'],
        email=current_user['email'],
        name=current_user['name'],
        created_at=current_user['created_at']
    )

@api_router.post("/status", response_model=StatusCheck)
async def create_status_check(input: StatusCheckCreate):
    status_dict = input.model_dump()
    status_obj = StatusCheck(**status_dict)
    
    # Convert to dict and serialize datetime to ISO string for MongoDB
    doc = status_obj.model_dump()
    doc['timestamp'] = doc['timestamp'].isoformat()
    
    _ = await db.status_checks.insert_one(doc)
    return status_obj

@api_router.get("/status", response_model=List[StatusCheck])
async def get_status_checks():
    # Exclude MongoDB's _id field from the query results
    status_checks = await db.status_checks.find({}, {"_id": 0}).to_list(1000)
    
    # Convert ISO string timestamps back to datetime objects
    for check in status_checks:
        if isinstance(check['timestamp'], str):
            check['timestamp'] = datetime.fromisoformat(check['timestamp'])
    
    return status_checks

# Translation Endpoint
@api_router.post("/translate", response_model=TranslationResponse)
async def translate_text(request: TranslationRequest):
    """
    Translate text from one language to another using AI
    """
    start_time = datetime.now()
    
    try:
        # Create LLM chat instance
        chat = LlmChat(
            api_key=EMERGENT_LLM_KEY,
            session_id=f"translate-{uuid.uuid4()}",
            system_message=f"You are a professional translator. Translate the given text to {request.target_language}. Only provide the translated text, nothing else. Do not include explanations or notes."
        ).with_model("openai", "gpt-4o-mini")
        
        # Create translation prompt
        user_message = UserMessage(
            text=f"Translate this text to {request.target_language}: '{request.text}'"
        )
        
        # Get translation
        translated_text = await chat.send_message(user_message)
        
        # Detect source language
        detect_chat = LlmChat(
            api_key=EMERGENT_LLM_KEY,
            session_id=f"detect-{uuid.uuid4()}",
            system_message="You are a language detector. Identify the language of the given text. Only respond with the language name, nothing else."
        ).with_model("openai", "gpt-4o-mini")
        
        detect_message = UserMessage(text=f"What language is this: '{request.text}'")
        source_language = await detect_chat.send_message(detect_message)
        
        # Calculate response time
        end_time = datetime.now()
        response_time = (end_time - start_time).total_seconds()
        
        return TranslationResponse(
            original_text=request.text,
            translated_text=translated_text.strip(),
            source_language=source_language.strip(),
            target_language=request.target_language,
            timestamp=datetime.now(timezone.utc).isoformat(),
            response_time=round(response_time, 2)
        )
        
    except Exception as e:
        logging.error(f"Translation error: {str(e)}")
        raise HTTPException(status_code=500, detail=f"Translation failed: {str(e)}")

# Budget Planning Endpoint
@api_router.post("/budget", response_model=BudgetResponse)
async def estimate_budget(request: BudgetRequest):
    """
    Estimate travel budget for a destination
    """
    start_time = datetime.now()
    
    try:
        # Create LLM chat instance
        chat = LlmChat(
            api_key=EMERGENT_LLM_KEY,
            session_id=f"budget-{uuid.uuid4()}",
            system_message="""You are a travel budget expert. Provide detailed budget estimates for travel destinations.
            Return your response in this exact JSON format:
            {
                "accommodation": <number>,
                "food": <number>,
                "transport": <number>,
                "activities": <number>,
                "tips": ["tip1", "tip2", "tip3"]
            }
            Only return valid JSON, no additional text."""
        ).with_model("openai", "gpt-4o-mini")
        
        # Create budget prompt
        user_message = UserMessage(
            text=f"""Estimate a {request.duration}-day trip budget for {request.location} with {request.preferences} preferences.
            Provide daily costs in USD for: accommodation, food, transport, activities.
            Also provide 3 money-saving tips."""
        )
        
        # Get budget estimate
        budget_response = await chat.send_message(user_message)
        
        # Parse the response
        import json
        try:
            # Try to find JSON in the response
            budget_data = json.loads(budget_response.strip().replace("```json", "").replace("```", "").strip())
        except json.JSONDecodeError:
            # If JSON parsing fails, provide default values
            logging.warning("Failed to parse JSON response, using defaults")
            budget_data = {
                "accommodation": 80.0,
                "food": 50.0,
                "transport": 30.0,
                "activities": 40.0,
                "tips": [
                    "Book accommodations in advance for better rates",
                    "Use public transportation instead of taxis",
                    "Eat at local restaurants for authentic and affordable meals"
                ]
            }
        
        # Calculate total based on duration
        accommodation_total = budget_data.get("accommodation", 80) * request.duration
        food_total = budget_data.get("food", 50) * request.duration
        transport_total = budget_data.get("transport", 30) * request.duration
        activities_total = budget_data.get("activities", 40) * request.duration
        
        total_cost = accommodation_total + food_total + transport_total + activities_total
        
        # Calculate response time
        end_time = datetime.now()
        response_time = (end_time - start_time).total_seconds()
        
        return BudgetResponse(
            location=request.location,
            duration=request.duration,
            total_estimated_cost=round(total_cost, 2),
            breakdown=BudgetBreakdown(
                accommodation=round(accommodation_total, 2),
                food=round(food_total, 2),
                transport=round(transport_total, 2),
                activities=round(activities_total, 2)
            ),
            currency="USD",
            tips=budget_data.get("tips", ["Book in advance", "Use public transport", "Try local food"]),
            response_time=round(response_time, 2)
        )
        
    except Exception as e:
        logging.error(f"Budget estimation error: {str(e)}")
        raise HTTPException(status_code=500, detail=f"Budget estimation failed: {str(e)}")

# Context/Guide Endpoint
@api_router.get("/context", response_model=ContextResponse)
async def get_context(query: str = Query(..., description="Travel-related query")):
    """
    Get contextual travel information and tips
    """
    start_time = datetime.now()
    
    try:
        # Create LLM chat instance
        chat = LlmChat(
            api_key=EMERGENT_LLM_KEY,
            session_id=f"context-{uuid.uuid4()}",
            system_message="""You are a knowledgeable travel guide. Provide helpful, contextual information about travel destinations, local customs, and practical tips.
            Return your response in this exact JSON format:
            {
                "context": "detailed information about the query",
                "suggestions": ["suggestion1", "suggestion2", "suggestion3"],
                "average_costs": {"item1": "cost1", "item2": "cost2"}
            }
            Only return valid JSON, no additional text."""
        ).with_model("openai", "gpt-4o-mini")
        
        # Create context prompt
        user_message = UserMessage(
            text=f"""Provide travel context and information for: '{query}'
            Include:
            1. Detailed contextual information
            2. 3-5 practical suggestions
            3. Average costs for relevant items (e.g., meal, coffee, transport)"""
        )
        
        # Get context
        context_response = await chat.send_message(user_message)
        
        # Parse the response
        import json
        try:
            context_data = json.loads(context_response.strip().replace("```json", "").replace("```", "").strip())
        except json.JSONDecodeError:
            # If JSON parsing fails, provide default values
            logging.warning("Failed to parse JSON response, using defaults")
            context_data = {
                "context": f"Information about {query}: This is a popular travel destination with many attractions and local experiences.",
                "suggestions": [
                    "Research local customs before visiting",
                    "Learn a few basic phrases in the local language",
                    "Try authentic local cuisine"
                ],
                "average_costs": {
                    "meal": "$10-20",
                    "coffee": "$3-5",
                    "local transport": "$2-5"
                }
            }
        
        # Calculate response time
        end_time = datetime.now()
        response_time = (end_time - start_time).total_seconds()
        
        return ContextResponse(
            query=query,
            context=context_data.get("context", f"Information about {query}"),
            suggestions=context_data.get("suggestions", ["Explore local markets", "Try street food", "Visit early morning"]),
            average_costs=context_data.get("average_costs", {"meal": "$10-15"}),
            response_time=round(response_time, 2)
        )
        
    except Exception as e:
        logging.error(f"Context retrieval error: {str(e)}")
        raise HTTPException(status_code=500, detail=f"Context retrieval failed: {str(e)}")

# Include the router in the main app
app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=os.environ.get('CORS_ORIGINS', '*').split(','),
    allow_methods=["*"],
    allow_headers=["*"],
)

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()