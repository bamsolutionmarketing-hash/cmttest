// This script generates sample CSV and theory cards for development/testing.
// Run with: npx tsx scripts/generate-sample-data.ts

import fs from 'fs';
import path from 'path';

const HEADERS = 'ID,Module,Domain,Exam_Set,CMT_Section,Topic,Question,Correct_Answer,Distractor_1,Distractor_2,Distractor_3,Difficulty,Is_Math,Explanation';

interface QuestionSeed {
  q: string;
  a: string;
  d1: string;
  d2: string;
  d3: string;
  diff: string;
  math: boolean;
  explanation: string;
}

// Domain A seeds — enough for 50+ questions
const domainA: QuestionSeed[] = [
  { q:"What is the primary function of a broker?", a:"To execute orders on behalf of clients", d1:"To provide trading signals", d2:"To set market prices", d3:"To regulate exchanges", diff:"easy", math:false, explanation:"Brokers act as intermediaries, executing buy and sell orders for their clients." },
  { q:"In EUR/USD, which is the quote currency?", a:"USD", d1:"EUR", d2:"JPY", d3:"GBP", diff:"easy", math:false, explanation:"The second currency in a pair is always the quote currency." },
  { q:"What does Liquidity refer to?", a:"Ease of entering/exiting trades without price distortion", d1:"The total volume of trades", d2:"The spread between bid and ask", d3:"The leverage ratio", diff:"easy", math:false, explanation:"Liquidity measures how easily you can buy or sell without significantly moving the price." },
  { q:"What is the Bid price?", a:"The price at which you can sell", d1:"The price at which you can buy", d2:"The spread cost", d3:"The margin requirement", diff:"easy", math:false, explanation:"Bid is the highest price a buyer is willing to pay — what you receive when selling." },
  { q:"What is the Ask price?", a:"The price at which you can buy", d1:"The price at which you can sell", d2:"The pip value", d3:"The leverage", diff:"easy", math:false, explanation:"Ask is the lowest price a seller will accept — what you pay when buying." },
  { q:"A Pip in most currency pairs is the:", a:"4th decimal place", d1:"2nd decimal place", d2:"1st decimal place", d3:"3rd decimal place", diff:"easy", math:false, explanation:"For most pairs like EUR/USD, 1 pip = 0.0001 (the 4th decimal)." },
  { q:"What is a Nano Lot?", a:"100 units", d1:"1,000 units", d2:"10,000 units", d3:"100,000 units", diff:"medium", math:false, explanation:"Nano = 100, Micro = 1,000, Mini = 10,000, Standard = 100,000 units." },
  { q:"Leverage of 1:500 means for every $1 you control:", a:"$500", d1:"$50", d2:"$5,000", d3:"$5", diff:"easy", math:false, explanation:"1:500 leverage means $1 of your capital controls $500 of market position." },
  { q:"What is the Swap or Rollover fee?", a:"Interest paid or earned for holding positions overnight", d1:"The spread cost", d2:"Commission per trade", d3:"Margin call penalty", diff:"medium", math:false, explanation:"Swap is the interest rate differential between two currencies, charged daily for overnight positions." },
  { q:"Which pair is nicknamed 'The Cable'?", a:"GBP/USD", d1:"EUR/USD", d2:"USD/JPY", d3:"AUD/USD", diff:"medium", math:false, explanation:"GBP/USD is called 'Cable' due to the transatlantic cable that transmitted exchange rates between London and New York." },
  { q:"What is a Cross Pair?", a:"A pair without USD", d1:"A pair with USD", d2:"An exotic pair", d3:"A commodity pair", diff:"easy", math:false, explanation:"Cross pairs (minors) are any forex pair that does not include the US Dollar." },
  { q:"What is an Exotic pair?", a:"Major currency paired with emerging economy currency", d1:"Two major currencies", d2:"Cryptocurrency pairs", d3:"Commodity pairs", diff:"medium", math:false, explanation:"Exotics combine a major currency (USD, EUR) with a developing economy currency (TRY, ZAR)." },
  { q:"What is a Market Order?", a:"An order executed immediately at current price", d1:"An order waiting for a specific price", d2:"An order that expires daily", d3:"A limit order", diff:"easy", math:false, explanation:"Market orders execute instantly at the best available price." },
  { q:"A Buy Limit is placed where relative to current price?", a:"Below", d1:"Above", d2:"At", d3:"Anywhere", diff:"medium", math:false, explanation:"Buy Limit orders are placed below current price to buy at a lower price." },
  { q:"A Buy Stop is placed where relative to current price?", a:"Above", d1:"Below", d2:"At", d3:"Anywhere", diff:"medium", math:false, explanation:"Buy Stop orders are placed above current price to catch breakouts." },
  { q:"What is Slippage?", a:"Execution at a different price than requested", d1:"The spread cost", d2:"Commission", d3:"Swap fee", diff:"medium", math:false, explanation:"Slippage occurs when market conditions change between order placement and execution." },
  { q:"What is a Trailing Stop?", a:"A stop loss that moves automatically with price", d1:"A fixed stop loss", d2:"A take profit order", d3:"A pending order", diff:"medium", math:false, explanation:"Trailing stops follow favorable price movement and lock in profit as the trade moves in your favor." },
  { q:"What is a CFD?", a:"Contract For Difference", d1:"Certificate of Fixed Deposit", d2:"Centralized Fund Distribution", d3:"Conditional Forward Deal", diff:"easy", math:false, explanation:"CFDs let you speculate on price movement without owning the underlying asset." },
  { q:"In a CFD, do you own the underlying asset?", a:"No", d1:"Yes", d2:"Only in some cases", d3:"Only with leverage", diff:"easy", math:false, explanation:"CFDs are derivative contracts — you trade the price difference, not the asset itself." },
  { q:"What is the standard unit size for a Mini Lot?", a:"10,000 units", d1:"1,000 units", d2:"100,000 units", d3:"100 units", diff:"easy", math:false, explanation:"Mini Lot = 10,000 units of base currency." },
  { q:"What does OTC mean?", a:"Over-the-Counter — decentralized trading", d1:"On-The-Clock", d2:"Open Trading Channel", d3:"Official Trade Center", diff:"easy", math:false, explanation:"OTC markets have no central exchange; trades happen directly between parties." },
  { q:"Which session has the highest liquidity for EUR/USD?", a:"London/New York overlap", d1:"Asian session", d2:"Sydney session", d3:"Tokyo session", diff:"medium", math:false, explanation:"The London/NY overlap (8AM-12PM EST) has the highest trading volume globally." },
  { q:"What is Free Margin?", a:"Equity minus Used Margin", d1:"Total balance", d2:"Deposited amount", d3:"Profit only", diff:"medium", math:false, explanation:"Free Margin = Account Equity - Used Margin. It shows how much capital is available for new trades." },
  { q:"What triggers a Margin Call?", a:"Equity falls below required margin", d1:"Profit exceeds 100%", d2:"Spread widens", d3:"Leverage changes", diff:"medium", math:false, explanation:"A Margin Call warns that your account doesn't have enough equity to maintain open positions." },
  { q:"What is Negative Balance Protection?", a:"You cannot lose more than your deposit", d1:"You never lose money", d2:"The broker covers your losses", d3:"Leverage is unlimited", diff:"medium", math:false, explanation:"NBP ensures your account balance cannot go below zero even in extreme market moves." },
  { q:"What is a Pip value for a Standard Lot on EUR/USD?", a:"Approximately $10", d1:"$1", d2:"$100", d3:"$0.10", diff:"easy", math:false, explanation:"For EUR/USD, 1 pip on a Standard Lot (100K units) = $10." },
  { q:"What is the spread?", a:"The difference between Bid and Ask price", d1:"The commission fee", d2:"The leverage ratio", d3:"The swap rate", diff:"easy", math:false, explanation:"Spread is the broker's markup — the cost of entering a trade." },
  { q:"An ECN broker provides:", a:"Direct market access via electronic network", d1:"Guaranteed fills", d2:"Fixed spreads", d3:"Free swaps", diff:"medium", math:false, explanation:"ECN (Electronic Communication Network) connects traders directly to liquidity providers." },
  { q:"What is a Gap in the market?", a:"A space where no trading occurred between sessions", d1:"A chart pattern", d2:"A trend reversal", d3:"A type of candle", diff:"medium", math:false, explanation:"Gaps appear as empty spaces on charts, typically occurring over weekends or around major news." },
  { q:"What does Going Long mean?", a:"Buying with expectation price will rise", d1:"Selling", d2:"Holding for months", d3:"Using high leverage", diff:"easy", math:false, explanation:"Going Long = Buying. You profit when price goes up." },
  { q:"What does Going Short mean?", a:"Selling with expectation price will fall", d1:"Buying", d2:"Closing a position", d3:"Using low leverage", diff:"easy", math:false, explanation:"Going Short = Selling. You profit when price goes down." },
  { q:"What is the base currency in AUD/USD?", a:"AUD", d1:"USD", d2:"EUR", d3:"JPY", diff:"easy", math:false, explanation:"The first currency listed in a pair is always the base currency." },
  { q:"Hawkish monetary policy means:", a:"Tightening — higher interest rates", d1:"Easing — lower rates", d2:"No change in rates", d3:"Quantitative easing", diff:"medium", math:false, explanation:"Hawkish = central bank favors raising rates to combat inflation." },
  { q:"Dovish monetary policy means:", a:"Easing — lower interest rates", d1:"Tightening — higher rates", d2:"Quantitative tightening", d3:"Fiscal austerity", diff:"medium", math:false, explanation:"Dovish = central bank favors lower rates to stimulate growth." },
  { q:"What is NFP?", a:"Non-Farm Payrolls — US jobs data", d1:"Net Financial Position", d2:"National Fiscal Policy", d3:"New Fund Placement", diff:"medium", math:false, explanation:"NFP is the most important monthly US economic indicator, measuring employment outside farming." },
  { q:"What time does the Forex market open on Sunday?", a:"5 PM EST", d1:"8 AM EST", d2:"12 AM EST", d3:"9 AM EST", diff:"hard", math:false, explanation:"Forex opens Sunday 5 PM EST when the Sydney/Wellington session begins." },
  { q:"Who are Liquidity Providers?", a:"Entities that quote prices and facilitate trading volume", d1:"Retail traders", d2:"Regulators", d3:"Brokers only", diff:"medium", math:false, explanation:"LPs (usually large banks) provide continuous buy/sell quotes to keep markets liquid." },
  { q:"What is a Safe Haven currency?", a:"A currency that strengthens during market panic (JPY, CHF, USD)", d1:"A high-yield currency", d2:"An exotic currency", d3:"A pegged currency", diff:"medium", math:false, explanation:"Safe havens attract capital during crises due to their perceived stability." },
  { q:"What is a Carry Trade?", a:"Borrowing low-interest currency to buy high-interest currency", d1:"Buying and selling the same pair", d2:"Hedging with two pairs", d3:"Arbitrage trading", diff:"hard", math:false, explanation:"Carry trades profit from the interest rate differential between two currencies." },
  { q:"If EUR/USD moves from 1.1000 to 1.1005, how many pips?", a:"5", d1:"50", d2:"0.5", d3:"500", diff:"easy", math:true, explanation:"Each pip = 0.0001, so 1.1005 - 1.1000 = 0.0005 = 5 pips." },
  { q:"What is Market Depth?", a:"The volume of orders at different price levels", d1:"The spread width", d2:"The daily range", d3:"The leverage available", diff:"hard", math:false, explanation:"Market depth (Level 2 data) shows pending buy and sell orders at various prices." },
  { q:"A Guaranteed Stop Loss:", a:"Executes at exact price regardless of gaps", d1:"Is free of charge", d2:"Moves automatically", d3:"Cancels after one day", diff:"hard", math:false, explanation:"Guaranteed stops protect against slippage/gaps but usually cost an extra premium." },
  { q:"What is an IPO?", a:"Initial Public Offering", d1:"Integrated Price Option", d2:"Internal Profit Order", d3:"Indexed Portfolio Offering", diff:"easy", math:false, explanation:"IPO = a company offering shares to the public for the first time." },
  { q:"What is the VIX index?", a:"A measure of S&P 500 expected volatility (Fear Index)", d1:"A stock index", d2:"A bond yield indicator", d3:"A currency strength index", diff:"medium", math:false, explanation:"VIX measures market expectations of 30-day volatility, often called the Fear Index." },
  { q:"What is a Dividend?", a:"A payment to shareholders from company profits", d1:"A trading fee", d2:"A margin requirement", d3:"A type of spread", diff:"easy", math:false, explanation:"Dividends are portions of company earnings distributed to shareholders periodically." },
  { q:"What is Short Selling?", a:"Selling an asset you don't own", d1:"Buying for the long term", d2:"Closing a long position", d3:"Hedging a position", diff:"easy", math:false, explanation:"Short selling involves borrowing shares, selling them, then buying back later at a lower price." },
  { q:"Contango means:", a:"Futures price is higher than spot price", d1:"Spot price is higher than futures", d2:"Prices are equal", d3:"Markets are closed", diff:"hard", math:false, explanation:"In contango, future delivery costs more than current spot — normal for most commodities." },
  { q:"What is Backwardation?", a:"Spot price is higher than futures price", d1:"Futures price is higher", d2:"A chart pattern", d3:"A type of order", diff:"hard", math:false, explanation:"Backwardation signals current scarcity — the market pays a premium for immediate delivery." },
  { q:"ETF stands for:", a:"Exchange Traded Fund", d1:"Electronic Trading Facility", d2:"Equity Transfer Function", d3:"External Trade Format", diff:"easy", math:false, explanation:"ETFs are funds that trade on exchanges like stocks, tracking indices, sectors, or commodities." },
  { q:"What does the S&P 500 track?", a:"Top 500 US companies by market cap", d1:"30 large US companies", d2:"Technology stocks only", d3:"European companies", diff:"easy", math:false, explanation:"The S&P 500 is a market-cap-weighted index of the 500 largest US publicly traded companies." },
];

