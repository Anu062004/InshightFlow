use serde::{Deserialize, Serialize};
use std::collections::HashMap;

#[derive(Clone, Debug, Deserialize, Serialize)]
pub struct Reputation {
    pub user: String,
    pub score: i32,
    pub history: Vec<i32>, // Delta changes
}

#[derive(Clone, Debug, Deserialize, Serialize)]
pub enum ReputationOperation {
    Update { user: String, delta: i32 },
}

#[derive(Clone, Debug, Deserialize, Serialize)]
pub enum ReputationMessage {
    ReputationUpdated { user: String, delta: i32, new_score: i32 },
}

pub struct ReputationApp {
    reputations: HashMap<String, Reputation>,
}

impl Default for ReputationApp {
    fn default() -> Self {
        Self {
            reputations: HashMap::new(),
        }
    }
}
