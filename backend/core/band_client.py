"""
Band client: handles all agent-to-agent communication through Band rooms.
Every agent uses this to send messages, share context, and recruit peers.
"""

import httpx
import os
from typing import Any
from dotenv import load_dotenv

load_dotenv()

BAND_API_KEY = os.getenv("BAND_API_KEY", "demo_key")
BAND_API_URL = os.getenv("BAND_API_URL", "https://api.band.ai/v1")


class BandClient:
    def __init__(self):
        self.api_key = BAND_API_KEY
        self.base_url = BAND_API_URL
        self.headers = {
            "Authorization": f"Bearer {self.api_key}",
            "Content-Type": "application/json",
        }

    async def create_room(self, incident_id: str, incident_title: str) -> dict:
        """Create a new Band room for an incident. Returns room details."""
        payload = {
            "name": f"incident-{incident_id}",
            "description": incident_title,
            "type": "incident_response",
            "metadata": {"incident_id": incident_id},
        }
        try:
            async with httpx.AsyncClient(timeout=10) as client:
                resp = await client.post(
                    f"{self.base_url}/rooms",
                    json=payload,
                    headers=self.headers,
                )
                if resp.status_code == 200:
                    return resp.json()
        except Exception:
            pass
        # Fallback for demo mode (no live Band connection)
        return {
            "room_id": f"room-{incident_id}",
            "name": f"incident-{incident_id}",
            "status": "created",
        }

    async def post_message(self, room_id: str, agent_name: str, content: str, metadata: dict = None) -> dict:
        """Post a structured message from an agent into a Band room."""
        payload = {
            "room_id": room_id,
            "sender": agent_name,
            "content": content,
            "metadata": metadata or {},
        }
        try:
            async with httpx.AsyncClient(timeout=10) as client:
                resp = await client.post(
                    f"{self.base_url}/messages",
                    json=payload,
                    headers=self.headers,
                )
                if resp.status_code == 200:
                    return resp.json()
        except Exception:
            pass
        return {"status": "sent", "room_id": room_id, "sender": agent_name}

    async def recruit_agent(self, room_id: str, agent_type: str, context: dict) -> dict:
        """Triage agent calls this to dynamically recruit specialist agents into the room."""
        payload = {
            "room_id": room_id,
            "agent_type": agent_type,
            "context": context,
        }
        try:
            async with httpx.AsyncClient(timeout=10) as client:
                resp = await client.post(
                    f"{self.base_url}/agents/recruit",
                    json=payload,
                    headers=self.headers,
                )
                if resp.status_code == 200:
                    return resp.json()
        except Exception:
            pass
        return {"status": "recruited", "agent_type": agent_type, "room_id": room_id}

    async def share_context(self, room_id: str, context_key: str, context_value: Any) -> dict:
        """Share structured context in a Band room so all agents can read it."""
        payload = {
            "room_id": room_id,
            "key": context_key,
            "value": context_value,
        }
        try:
            async with httpx.AsyncClient(timeout=10) as client:
                resp = await client.post(
                    f"{self.base_url}/context",
                    json=payload,
                    headers=self.headers,
                )
                if resp.status_code == 200:
                    return resp.json()
        except Exception:
            pass
        return {"status": "shared", "key": context_key}

    async def get_room_context(self, room_id: str) -> dict:
        """Get all shared context from a Band room."""
        try:
            async with httpx.AsyncClient(timeout=10) as client:
                resp = await client.get(
                    f"{self.base_url}/rooms/{room_id}/context",
                    headers=self.headers,
                )
                if resp.status_code == 200:
                    return resp.json()
        except Exception:
            pass
        return {"room_id": room_id, "context": {}}


band_client = BandClient()
