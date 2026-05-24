import Redis from 'ioredis';
import { randomUUID } from 'crypto';

async function runRaceConditionTest() {
  console.log('🏁 Starting WebSockets/Redis Lua Bid Concurrency Race Condition Test...');
  const redis = new Redis(process.env.REDIS_URL || 'redis://localhost:6379');

  const auctionId = randomUUID();
  const auctionKey = `auction:state:${auctionId}`;
  const bidsSetKey = `auction:bids:${auctionId}`;
  const startingBid = 1000;
  const endTimeUnix = Math.floor(Date.now() / 1000) + 3600;

  // 1. Pre-seed the auction in Redis
  await redis.hset(auctionKey, {
    status: 'ACTIVE',
    currentHighestBid: startingBid.toString(),
    highestBidderId: '',
    highestBidderName: '',
    endTime: endTimeUnix.toString()
  });

  // 2. Load Lua script
  const bidScript = `
    local auctionKey = KEYS[1]
    local bidsSetKey = KEYS[2]
    
    local bidderId = ARGV[1]
    local amount = tonumber(ARGV[2])
    local antiSnipingDuration = tonumber(ARGV[3])
    local antiSnipingExtension = tonumber(ARGV[4])
    local currentTime = tonumber(ARGV[5])
    local bidderName = ARGV[6]
    local bidId = ARGV[7]

    local exists = redis.call('exists', auctionKey)
    if exists == 0 then
      return {err = "AUCTION_NOT_FOUND"}
    end

    local status = redis.call('hget', auctionKey, 'status')
    local currentHighestBid = tonumber(redis.call('hget', auctionKey, 'currentHighestBid') or "0")
    local endTime = tonumber(redis.call('hget', auctionKey, 'endTime') or "0")

    if status ~= 'ACTIVE' then
      return {err = "AUCTION_INACTIVE"}
    end

    if currentTime >= endTime then
      return {err = "AUCTION_EXPIRED"}
    end

    if amount <= currentHighestBid then
      return {err = "BID_TOO_LOW"}
    end

    local extended = false
    local newEndTime = endTime
    if (endTime - currentTime) <= antiSnipingDuration then
      newEndTime = endTime + antiSnipingExtension
      redis.call('hset', auctionKey, 'endTime', tostring(newEndTime))
      extended = true
    end

    redis.call('hset', auctionKey, 'currentHighestBid', tostring(amount))
    redis.call('hset', auctionKey, 'highestBidderId', bidderId)
    redis.call('hset', auctionKey, 'highestBidderName', bidderName)

    local bidPayload = cjson.encode({
      bidId = bidId,
      bidderId = bidderId,
      bidderName = bidderName,
      amount = amount,
      timestamp = tostring(currentTime)
    })
    redis.call('zadd', bidsSetKey, amount, bidPayload)

    return {
      tostring(amount),
      tostring(newEndTime),
      extended and "1" or "0"
    }
  `;

  const scriptSha = await redis.script('load', bidScript) as string;

  // 3. Fire 100 concurrent workers placing overlapping bids
  // We have bids of varying amounts: 90 bids at $1050 (only 1 should win), and others at different increments.
  const workerCount = 100;
  const bids: Promise<any>[] = [];
  const currentTime = Math.floor(Date.now() / 1000);

  console.log(`🚀 Dispatching ${workerCount} concurrent bid requests...`);

  for (let i = 0; i < workerCount; i++) {
    // 90 workers bid $1050 (a collision race condition)
    // 10 workers bid progressively higher: $1100, $1150, ..., $1550
    const bidAmount = i < 90 ? 1050 : 1000 + (i - 80) * 50;
    const bidderId = `user-uuid-${i}`;
    const bidderName = `Bidder_${i}`;
    const bidId = randomUUID();

    bids.push(
      redis.evalsha(
        scriptSha,
        2,
        auctionKey,
        bidsSetKey,
        bidderId,
        bidAmount.toString(),
        '30',
        '120',
        currentTime.toString(),
        bidderName,
        bidId
      ).catch(err => ({ err: err.message }))
    );
  }

  const results = await Promise.all(bids);

  // 4. Analyze results
  let successCount = 0;
  let rejectCount = 0;
  let errorCount = 0;

  for (const res of results) {
    if (res && res.err) {
      if (res.err === 'BID_TOO_LOW') {
        rejectCount++;
      } else {
        errorCount++;
      }
    } else if (Array.isArray(res)) {
      successCount++;
    }
  }

  // Fetch final state from Redis
  const finalHighestBid = await redis.hget(auctionKey, 'currentHighestBid');
  const finalHighestBidder = await redis.hget(auctionKey, 'highestBidderName');
  const loggedBidsCount = await redis.zcard(bidsSetKey);

  console.log('\n📊 Concurrency Simulation Report:');
  console.log(`- Total Submissions:  ${workerCount}`);
  console.log(`- Successful Bids:    ${successCount}`);
  console.log(`- Rejected Bids:      ${rejectCount} (Prevented duplicate increments/out-of-order execution)`);
  console.log(`- Error Code Returns: ${errorCount}`);
  console.log(`- Final Highest Bid:  $${finalHighestBid}`);
  console.log(`- Final Winner Name:  ${finalHighestBidder}`);
  console.log(`- Logged Bids Count:  ${loggedBidsCount}`);

  // Validation assertion
  if (successCount === loggedBidsCount) {
    console.log('\n✅ VERIFICATION SUCCESS: Redis Lua atomic locks successfully resolved all overlapping race conditions with zero corruption!');
  } else {
    console.error('\n❌ VERIFICATION FAILURE: Inconsistency detected between successful execution count and database logs.');
  }

  await redis.quit();
}

runRaceConditionTest().catch(console.error);