// I'll create more seeds for domains B, C, D with similar patterns
function generateRows(domain: string, section: string, topicPrefix: string, seeds: QuestionSeed[], startId: number): string[] {
  return seeds.map((s, i) => {
    const id = startId + i;
    const topicNum = (i % 5) + 1;
    const topic = `${topicPrefix}.${topicNum}`;
    const examSet = `${domain}${Math.ceil((i+1)/10)}`;
    // Escape commas in fields by wrapping in quotes
    const esc = (v: string) => `"${v.replace(/"/g, '""')}"`;
    return [id, esc(`Module ${domain}`), domain, examSet, section, topic,
      esc(s.q), esc(s.a), esc(s.d1), esc(s.d2), esc(s.d3),
      s.diff, s.math ? 'true' : 'false', esc(s.explanation)
    ].join(',');
  });
}

// Domain B seeds
const domainB: QuestionSeed[] = [
  { q:"An Uptrend is defined by:", a:"Higher Highs and Higher Lows", d1:"Lower Highs and Lower Lows", d2:"Equal Highs", d3:"Random movement", diff:"easy", math:false, explanation:"An uptrend shows progressively higher peaks and higher troughs." },
  { q:"A Downtrend is defined by:", a:"Lower Highs and Lower Lows", d1:"Higher Highs and Higher Lows", d2:"Sideways movement", d3:"Random fluctuation", diff:"easy", math:false, explanation:"A downtrend shows progressively lower peaks and lower troughs." },
  { q:"A Doji candle indicates:", a:"Indecision — open and close are nearly equal", d1:"Strong buying", d2:"Strong selling", d3:"A breakout", diff:"easy", math:false, explanation:"Doji shows neither buyers nor sellers won the session." },
  { q:"A Hammer pattern appears at:", a:"The bottom of a downtrend", d1:"The top of an uptrend", d2:"During consolidation", d3:"Any location", diff:"easy", math:false, explanation:"Hammer is a bullish reversal pattern at bottoms with a long lower wick." },
  { q:"A Shooting Star indicates:", a:"Bearish rejection at a top", d1:"Bullish continuation", d2:"Consolidation", d3:"A breakout", diff:"easy", math:false, explanation:"Shooting Star has a small body and long upper wick, signaling sellers pushed back at highs." },
  { q:"What is Support?", a:"A floor where buying exceeds selling", d1:"A ceiling for price", d2:"A trend reversal", d3:"A chart pattern", diff:"easy", math:false, explanation:"Support is a price level where demand is strong enough to prevent further decline." },
  { q:"What is Resistance?", a:"A ceiling where selling exceeds buying", d1:"A floor for price", d2:"A trend continuation", d3:"A type of order", diff:"easy", math:false, explanation:"Resistance is a price level where supply is strong enough to prevent further advance." },
  { q:"A Double Top signals:", a:"A bearish reversal", d1:"A bullish reversal", d2:"Continuation", d3:"Consolidation", diff:"easy", math:false, explanation:"Double Top forms an M shape at a high, signaling the uptrend is exhausted." },
  { q:"A Double Bottom signals:", a:"A bullish reversal", d1:"A bearish reversal", d2:"Sideways movement", d3:"A breakout failure", diff:"easy", math:false, explanation:"Double Bottom forms a W shape at a low, signaling the downtrend is ending." },
  { q:"Head and Shoulders is a:", a:"Reversal pattern", d1:"Continuation pattern", d2:"Consolidation pattern", d3:"A type of indicator", diff:"easy", math:false, explanation:"H&S has three peaks (left shoulder, head, right shoulder) signaling trend reversal." },
  { q:"What is a Breakout?", a:"Price moving beyond a defined boundary", d1:"A gap down", d2:"A reversal", d3:"A trend continuation only", diff:"easy", math:false, explanation:"Breakouts occur when price closes beyond established support or resistance levels." },
  { q:"A Flag pattern is a:", a:"Continuation pattern", d1:"Reversal pattern", d2:"Neutral pattern", d3:"An indicator", diff:"medium", math:false, explanation:"Flags are brief pauses within a strong trend before the trend continues." },
  { q:"Rising Wedge is typically:", a:"Bearish", d1:"Bullish", d2:"Neutral", d3:"Continuation only", diff:"medium", math:false, explanation:"Rising Wedge narrows upward but typically breaks down — bearish reversal." },
  { q:"What is Role Reversal in S/R?", a:"Support becomes Resistance or vice versa", d1:"A trend change", d2:"A pattern completion", d3:"A volume spike", diff:"medium", math:false, explanation:"Once a support level breaks, it often acts as resistance and vice versa." },
  { q:"Volume typically does what during a valid breakout?", a:"Increases", d1:"Decreases", d2:"Stays the same", d3:"Becomes zero", diff:"easy", math:false, explanation:"High volume confirms conviction behind a breakout move." },
  { q:"A Morning Star is a:", a:"Bullish reversal pattern (3 candles)", d1:"Bearish reversal pattern", d2:"Continuation pattern", d3:"A single candle pattern", diff:"medium", math:false, explanation:"Morning Star: large bearish → small body → large bullish. Signals bottom reversal." },
  { q:"An Evening Star is a:", a:"Bearish reversal pattern (3 candles)", d1:"Bullish reversal pattern", d2:"Continuation pattern", d3:"A single candle pattern", diff:"medium", math:false, explanation:"Evening Star: large bullish → small body → large bearish. Signals top reversal." },
  { q:"Bullish Engulfing requires:", a:"A small bearish candle followed by a larger bullish candle", d1:"Two bullish candles", d2:"A single large candle", d3:"A gap up", diff:"medium", math:false, explanation:"The bullish candle's body must completely engulf the prior bearish candle's body." },
  { q:"A Symmetrical Triangle is a:", a:"Continuation or neutral pattern", d1:"Always bullish", d2:"Always bearish", d3:"A reversal only", diff:"medium", math:false, explanation:"Symmetrical Triangles can break either way — they show converging indecision." },
  { q:"An Ascending Triangle is typically:", a:"Bullish", d1:"Bearish", d2:"Neutral", d3:"A reversal", diff:"medium", math:false, explanation:"Ascending Triangle has a flat top resistance with rising lows — buyers getting aggressive." },
  { q:"What is Price Action trading?", a:"Trading based purely on price movement without lagging indicators", d1:"Using only oscillators", d2:"Fundamental analysis", d3:"Algorithmic trading", diff:"medium", math:false, explanation:"Price Action relies on candlesticks, patterns, and S/R rather than calculated indicators." },
  { q:"A Marubozu candle has:", a:"No wicks/shadows — strong momentum", d1:"Long wicks on both sides", d2:"A tiny body", d3:"Equal open and close", diff:"medium", math:false, explanation:"Marubozu shows pure directional momentum with no price rejection during the session." },
  { q:"Inside Bar indicates:", a:"Consolidation — potential breakout imminent", d1:"Strong trend", d2:"Reversal confirmed", d3:"High volatility", diff:"medium", math:false, explanation:"Inside Bar's range is entirely within the prior bar — coiling energy before a move." },
  { q:"What is a Channel?", a:"Two parallel trendlines containing price", d1:"A single trendline", d2:"A chart pattern", d3:"An indicator", diff:"easy", math:false, explanation:"Channels form when price bounces between parallel support and resistance trendlines." },
  { q:"Dow Theory Phase 1 is:", a:"Accumulation", d1:"Distribution", d2:"Public Participation", d3:"Panic", diff:"medium", math:false, explanation:"Accumulation is when smart money buys before the public recognizes the trend." },
  { q:"A Trend Line requires minimum:", a:"2 points of contact", d1:"1 point", d2:"5 points", d3:"10 points", diff:"easy", math:false, explanation:"Two touchpoints define a trendline; three or more touches confirm its validity." },
  { q:"Three White Soldiers signals:", a:"Strong bullish momentum", d1:"Bearish reversal", d2:"Consolidation", d3:"Indecision", diff:"medium", math:false, explanation:"Three consecutive bullish candles with higher closes signal strong buying pressure." },
  { q:"Three Black Crows signals:", a:"Strong bearish momentum", d1:"Bullish reversal", d2:"Consolidation", d3:"Indecision", diff:"medium", math:false, explanation:"Three consecutive bearish candles with lower closes signal strong selling pressure." },
  { q:"Fibonacci Retracement levels include:", a:"38.2%, 50%, and 61.8%", d1:"25%, 50%, 75%", d2:"10%, 20%, 30%", d3:"40%, 60%, 80%", diff:"medium", math:false, explanation:"Key Fibonacci levels are derived from the golden ratio and mark likely pullback zones." },
  { q:"A Descending Triangle is typically:", a:"Bearish", d1:"Bullish", d2:"Neutral", d3:"A continuation only", diff:"medium", math:false, explanation:"Descending Triangle has flat bottom support with lower highs — sellers getting aggressive." },
  { q:"OBV stands for:", a:"On Balance Volume", d1:"Open Bid Value", d2:"Oscillating Band Volume", d3:"Order Book Volume", diff:"medium", math:false, explanation:"OBV is a cumulative volume indicator that adds volume on up days and subtracts on down days." },
  { q:"What is a Fakeout?", a:"A false breakout that quickly reverses", d1:"A valid breakout", d2:"A gap fill", d3:"A trend continuation", diff:"medium", math:false, explanation:"Fakeouts trap traders who enter on the breakout, then reverse to stop them out." },
  { q:"RSI stands for:", a:"Relative Strength Index", d1:"Real Signal Indicator", d2:"Rate of Speed Index", d3:"Reversal Strength Indicator", diff:"easy", math:false, explanation:"RSI measures the speed and magnitude of price changes on a 0-100 scale." },
  { q:"RSI above 70 indicates:", a:"Overbought conditions", d1:"Oversold conditions", d2:"Neutral", d3:"Low volatility", diff:"easy", math:false, explanation:"RSI above 70 suggests the asset may be overvalued and due for a pullback." },
  { q:"RSI below 30 indicates:", a:"Oversold conditions", d1:"Overbought conditions", d2:"Neutral", d3:"High volatility", diff:"easy", math:false, explanation:"RSI below 30 suggests the asset may be undervalued and due for a bounce." },
  { q:"MACD stands for:", a:"Moving Average Convergence Divergence", d1:"Market Analysis Calculation Device", d2:"Momentum And Change Detector", d3:"Moving Average Cross Direction", diff:"easy", math:false, explanation:"MACD tracks the relationship between two exponential moving averages." },
  { q:"A Golden Cross is when:", a:"50 MA crosses above 200 MA", d1:"200 MA crosses above 50 MA", d2:"Price crosses above MA", d3:"Two oscillators cross", diff:"easy", math:false, explanation:"Golden Cross is a major bullish signal when the faster MA crosses above the slower one." },
  { q:"A Death Cross is:", a:"50 MA crosses below 200 MA — bearish signal", d1:"A bullish reversal", d2:"An oscillator crossover", d3:"A volume spike", diff:"easy", math:false, explanation:"Death Cross signals bearish momentum when the 50 MA drops below the 200 MA." },
  { q:"Bollinger Bands measure:", a:"Volatility using standard deviations", d1:"Trend direction", d2:"Volume", d3:"Momentum", diff:"easy", math:false, explanation:"Bollinger Bands expand and contract around a moving average based on volatility." },
  { q:"When Bollinger Bands squeeze, it signals:", a:"Low volatility — impending breakout", d1:"High volatility", d2:"Trend reversal", d3:"Bearish momentum", diff:"medium", math:false, explanation:"A squeeze means volatility is compressed — a big move is likely coming." },
  { q:"ATR stands for:", a:"Average True Range", d1:"Actual Trend Reading", d2:"Asset Trading Range", d3:"Automatic Trend Reversal", diff:"easy", math:false, explanation:"ATR measures average volatility over a period — useful for setting stop losses." },
  { q:"Moving Averages are classified as:", a:"Lagging indicators", d1:"Leading indicators", d2:"Oscillators", d3:"Volume indicators", diff:"easy", math:false, explanation:"MAs use past data to calculate, so they confirm trends rather than predict them." },
  { q:"EMA reacts to price changes:", a:"Faster than SMA", d1:"Slower than SMA", d2:"Same as SMA", d3:"Not at all", diff:"easy", math:false, explanation:"EMA gives more weight to recent prices, making it more responsive to new data." },
  { q:"Stochastic Oscillator measures:", a:"Closing price relative to the price range over time", d1:"Volume", d2:"Trend direction", d3:"Volatility", diff:"medium", math:false, explanation:"Stochastic compares the close to the high-low range, identifying overbought/oversold." },
  { q:"Divergence between price and an indicator signals:", a:"Weakening momentum — potential reversal", d1:"Trend confirmation", d2:"Increased volume", d3:"Breakout", diff:"medium", math:false, explanation:"When price makes new highs but the indicator doesn't, momentum is fading." },
  { q:"Pivot Points are used to find:", a:"Daily Support and Resistance levels", d1:"Trend direction", d2:"Volume clusters", d3:"Momentum", diff:"medium", math:false, explanation:"Pivots calculate S/R from the previous period's high, low, and close." },
  { q:"ADX measures:", a:"Trend strength (not direction)", d1:"Trend direction", d2:"Volume", d3:"Volatility", diff:"medium", math:false, explanation:"ADX above 25 = strong trend, below 20 = weak/no trend. Direction comes from +DI/-DI." },
  { q:"Parabolic SAR is used for:", a:"Trailing stops and trend direction", d1:"Volume analysis", d2:"Oscillator readings", d3:"Pattern recognition", diff:"medium", math:false, explanation:"SAR dots flip above/below price to signal trend direction and trailing stop levels." },
  { q:"What is VWAP?", a:"Volume Weighted Average Price", d1:"Variable Weighted Asset Price", d2:"Vertical Wave Analysis Protocol", d3:"Volatility Weighted Average Point", diff:"medium", math:false, explanation:"VWAP is the average price weighted by volume — used by institutions as a benchmark." },
];

