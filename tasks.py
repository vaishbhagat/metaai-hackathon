from typing import List, Dict, Any
from models import Ticket, TicketCategory, TicketPriority

class Task:
    def __init__(self, id: str, name: str, description: str, difficulty: str, ticket: Ticket, expected_output: Dict[str, Any]):
        self.id = id
        self.name = name
        self.description = description
        self.difficulty = difficulty
        self.ticket = ticket
        self.expected_output = expected_output

    def grade(self, action: Any) -> float:
        raise NotImplementedError

class CategorizationTask(Task):
    def grade(self, action: Any) -> float:
        if action.action_type != "categorize":
            return 0.0
        
        score = 0.0
        if action.category == self.expected_output.get("category"):
            score += 0.7
        if action.priority == self.expected_output.get("priority"):
            score += 0.3
        return score

class ExtractionTask(Task):
    def grade(self, action: Any) -> float:
        if action.action_type != "extract_info":
            return 0.0
        
        score = 0.0
        expected_data = self.expected_output.get("extracted_data", {})
        actual_data = action.extracted_data or {}
        
        if not expected_data:
            return 1.0
            
        matches = 0
        for k, v in expected_data.items():
            if actual_data.get(k) == v:
                matches += 1
        
        score = matches / len(expected_data)
        return score

class FullResolutionTask(Task):
    def grade(self, action: Any) -> float:
        if action.action_type != "respond":
            return 0.0
        
        # Simple heuristic for response quality
        score = 0.0
        response = action.response_text or ""
        
        # Check for politeness markers
        politeness_markers = ["hello", "thank you", "sorry", "regards", "best", "help"]
        matches = sum(1 for marker in politeness_markers if marker in response.lower())
        score += min(0.4, matches * 0.1)
        
        # Check if it addresses the core issue (mock check)
        keywords = self.expected_output.get("keywords", [])
        if keywords:
            keyword_matches = sum(1 for kw in keywords if kw.lower() in response.lower())
            score += (keyword_matches / len(keywords)) * 0.6
        else:
            score += 0.6 # Default if no keywords specified
            
        return score

def get_tasks() -> List[Task]:
    return [
        CategorizationTask(
            id="task_1",
            name="Basic Triage",
            description="Categorize the incoming billing inquiry.",
            difficulty="easy",
            ticket=Ticket(
                id="t1",
                content="I was charged twice for my subscription this month. Can you help?",
                sender_email="user@example.com",
                timestamp="2026-04-08T10:00:00Z",
                subject="Double charge"
            ),
            expected_output={"category": TicketCategory.BILLING, "priority": TicketPriority.HIGH}
        ),
        ExtractionTask(
            id="task_2",
            name="Data Extraction",
            description="Extract the Order ID and User Email from the technical support request.",
            difficulty="medium",
            ticket=Ticket(
                id="t2",
                content="My order #ORD-9928 is stuck in 'Processing'. My email is john.doe@gmail.com. Please fix this.",
                sender_email="john.doe@gmail.com",
                timestamp="2026-04-08T11:00:00Z",
                subject="Order stuck"
            ),
            expected_output={
                "extracted_data": {
                    "order_id": "ORD-9928",
                    "email": "john.doe@gmail.com"
                }
            }
        ),
        FullResolutionTask(
            id="task_3",
            name="Complete Resolution",
            description="Respond to the account recovery request politely and provide the next steps.",
            difficulty="hard",
            ticket=Ticket(
                id="t3",
                content="I forgot my password and I can't access my account. I've tried the reset link but it didn't arrive.",
                sender_email="lost_user@example.com",
                timestamp="2026-04-08T12:00:00Z",
                subject="Account access"
            ),
            expected_output={
                "keywords": ["password", "reset", "link", "verify", "identity"]
            }
        )
    ]
