from pydantic import BaseModel, Field
from typing import List, Optional, Dict, Any
from enum import Enum

class TicketCategory(str, Enum):
    BILLING = "billing"
    TECHNICAL = "technical"
    ACCOUNT = "account"
    GENERAL = "general"

class TicketPriority(str, Enum):
    LOW = "low"
    MEDIUM = "medium"
    HIGH = "high"
    URGENT = "urgent"

class Ticket(BaseModel):
    id: str
    content: str
    sender_email: str
    timestamp: str
    subject: Optional[str] = None

class Observation(BaseModel):
    current_ticket: Ticket
    history: List[Dict[str, Any]] = []
    knowledge_base_snippet: Optional[str] = None
    available_actions: List[str] = ["categorize", "extract_info", "respond"]

class Action(BaseModel):
    action_type: str = Field(..., description="Type of action: categorize, extract_info, or respond")
    category: Optional[TicketCategory] = None
    priority: Optional[TicketPriority] = None
    extracted_data: Optional[Dict[str, Any]] = None
    response_text: Optional[str] = None

class Reward(BaseModel):
    value: float = Field(..., ge=-1.0, le=1.0)
    reasoning: str
    progress: float = Field(..., ge=0.0, le=1.0)