// Domain C seeds
const domainC: QuestionSeed[] = [
  { q:"Risk 2% of $10,000 equals:", a:"$200", d1:"$100", d2:"$500", d3:"$2,000", diff:"easy", math:true, explanation:"$10,000 × 0.02 = $200 maximum risk per trade." },
  { q:"Risk 1% of $50,000 equals:", a:"$500", d1:"$50", d2:"$5,000", d3:"$250", diff:"easy", math:true, explanation:"$50,000 × 0.01 = $500." },
  { q:"You risk $100, stop is 50 pips. Value per pip?", a:"$2", d1:"$5", d2:"$10", d3:"$0.50", diff:"easy", math:true, explanation:"$100 ÷ 50 pips = $2 per pip." },
  { q:"You risk $200, stop is 20 pips. Value per pip?", a:"$10", d1:"$5", d2:"$20", d3:"$2", diff:"easy", math:true, explanation:"$200 ÷ 20 pips = $10 per pip." },
  { q:"Account $5,000, Risk 2%, Stop 25 pips. Lot size?", a:"0.04 Lots", d1:"0.02 Lots", d2:"0.10 Lots", d3:"0.40 Lots", diff:"medium", math:true, explanation:"Risk = $5,000 × 0.02 = $100. Per pip = $100/25 = $4. Lot size = $4/$10 = 0.04." },
  { q:"Account $2,000, Risk 1%, Stop 10 pips. Lot size?", a:"0.02 Lots", d1:"0.01 Lots", d2:"0.20 Lots", d3:"0.05 Lots", diff:"medium", math:true, explanation:"Risk = $20. Per pip = $20/10 = $2. Lot size = $2/$10 = 0.02." },
  { q:"Risk $100 to make $200. R:R is?", a:"1:2", d1:"2:1", d2:"1:1", d3:"1:3", diff:"easy", math:true, explanation:"Risk:Reward = $100:$200 = 1:2." },
  { q:"Risk $50 to make $150. R:R is?", a:"1:3", d1:"3:1", d2:"1:1", d3:"1:2", diff:"easy", math:true, explanation:"Risk:Reward = $50:$150 = 1:3." },
  { q:"With 1:2 R:R, breakeven win rate is approximately:", a:"33%", d1:"50%", d2:"67%", d3:"25%", diff:"medium", math:true, explanation:"At 1:2, you risk 1 to gain 2. Breakeven = 1/(1+2) = 33%." },
  { q:"With 1:1 R:R, you need win rate above:", a:"50%", d1:"33%", d2:"67%", d3:"25%", diff:"easy", math:true, explanation:"At 1:1, every win equals every loss — you need >50% to profit." },
  { q:"Account loses 10%. Recovery gain needed?", a:"11.1%", d1:"10%", d2:"15%", d3:"20%", diff:"medium", math:true, explanation:"After 10% loss ($9,000), need $1,000 gain = 1000/9000 = 11.1%." },
  { q:"Account loses 20%. Recovery gain needed?", a:"25%", d1:"20%", d2:"30%", d3:"40%", diff:"medium", math:true, explanation:"After 20% loss ($8,000), need $2,000 = 2000/8000 = 25%." },
  { q:"Account loses 50%. Recovery gain needed?", a:"100%", d1:"50%", d2:"75%", d3:"150%", diff:"easy", math:true, explanation:"After 50% loss ($5,000), need $5,000 = 5000/5000 = 100%." },
  { q:"Account loses 90%. Recovery gain needed?", a:"900%", d1:"90%", d2:"180%", d3:"500%", diff:"medium", math:true, explanation:"After 90% loss ($1,000), need $9,000 = 9000/1000 = 900%." },
  { q:"Win Rate 50%, Avg Win $100, Avg Loss $50. Expectancy?", a:"+$25", d1:"$0", d2:"+$50", d3:"-$25", diff:"medium", math:true, explanation:"(0.50 × $100) - (0.50 × $50) = $50 - $25 = +$25." },
  { q:"Win Rate 40%, Avg Win $100, Avg Loss $50. Expectancy?", a:"+$10", d1:"-$10", d2:"$0", d3:"+$30", diff:"medium", math:true, explanation:"(0.40 × $100) - (0.60 × $50) = $40 - $30 = +$10." },
  { q:"Win Rate 60%, Avg Win $50, Avg Loss $100. Expectancy?", a:"-$10", d1:"+$10", d2:"$0", d3:"+$20", diff:"hard", math:true, explanation:"(0.60 × $50) - (0.40 × $100) = $30 - $40 = -$10. Negative!" },
  { q:"Expectancy formula is:", a:"(Win% × Avg Win) - (Loss% × Avg Loss)", d1:"Win Rate × Risk", d2:"Profit / Loss", d3:"Trades × Win Rate", diff:"medium", math:false, explanation:"Expectancy tells you the average amount you'll win or lose per trade." },
  { q:"What is Drawdown?", a:"The peak-to-trough decline in account equity", d1:"Average return", d2:"Standard deviation", d3:"Maximum leverage", diff:"easy", math:false, explanation:"Drawdown measures how far your account falls from its highest point." },
  { q:"A Stop Loss is used to:", a:"Limit potential loss on a trade", d1:"Lock in profit", d2:"Enter a trade", d3:"Increase leverage", diff:"easy", math:false, explanation:"Stop losses automatically close losing positions at a predetermined price." },
  { q:"The 2% Rule limits your:", a:"Financial loss per trade to 2% of account", d1:"Leverage to 2x", d2:"Spread to 2 pips", d3:"Trades per day to 2", diff:"easy", math:false, explanation:"Risking only 2% per trade ensures you can survive long losing streaks." },
  { q:"Why is high leverage dangerous?", a:"Amplifies losses quickly", d1:"Reduces spread", d2:"Increases swap", d3:"Limits profit", diff:"easy", math:false, explanation:"High leverage magnifies both gains AND losses — small moves can wipe out your account." },
  { q:"Positive Expectancy means:", a:"The system is profitable over many trades", d1:"Every trade wins", d2:"Risk is zero", d3:"Leverage is positive", diff:"easy", math:false, explanation:"Positive expectancy means your average win exceeds your average loss over time." },
  { q:"If you lose 50% of your account, you need what gain to recover?", a:"100%", d1:"50%", d2:"75%", d3:"150%", diff:"easy", math:true, explanation:"$5,000 remaining needs $5,000 gain = 100% return just to break even." },
  { q:"Sharpe Ratio measures:", a:"Return per unit of risk", d1:"Win rate", d2:"Leverage", d3:"Drawdown", diff:"medium", math:false, explanation:"Sharpe = (Return - Risk Free Rate) / Standard Deviation. Higher is better." },
  { q:"Kelly Criterion calculates:", a:"Optimal position size to maximize growth", d1:"The best indicator", d2:"Entry timing", d3:"Exit price", diff:"hard", math:false, explanation:"Kelly uses win rate and win/loss ratio to determine ideal bet size." },
  { q:"Martingale strategy means:", a:"Doubling position size after a loss", d1:"Reducing size after a loss", d2:"Fixed position size", d3:"Trailing stops", diff:"medium", math:false, explanation:"Martingale doubles down on losses, leading to exponential risk — extremely dangerous." },
  { q:"Anti-Martingale means:", a:"Increasing size after wins, decreasing after losses", d1:"Doubling after losses", d2:"Fixed sizing", d3:"Random sizing", diff:"medium", math:false, explanation:"Anti-Martingale risks more when winning and less when losing — safer than Martingale." },
  { q:"Correlation Coefficient of +1 means:", a:"Assets move perfectly together", d1:"Assets move opposite", d2:"No relationship", d3:"Random movement", diff:"medium", math:false, explanation:"+1 correlation means both assets rise and fall at the same time by the same proportion." },
  { q:"Correlation Coefficient of -1 means:", a:"Assets move in perfectly opposite directions", d1:"Assets move together", d2:"No relationship", d3:"Both are volatile", diff:"medium", math:false, explanation:"-1 means when one goes up, the other goes down proportionally — perfect hedge." },
  { q:"Diversification lowers:", a:"Unsystematic (specific) risk", d1:"Systematic risk", d2:"All risk", d3:"Returns", diff:"medium", math:false, explanation:"Diversification eliminates company/sector-specific risk but not market-wide risk." },
  { q:"Risk of Ruin is:", a:"The probability of losing all trading capital", d1:"Maximum drawdown", d2:"Daily loss limit", d3:"Leverage ratio", diff:"medium", math:false, explanation:"Risk of Ruin depends on edge, position size, and win rate — bigger positions = higher ruin risk." },
  { q:"Profit Factor = Gross Profit /", a:"Gross Loss", d1:"Number of trades", d2:"Win rate", d3:"Risk per trade", diff:"medium", math:false, explanation:"Profit Factor above 1.0 = profitable system. Above 2.0 = excellent." },
  { q:"Monte Carlo Simulation tests:", a:"Random sequences of trades to estimate risk", d1:"A single trade outcome", d2:"Indicator accuracy", d3:"Spread costs", diff:"hard", math:false, explanation:"Monte Carlo randomizes trade order thousands of times to estimate drawdown and ruin probability." },
  { q:"Value at Risk (VaR) estimates:", a:"Potential loss over a specific timeframe at a confidence level", d1:"Maximum profit", d2:"Win rate", d3:"Leverage", diff:"hard", math:false, explanation:"95% VaR of $10,000 means there's a 5% chance of losing more than $10,000 in the period." },
  { q:"Scaling Out means:", a:"Closing parts of a position at different profit targets", d1:"Adding to a position", d2:"Increasing leverage", d3:"Opening new trades", diff:"medium", math:false, explanation:"Scaling out locks partial profits while keeping some exposure to further moves." },
  { q:"Pyramiding means:", a:"Adding to a winning position", d1:"Adding to a losing position", d2:"Closing a winning position", d3:"Hedging", diff:"medium", math:false, explanation:"Pyramiding increases exposure in a winning trade but at successively smaller sizes." },
  { q:"Fixed Fractional Position Sizing risks:", a:"A fixed percentage of equity per trade", d1:"A fixed dollar amount", d2:"A random amount", d3:"Maximum leverage", diff:"medium", math:false, explanation:"Fixed Fractional adjusts lot size as account equity changes — risk stays proportional." },
  { q:"Beta measures:", a:"An asset's volatility relative to the market", d1:"Absolute return", d2:"Win rate", d3:"Spread cost", diff:"hard", math:false, explanation:"Beta >1 = more volatile than market, Beta <1 = less volatile." },
  { q:"Alpha measures:", a:"Performance relative to a benchmark", d1:"Absolute volatility", d2:"Drawdown", d3:"Leverage", diff:"hard", math:false, explanation:"Positive alpha = outperforming the benchmark after adjusting for risk." },
  { q:"Account $10,000, Risk 1%, Stop 50 pips. Lot size?", a:"0.02 Lots", d1:"0.01 Lots", d2:"0.10 Lots", d3:"0.20 Lots", diff:"medium", math:true, explanation:"Risk = $100. Per pip = $100/50 = $2. Lot = $2/$10 = 0.02." },
  { q:"Account $5,000, Risk 2%, Stop 20 pips. Lot size?", a:"0.05 Lots", d1:"0.02 Lots", d2:"0.10 Lots", d3:"0.50 Lots", diff:"medium", math:true, explanation:"Risk = $100. Per pip = $100/20 = $5. Lot = $5/$10 = 0.05." },
  { q:"Risk $250, Stop 10 pips. Value per pip?", a:"$25", d1:"$2.50", d2:"$10", d3:"$5", diff:"easy", math:true, explanation:"$250 ÷ 10 pips = $25 per pip." },
  { q:"Risking 2% per trade, approx how many consecutive losses to lose 50%?", a:"About 34", d1:"25", d2:"50", d3:"10", diff:"hard", math:true, explanation:"Using compound loss: 0.98^34 ≈ 0.50. It takes ~34 consecutive 2% losses." },
  { q:"Win Rate 30%, Avg Win $200, Avg Loss $50. Expectancy?", a:"+$25", d1:"-$25", d2:"$0", d3:"+$60", diff:"hard", math:true, explanation:"(0.30 × $200) - (0.70 × $50) = $60 - $35 = +$25." },
  { q:"Calmar Ratio divides return by:", a:"Maximum Drawdown", d1:"Standard Deviation", d2:"Win Rate", d3:"Number of Trades", diff:"hard", math:false, explanation:"Calmar = Annual Return / Max Drawdown. Higher is better risk-adjusted performance." },
  { q:"Sortino Ratio differs from Sharpe by penalizing only:", a:"Downside volatility", d1:"All volatility", d2:"Upside volatility", d3:"Drawdown", diff:"hard", math:false, explanation:"Sortino only counts negative returns as risk, making it better for asymmetric strategies." },
  { q:"Hedging involves:", a:"Opening opposing positions to reduce net exposure", d1:"Doubling position size", d2:"Adding indicators", d3:"Removing stop losses", diff:"medium", math:false, explanation:"Hedging reduces risk by taking an offsetting position in a correlated asset." },
  { q:"Standard Lot value per pip is roughly:", a:"$10", d1:"$1", d2:"$100", d3:"$0.10", diff:"easy", math:true, explanation:"For most USD pairs, 1 pip on 100,000 units = $10." },
  { q:"Micro Lot value per pip is roughly:", a:"$0.10", d1:"$1", d2:"$10", d3:"$0.01", diff:"easy", math:true, explanation:"Micro Lot = 1,000 units. 1 pip = $0.10 for most USD pairs." },
];

