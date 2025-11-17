use serde::{Deserialize, Serialize};
use std::{collections::HashMap, time::SystemTime};

#[derive(Clone, Debug, Deserialize, Serialize)]
pub struct Market {
    pub id: String,
    pub event_id: String,
    pub outcome_question: String,
    pub deadline: SystemTime,
    pub yes_pool: u128,
    pub no_pool: u128,
    pub liquidity: u128,
    pub resolved: bool,
    pub winning_outcome: Option<bool>,
}

#[derive(Clone, Debug, Deserialize, Serialize)]
pub struct Bet {
    pub market_id: String,
    pub bettor: String,
    pub outcome: bool,
    pub amount: u128,
    pub timestamp: SystemTime,
}

#[derive(Clone, Debug, Deserialize, Serialize)]
pub enum MarketOperation {
    CreateMarket {
        market_id: String,
        event_id: String,
        outcome_question: String,
        deadline: SystemTime,
    },
    PlaceBet {
        market_id: String,
        outcome: bool,
        amount: u128,
    },
    ResolveMarket {
        market_id: String,
        winning_outcome: bool,
    },
    Claim {
        market_id: String,
        claimant: String,
    },
}

#[derive(Clone, Debug, Deserialize, Serialize)]
pub enum MarketMessage {
    MarketCreated { market: Market },
    BetPlaced { bet: Bet },
    MarketResolved { market_id: String, winning_outcome: bool },
}

pub struct MarketApp {
    markets: HashMap<String, Market>,
    bets: HashMap<String, Vec<Bet>>,
    user_bets: HashMap<(String, String), u128>, // (market_id, user) -> total bet amount
}

impl Default for MarketApp {
    fn default() -> Self {
        Self {
            markets: HashMap::new(),
            bets: HashMap::new(),
            user_bets: HashMap::new(),
        }
    }
}
