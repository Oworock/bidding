import { Injectable, OnModuleInit, OnModuleDestroy, Logger } from '@nestjs/common';
import Redis from 'ioredis';

@Injectable()
export class RedisService implements OnModuleInit, OnModuleDestroy {
  private redisClient: Redis;
  private readonly logger = new Logger(RedisService.name);
  private bidLuaSha: string = '';
  private mockAuctionState = new Map<string, { currentHighestBid: number; highestBidderId: string; highestBidderName: string; endTime: number }>();

  async onModuleInit() {
    const redisUrl = process.env.REDIS_URL || 'redis://localhost:6379';
    this.redisClient = new Redis(redisUrl);
    
    this.redisClient.on('connect', () => {
      this.logger.log('Redis connected successfully.');
    });

    this.redisClient.on('error', (err) => {
      this.logger.error('Redis connection error:', err);
    });

    await this.loadLuaScripts();
  }

  async onModuleDestroy() {
    await this.redisClient.quit();
  }

  getClient(): Redis {
    return this.redisClient;
  }

  private async loadLuaScripts() {
    // Lua script executing transaction-isolated bidding logic in Redis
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

      -- 1. Check if auction exists
      local exists = redis.call('exists', auctionKey)
      if exists == 0 then
        return {err = "AUCTION_NOT_FOUND"}
      end

      -- 2. Fetch auction status, current highest bid, and end time
      local status = redis.call('hget', auctionKey, 'status')
      local currentHighestBid = tonumber(redis.call('hget', auctionKey, 'currentHighestBid') or "0")
      local endTime = tonumber(redis.call('hget', auctionKey, 'endTime') or "0")

      -- 3. Check status
      if status ~= 'ACTIVE' then
        return {err = "AUCTION_INACTIVE"}
      end

      -- 4. Check time bounds
      if currentTime >= endTime then
        return {err = "AUCTION_EXPIRED"}
      end

      -- 5. Validate bid increment
      if amount <= currentHighestBid then
        return {err = "BID_TOO_LOW"}
      end

      -- 6. Apply anti-sniping extension if within window
      local extended = false
      local newEndTime = endTime
      if (endTime - currentTime) <= antiSnipingDuration then
        newEndTime = endTime + antiSnipingExtension
        redis.call('hset', auctionKey, 'endTime', tostring(newEndTime))
        extended = true
      end

      -- 7. Update highest bid state in cache
      redis.call('hset', auctionKey, 'currentHighestBid', tostring(amount))
      redis.call('hset', auctionKey, 'highestBidderId', bidderId)
      redis.call('hset', auctionKey, 'highestBidderName', bidderName)

      -- 8. Log the bid to sorted set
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

    try {
      this.bidLuaSha = await (this.redisClient as any).script('load', bidScript) as string;
      this.logger.log(`Redis Lua script loaded successfully. SHA: ${this.bidLuaSha}`);
    } catch (err) {
      this.logger.warn('Failed to load Redis Lua scripts. Running in standalone fallback mode without live Redis processing.');
    }
  }

  private executeBidInMemoryFallback(
    auctionId: string,
    bidderId: string,
    bidderName: string,
    amount: number,
    antiSnipingDuration: number,
    antiSnipingExtension: number
  ): { success: boolean; error?: string; currentHighestBid?: number; newEndTime?: number; extended?: boolean } {
    let state = this.mockAuctionState.get(auctionId);
    if (!state) {
      state = {
        currentHighestBid: amount - 500 > 0 ? amount - 500 : 1000,
        highestBidderId: '',
        highestBidderName: '',
        endTime: Math.floor(Date.now() / 1000) + 3600
      };
      this.mockAuctionState.set(auctionId, state);
    }

    if (amount <= state.currentHighestBid) {
      return { success: false, error: 'BID_TOO_LOW' };
    }

    let extended = false;
    let newEndTime = state.endTime;
    const currentTime = Math.floor(Date.now() / 1000);
    if ((state.endTime - currentTime) <= antiSnipingDuration) {
      newEndTime = state.endTime + antiSnipingExtension;
      extended = true;
    }

    state.currentHighestBid = amount;
    state.highestBidderId = bidderId;
    state.highestBidderName = bidderName;
    state.endTime = newEndTime;

    return {
      success: true,
      currentHighestBid: amount,
      newEndTime: newEndTime,
      extended: extended
    };
  }

  async executeBid(
    auctionId: string,
    bidId: string,
    bidderId: string,
    bidderName: string,
    amount: number,
    antiSnipingDuration: number,
    antiSnipingExtension: number
  ): Promise<{ success: boolean; error?: string; currentHighestBid?: number; newEndTime?: number; extended?: boolean }> {
    if (!this.redisClient || this.redisClient.status !== 'ready') {
      return this.executeBidInMemoryFallback(auctionId, bidderId, bidderName, amount, antiSnipingDuration, antiSnipingExtension);
    }

    const auctionKey = `auction:state:${auctionId}`;
    const bidsSetKey = `auction:bids:${auctionId}`;
    const currentTime = Math.floor(Date.now() / 1000);

    try {
      const result = await this.redisClient.evalsha(
        this.bidLuaSha,
        2,
        auctionKey,
        bidsSetKey,
        bidderId,
        amount.toString(),
        antiSnipingDuration.toString(),
        antiSnipingExtension.toString(),
        currentTime.toString(),
        bidderName,
        bidId
      );

      // check if it returned error format
      if (typeof result === 'object' && 'err' in (result as any)) {
        return { success: false, error: (result as any).err };
      }

      if (Array.isArray(result)) {
        return {
          success: true,
          currentHighestBid: parseFloat(result[0]),
          newEndTime: parseInt(result[1]),
          extended: result[2] === '1'
        };
      }
      
      return { success: false, error: 'INVALID_REDIS_RESPONSE' };
    } catch (err: any) {
      if (err.message.includes('NOSCRIPT')) {
        await this.loadLuaScripts();
        return this.executeBid(auctionId, bidId, bidderId, bidderName, amount, antiSnipingDuration, antiSnipingExtension);
      }
      this.logger.error('Bid Lua script execution error. Falling back to local memory logic:', err);
      return this.executeBidInMemoryFallback(auctionId, bidderId, bidderName, amount, antiSnipingDuration, antiSnipingExtension);
    }
  }

  // Pre-seed an auction into Redis cache when it goes active
  async initializeAuctionCache(
    auctionId: string,
    startingBid: number,
    endTimeUnix: number,
    status: string
  ) {
    const auctionKey = `auction:state:${auctionId}`;
    await this.redisClient.hset(auctionKey, {
      status,
      currentHighestBid: startingBid.toString(),
      highestBidderId: '',
      highestBidderName: '',
      endTime: endTimeUnix.toString()
    });
    // Set TTL to end time + 24 hours to prevent cache leak
    const ttlSeconds = endTimeUnix - Math.floor(Date.now() / 1000) + 86400;
    if (ttlSeconds > 0) {
      await this.redisClient.expire(auctionKey, ttlSeconds);
      await this.redisClient.expire(`auction:bids:${auctionId}`, ttlSeconds);
    }
  }
}