// Domain D seeds
const domainD: QuestionSeed[] = [
  { q:"Loss Aversion means:", a:"Pain of loss is stronger than joy of gain", d1:"Fear of missing out", d2:"Taking excessive risk", d3:"Avoiding all trades", diff:"easy", math:false, explanation:"Studies show people feel losses about 2x more intensely than equivalent gains." },
  { q:"Confirmation Bias is:", a:"Seeking information that supports your existing view", d1:"Following the crowd", d2:"Overconfidence", d3:"Anchoring to a price", diff:"easy", math:false, explanation:"Traders with confirmation bias ignore contrary evidence and only see what supports their trade." },
  { q:"What is FOMO?", a:"Fear Of Missing Out", d1:"First Order Market Option", d2:"Forward Opening Moving Average", d3:"Fixed Order Management", diff:"easy", math:false, explanation:"FOMO causes impulsive entries when seeing others profit, usually at the worst time." },
  { q:"Revenge Trading is:", a:"Trading aggressively to recover losses", d1:"Waiting patiently", d2:"Using trailing stops", d3:"Following a plan", diff:"easy", math:false, explanation:"Revenge trading is emotional, unplanned trading driven by anger after losses." },
  { q:"A Trading Journal should include:", a:"Entry, Exit, Emotions, and Reasoning", d1:"Only profit/loss", d2:"Only chart screenshots", d3:"Nothing personal", diff:"easy", math:false, explanation:"Journals track both the mechanics and psychology of every trade for pattern recognition." },
  { q:"A professional trader focuses on:", a:"Process rather than money", d1:"Money only", d2:"Win rate only", d3:"Predictions", diff:"easy", math:false, explanation:"Process-focused traders execute their plan consistently; money follows from good process." },
  { q:"Analysis Paralysis occurs when:", a:"Over-analyzing to the point of inaction", d1:"Taking too many trades", d2:"Using no analysis", d3:"Trading on news only", diff:"easy", math:false, explanation:"Too much analysis creates doubt and prevents timely trade execution." },
  { q:"The Gambler's Fallacy is:", a:"Believing past random events affect future probability", d1:"Always winning", d2:"Using fixed lots", d3:"Following trends", diff:"medium", math:false, explanation:"Each trade is independent — a coin doesn't 'owe' you heads after 5 tails." },
  { q:"Insider Trading is:", a:"Illegal trading on private, non-public information", d1:"Trading on charts", d2:"Short selling", d3:"Using leverage", diff:"easy", math:false, explanation:"Using material non-public information (MNPI) to trade is a crime in most jurisdictions." },
  { q:"Churning is:", a:"Excessive trading to generate commissions", d1:"Long-term investing", d2:"Hedging", d3:"Scalping", diff:"medium", math:false, explanation:"Churning is unethical — a broker trades excessively in a client's account for fee income." },
  { q:"A Ponzi Scheme pays old investors with:", a:"New investor money", d1:"Trading profits", d2:"Interest income", d3:"Dividends", diff:"easy", math:false, explanation:"Ponzi schemes have no real returns — they collapse when new money stops flowing in." },
  { q:"Signal Selling without a track record is:", a:"Unethical and potentially fraudulent", d1:"A great business", d2:"Standard practice", d3:"Legal everywhere", diff:"easy", math:false, explanation:"Selling signals without verified performance data is misleading and potentially scam behavior." },
  { q:"Guarantees of profit in trading are:", a:"Red flags — likely scams", d1:"Normal marketing", d2:"Regulatory compliant", d3:"Common among professionals", diff:"easy", math:false, explanation:"No one can guarantee trading profits. Any such claim is a major warning sign." },
  { q:"Tilt in trading is caused by:", a:"Emotional distress or fatigue", d1:"Good analysis", d2:"Winning streaks", d3:"Low leverage", diff:"medium", math:false, explanation:"Tilt (from poker) is emotional instability that leads to irrational decision-making." },
  { q:"How to handle Tilt?", a:"Stop trading and walk away", d1:"Trade bigger to recover", d2:"Switch to a different pair", d3:"Add more indicators", diff:"easy", math:false, explanation:"The only cure for tilt is to stop, reset emotionally, then return when calm." },
  { q:"Overconfidence Bias leads to:", a:"Underestimating risk and taking excessive positions", d1:"Under-trading", d2:"Better analysis", d3:"Lower leverage", diff:"medium", math:false, explanation:"Overconfident traders believe they can't lose, leading to oversized positions and ignored warnings." },
  { q:"Hindsight Bias makes past events seem:", a:"Predictable (but they weren't)", d1:"Random", d2:"Repeatable", d3:"Irrelevant", diff:"medium", math:false, explanation:"'I knew it all along' feeling after the fact distorts learning from genuine uncertainty." },
  { q:"A Trading Plan should be:", a:"Written and specific with clear rules", d1:"Kept in your head", d2:"Changed daily", d3:"Based on feelings", diff:"easy", math:false, explanation:"Written plans remove emotional decision-making and create accountability." },
  { q:"Backtesting is:", a:"Testing a strategy on historical data", d1:"Trading live", d2:"Paper trading", d3:"Reading news", diff:"easy", math:false, explanation:"Backtesting validates strategy logic against past data before risking real money." },
  { q:"Changing your Stop Loss mid-trade to give it room is:", a:"Bad discipline — a common mistake", d1:"Smart risk management", d2:"Required by regulations", d3:"Standard practice", diff:"medium", math:false, explanation:"Moving stops further away increases risk beyond what your plan allows — stick to the plan." },
  { q:"The primary enemy of a trader is often:", a:"Themselves / Their emotions", d1:"The broker", d2:"The market", d3:"Other traders", diff:"easy", math:false, explanation:"Most traders fail due to emotional decisions, not lack of market knowledge." },
  { q:"The Golden Rule of trading is:", a:"Cut losses short, let profits run", d1:"Never lose money", d2:"Always use maximum leverage", d3:"Trade as often as possible", diff:"easy", math:false, explanation:"This fundamental rule ensures your winners outweigh your losers over time." },
  { q:"Risk Management rules should be:", a:"Non-negotiable — followed every single trade", d1:"Flexible depending on mood", d2:"Only for beginners", d3:"Optional for experts", diff:"easy", math:false, explanation:"Even the best strategy fails without consistent risk management." },
  { q:"Copy Trading carries risks because:", a:"You don't understand the strategy being copied", d1:"It's always profitable", d2:"It has no fees", d3:"It guarantees returns", diff:"medium", math:false, explanation:"Blindly copying without understanding the logic creates dependency and hidden risk exposure." },
  { q:"Professional traders treat trading as a:", a:"Business with structured processes", d1:"Hobby", d2:"Gambling activity", d3:"Social media content", diff:"easy", math:false, explanation:"Professionals have plans, routines, risk rules, and performance reviews — like any business." },
  { q:"Herd Mentality is:", a:"Following what the crowd is doing", d1:"Independent thinking", d2:"Contrarian trading", d3:"Using indicators", diff:"easy", math:false, explanation:"Herd behavior causes bubbles and crashes — the crowd is often wrong at extremes." },
  { q:"Sunk Cost Fallacy involves:", a:"Holding a loser because of time/money already invested", d1:"Cutting losses quickly", d2:"Adding to winners", d3:"Using trailing stops", diff:"medium", math:false, explanation:"Past costs are irrelevant to future decisions — close the loser regardless of what you've spent." },
  { q:"Decision Fatigue lowers:", a:"Willpower and decision quality over time", d1:"Market volatility", d2:"Spread costs", d3:"Leverage", diff:"medium", math:false, explanation:"Making too many decisions depletes mental energy — limit daily trading decisions." },
  { q:"What is Front Running?", a:"Trading ahead of a client's order", d1:"Following a trend", d2:"Buying breakouts", d3:"Hedging", diff:"medium", math:false, explanation:"Front running is illegal — using advance knowledge of pending orders for personal gain." },
  { q:"What is Market Manipulation?", a:"Artificially influencing prices through deceptive practices", d1:"Normal trading", d2:"Technical analysis", d3:"Hedging", diff:"easy", math:false, explanation:"Manipulation includes spoofing, wash trading, and pump-and-dump schemes — all illegal." },
  { q:"Fiduciary Duty means:", a:"Acting in the client's best interest", d1:"Maximizing broker profit", d2:"Following the crowd", d3:"Using high leverage", diff:"medium", math:false, explanation:"Fiduciaries must prioritize their client's interests above their own." },
  { q:"KYC stands for:", a:"Know Your Customer", d1:"Keep Your Capital", d2:"Key Yield Calculation", d3:"Known Yield Curve", diff:"easy", math:false, explanation:"KYC requires brokers to verify client identity to prevent fraud and money laundering." },
  { q:"What is Spoofing?", a:"Placing fake orders to manipulate perception of demand/supply", d1:"A trading strategy", d2:"A chart pattern", d3:"A type of order", diff:"hard", math:false, explanation:"Spoofing is illegal market manipulation — placing orders with intent to cancel before execution." },
];

