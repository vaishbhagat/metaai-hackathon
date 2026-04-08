import os
import json
import sys
from openai import OpenAI
from env import OpenEnv

# Read environment variables
API_BASE_URL = os.getenv("API_BASE_URL", "https://api.openai.com/v1")
MODEL_NAME = os.getenv("MODEL_NAME", "gpt-4o")
HF_TOKEN = os.getenv("HF_TOKEN")

client = OpenAI(
    api_key=HF_TOKEN,
    base_url=API_BASE_URL
)

def get_agent_action(observation, state):
    prompt = f"""
    You are a customer support agent. 
    Current Ticket: {observation.current_ticket.model_dump_json()}
    Knowledge Base: {observation.knowledge_base_snippet}
    
    Decide on the next action. 
    If it's a billing issue, categorize it.
    If it needs data extraction, extract it.
    If it needs a response, write one.
    
    Return a JSON object matching the Action model:
    {{
        "action_type": "categorize" | "extract_info" | "respond",
        "category": "billing" | "technical" | "account" | "general",
        "priority": "low" | "medium" | "high" | "urgent",
        "extracted_data": {{}},
        "response_text": ""
    }}
    """
    
    response = client.chat.completions.create(
        model=MODEL_NAME,
        messages=[{"role": "user", "content": prompt}],
        response_format={"type": "json_object"}
    )
    
    return json.loads(response.choices[0].message.content)

def main():
    env = OpenEnv()
    observation = env.reset()
    done = False
    total_reward = 0.0
    step_count = 0

    print(f"[START] Starting inference for {len(env.env.tasks)} tasks")

    while not done and step_count < 10:
        state = env.state()
        action_dict = get_agent_action(observation, state)
        
        observation, reward, done, info = env.step(action_dict)
        total_reward += reward.value
        step_count += 1
        
        print(f"[STEP] Step {step_count}: Task={info['task_id']}, Reward={reward.value}, Progress={reward.progress:.2f}")

    print(f"[END] Inference complete. Total Reward: {total_reward:.2f}, Steps: {step_count}")

if __name__ == "__main__":
    main()
