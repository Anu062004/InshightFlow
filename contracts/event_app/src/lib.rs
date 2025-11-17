use serde::{Deserialize, Serialize};
use std::{collections::HashMap, time::SystemTime};

#[derive(Clone, Debug, Deserialize, Serialize)]
pub struct Source {
    pub url: String,
    pub text: String,
    pub confidence: f32,
}

#[derive(Clone, Debug, Deserialize, Serialize)]
pub enum EventStatus {
    Pending,
    Verified,
    Disputed,
    Resolved { result: bool },
}

#[derive(Clone, Debug, Deserialize, Serialize)]
pub struct Event {
    pub id: String,
    pub title: String,
    pub summary: String,
    pub created_at: SystemTime,
    pub sources: Vec<Source>,
    pub ai_confidence: f32,
    pub status: EventStatus,
}

#[derive(Clone, Debug, Deserialize, Serialize)]
pub struct Vote {
    pub event_id: String,
    pub voter: String,
    pub vote: bool,
    pub stake: u128,
    pub timestamp: SystemTime,
}

#[derive(Clone, Debug, Deserialize, Serialize)]
pub enum EventOperation {
    CreateEvent {
        id: String,
        title: String,
        summary: String,
        sources: Vec<Source>,
        confidence: f32,
    },
    CastVote {
        event_id: String,
        voter: String,
        vote: bool,
        stake: u128,
    },
    AddSource {
        event_id: String,
        source: Source,
    },
    ResolveEvent {
        event_id: String,
        result: bool,
    },
}

#[derive(Clone, Debug, Deserialize, Serialize)]
pub enum EventMessage {
    EventCreated { event: Event },
    VoteCast { vote: Vote },
    EventResolved { event_id: String, result: bool },
}

pub struct EventApp {
    events: HashMap<String, Event>,
    votes: HashMap<String, Vec<Vote>>,
}

impl Default for EventApp {
    fn default() -> Self {
        Self {
            events: HashMap::new(),
            votes: HashMap::new(),
        }
    }
}