// Generate all CSV rows
const rows: string[] = [HEADERS];
rows.push(...generateRows('A', 'S1', '1', domainA.slice(0, 15), 1));
rows.push(...generateRows('A', 'S5', '5', domainA.slice(15, 35), 16));
rows.push(...generateRows('A', 'S1', '1', domainA.slice(35), 36));
rows.push(...generateRows('B', 'S2', '2', domainB.slice(0, 32), 51));
rows.push(...generateRows('B', 'S3', '3', domainB.slice(32), 83));
rows.push(...generateRows('C', 'S4', '4', domainC.slice(0, 35), 101));
rows.push(...generateRows('C', 'S3', '3', domainC.slice(35, 40), 136));
rows.push(...generateRows('C', 'S4', '4', domainC.slice(40), 141));
rows.push(...generateRows('D', 'S1', '1', domainD.slice(0, 3), 151));
rows.push(...generateRows('D', 'S6', '6', domainD.slice(3), 154));

const csvContent = rows.join('\n');
const csvPath = path.join(process.cwd(), 'data', 'vfpilot_questions.csv');
fs.writeFileSync(csvPath, csvContent, 'utf-8');
console.log(`✅ CSV written: ${csvPath} (${rows.length - 1} questions)`);

// Generate sample theory cards
const theoryCards: Record<string, any> = {
  "1.1": {
    topic_id: "1.1", topic_title: "What is technical analysis", module_id: "S1",
    cards: [
      { card_id: "1.1.01", front: "What is technical analysis?", back: "The study of market action — primarily through charts — to forecast future price direction. Focuses on WHAT (price) not WHY.", key_point: "Price action over fundamentals" },
      { card_id: "1.1.02", front: "3 core assumptions of TA?", back: "1. Market action discounts everything\n2. Prices move in trends\n3. History repeats itself", key_point: "Discount, Trend, Repeat" },
      { card_id: "1.1.03", front: "TA vs Fundamental Analysis?", back: "TA studies price/volume data on charts. FA studies financials/earnings. TA = timing, FA = valuation.", key_point: "TA = when, FA = what" },
      { card_id: "1.1.04", front: "Who is the father of TA?", back: "Charles Dow — co-founder of Dow Jones. His WSJ editorials (1900-1902) formed Dow Theory.", key_point: "Charles Dow → Dow Theory" },
      { card_id: "1.1.05", front: "Art vs Science in TA?", back: "Science = rules, patterns, math. Art = interpretation, context, judgment when signals conflict.", key_point: "Rules + Judgment" },
    ]
  },
  "2.4": {
    topic_id: "2.4", topic_title: "Candlestick patterns", module_id: "S2",
    cards: [
      { card_id: "2.4.01", front: "4 components of a candlestick?", back: "Open, High, Low, Close (OHLC). Body = Open-to-Close. Wicks = High and Low extremes.", key_point: "Body = O→C, Wicks = H & L" },
      { card_id: "2.4.02", front: "What is a Hammer?", back: "Small body near top, long lower wick (2x+ body), little upper wick. At BOTTOM of downtrend = bullish reversal.", key_point: "Bottom reversal, long lower wick" },
      { card_id: "2.4.03", front: "What is a Doji?", back: "Open ≈ Close (tiny/no body). Shows indecision. Most significant after a strong trend.", key_point: "Indecision, trend exhaustion" },
      { card_id: "2.4.04", front: "Bullish Engulfing?", back: "Small bearish candle + larger bullish candle that completely engulfs it. Signals bottom reversal.", key_point: "Bear→larger Bull = reversal" },
      { card_id: "2.4.05", front: "Shooting Star?", back: "Small body near bottom, long upper wick. At TOP of uptrend = bearish reversal. Sellers rejected highs.", key_point: "Top reversal, long upper wick" },
    ]
  },
  "4.1": {
    topic_id: "4.1", topic_title: "Position sizing", module_id: "S4",
    cards: [
      { card_id: "4.1.01", front: "The 2% Rule?", back: "Never risk more than 2% of account on a single trade. Ensures survival through losing streaks.", key_point: "Max 2% risk per trade" },
      { card_id: "4.1.02", front: "Position size formula?", back: "Lot Size = (Account × Risk%) / (Stop Pips × Pip Value). Always calculate BEFORE entering.", key_point: "Calculate before you trade" },
      { card_id: "4.1.03", front: "Fixed Fractional Sizing?", back: "Risk a fixed % of current equity. As account grows, position size grows. As it shrinks, size shrinks.", key_point: "Adapts to equity changes" },
      { card_id: "4.1.04", front: "Why is position sizing #1?", back: "Position sizing determines survival. A great strategy with bad sizing = ruin. Mediocre strategy + right sizing = survival.", key_point: "Sizing > Strategy" },
      { card_id: "4.1.05", front: "Risk per pip calculation?", back: "Value per Pip = Dollar Risk / Stop Distance. Example: $100 risk / 50 pip stop = $2/pip = 0.02 lots.", key_point: "Risk ÷ Stop = Per Pip" },
    ]
  },
  "6.1": {
    topic_id: "6.1", topic_title: "Code of ethics", module_id: "S6",
    cards: [
      { card_id: "6.1.01", front: "Fiduciary duty?", back: "The obligation to act in the best interest of clients. Must put client interests above your own.", key_point: "Client first, always" },
      { card_id: "6.1.02", front: "What is insider trading?", back: "Trading on material non-public information (MNPI). Illegal in virtually all jurisdictions.", key_point: "MNPI = jail" },
      { card_id: "6.1.03", front: "Conflict of interest?", back: "When personal interests could interfere with professional judgment. Must be disclosed and managed.", key_point: "Disclose all conflicts" },
      { card_id: "6.1.04", front: "KYC and AML?", back: "Know Your Customer + Anti-Money Laundering. Brokers must verify identity and monitor suspicious activity.", key_point: "Verify identity, flag suspicious" },
      { card_id: "6.1.05", front: "What is market manipulation?", back: "Artificially influencing prices: spoofing, wash trading, pump-and-dump. All illegal.", key_point: "Fake demand/supply = crime" },
    ]
  }
};

const cardsPath = path.join(process.cwd(), 'data', 'training', 'theory-cards.json');
fs.writeFileSync(cardsPath, JSON.stringify(theoryCards, null, 2), 'utf-8');
console.log(`✅ Theory cards written: ${cardsPath} (${Object.keys(theoryCards).length} topics)`);
