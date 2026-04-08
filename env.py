import uuid
from typing import Tuple, Dict, Any, Optional
from models import Observation, Action, Reward, Ticket
from tasks import get_tasks, Task

class CustomerSupportEnv:
    def __init__(self):
        self.tasks = get_tasks()
        self.current_task_idx = 0
        self.state_data = {}
        self.reset()

    def reset(self) -> Observation:
        self.current_task_idx = 0
        self.state_data = {
            "session_id": str(uuid.uuid4()),
            "completed_tasks": [],
            "total_reward": 0.0
        }
        return self._get_observation()

    def state(self) -> Dict[str, Any]:
        return {
            "current_task_id": self.tasks[self.current_task_idx].id,
            "current_task_difficulty": self.tasks[self.current_task_idx].difficulty,
            "session_id": self.state_data["session_id"],
            "total_reward": self.state_data["total_reward"]
        }

    def step(self, action: Action) -> Tuple[Observation, Reward, bool, Dict[str, Any]]:
        current_task = self.tasks[self.current_task_idx]
        
        # Grade the action
        score = current_task.grade(action)
        
        # Calculate reward
        reward_value = score
        if score < 0.2:
            reward_value = -0.1 # Penalty for poor performance
            
        reward = Reward(
            value=reward_value,
            reasoning=f"Action '{action.action_type}' graded with score {score:.2f} for task '{current_task.name}'",
            progress=(self.current_task_idx + score) / len(self.tasks)
        )
        
        self.state_data["total_reward"] += reward_value
        
        # Move to next task if score is sufficient or if it was a final attempt
        done = False
        if score >= 0.7:
            self.current_task_idx += 1
            if self.current_task_idx >= len(self.tasks):
                done = True
                self.current_task_idx = len(self.tasks) - 1 # Stay at last task
        
        obs = self._get_observation()
        info = {"task_score": score, "task_id": current_task.id}
        
        return obs, reward, done, info

    def _get_observation(self) -> Observation:
        task = self.tasks[self.current_task_idx]
        return Observation(
            current_ticket=task.ticket,
            history=self.state_data["completed_tasks"],
            knowledge_base_snippet="Standard operating procedure for " + task.ticket.subject if task.ticket.subject else "General support guidelines"
        )

# OpenEnv Interface Wrapper
class OpenEnv:
    def __init__(self):
        self.env = CustomerSupportEnv()

    def reset(self) -> Observation:
        return self.env.reset()

    def step(self, action_dict: Dict[str, Any]) -> Tuple[Observation, Reward, bool, Dict[str, Any]]:
        action = Action(**action_dict)
        return self.env.step(action)

    def state(self) -> Dict[str, Any]:
        return self.env.state()
